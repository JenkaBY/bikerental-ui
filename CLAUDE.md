# CLAUDE.md

The project rules live in `AGENTS.md` (imported below). This file adds only what is specific to Claude Code.

@AGENTS.md

---

## Active methodology: Spec-Driven Development (SDD)

Features are delivered **spec-first**: documents under `requirements/<REQ_ID>/<FR_INDEX>/` come before code, and each
subagent reads the previous one's output. Details: `docs/spec-workflow.md`.

| Step                  | Subagent           | Writes                                           |
|-----------------------|--------------------|--------------------------------------------------|
| 1. Requirements       | `business-analyst` | `fr.md`                                          |
| 2. System design      | `architect`        | `design.md`                                      |
| 3. Task decomposition | `team-lead`        | `task-*.md` + `checklist.md`                     |
| 4. Implementation     | `dev-manager`      | code via the `dev` subagent + checklist progress |

- The document templates in `.spec-workflow/` are technology-agnostic; do not edit them per feature.
- `architecture.md` and `overview.md` are regenerated with `/project-architecture` and `/component-overview`; do not
  hand-maintain their structure.
- `dev-manager` delegates to `dev`; `dev` never spawns subagents. `fr-verifier` (lint, build, i18n gate and fixer) and
  `code-reviewer` (read-only) are the gates of `/spec-orchestrate`.

## Claude tooling in this repo

- **Subagents** `.claude/agents/`, **slash commands** `.claude/commands/`, **skills** `.claude/skills/`. All are listed
  automatically with their descriptions; load the matching skill before working in its area.
- Two delivery commands differ in scope: `/spec-delegate` does one FR in the current checkout and commits;
  `/spec-orchestrate` does every FR of a requirement, one worktree and PR per FR.
- To check a change in the browser use the `agent-ui-testing` skill: it signs in as a seeded user without a manual login.
- **MCP** (`.mcp.json`): `angular-cli` gives the current official Angular documentation and best practices. Use it when
  working with Angular APIs and let it guide design decisions.
