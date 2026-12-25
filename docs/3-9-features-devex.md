# DevEx

For better developer experience, Nuxt Ignis offers following features:

## ESLint

<PackagesReference :packages="[{ name: '@nuxt/eslint', version: '1.17.0' }, { name: 'typescript', version: '6.0.3' }]" />

Nuxt Ignis utilizes `@nuxt/eslint` module for convenient [ESLint](https://eslint.org/) integration in your project. For [VS Code](https://code.visualstudio.com/), it is recommended to install the [ESLint extension](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) for even better integration including "linting on save" configuration.

To ensure correct functionality, `typescript` [must be included](https://eslint.nuxt.com/packages/module#quick-setup) as an explicit dependency.

`@nuxt/eslint` is a [default feature](/2-2-default-features.html) and it is **enabled** by default. To disable it, you can use following environment variable:

```dotenv [.env]
NUXT_PUBLIC_IGNIS_DEFAULT_ESLINT=false
```

Or equivalently in `nuxt.config.ts`:

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  extends: ['nuxt-ignis'],
  ignis: {
    default: { eslint: false },
  },
})
```

The default configuration in Nuxt Ignis' `nuxt.config.ts` is:

```ts [nuxt.config.ts]
// ...
  eslint: {
    config: {
      stylistic: true,
    },
  },
// ...
```

So the module is also checking for styling issues. [Prettier](https://prettier.io/) or other solution is **NOT** used.

### Usage notice

`@nuxt/eslint` module automatically generates ready-to-use `eslint.config.mjs` file in your project root directory, if not yet present. This file is scaffolded to include recommended Nuxt-related ESLint rules.

The template looks like this:

```js [eslint.config.mjs]
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  // your custom config here
)
```

As it inherits from generated Nuxt content, running `pnpm dev` for the first time is **REQUIRED** to make linting work in your projects.

### Default ESLint config file

Because Nuxt Ignis author is _opinionated_ about some of the default rules, there is also a config override available. To create Nuxt Ignis default instead of plain `@nuxt/eslint` version, you can use the CLI tool to [scaffold the default file](/3-12-features-cli.html#set-eslint) into your project.

The file introduces following changes from the default linting behavior:
- [`vue/max-attributes-per-line`](https://eslint.vuejs.org/rules/max-attributes-per-line) rule is set to allow up to 4 attributes per line and up to 3 attributes per line if more lines are used.
- [`vue/html-closing-bracket-newline`](https://eslint.vuejs.org/rules/html-closing-bracket-newline) rule is set to disallow new line before closing bracket of HTML tags.
- [`@stylistic/brace-style`](https://eslint.style/rules/brace-style) rule is set to enforce "one true brace style" (no new line before `else`).

## Logging

<PackagesReference :packages="[{ name: 'consola', version: '3.4.2' }, { name: 'date-fns', version: '4.4.0' }]" />

Use `NUXT_PUBLIC_IGNIS_CONFIG_LOG_LEVEL` (or `ignis.config.log.level` in `nuxt.config.ts`) to set level of log messages captured with `consola`. The default value is `info`.

Possible values are: `info`, `warn`, `error`, `debug`

Timestamps for logs are formatted using `date-fns` library, which is also available in target apps. You can invoke it like this:

```ts [your-code.ts]
import { format } from 'date-fns'

const formatString = 'yyyy-MM-dd HH:mm:ss'
const formattedDate = format(new Date(), formatString)
// sample output: 2025-08-01 11:12:13
```

**Note:** Formatting via `date-fns` is also exported as an util function [`ignisDate`](/3-11-features-built-ins.html#date-formatting).

## Error handling

By default, Nuxt Ignis registers global Vue [error](https://vuejs.org/api/application.html#app-config-errorhandler) and [warn](https://vuejs.org/api/application.html#app-config-warnhandler) handler to process errors and warnings in your app. The error/warn object is sent to `consola` error/warn function. Additional info provided by Vue is also captured in debug mode. Check the [implementation](https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/core/app/plugins/errorHandler.ts).

If you don't want to rely on the default behavior, you can disable those handlers by setting `NUXT_PUBLIC_IGNIS_CONFIG_NUXT_ERROR` to `false` (or `ignis.config.nuxt.error: false` in `nuxt.config.ts`).

## Testing

<PackagesReference :packages="[{ name: 'nuxt-spec', version: '0.4.3' }]" />

Nuxt Ignis embraces [Vitest](https://vitest.dev/) as its test runner library. More specifically, it uses proprietary **Nuxt Spec** package that provides a base layer for testing Nuxt modules and applications united under single dependency. With that you have out-of-the-box access to:

- [vitest](https://www.npmjs.com/package/vitest) **v5** as the fundamental testing framework
- [@vitest/browser](https://www.npmjs.com/package/@vitest/browser) as more advanced browser-native testing runner
- [@vitest/ui](https://www.npmjs.com/package/@vitest/ui) as graphic UI above the Vitest test runner
- [happy-dom](https://www.npmjs.com/package/happy-dom) as the headless browser runtime
- [playwright-core](https://www.npmjs.com/package/playwright-core) as the headless browser testing framework
- [@vue/test-utils](https://www.npmjs.com/package/@vue/test-utils) for testing Vue stuff
- [@nuxt/test-utils](https://www.npmjs.com/package/@nuxt/test-utils) for testing Nuxt stuff
- [@nuxt/hints](https://nuxt.com/modules/hints) for DevTools performance, hydration, and security tips

It also provides a couple of nice features like side-by-side screenshot comparator for more streamlined visual regression testing.

Nuxt Spec is currently an opinionated solution and one of the few features that are fully baked into Nuxt Ignis without an opt-out. I am sorry for that, but hopefully it will provide you enough options to test your apps in a meaningful and convenient way.

If you follow the [default installation](/1-4-installation.html#setup-steps), you will get following:

- default `vitest.config.ts` file created in your project root
- example test files created in `/test` folder
- shorthand commands for running tests in `package.json` scripts:
  - `test` to run the test suite once
  - `test-u` to run the test once and update snapshot files if they changed
  - `test-c` to run the test suite with coverage
  - `test-i` to run the test suite in interactive mode

Scaffolded `vitest.config.ts` is utilizing Nuxt Spec's way of merging your custom configuration with the defaults via `loadVitestConfig` helper function:

```ts
import { loadVitestConfig } from 'nuxt-spec/config'

