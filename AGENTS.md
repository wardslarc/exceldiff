# AI Agent Usage Guide – Excel Diff Tool

This document describes how to leverage AI coding agents to accelerate the development of the monolithic Next.js application. Agents can help with code generation, testing, debugging, and documentation tasks when provided with the right context and task breakdown.

---

## 1. Supported Agent Environments

The project can be worked on using a variety of AI-assisted tools:

| Agent / Tool               | Best Used For                                |
|----------------------------|----------------------------------------------|
| Cursor (Composer)          | Multi‑file edits, context‑aware refactoring |
| GitHub Copilot (VS Code)   | Inline completions, quick unit tests        |
| Aider                      | Command‑line pair programming, full features |
| Cline (VS Code extension)  | Autonomous task execution, file operations  |
| DeepSeek (via API or chat) | Prompt‑driven code generation & review      |

---

## 2. Preparing the Agent’s Context

For any agent to be effective, it needs to understand the project’s architecture. Before starting a session, attach the following files to the agent’s context:

- `README.md` – project overview
- `ARCHITECTURE.md` – the system architecture plan (the .md you previously created)
- `package.json` – dependencies and scripts
- `tsconfig.json` – TypeScript configuration
- `app/lib/types.ts` – shared TypeScript interfaces
- `app/lib/compare.ts` – if already implemented, to build upon

If the agent supports custom instructions, add these rules:
