import { useRef, useState, useEffect } from "react";
import useFlowStore from "../VisProgStores";
import styles from "../../VisProg.module.css";
import { cleanup } from "@testing-library/react";
import { makeProjectBlob, type SavedProject } from "../../../../utils/SaveLoad";

export default function SaveLoadPanel() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const setNodes = useFlowStore((s) => s.setNodes);
  const setEdges = useFlowStore((s) => s.setEdges);

  const [saveUrl, setSaveUrl] = useState<string | null>(null);

  // ref to the file input
  const inputRef = useRef<HTMLInputElement | null>(null);
  // ref to hold the resolver for the currently pending load promise
  const resolverRef = useRef<((p: SavedProject | null) => void) | null>(null);

  useEffect(() => {
    return () => {
      if (resolverRef.current) {
        resolverRef.current(null);
        resolverRef.current = null;
      }
    };
  }, []);

  const onSave = async () => {
    const nameGuess = "visual-program";
    const blob = makeProjectBlob(nameGuess, nodes, edges);
    const url = URL.createObjectURL(blob);
    setSaveUrl(url);
  };

  const onLoad = async () => {
    try {
      const proj = await new Promise<SavedProject | null>((resolve) => {
        resolverRef.current = resolve;
        inputRef.current?.click();
      });
      // clear stored resolver
      resolverRef.current = null;

      if (!proj) return;

      cleanup();
      setNodes(proj.nodes);
      setEdges(proj.edges);
    } catch (e) {
      console.error(e);
      alert("Loading failed. See console.");
    }
  };

  // input change handler resolves the onLoad promise with parsed project or null
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (!file) {
        resolverRef.current?.(null);
        resolverRef.current = null;
        return;
      }
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as SavedProject;
        resolverRef.current?.(parsed ?? null);
      } catch {
        resolverRef.current?.(null);
      } finally {
        // allow re-selecting same file next time
        if (inputRef.current) inputRef.current.value = "";
        resolverRef.current = null;
      }
    } catch  {
      resolverRef.current?.(null);
      resolverRef.current = null;
    }
  };

  const defaultName = "visual-program";
  return (
    <div className={`flex-col gap-lg padding-md ${styles.saveLoadPanel}`}>
      <div className="description">You can save and load your graph here.</div>
      <div className={`flex-row gap-lg ${styles.dndNodeContainer}`}>
        <a
          href={saveUrl ?? "#"}
          onClick={() => {
            onSave();
          }}
          download={`${defaultName}.json`}
          className={styles["save-button-like"]}
        >
          Save Graph
        </a>

        <button onClick={onLoad} className={styles.draggableNodeNorm}>
          Load Graph
        </button>

        <input
          ref={inputRef}
          type="file"
          accept=".visprog.json,.json,.txt,application/json,text/plain"
          onChange={handleFileChange}
          style={{ display: "none" }}
          aria-hidden
        />
      </div>
    </div>
  );
}
