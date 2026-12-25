# AgentCreed Backlog

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file is used to collect tasks for the project codebase discovered during development (e.g. refactoring, duplicated or unused code, bugs, missing tests, missing or outdated documentation, changes out of the current task scope). Findings about agent instructions belong in `SUGGESTIONS.md`.

This file holds pending tasks only, as a numbered list. Resolved items are deleted, never marked as done. When resolved items are deleted, the remaining items are renumbered.

<!-- ↑↑↑ agentcreed ↑↑↑ -->

1. Remove the circular-dependency warning workaround in `core/nuxt.config.ts:16` after Nuxt 5 resolves the upstream issue, if the workaround is still needed.
2. Remove the Vite v8 `dev.sourcemap` compatibility workaround in `core/modules/01-config.ts:107` after Nuxt compatibility is updated.
3. Remove the Nuxt 4.4.4 `viteEnvironmentApi` compatibility workaround in `core/modules/02-features.ts:203` after Nuxt 4.4.5 or a patched replacement is integrated.
4. Refine the CLI scripts to give same experience as `nuxt-spec` (wording, colors, etc.)
5. In `ARCHITECTURE.md`, the entries `test/    --> workspace-level helper tests` and `` `test/` - workspace-level test utilities and fixtures. `` describe a root `test/` directory that does not exist.
6. In `docs/5-1-contributing.md`, the workspace package list omits `cli`, which is included in `pnpm-workspace.yaml`.
