# CLI

The separate [`nuxt-ignix`](https://www.npmjs.com/package/nuxt-ignix) package provides CLI commands for Nuxt Ignis without downloading the full layer to run the CLI.

The examples below run the package without installing it first. If it is installed in your project, use `pnpm nuxt-ignix <command>` instead.

Each command displays a header and footer with the CLI version.

## Quick-start

Nuxt Ignis provides a `one-command-to-set-them-all` way to set everything up in your project. It can be invoked as:

::: code-group
```sh [pnpm]
pnpx nuxt-ignix setup
```

```sh [npm]
npx nuxt-ignix setup
```

```sh [yarn]
yarn dlx nuxt-ignix setup
```

```sh [bun]
$ bunx nuxt-ignix setup
```

```sh [deno]
$ deno run --allow-run npm:npx nuxt-ignix setup
```
:::

First, the CLI tool will ask whether you want to do the setup automatically:

- If you choose `y`es, all actions will be subsequently performed automatically.
- If you choose `n`o, you will be guided through the setup step-by-step prompting every action.

If action associated with each step was already performed or the code snippet is already present in the target file, the tool will skip to next one. In case an error occurs, the script continues towards the next step. This allows you to fix the issue later and run the command again to finish everything.

All the setup steps are described in detail in the [installation guide](/1-4-installation.html#setup-steps).

## Code scaffolding

As a base [layer](https://nuxt.com/docs/getting-started/layers), Nuxt Ignis includes a number of built-ins that are automatically brought into your project just by extending from it. Since this might not always be exactly what you need and want, you are free to overwrite everything with your own files. However, sometimes you might just need a little tweak to the defaults and not a complete rewrite. To save you from digging into the source code and copy-pasting things into new files manually, there is a collection of CLI commands to scaffold the default files into your project so you can start editing them with little to no effort.

Currently, following options are available:

### set-app-vue

For adjusting the application main entrypoint and its behavior, you can scaffold the default `app/app.vue` file into your project using:

::: code-group
```sh [pnpm]
pnpx nuxt-ignix set-app-vue
```

```sh [npm]
npx nuxt-ignix set-app-vue
```

```sh [yarn]
yarn dlx nuxt-ignix set-app-vue
```

```sh [bun]
$ bunx nuxt-ignix set-app-vue
```

```sh [deno]
$ deno run --allow-run npm:npx nuxt-ignix set-app-vue
```
:::

The file will be created as `app/app.vue` and will be equal to the [Nuxt Ignis default](https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/core/app/app.vue).

### set-css

For adjusting the default CSS styling, you can scaffold the default `app/assets/css/ignis.css` file into your project using:

::: code-group
```sh [pnpm]
pnpx nuxt-ignix set-css
```

```sh [npm]
npx nuxt-ignix set-css
```

```sh [yarn]
yarn dlx nuxt-ignix set-css
```

```sh [bun]
$ bunx nuxt-ignix set-css
```

```sh [deno]
$ deno run --allow-run npm:npx nuxt-ignix set-css
```
:::

The file will be created as `app/assets/css/ignis.css` and will be equal to the [Nuxt Ignis default](https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/modules/01-default/src/runtime/css/ignis.css).

**NOTE:** If `NUXT_PUBLIC_IGNIS_DEFAULT_CSS` is set to `false` (or `ignis.default.css: false` in `nuxt.config.ts`), this file is **NOT** included in the project automatially. You either need to re-enable it or [set it manually](https://nuxt.com/docs/4.x/api/nuxt-config#css).

### set-eslint

For adjusting the ESLint configuration, you can scaffold the default `eslint.config.mjs` file into your project using:

::: code-group
```sh [pnpm]
pnpx nuxt-ignix set-eslint
```

```sh [npm]
npx nuxt-ignix set-eslint
```

```sh [yarn]
yarn dlx nuxt-ignix set-eslint
```

```sh [bun]
$ bunx nuxt-ignix set-eslint
```

```sh [deno]
$ deno run --allow-run npm:npx nuxt-ignix set-eslint
```
:::

The file will be created as `eslint.config.mjs` with [default contents](https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/cli/bin/templates/eslint.config.mjs.template).

### set-netlify

For easy deployment to [Netlify](https://www.netlify.com/), you can scaffold the default `netlify.toml` file into your project using:

::: code-group
```sh [pnpm]
pnpx nuxt-ignix set-netlify
```

```sh [npm]
npx nuxt-ignix set-netlify
```

```sh [yarn]
yarn dlx nuxt-ignix set-netlify
```

```sh [bun]
$ bunx nuxt-ignix set-netlify
```

```sh [deno]
$ deno run --allow-run npm:npx nuxt-ignix set-netlify
```
:::

The file will be created as `netlify.toml` in project root with [default contents](https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/cli/bin/templates/netlify.toml.template).

### set-vscode

To scaffold the recommended VS Code workspace settings for a Nuxt Ignis project, run:

::: code-group
```sh [pnpm]
pnpx nuxt-ignix set-vscode
```

```sh [npm]
npx nuxt-ignix set-vscode
```

```sh [yarn]
yarn dlx nuxt-ignix set-vscode
```

```sh [bun]
$ bunx nuxt-ignix set-vscode
```

```sh [deno]
$ deno run --allow-run npm:npx nuxt-ignix set-vscode
```
:::

The file will be created as `.vscode/settings.json` with [default contents](https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/cli/bin/templates/vscode-settings.json.template).
