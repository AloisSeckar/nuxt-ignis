# ARCHITECTURE.md

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file describes the project tech stack, structure and the coding conventions used. Rules for handling this file are defined in [AGENTS.md](./AGENTS.md).

<!-- ↑↑↑ agentcreed ↑↑↑ -->

## Project Analysis

## Overview

Nuxt Ignis is a pnpm workspace monorepo that distributes a configurable Nuxt layer under the `nuxt-ignis` package and a standalone `nuxt-ignix` CLI. It also publishes domain-specific `@nuxt-ignis/*` Nuxt modules and provides demo applications and VitePress documentation.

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

The workspace has these main package areas:

```text
core/
  published Nuxt layer
  feature orchestrator and environment/config bridge
        |
        +--> modules/01-default
        +--> modules/02-ui
        +--> modules/03-db
        +--> modules/04-forms
        +--> modules/05-validation
        +--> modules/06-content
        +--> modules/07-utils

cli/     --> standalone nuxt-ignix CLI package
demos/*  --> integration applications for the core and modules
docs/    --> VitePress documentation site
```

The core feature orchestrator in `core/modules/02-features.ts` reads `nuxt.config.ts` and `NUXT_PUBLIC_IGNIS_*` environment variables, resolves presets and active modules, and registers enabled `@nuxt-ignis/*` submodules. `core/modules/01-config.ts` applies HTML, Nuxt, logging, and warning defaults to runtime config.

The standalone CLI lives in `cli/` and is published as `nuxt-ignix`. Its executable calls an importable runner. The `nuxt-ignis` package depends on it and forwards its executable to the same CLI making invocation of `pnpx nuxt-ignis <command>` (or the equivalent for another package manager) possible, but it downloads the full layer package. CLI setup and template URLs target the Nuxt Ignis release specified by `IGNIS_VERSION` in `cli/bin/utils.js`, which is derived from the CLI package version; scaffold commands share the download and error-reporting helper in the same file. Publish the matching layer and Git tag before using the CLI, then update the core dependency after publishing the CLI. CLI templates are stored under `cli/bin/templates/`.

### Publishing

GitHub Actions has manual workflows for the modules, CLI, and core. They stage committed package versions with npm trusted publishing through the `npm-publish` environment. Before dispatching them, commit a workspace lockfile that matches the manifests and catalog. Configure each npm package to trust its corresponding workflow and the `npm-publish` environment. Staged publishing is allowed by default; direct publishing permission is not needed.

Use `pnpm set-versions` to update all module and CLI package versions, or pass comma- or space-separated partial module names and `cli` to select packages. Use `--version <version>` to select a version and `--dev` for the next `-dev.N` version. Without `--dev`, an existing `-dev.N` version becomes its stable base; other versions receive a patch bump. The script only changes package manifests. Run `pnpm install` and commit the manifests and lockfile before staging.

Stage a single module or all modules with `publish-modules.yml`. It runs each selected module's `dev:prepare` before staging; the module's `prepack` hook builds it. Stage the CLI separately with `publish-cli.yml`. Select the `dev` or `latest` npm dist-tag for each run. Review and approve the staged dependencies on npmjs.com with 2FA. Once they are available, run `pnpm bump-deps` to update the catalog from the `latest` tags, or add `--dev` for the `dev` tags. It runs `pnpm install` from the workspace root.

Run `pnpm set-release`, optionally with `--version <version>` and `--dev`, to update the core version, documentation links and installation example, and run `pnpm install`. Its version transitions match `set-versions.js`. Commit the catalog, core manifest, documentation, and lockfile. Then run `publish-core.yml`; it checks that the catalog's CLI version matches the core version and that the core's internal dependencies exist on npm. It runs `nuxt prepare` in core to generate the TypeScript configuration before staging. The core's `prepublishOnly` hook runs its tests and build. Review and approve the staged core package separately.

Create the matching `v<version>` Git tag manually. The CLI's template commands cannot use a new version until that tag exists. Workflow success means the packages were staged, not published. Workflows do not approve staged packages, wait for publication, update versions, create tags, or commit changes. If staging several modules fails partway through, check npm for staged and published versions before retrying the remaining modules individually.

## Key Directories

- `cli/` - standalone CLI package and its [package readme](./cli/README.md).
- `cli/test/` - standalone CLI package tests.
- `core/` - published Nuxt layer, shared app shell, modules, and core tests.
- `core/app/` - default Nuxt app shell, components, composables, pages, plugins, and utilities.
- `core/modules/` - core config and feature orchestration modules plus activation, environment, preset, duplicate, and version helpers.
- `core/test/unit/` - unit tests for core feature resolution and configuration behavior.
- `core/test/e2e/` - end-to-end tests and baselines for demo applications.
- `modules/` - seven published optional feature modules, each with source, tests, and a playground.
- `demos/` - focused Nuxt applications showing default, UI, database, forms, validation, content, and utility configurations.
- `docs/` - VitePress documentation source and documentation tests.

## Entry Points

