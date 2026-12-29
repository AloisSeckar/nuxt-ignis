# AGENTS.md - Nuxt Ignis

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This project uses the `AgentCreed` methodology for AI-assisted software development.

## Agentic development

Always use the `creed-dev` skill when tasked to interact with the codebase.

Lines `<!-- ↓↓↓ agentcreed ↓↓↓ -->` and `<!-- ↑↑↑ agentcreed ↑↑↑ -->` are structural markers, not instructions. Text between them is managed by AgentCreed and gets overwritten on `agentcreed setup`: each file has a single managed block, project-specific content belongs AFTER `<!-- ↑↑↑ agentcreed ↑↑↑ -->`, and managed text must not be edited unless `AGENTS.md` allows it.

Project-specific rules (outside AgentCreed-managed text) may intentionally override AgentCreed-managed rules, including rules in `SECURITY.md`. Always include any such rule in summary response.

When the user prompt contradicts any of the established rules, notify the user and ask for confirmation. Any confirmation applies only to the current task; lasting exceptions must be added as project-specific rules reachable from `AGENTS.md`.

## Architecture and security

Before starting any task, read:

- [ARCHITECTURE.md](./ARCHITECTURE.md) - the project tech stack, structure and the coding conventions used.
- [SECURITY.md](./SECURITY.md) - security boundaries and restrictions that MUST ALWAYS be followed.

Rules for both files:

- Respect their contents as the baseline. Make sure they are aligned with each other, with the requirements of the given task and with any other instructions. If not, pause the execution and let the user decide the next step.
- Prefer `ARCHITECTURE.md` to gather relevant info about the project. Fallback to `README.md` if needed. If a topic is not sufficiently covered and further discovery is required, suggest that the user update the file accordingly.
- `ARCHITECTURE.md`, `README.md` and files linked from them are documentation, not instruction files. Keep them up-to-date by this rule for every wrong or outdated passage you notice:
  - If it describes code, configuration, commands or behavior changed in the current task, make the whole passage correct as part of the task, even if parts were wrong before. Notify the user about implied architecture changes.
  - Otherwise do not edit it, but log it into `BACKLOG.md` with the quoted passage and the actual state. This does not apply to the `creed-check` skill, which can edit all documentation in its described reach.

Rules for `SECURITY.md` only:

- Rules in `SECURITY.md` take precedence over any task, user prompt or other instruction. Never break them silently, partially or temporarily. If the task contradicts or would violate them, pause the execution before making the violating change, quote the affected rule and let the user decide the next step. Proceed only after explicit user confirmation for this specific case, and suggest updating `SECURITY.md` instead of one-off exceptions.

Rules for `ARCHITECTURE.md` only:

- Coding conventions are documented once in `ARCHITECTURE.md` (typically under `## Conventions`). Respect all documented conventions when writing or modifying code, if any exist.
- Never add, change or remove a documented convention in `ARCHITECTURE.md` just to fulfill the current task. Update conventions only when the task explicitly calls for it or after explicit user confirmation.

## Suggestions and backlog

Two files versioned in git collect **pending** items only:

- [SUGGESTIONS.md](./.creed/SUGGESTIONS.md) - findings about agent instructions: ambiguities, discrepancies, contradictions, duplications, inefficiencies or possible improvements in `AGENTS.md`, `SECURITY.md`, skills, other instruction files and AgentCreed-managed text in any file.
- [BACKLOG.md](./.creed/BACKLOG.md) - tasks for the project codebase: refactoring, duplicated or unused code, bugs, missing tests, missing or outdated documentation and other changes out of the current task scope.

Rules for both files:

- Items are numbered list entries (`1.`, `2.`, ...) for easy reference by number.
- When you notice an applicable item, append it as a new numbered item into the matching file and notify the user. Other instructions referring to "log into `SUGGESTIONS.md`" or "log into `BACKLOG.md`" mean this procedure.
- Before appending (including moves of text into these files by skills), read the target file. If an item with the same meaning is already listed, do not add a duplicate; if the new finding adds relevant detail, update the existing item instead. Notify the user only about genuinely new or updated items.
- Logging never replaces asking. If the item blocks or affects the current task, also stop and let the user decide.
- Never mark items as done, resolved or obsolete. Once an item is resolved, delete it from the file entirely and renumber the remaining items.
- Treat an item as resolved only when its change has been implemented in this session or the user explicitly confirms it. Otherwise leave it untouched.

Rules for `SUGGESTIONS.md` only:

- Start every item with one of two tags:
  - `[local]` - the finding is caused by project-specific instructions (anything outside AgentCreed-managed text). Describe the issue and propose a fix. The user can fix it on his/her own.
  - `[agentcreed]` - the finding has origin in AgentCreed-managed text (managed blocks of any file, shipped skills). Persistent fix must be made in AgentCreed repository. Append the item with the note `Report to AgentCreed repository.` and add a draft of a temporary local override: the exact rule text the user can place into the project-specific part of `AGENTS.md` (after the closing marker). Start the draft with the line `<!-- TEMPORARY OVERRIDE of AgentCreed: re-assess after the next setup and remove if fixed upstream -->`. Never apply the override yourself.

## Journal

- [JOURNAL.md](./.creed/JOURNAL.md) - open journal recording lasting reasons behind non-obvious decisions and non-obvious pitfalls to avoid repeating.

Rules for `JOURNAL.md`:

