import {useEffect, useRef, useState} from "react";

import type {LogFilterPredicate} from "./useLogs.ts";

import styles from "./Filters.module.css";

type Setter<T> = (value: T | ((prev: T) => T)) => void;

const optionMapping = new Map([
  ["ALL", 0],
  ["DEBUG", 10],
  ["INFO", 20],
  ["WARNING", 30],
  ["ERROR", 40],
  ["CRITICAL", 50],
  ["NONE", 999_999_999_999], // It is technically possible to have a higher level, but this is fine
]);

function LevelPredicateElement({
  name,
  level,
  setLevel,
  onDelete,
}: {
  name: string;
  level: string;
  setLevel: (level: string) => void;
  onDelete?: () => void;
}) {
  const normalizedName = name.split(".").pop() || name;

  return <div className={"flex-row gap-sm align-center"}>
    <label
      htmlFor={`log_level_${name}`}
      className={"font-small"}
    >
      {onDelete
        ? <button
          className={`no-button ${styles.deletable}`}
          onClick={onDelete}
        >{normalizedName}:</button>
        : normalizedName + ':'
      }
    </label>
    <select
      id={`log_level_${name}`}
      value={level}
      onChange={(e) => setLevel(e.target.value)}
    >
      {Array.from(optionMapping.keys()).map((key) => (
        <option key={key} value={key}>{key}</option>
      ))}
    </select>
  </div>
}

const GLOBAL_LOG_LEVEL_PREDICATE_KEY = "global_log_level";

function GlobalLevelFilter({
  filterPredicates,
  setFilterPredicates,
}: {
  filterPredicates: Map<string, LogFilterPredicate>;
  setFilterPredicates: Setter<Map<string, LogFilterPredicate>>;
}) {
  const selected = filterPredicates.get(GLOBAL_LOG_LEVEL_PREDICATE_KEY)?.value || "ALL";
  const setSelected = (selected: string | null) => {
    if (!selected || !optionMapping.has(selected)) return;

    setFilterPredicates((curr) => {
      const next = new Map(curr);
      next.set(GLOBAL_LOG_LEVEL_PREDICATE_KEY, {
        predicate: (record) => record.levelno >= optionMapping.get(selected)!,
        priority: 0,
        value: selected,
      });
      return next;
    });
  }

  useEffect(() => {
    if (filterPredicates.has(GLOBAL_LOG_LEVEL_PREDICATE_KEY)) return;
    setSelected("INFO");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once when the component mounts, not when anything changes

  return <LevelPredicateElement
    name={"Global"}
    level={selected}
    setLevel={setSelected}
  />;
}

const AGENT_LOG_LEVEL_PREDICATE_KEY_PREFIX = "agent_log_level_";

function AgentLevelFilters({
  filterPredicates,
  setFilterPredicates,
  agentNames,
}: {
  filterPredicates: Map<string, LogFilterPredicate>;
  setFilterPredicates: Setter<Map<string, LogFilterPredicate>>;
  agentNames: Set<string>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Click outside to close
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      e.preventDefault(); // Don't exit fullscreen mode
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const agentPredicates = [...filterPredicates.keys()].filter((key) =>
    key.startsWith(AGENT_LOG_LEVEL_PREDICATE_KEY_PREFIX));

  /**
   * Create or change the predicate for an agent. If the level is not given, the global level is used.
   * @param agentName The name of the agent.
   * @param level The level to filter by. If not given, the global level is used.
   */
  const setAgentPredicate = (agentName: string, level?: string ) => {
    level = level ?? filterPredicates.get(GLOBAL_LOG_LEVEL_PREDICATE_KEY)?.value ?? "ALL";
    setFilterPredicates((prev) => {
      const next = new Map(prev);
      next.set(AGENT_LOG_LEVEL_PREDICATE_KEY_PREFIX + agentName, {
        predicate: (record) => record.name === agentName
          ? record.levelno >= optionMapping.get(level!)!
          : null,
        priority: 1,
        value: {agentName, level},
      });
      return next;
    });
  }

  const deleteAgentPredicate = (agentName: string) => {
    setFilterPredicates((curr) => {
      const fullName = AGENT_LOG_LEVEL_PREDICATE_KEY_PREFIX + agentName;
      if (!curr.has(fullName)) return curr; // Return unchanged, no re-render
      const next = new Map(curr);
      next.delete(fullName);
      return next;
    });
  }

  return <>
    {agentPredicates.map((key) => {
      const {agentName, level} = filterPredicates.get(key)!.value;

      return <LevelPredicateElement
        key={key}
        name={agentName}
        level={level}
        setLevel={(level) => setAgentPredicate(agentName, level)}
        onDelete={() => deleteAgentPredicate(agentName)}
      />;
    })}
    <div className={"flex-row gap-sm align-center"}>
      <label htmlFor={"add_agent"} className={"font-small"}>Add:</label>
      <select
        id={"add_agent"}
        value={""}
        onChange={(e) => !!e.target.value && setAgentPredicate(e.target.value)}
      >
        {["", ...agentNames.keys()].map((key) => (
          <option key={key} value={key}>{key.split(".").pop()}</option>
        ))}
      </select>
    </div>
  </>;
}

export default function Filters({
  filterPredicates,
  setFilterPredicates,
  agentNames,
}: {
  filterPredicates: Map<string, LogFilterPredicate>;
  setFilterPredicates: Setter<Map<string, LogFilterPredicate>>;
  agentNames: Set<string>;
}) {
  return <div className={"flex-1 flex-row flex-wrap gap-md align-center"}>
    <GlobalLevelFilter filterPredicates={filterPredicates} setFilterPredicates={setFilterPredicates} />
    <AgentLevelFilters filterPredicates={filterPredicates} setFilterPredicates={setFilterPredicates} agentNames={agentNames} />
  </div>;
}
