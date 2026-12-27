# AgentCreed Journal

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file is an open journal for recording decisions made during conversations and lessons learned from troubles encountered during development and debugging. Use it as a reference to explain historical reasons and to avoid repeating the same mistakes. Journal entries are permanent and should not be deleted.

Group entries under `## YYYY-MM-DD` headings with the newest day at the top (immediately after this managed block). List items as unordered, unstructured bullet points (`- ...`). Keep each entry descriptive and short, not long prose.

<!-- ↑↑↑ agentcreed ↑↑↑ -->

## 2026-12-27

- The env unit snapshots were stale after unified integration values allowed booleans or object settings; update external snapshots together and verify all env tests pass.
- The maintainer approved widening the `mkdist@2.4.1` peer range to include `vue-sfc-transformer` 0.3, following unjs/mkdist#348; module builds were not run to verify compatibility.
- Implemented unified integration config that toggles as `boolean | { enabled: boolean }`, while preserving integration-specific object settings and existing boolean configuration.
- Keep the former module publisher's dev-version transitions in the new version-setting scripts, and update the installation example along with release links.

## 2026-12-26

- Run `nuxt prepare` in core before staging on a fresh runner; its prepublish tests need the generated TypeScript configuration before `nuxt build` runs.
- Use staged publishing for all three workflows; review and approve dependencies with 2FA on npmjs.com before installing them and staging core.
- Module publishing on a fresh runner needs `dev:prepare` before the `prepack` build, which otherwise fails on the missing `.nuxt/tsconfig.json`.
- Inline publishing setup in the three workflows to avoid a separate local action; the maintainer approved the duplication for this task.
- Publish committed package versions with separate manual GitHub workflows; update the catalog and lockfile and create matching Git tags manually.

## 2026-12-25

- For this CLI setup task, the maintainer approved Playwright's shared browser cache and updating the sample screenshot with Vitest `--update`.
- Keep CLI tests independent with their own Vitest configuration and run them separately from the core build.
- Prepare `ignix` independently before publication; connect the existing `nuxt-ignis` CLI and update public recommendations after the package exists in the registry.
- For this CLI migration, the maintainer approved the Nuxt Spec Windows approach: invoke fixed, validated package-manager commands through `cmd.exe`, while using shell-free execution elsewhere.
- Rename the standalone package to `nuxt-ignix` after npm rejects `ignix` as too similar to an existing package; keep `ignix` as the installed executable.
- Use `nuxt-ignix` as the installed executable too; the separate `ignix` shorthand adds confusion.
- Release the standalone CLI and update the core dependency alongside each Nuxt Ignis release because setup and template URLs target a specific layer version.
- Separate the executable from the importable CLI runner so package-manager symlinks cannot prevent direct execution; prepare 0.0.2 before updating the core dependency.
- Target the matching `nuxt-ignis` prerelease in CLI setup when preparing the `nuxt-ignix` dev release.

## 2026-12-24

- Environment booleans must be presence-aware: exact `true`/`false` values should override config, while missing values preserve existing or default values.