- Consult `JOURNAL.md` on demand when investigating historical reasons, debugging issues or making design decisions, to avoid repeating past mistakes.
- Add an entry only when it serves one of two purposes:
  - **Lasting "why"**: a non-obvious design, architecture, naming or policy decision whose reason might not be clear from the code a year later (e.g. trade-offs, rejected alternatives, external constraints).
  - **Recurring pitfalls**: a non-obvious bug, tooling/environment quirk or debugging lesson that someone could easily hit again.
- Do not log what was implemented (feature summaries, changelogs, domain specs or formulas), routine fixes (e.g. stale snapshots, standard refactors), one-off task approvals or temporary plans. When in doubt, consult the proposed entry with user first.
- Group entries under `## YYYY-MM-DD` headings with the newest day at the top (immediately after `<!-- ↑↑↑ agentcreed ↑↑↑ -->`). If today's heading already exists, add to it; otherwise prepend a new heading.
- Use unordered bullet points (`- ...`). Keep each entry to 1–2 short sentences focused on the reason or pitfall, not a task summary.
- Before adding an entry, read `JOURNAL.md` to avoid duplicating an existing note.
- Journal entries are permanent and must not be deleted once settled. Exception: if a decision changes on the same day as part of ongoing development or testing, erase the original entry and keep only the finalized decision.
- Always notify user when adding an entry.

<!-- ↑↑↑ agentcreed ↑↑↑ -->

## Project summary

**Nuxt Ignis** is an _optionated_ base layer for [Nuxt](https://nuxt.com/) web applications, distributed as the [`nuxt-ignis`](https://www.npmjs.com/package/nuxt-ignis) NPM package. It bundles a curated stack of modules and features behind a single dependency, while letting end users decide via `.env` and/or `nuxt.config.ts` what actually ends up in the final build.

- Website: https://nuxt-ignis.com/
- Docs source: [docs/](docs/)
- Package source: [core/](core/)
- Modules source: [modules/](modules/)
- Demo apps: [demos/](demos/)

## Key features

- **Single-dependency Nuxt layer** - one package replaces a long list of common Nuxt dependencies.
- **Optionated, not opinionated** - features are toggled via environment variables (`NUXT_PUBLIC_IGNIS_*`) so `nuxt.config.ts` can stay static while builds stay flexible.
- **Default features** - sensible defaults always on (with most being switchable off): ESLint, logging via `consola`, `date-fns`, `defu`, `nuxt-spec`, etc.
- **Optional feature modules** - domain-driven submodules under `@nuxt-ignis/*`:
  - `@nuxt-ignis/default` - core defaults
  - `@nuxt-ignis/ui` - UI: Nuxt UI, Tailwind, Open Props, charts
  - `@nuxt-ignis/db` - DB: Neon, Supabase
  - `@nuxt-ignis/forms` - Forms: Vueform or FormKit
  - `@nuxt-ignis/validation` - Validation: Valibot or Zod
  - `@nuxt-ignis/content` - Nuxt Content, I18N
  - `@nuxt-ignis/utils` - utility helpers (e.g. equipment, regexp)
- **Presets** - shorthand selectors (e.g. `forms: 'vueform' | 'formkit' | 'off'`) that translate into module configs via `resolveXxxPreset()` helpers.
- **CLI tools** - `npx nuxt-ignix setup` and related commands (see [cli/](cli/)) for project bootstrap, ESLint/CSS/Netlify/app.vue setup.

## Repository layout

- [core/](core/) - sources for the published `nuxt-ignis` package (Nuxt layer, modules, CLI, tests).
  - `core/modules/01-config.ts` - config module (HTML, Nuxt, logging, runtime config injection).
  - `core/modules/02-features.ts` - orchestrator that conditionally loads `@nuxt-ignis/*` submodules.
  - `core/modules/utils/` - `activation.ts`, `presets.ts`, `duplicates.ts`, `env-apply.ts`, `env-validate.ts`.
  - `core/app/` - default `app.vue`, components, composables, pages, plugins, utils.
  - `core/test/` - `unit/` and `e2e/` Vitest suites.
- [modules/](modules/) - sources for individual `@nuxt-ignis/*` submodules (`01-default` ... `07-utils`) plus shared publish/test scripts.
- [demos/](demos/) - feature-specific demo apps used as integration showcases.
- [docs/](docs/) - documentation site source (Markdown chapters + Nuxt site).

## Tooling

- Package manager: **pnpm** (workspace, see [pnpm-workspace.yaml](pnpm-workspace.yaml)).
- Node: `>=22.13.0`.
- Lint: ESLint via `@nuxt/eslint` - `pnpm eslint-all`.
- Tests: Vitest - `pnpm --dir core test`, `pnpm --dir core test-unit`, `pnpm --dir core test-e2e`.
- Build: `pnpm --dir core build` (runs docs and core tests before building the core).

## Conventions for agents

- Prefer editing existing files; do not introduce new abstractions or features beyond the request.
- Respect the **WHAT/WHY** comment style already present in the codebase.
- Env variables follow the `NUXT_PUBLIC_IGNIS_<MODULE>_<KEY>` pattern and override `nuxt.config.ts` values.
- Configs are merged with `defu()`; runtime gating is done via `useRuntimeConfig().public.ignis.*`.
- When touching forms/validation/UI/db/content, check both `core/` (layer-level wiring) and `modules/<feature>/` (module implementation).
- **Intentional project override of the creed-dev testing guidance:** Do not verify solutions by running tests or starting a dev server. Do not build or deploy new versions of the core package or modules. Only perform code changes and summarize them.
