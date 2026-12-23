---
name: creed-scan
description: Skill for structured exploration of codebases to understand structure, tech stack, patterns, and conventions. Use when onboarding to a new project, exploring unfamiliar code, or when asked "how does this work?" or "what's the architecture?"
---

<!-- ↓↓↓ agentcreed ↓↓↓ -->

<!-- forked from https://github.com/CloudAI-X/claude-workflow-v2/blob/v2.0.7/skills/analyzing-projects/SKILL.md -->

# creed-scan

Use this approach to systematically explore and understand a codebase.

If the `ARCHITECTURE.md` file already exists in the project root, treat it as a source of truth. Otherwise, fall back to `README.md`. Verify available claims against the code and look directly into the code for anything it does not cover.

## Preparation

If and only if `.creed/.meta` in `project root` has `check: never` (typically the first run after `agentcreed setup`), skip the `git status` and `git pull --ff-only` check required by `creed-dev` and continue right away. On all other runs, follow the session-start check in `creed-dev`.

## Analysis Steps

Inspect the codebase directly to gather verified facts for the output template below:

1. **Overview & Tech Stack** - read root documentation, package manifests, lockfiles, and infrastructure/CI configs to identify language, runtime, frameworks, dependencies, and infrastructure.
2. **Structure & Entry Points** - map major directories, entry points, and architecture.
3. **Patterns & Conventions** - identify architectural patterns, testing setup, and coding conventions. Check each pattern before listing it under Conventions. Do not list patterns that break `creed-dev` rules (e.g. repeated code) or boundaries imposed by `SECURITY.md`; log them as findings into `.creed/BACKLOG.md` instead.
4. **Development Workflow** - identify install, dev, build, test, lint, format, and hook commands from project configuration.

## Output Format

Generate a summary using this template:

```markdown
## Overview

[1-2 sentence description]

## Tech Stack

| Category  | Technology |
| --------- | ---------- |
| Language  | TypeScript |
| Framework | Next.js 14 |
| Database  | PostgreSQL |
| ...       | ...        |

## Architecture

[Description with simple ASCII diagram if helpful]

## Key Directories

- `src/` - [purpose]
- `lib/` - [purpose]

## Entry Points

- Main: `src/index.ts`
- API: `src/api/`
- Tests: `npm test`

## Conventions

- [Naming conventions]
- [File organization patterns]
- [Code style preferences]

## Quick Commands

| Action  | Command         |
| ------- | --------------- |
| Install | `npm install`   |
| Dev     | `npm run dev`   |
| Test    | `npm test`      |
| Build   | `npm run build` |
```

## Analysis Validation

Verify all major directories, tech stack entries, entry points, and development commands against the actual code and configuration. Never make assumptions without evidence.

If any items cannot be verified, ask the user in the chat while offering to log them into `.creed/BACKLOG.md` if the user cannot answer right away. Never persist open questions or assumptions into `ARCHITECTURE.md`.

## Persisting Analysis

If `ARCHITECTURE.md` exists in the project root and ends with `<!-- ↑↑↑ agentcreed ↑↑↑ -->`, append the analysis after this marker.

If `ARCHITECTURE.md` exists in the project root and has any other content (with or without `<!-- ↑↑↑ agentcreed ↑↑↑ -->` marker), merge the findings into its existing text instead.

If `ARCHITECTURE.md` does not exist in the project root, create the file, use the project name as an H1 headline and insert the analysis afterwards.

## Final Check

Run a `creed-check` skill session to ensure consistency of all the newly documented facts.

<!-- ↑↑↑ agentcreed ↑↑↑ -->
