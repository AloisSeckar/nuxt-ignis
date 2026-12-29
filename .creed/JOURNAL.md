# AgentCreed Journal

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file is an open journal with two purposes: explaining **why** non-obvious decisions were made and recording non-obvious **pitfalls** to avoid repeating. It is not meant for keeping changelogs, feature summaries, routine fixes or temporary task plans. Full inclusion rules are in `AGENTS.md`.

Journal entries are permanent and must not be deleted once settled.

Group entries under `## YYYY-MM-DD` headings with the newest day at the top (immediately after this managed block). List items as unordered bullet points (`- ...`), 1–2 short sentences focused on the reason or pitfall.

<!-- ↑↑↑ agentcreed ↑↑↑ -->

## 2026-12-27

- The maintainer approved widening the `mkdist@2.4.1` peer range to include `vue-sfc-transformer` 0.3, following unjs/mkdist#348; module builds were not run to verify compatibility.

## 2026-12-26

- Run `nuxt prepare` in core before staging on a fresh runner; its prepublish tests need the generated TypeScript configuration before `nuxt build` runs.
- Use staged publishing for all three workflows; review and approve dependencies with 2FA on npmjs.com before installing them and staging core.
- Module publishing on a fresh runner needs `dev:prepare` before the `prepack` build, which otherwise fails on the missing `.nuxt/tsconfig.json`.
- Inline publishing setup in the three workflows to avoid a separate local action; the maintainer approved the duplication for this task.

## 2026-12-25

- Keep CLI tests independent with their own Vitest configuration and run them separately from the core build.
- For this CLI migration, the maintainer approved the Nuxt Spec Windows approach: invoke fixed, validated package-manager commands through `cmd.exe`, while using shell-free execution elsewhere.
- Rename the standalone package to `nuxt-ignix` after npm rejects `ignix` as too similar to an existing package; keep `ignix` as the installed executable.
- Use `nuxt-ignix` as the installed executable too; the separate `ignix` shorthand adds confusion.
- Release the standalone CLI and update the core dependency alongside each Nuxt Ignis release because setup and template URLs target a specific layer version.
- Separate the executable from the importable CLI runner so package-manager symlinks cannot prevent direct execution; prepare 0.0.2 before updating the core dependency.

## 2026-12-24

- Environment booleans must be presence-aware: exact `true`/`false` values should override config, while missing values preserve existing or default values.
