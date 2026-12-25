# Contributing Guide

<p style="color: gold">NOTE: This guide (except "Testing") was auto-generated and sooner or later it should be improved by the human contributors.</p>

Thank you for your interest in contributing to our project! We welcome contributions from the community and appreciate your help in making our project better.

## How to Contribute

1. **Report Bugs**: If you find a bug, please open an issue on our GitHub repository. Include as much detail as possible, including steps to reproduce the issue.

2. **Suggest Features**: We love to hear your ideas for new features! Please open an issue to discuss your suggestion before implementing it.

3. **Submit Pull Requests**: If you want to contribute code, please fork the repository and create a new branch for your feature or bug fix. Once you're ready, submit a pull request for review.

## Development Setup

<p style="color: gold">TODO instructions</p>

Necessary prerequisite is to have Node.js installed on your machine. At least `v22.13.0` is required, but we recommend using the latest LTS version.

Recommended IDE is [Visual Studio Code](https://code.visualstudio.com/).

Recommended package manager is [pnpm](https://pnpm.io/) (version `12.26.0` is used across the project).

## Package Management

We use `pnpm` as our package manager with monorepo support with `pnpm-workspace.yaml` file located in the repository root.

Following settings are applied:

```yaml [pnpm-workspace.yaml]
# https://pnpm.io/settings#packages
# subfolders where those monorepo settings apply
packages:
  - cli
  - core
  - demos/*
  - docs
  - modules/*

# https://pnpm.io/settings/node-modules#shamefullyhoist
# https://pnpm.io/settings/node-modules#nodelinker
# for end-users of Nuxt Ignis `shamefullyHoist: true` should be enough
# but because of the monorepo design and some linking issues with pnpm symlinks,
# the project itself must physically hoist all dependencies into root /node_modules
nodeLinker: hoisted

# https://pnpm.io/settings/peer-dependencies#peerdependencyrules
# pnpm notoriously warns about some dependency issues that are actually not a problem
# in current Nuxt Ignis setup - thus we are ignoring them to avoid noise 
peerDependencyRules:
  # see https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/pnpm-workspace.yaml for current values

# https://pnpm.io/catalogs#defining-catalogs
# global version definition for all the dependencies
catalog:
  # see https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/pnpm-workspace.yaml for current values

# https://pnpm.io/settings/dependency-resolution#trustpolicy
# packages cannot change from trusted to untrusted
trustPolicy: no-downgrade

# https://pnpm.io/settings/dependency-resolution#minimumreleaseage
# new packages cannot be installed earlier than three days after release
minimumReleaseAge: 4320
# trusted and verified packages may be excluded using following list
minimumReleaseAgeExclude:
  # - package-name
  # all internal @nuxt-ignis/* packages are excluded to allow new development
  # see https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/pnpm-workspace.yaml for current values

# https://pnpm.io/settings/build#allowbuilds
# pnpm naturally blocks all post-install scripts
# some are required for development, others are not relevant
allowBuilds:
  # allows node-gyp build of associated native binaries from local sources
  # kept enabled because 'sharp' is a runtime dependency
  sharp: true
  # provides fallback repair of platform-specific Rust native engine
  # kept enabled because it can actively detect and fix problems on some platforms
  unrs-resolver: true
  # allows node-gyp build of associated native binaries from local sources
  # disabled because it would require an explicit opt-in
  '@parcel/watcher': false
  # provides fallback download of platform-specific Rust native engine
  # disabled because the required dependency is already resolved by pnpm install
  '@tailwindcss/oxide': false
  # optimization for CLI usage of 'esbuild'
  # disabled because its runtime resolves native binaries itself
  esbuild: false
  # compatibility feature for Vue 2 and Vue 3
  # disabled because project is Vue 3 only
  vue-demi: false

# https://pnpm.io/settings/dependency-resolution#overrides
# specific package versions (mostly temporary because known vulnerabilities)
overrides:
  # - package-name
  # see https://github.com/AloisSeckar/nuxt-ignis/blob/v0.7.0-dev.1/pnpm-workspace.yaml for current values

# https://pnpm.io/settings/build#verifydepsbeforerun
# check and throw error if node_modules need to be updated
verifyDepsBeforeRun: error

# https://pnpm.io/cli/publish#--no-git-checks
# allow iterating over sub-module versions without commit being enforced
# before the feature is finally settled
gitChecks: false

# https://pnpm.io/settings/build#permissions
permissions:
  # Nuxt Ignis does not allow Nuxt SEO `SKILL.md` to be auto-installed
  '@nuxtjs/seo':
    skills: false

```

## Testing

Nuxt Ignis ships with proprietary [Nuxt Spec](https://github.com/AloisSeckar/nuxt-spec) package that provides a Vitest-based layer for testing Nuxt modules and applications united under single dependency. See [Testing section](/3-9-features-devex.html#testing) in DevEx features overview for more details.

### Test suite

To run the core test suite, use the following command from the repository root:

```[pnpm]
pnpm --dir core test
```

This runs the tests in `/core/test` using `vitest run`. CLI tests live separately in `/cli/test` and can be run with:

```[pnpm]
pnpm cli-test
```

The CLI tests are not part of the core build. Test files follow the `*.test.ts` naming convention.

Vitest snapshot files should be stored in the `/core/test/[test_file_name]` directory. If you need to create/update snapshot files, you can run:

```[pnpm]
pnpm --dir core test-u
```

Default behavior of the test suite is to run once and end. If you prefer, Vitest interactive mode is also available via:

```[pnpm]
pnpm --dir core test-i
```

### Demo applications

Inside `/demos` folder there is a growing collection of simple demo apps that can be used for evaluating and testing Nuxt Ignis features.

Unlike real applications that extend `nuxt-ignis` layer from an NPM package, those demos follow the mono-repo pattern with:

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  extends: [
    '../../core',
  ]
})
```

This allows us to immediately test new changes without the need to publish them first as a new version of `nuxt-ignis` NPM package.

Technically, the apps only require a direct dependency on `nuxt` itself.

We are adding `@nuxt/eslint` and `typescript` dependencies as well to allow lint checks and updates on save via VS Code [`ESLint` extension](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint). The required eslint configuration is defined inside `/.vscode/settings.json` file and should be thus automatically applied when you open Nuxt Ignis in VS Code.

For demo apps we are deliberately **not committing** `pnpm-lock.yaml` and `eslint.config.mjs` to reduce Git repository size. The files will be auto-generated when you run `pnpm install` and `pnpm dev` for the first time. Linting won't work until `eslint.config.mjs` exists.

## License

By contributing to this project, you agree that your contributions will be licensed under the [MIT License](https://github.com/AloisSeckar/nuxt-ignis/blob/main/LICENSE).