- Package entry: `core/nuxt.config.ts`
- Feature orchestrator: `core/modules/02-features.ts`
- Core configuration: `core/modules/01-config.ts`
- Standalone CLI: `cli/bin/cli.js`
- Standalone CLI runner: `cli/bin/runner.js`
- Standalone CLI setup command: `cli/bin/setup.js`
- CLI test runner: `cli/ignis-cli-test.js`
- CLI entrypoint from core layer: `core/bin/cli.js`
- Default application shell: `core/app/app.vue`
- Core unit tests: `core/test/unit/`
- Core e2e tests: `core/test/e2e/`
- Module sources: `modules/*/src/module.ts`
- Demo test runner: `demos/ignis-demos-test.js`
- Module test runner: `modules/ignis-modules-test.js`
- Cross-project type-check runner: `tsc-all.js`
- Documentation dev/build: `docs/package.json`

## Ignis Configuration Surfaces

An Ignis option must stay aligned across every configuration surface that participates in
its public API or resolution. When adding or changing an option, update and verify this list:

| Surface | Files and responsibilities |
| --- | --- |
| Public Nuxt config | `nuxt.config.ts` files and `ignis.*` values in demo applications; `NuxtConfig.ignis` accepts `Partial<IgnisOptions>` or `false` |
| Environment variables | `NUXT_PUBLIC_IGNIS_*` variables from `.env` or hosting environment; `core/.env.example` has no package defaults by policy |
| Option types | `core/modules/01-config.ts`, `core/modules/02-features.ts`, and `modules/*/src/module.ts`; add the option to `IgnisConfigOptions`, the relevant `Ignis*Options`, `IgnisOptions`, `IgnisPublicRuntimeConfig`, and `NuxtConfig.ignis` where applicable |
| Environment bridge | `core/modules/utils/env-apply.ts` maps environment variables into `IgnisOptions` and gives environment variables precedence over `nuxt.config.ts` values |
| Environment validation | `core/modules/utils/env-validate.ts` rejects object-node variables and validates boolean and enum values; keep forbidden-node lists and allowed-value lists synchronized |
| Preset resolution | `core/modules/utils/presets.ts` translates preset values into module option objects; `core/modules/utils/activation.ts` decides whether a domain module is active |
| Feature dispatch | `core/modules/02-features.ts` reads resolved options, activates submodules, applies duplicate warnings, and fills inactive runtime config sections |
| Core config application | `core/modules/01-config.ts` applies HTML, Nuxt, logging, and warning defaults and modifies Nuxt options or public runtime config |
| Module dependencies and setup | `modules/*/src/ignis*Setup.ts` owns defaults, dependency activation, Nuxt option changes, defu merges, and public runtime config injection; `modules/*/src/module.ts` exposes the matching types |
| Resolved runtime config | `useRuntimeConfig().public.ignis.*` mirrors the resolved option hierarchy; Nuxt receives it from the feature orchestrator and submodule setup functions |
| Diagnostics and output | `core/nuxt.config.ts` writes `public/_ignis-config.json` and `public/_nuxt-config.json` at the `ready` hook; `core/overview.ts` describes resolved modules and settings in console output |
| Documentation and examples | `docs/2-5-full-reference.md` lists the public option and default; feature/configuration docs under `docs/` and relevant `.env.example`/`nuxt.config.ts` files show it to users |
| Unit and integration coverage | `core/test/unit/env.test.ts`, `core/test/unit/presets.test.ts`, module setup/dependency tests under `modules/*/test/`, and demo e2e baselines verify resolution and behavior |

Configuration resolution order is:

1. Start with `ignis` values from `nuxt.config.ts`.
2. Validate `NUXT_PUBLIC_IGNIS_*` variables in `envValidate()`.
3. Apply environment variables over direct Nuxt config values in `envApply()`.
4. Resolve presets and active modules.
5. Inject resolved values into public runtime config and apply Nuxt-specific options.
6. Read the final state from `nuxt.options.ignis` and `useRuntimeConfig().public.ignis`.

## Conventions

- Environment settings use `NUXT_PUBLIC_IGNIS_<AREA>_<KEY>` names and override direct Nuxt configuration values.
- Integration settings accept `boolean` or an object with mandatory `enabled: boolean`.
- Runtime feature state is exposed under `useRuntimeConfig().public.ignis.*`.
- Core feature configuration is merged and defaulted with `defu`-style option handling and explicit activation checks.
- Optional feature modules are split into named domains and activated independently.
- Presets translate shorthand values such as `nuxt-ui`, `neon`, `vueform`, and `zod` into module options.
- Source comments use WHAT/WHY phrasing where explaining framework or compatibility behavior.
- TypeScript module declarations augment `nuxt/schema` with `IgnisOptions` and public runtime config types.
- Vitest unit and e2e suites use workspace package scripts. Core suites use the shared core test configuration; CLI tests use their own configuration.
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
| CLI tests | `pnpm cli-test` |
| Core build | `pnpm --dir core build` |
| Documentation build | `pnpm --dir docs build` |
| Lint workspace packages | `pnpm eslint-all` |
| Type-check all targets | `pnpm tsc-all` |
| Test all modules | `pnpm modules-test` |
| Test modules only | `node modules/ignis-modules-test.js --unit` |
| Prepare modules | `pnpm modules-prepare` |
| Test demos | `pnpm demos-test` |
| Prepare demos | `pnpm demos-prepare` |
