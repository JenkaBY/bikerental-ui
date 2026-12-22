# Spec-Driven Development workflow

Requirements, system designs and implementation tasks are written as documents before any code is touched. Each agent
reads the files the previous step wrote, so no context is passed by hand. Based on
[arturhaikou/spec-workflow](https://github.com/arturhaikou/spec-workflow/).

| Step                  | Agent                   | Reads                                     | Writes                                                                      |
|-----------------------|-------------------------|-------------------------------------------|-----------------------------------------------------------------------------|
| 1. Requirements       | `spec-business-analyst` | `architecture.md`, `overview.md`          | `fr.md` — user story with BDD acceptance criteria                           |
| 2. System design      | `spec-architect`        | `fr.md`, `architecture.md`, `overview.md` | `design.md` — tech-agnostic component impact, API contracts, schema changes |
| 3. Task decomposition | `spec-team-lead`        | `fr.md`, `design.md`, source code         | `task-*.md` + `checklist.md` — copy-paste-ready implementation tasks        |
| 4. Implementation     | `spec-dev-manager`      | `checklist.md`, `task-*.md`               | Code changes via `spec-dev` sub-agent, checklist progress                   |

Agents are defined in `.claude/agents/spec/`, commands in `.claude/commands/spec/`, document templates in `.spec-workflow/`.

## Context files

`architecture.md` (topology, one per repository) and `overview.md` (components) are what the agents use to find their
way around the code. Regenerate them with:

```
/spec:project-architecture ./
/spec:component-overview {path_to_component}
```

Then add what is not obvious from the code: integration points, constraints, key decisions.

## Delivering a feature

Invoke agents via the **Task tool** (in another agent's prompt) or by typing `@<agent-name>` in
Claude Code. Run them in order:

**1. `spec-business-analyst` — Write functional requirements**
Describe the feature. The agent asks clarifying questions, presents a requirement plan for approval, then writes one
`fr.md` per functional requirement. Because Claude subagents run non-interactively, clarifying questions are returned
as the final message — answer them and re-invoke the agent to continue.

**2. `spec-architect` — Write system designs**
Provide the requirements folder path. The agent reads each `fr.md` and produces a tech-agnostic `design.md` covering
impacted components, API contract changes, and abstract schema updates. No programming-language-specific content.

**3. `spec-team-lead` — Decompose into tasks**
Provide the FR folder path. The agent scans the actual source code and produces `task-001-[name].md`,
`task-002-[name].md`, etc. with exact file paths and insertion points, plus a `checklist.md` tracking execution order.

**4. `spec-dev-manager` — Implement**
Provide the `checklist.md` path. The agent works through the checklist sequentially, delegating each task file to the
`spec-dev` sub-agent (via the Task tool) and updating task status. Stops immediately on any failure and reports the error.

**Delegated delivery (steps 3–4 in one command)**
`/spec:delegate requirements/[id]/[fr]` delivers one FR in the current checkout and commits.
`/spec:orchestrate requirements/[id]` delivers every FR of a requirement that has a `design.md` — each FR in its own
git worktree, gated by the `spec-fr-verifier` (lint, build, i18n) and `spec-code-reviewer` (conventions review) sub-agents — then
pushes one branch and opens one PR per FR (stacked when FRs depend on each other) and reports. The owner reviews and
merges every PR. Run status lives in the git-ignored `.claude/orchestration/<REQ_ID>.md`. Run it in a separate
session: it is long-running.

## Output structure

```
requirements/
└── [REQ_ID]/
    ├── initial_user_request.md
    └── [fr_index]/
        ├── fr.md
        ├── design.md
        ├── task-001-[name].md
        ├── task-002-[name].md
        └── checklist.md
```