export default loadVitestConfig({
  // your custom config here
})
```

**NOTE**: Based on the [Vitest documentation](https://main.vitest.dev/config/), it is possible to pass in **any configuration option** valid for [Vite](https://vite.dev/config/). Configuration related directly to Vitest must be passed under the `test` key.

Read more in the project [DOCUMENTATION](https://nuxt-spec.netlify.app/2-1-configuration.html).

### Configuring Nuxt Spec

- It is possible to opt-out from `@nuxt/hints` module inclusion by adding `hints: false` in your `nuxt.config.ts` or setting `NUXT_SPEC_HINTS_ENABLED=false` in your `.env` file.

## Nuxt Security

<PackagesReference :packages="[{ name: 'nuxt-security', version: '2.7.0' }]" />

Nuxt Ignis includes [`nuxt-security` module](https://nuxt-security.vercel.app/) by default to help you establish best security practices in your Nuxt application. It provides a set of security headers and other features to protect your app from common vulnerabilities.

The module is imported as-is with default configuration used. Its behavior can be altered by adjusting `security` option in `nuxt.config.ts` file in your target app. Refer to [the documentation](https://nuxt-security.vercel.app/getting-started/configuration) for available options.

You can disable module inclusion by setting the following environment variable:

```dotenv [.env]
NUXT_PUBLIC_IGNIS_DEFAULT_SECURITY=false
```

Or equivalently in `nuxt.config.ts`:

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  extends: ['nuxt-ignis'],
  ignis: {
    default: { security: false },
  },
})
```

## Vue Language Tools

<PackagesReference :packages="[{ name: 'vue-tsc', version: '3.3.14' }, { name: 'vue-component-meta', version: '3.3.14' }, { name: 'vue-component-type-helpers', version: '3.3.14' }]" />

Following packages are automatically made available:

- [vue-tsc](https://www.npmjs.com/package/vue-tsc) - CLI type checking tool for Vue that is aware of `.vue` files
- [vue-component-meta](https://www.npmjs.com/package/vue-component-meta) - a tool for extracting components metadata (i.e. exposed props, emits and slots)
- [vue-component-type-helpers](https://www.npmjs.com/package/vue-component-type-helpers) - a tool for extracting types from internal components' definition

As of now, this cannot be configured. But unless some of the functions from `vue-component-meta` are explicitly imported and used in your code, they'll be stripped at build time and won't affect the final bundle.

## CLI tools

<PackagesReference :packages="[{ name: 'nuxt-ignix', version: '0.0.2' }]" />

The separate `nuxt-ignix` package provides CLI tools to help you set up your project:

- `npx nuxt-ignix set-app-vue`: Copies Nuxt Ignis default `app.vue` file into target project to allow modifications.
- `npx nuxt-ignix set-css`: Copies Nuxt Ignis default CSS file into target project to allow modifications.
- `npx nuxt-ignix set-eslint`: Creates a new ESLint configuration file with Nuxt Ignis defaults.
- `npx nuxt-ignix set-netlify`: Creates a new `netlify.toml` configuration file for seamless deployment to Netlify.
- `npx nuxt-ignix set-vscode`: Creates a default `.vscode/settings.json` file with recommended VS Code settings.

The CLI uses the experimental [elrh-cosca](https://github.com/AloisSeckar/elrh-cosca) scaffolding library.

## cross-env

<PackagesReference :packages="[{ name: 'cross-env', version: '10.1.0' }]" />

Used internally for development to bridge differences between Windows and Unix-like OS.

The main use-case is to set `DEBUG` log level early enough to observe internal sub-modules initialization logs. This cannot be done via classic Nuxt `.env` configuration as this gets resolved later.
