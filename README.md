# Pepper+

Pepper+ is a platform that lets researchers design, run and monitor social interactions with the **Pepper humanoid robot** without writing code. A researcher builds a *behaviour program* in a visual, drag-and-drop editor, and the system then drives the robot during the experiment. It listens to the conversation partner, forms beliefs about what is going on, decides what to do with a BDI (belief–desire–intention) agent, and makes Pepper speak and gesture. An LLM generates the robot's replies.

This repository holds the final delivery (January 2026) of the Pepper+ student team for the Software Project course (INFOSP, Fall 2025) at Utrecht University.

## What a researcher can do

### Design a program (Program Editor)

A program is a graph of nodes, built by dragging nodes from a sidebar and connecting them.

![The Program Editor](docs/images/program-editor.png)

*The Program Editor: (1) End node, (2) Start node, (3) a connection, (4) Run Program, (5) Undo/Redo, (6) drag-and-drop node bar, (7) save/load graph, (8) warning sidebar (collapsed), (9) live debug logs.*

| Node | What it does |
|---|---|
| <img src="docs/images/node-start.png" height="45" alt="Start node"> <img src="docs/images/node-end.png" height="45" alt="End node"> | **Start / End**: the entry and exit points. The program runs every phase in the chain between them. |
| <img src="docs/images/node-phase.png" width="280" alt="Phase node"> | **Phase**: phases run in sequence and give the interaction its structure. Each phase has its own goals, norms and triggers. |
| <img src="docs/images/node-goal.png" width="280" alt="Goal node"> | **Goal**: something Pepper should achieve during the phase, for example "find out the user's name". Goals can have sub-goals, and a goal that can fail must be met before the program moves to the next phase. |
| <img src="docs/images/node-norm.png" width="280" alt="Norm node"> | **Norm**: a rule for Pepper's behaviour, for example "talk like a pirate". A norm becomes *conditional* when a belief is attached to it. |
| <img src="docs/images/node-trigger.png" width="280" alt="Trigger node"> | **Trigger**: actions that fire whenever a condition holds, for example offering food whenever the user says "I'm hungry". |
| <img src="docs/images/node-belief.png" width="280" alt="Belief node"> | **Belief**: a condition (for example a keyword the user says) that a norm or trigger depends on. |
| <img src="docs/images/node-and-or.png" width="110" alt="AND/OR node"> | **AND/OR**: combines two beliefs, or the output of other AND/OR nodes, into a more complex condition. |

Goals and triggers carry **plans**: sequences of actions built in the Plan Editor. An action is either speech or a gesture, and a gesture can be chosen directly or picked at random from those that match an expression tag.

<img src="docs/images/plan-editor.png" width="600" alt="The Plan Editor">

The editor checks the program as you build it. A warning sidebar lists problems for the whole program and for single nodes, and clicking a warning jumps to the node it refers to. The editor also supports undo/redo and saving and loading programs locally. **Run Program** compiles the graph and starts the experiment.

### Run and monitor an experiment (Monitoring Page)

While an experiment runs, the researcher sees the current phase and the overall progress, and which goals, norms and triggers are active or achieved. Live logs show what the robot heard and said, and the robot connection status is always visible. The researcher can also step in by skipping, pausing or restarting phases, overriding a goal's or trigger's status, making Pepper perform a gesture, or making it say predefined or custom sentences.

![The Monitoring Page](docs/images/monitoring-page.png)

*The Monitoring Page: (1) experiment overview, (2) phase progress, (3) program controls (pause, resume, skip phase, restart), (4) robot connection status, (5) interaction logs, (6) phase overview, (7) status indicators (click to override), (8) gestures, (9) predefined speech, (10) custom speech.*

Screenshots are taken from the [user manual](manuals/user_manual.pdf).

## Architecture

The system has three components, each in its own folder with its full commit history:

| Folder | Component | Technology |
|---|---|---|
| [`pepperplus-ui`](pepperplus-ui) | **User Interface**: the Program Editor and the Monitoring Page | React, TypeScript, Vite, ReactFlow |
| [`pepperplus-cb`](pepperplus-cb) | **Control Backend**: the "brain" that runs programs and makes decisions | Python ≥ 3.13, FastAPI, ZeroMQ, `agentspeak`, `uv` |
| [`pepperplus-ri`](pepperplus-ri) | **Robot Interface**: runs commands on the robot and streams audio and video back | Python 2.7, NAOqi SDK |

The UI talks to the Control Backend over HTTP (REST endpoints and server-sent events for live logs). The Control Backend talks to the Robot Interface over ZeroMQ sockets.

### Control Backend

The Control Backend is a **multi-agent system** in which each agent has one job, so agents can be added or swapped independently. Data passes through it in three stages:

1. **Perception and belief formation.** Audio from the robot goes through a voice-activity detection agent and a transcription agent. A text belief extractor then turns what was said into beliefs, using the conversation context. A visual emotion recognition agent turns the video stream into beliefs about detected emotions.
2. **Intention formation.** The program built in the UI is translated automatically into **AgentSpeak** code by the BDI Program Manager. The **BDI Core** agent combines the researcher's goals and norms with the current beliefs to form intentions, and an **LLM agent** produces responses that follow the active norms.
3. **Action.** Intentions become speech and gesture commands. These go through the robot speech and gesture agents to the Robot Interface. A user-interrupt agent handles manual overrides coming from the Monitoring Page.

The LLM can be any service that implements the OpenAI Chat Completions API: a local model (for example LM Studio, llama.cpp or vLLM) or a hosted one (for example OpenAI or OpenRouter).

### Robot Interface

The Robot Interface is an abstraction layer over one physical or virtual robot. When it connects, it tells the Control Backend which endpoints it supports. Supporting a different robot therefore only needs a new Robot Interface, in any language, that offers the same API. The Control Backend does not change.

## Getting started

Install and start the components in this order: Control Backend, Robot Interface, User Interface, and an LLM (local or hosted). In short:

```bash
# Control Backend
cd pepperplus-cb && uv sync && uv run fastapi run src/control_backend/main.py

# Robot Interface (Python 2.7 virtual environment with the NAOqi SDK)
cd pepperplus-ri && PYTHONPATH=src python -m robot_interface.main

# User Interface
cd pepperplus-ui && npm install && npm run dev
```

Each component has a `.env.example` file showing its configuration. Copy it to `.env` and edit it. See the README in each folder and the installation manual for the full steps, including how to set up Python 2.7 and NAOqi.

## Documentation

The [`manuals/`](manuals) folder holds the team's documentation:

- [Installation manual](manuals/installation_manual.pdf): installing and running every component, plus setting up a local LLM.
- [User manual](manuals/user_manual.pdf): the Program Editor, the node types, the Plan Editor and the Monitoring Page.
- [Developer manual](manuals/developer_manual.pdf): the architecture, the Control Backend agents and data flow, how to add new UI nodes, agents, BDI actions and API endpoints, and how to write a Robot Interface for another robot.
