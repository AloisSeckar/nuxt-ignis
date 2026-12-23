# ARCHITECTURE.md

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file describes the project tech stack, structure and the coding conventions used. Rules for handling this file are defined in [AGENTS.md](./AGENTS.md).

<!-- ↑↑↑ agentcreed ↑↑↑ -->

## Project Analysis

## Overview

Nuxt Ignis is a pnpm workspace monorepo that distributes a configurable Nuxt layer and a CLI under the `nuxt-ignis` package. It also publishes domain-specific `@nuxt-ignis/*` Nuxt modules and provides demo applications and VitePress documentation.

## Tech Stack

| Category | Technology |
| --- | --- |
| Language | TypeScript, Vue, JavaScript, CSS |
| Framework | Nuxt 4, Vue 3, Vite 8 |
| Documentation | VitePress |
| Testing | Vitest, Nuxt Test Utils |
| Type checking | vue-tsc, TypeScript 6 |
| Linting | ESLint with Nuxt ESLint |
| Package management | pnpm 12 workspace |
| Core utilities | Consola, defu, date-fns |

## Architecture

The workspace has four main package areas:

```text
core/
  published Nuxt layer and CLI
  feature orchestrator and environment/config bridge
        |
        +--> modules/01-default
        +--> modules/02-ui
        +--> modules/03-db
        +--> modules/04-forms
        +--> modules/05-validation
        +--> modules/06-content
        +--> modules/07-utils

demos/*  --> integration applications for the core and modules
docs/    --> VitePress documentation site
test/    --> workspace-level helper tests
```

The core feature orchestrator in `core/modules/02-features.ts` reads `nuxt.config.ts` and `NUXT_PUBLIC_IGNIS_*` environment variables, resolves presets and active modules, and registers enabled `@nuxt-ignis/*` submodules. `core/modules/01-config.ts` applies HTML, Nuxt, logging, and warning defaults to runtime config.

## Key Directories

- `core/` - published Nuxt layer, CLI, shared app shell, modules, and core tests.
- `core/app/` - default Nuxt app shell, components, composables, pages, plugins, and utilities.
- `core/modules/` - core config and feature orchestration modules plus activation, environment, preset, duplicate, and version helpers.
- `core/test/unit/` - unit tests for core feature resolution and configuration behavior.
- `core/test/e2e/` - end-to-end tests and baselines for demo applications.
- `modules/` - seven published optional feature modules, each with source, tests, and a playground.
- `demos/` - focused Nuxt applications showing default, UI, database, forms, validation, content, and utility configurations.
- `docs/` - VitePress documentation source and documentation tests.
- `test/` - workspace-level test utilities and fixtures.

## Entry Points

- Package entry: `core/nuxt.config.ts`
- Feature orchestrator: `core/modules/02-features.ts`
- Core configuration: `core/modules/01-config.ts`
- CLI: `core/bin/cli.js`
- CLI setup command: `core/bin/setup.js`
- Default application shell: `core/app/app.vue`
- Core unit tests: `core/test/unit/`
- Core e2e tests: `core/test/e2e/`
- Module sources: `modules/*/src/module.ts`
- Demo test runner: `demos/ignis-demos-test.js`
- Module test runner: `modules/ignis-modules-test.js`
- Cross-project type-check runner: `tsc-all.js`
- Documentation dev/build: `docs/package.json`

## Conventions

- Environment settings use `NUXT_PUBLIC_IGNIS_<AREA>_<KEY>` names and override direct Nuxt configuration values.
- Runtime feature state is exposed under `useRuntimeConfig().public.ignis.*`.
- Core feature configuration is merged and defaulted with `defu`-style option handling and explicit activation checks.
- Optional feature modules are split into named domains and activated independently.
- Presets translate shorthand values such as `nuxt-ui`, `neon`, `vueform`, and `zod` into module options.
- Source comments use WHAT/WHY phrasing where explaining framework or compatibility behavior.
- TypeScript module declarations augment `nuxt/schema` with `IgnisOptions` and public runtime config types.
- Vitest unit and e2e suites use workspace package scripts and the shared core test configuration.
- Demo directories use a numbered feature layout, and demo tests use matching numbered e2e files.
- ESLint is configured through Nuxt ESLint; custom rules allow a four-line maximum for Vue attributes and the `} else {` brace style.
- pnpm workspace dependencies use the root catalog and enforce lockfile/dependency trust rules.

## Quick Commands

| Action | Command |
| --- | --- |
| Install | `pnpm install` |
| Core development server | `pnpm --dir core dev` |
| Documentation development server | `pnpm --dir docs dev` |
| Core tests | `pnpm --dir core test` |
| Core unit tests | `pnpm --dir core test-unit` |
| Core e2e tests | `pnpm --dir core test-e2e` |
| Core build | `pnpm --dir core build` |
| Documentation build | `pnpm --dir docs build` |
| Lint workspace packages | `pnpm eslint-all` |
| Type-check all targets | `pnpm tsc-all` |
| Test all modules | `pnpm modules-test` |
| Test modules only | `node modules/ignis-modules-test.js --unit` |
| Prepare modules | `pnpm modules-prepare` |
| Test demos | `pnpm demos-test` |
| Prepare demos | `pnpm demos-prepare` |
