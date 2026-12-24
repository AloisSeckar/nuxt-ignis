#!/usr/bin/env node

import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import {
  createFileFromWebTemplate, deletePath, getPackageManager, hasJsonKey,
  pathExists, promptUser, removeFromJsonFile, removeFromTextFile, showMessage,
  updateConfigFile, updateJsonFile, updateTextFile,
} from 'elrh-cosca'

const TARGET_VERSION = '0.6.2'

/**
 * CLI tool to setup Nuxt Ignis for a new project.
 *
 * Usage: `npx nuxt-ignis setup [true|false]` in target folder.
 *
 * The script will first ask whether to run in "auto" mode (no prompts, force = true) or "manual" mode (with prompts, force = false). If `autoRun = true` is passed, no prompt will be shown.
 *
 * The script will:
 *  1) add `nuxt-ignis` into `package.json` dependencies
 *  2) remove `nuxt`, `vue` and `vue-router` if present
 *  3) and `packageManager` setting (only if pnpm is used)
 *  4) create/update `pnpm-workspace.yaml` file (only if pnpm is used)
 *  5) add `extends: ['nuxt-ignis']` to `nuxt.config.ts` and remove compatibility date if present
 *  6) update `.gitignore` file
 *  7) replace default Nuxt `app/app.vue` with Nuxt Ignis default (if detected)
 *  8) create default `vitest.config.ts` and `.nuxtrc` file, add test-related scripts into `package.json` and create sample test files
 *  9) clear node_modules and lock file(s)
 * 10) run install command
 */
export async function nuxtIgnisSetup(autoRun = false) {
  // #216 - track caught setup failures and do not always return success
  let hasFailure = false
  const reportError = (message, error) => {
    console.error(`${message}:\n`, error.message)
    hasFailure = true
  }

  showMessage('NUXT IGNIS SETUP')
  showMessage('This CLI tool will help you include Nuxt Ignis in your project.')
  showMessage('Refer to the documentation for more information.', 2)

  const isAutoRun = autoRun || await promptUser('Do you want to set everything up automatically (no more prompts)?')
  showMessage('')

  const packageManager = getPackageManager()

  // 1 - add nuxt-ignis dependency to package.json
  try {
    await updateJsonFile('package.json', 'dependencies', { 'nuxt-ignis': TARGET_VERSION },
      isAutoRun, 'This will add \'nuxt-ignis\' dependency to your \'package.json\'. Proceed?')
  } catch (error) {
    reportError('Error adding \'nuxt-ignis\' dependency', error)
  }

  // 2 - remove now obsolete nuxt, vue and vue-router from package.json
  const removeDeps = isAutoRun || await promptUser('As \'nuxt-ignis\' provides \'nuxt\', \'vue\' and \'vue-router\' dependencies out of the box, do you want to remove them from your \'package.json\' to avoid duplications and possible version clashes?')
  if (removeDeps) {
    if (hasJsonKey('package.json', 'dependencies.nuxt')) {
      try {
        await removeFromJsonFile('package.json', 'dependencies.nuxt', true)
      } catch (error) {
        reportError('Error removing \'nuxt\' dependency', error)
      }
    }
    if (hasJsonKey('package.json', 'dependencies.vue')) {
      try {
        await removeFromJsonFile('package.json', 'dependencies.vue', true)
      } catch (error) {
        reportError('Error removing \'vue\' dependency', error)
      }
    }
    if (hasJsonKey('package.json', 'dependencies.vue-router')) {
      try {
        await removeFromJsonFile('package.json', 'dependencies.vue-router', true)
      } catch (error) {
        reportError('Error removing \'vue-router\' dependency', error)
      }
    }
    if (hasJsonKey('package.json', 'devDependencies.nuxt')) {
      try {
        await removeFromJsonFile('package.json', 'devDependencies.nuxt', true)
      } catch (error) {
        reportError('Error removing \'nuxt\' devDependency', error)
      }
    }
    if (hasJsonKey('package.json', 'devDependencies.vue')) {
      try {
        await removeFromJsonFile('package.json', 'devDependencies.vue', true)
      } catch (error) {
        reportError('Error removing \'vue\' devDependency', error)
      }
    }
    if (hasJsonKey('package.json', 'devDependencies.vue-router')) {
      try {
        await removeFromJsonFile('package.json', 'devDependencies.vue-router', true)
      } catch (error) {
        reportError('Error removing \'vue-router\' devDependency', error)
      }
    }
  }

  // 3 - adjust pnpm settings in package.json (only if pnpm is used)
  if (packageManager === 'pnpm') {
    const pnpmSettings = isAutoRun || await promptUser('This will add package manager definition in your \'package.json\'. Proceed?')
    if (pnpmSettings) {
      // set pnpm as package manager
      try {
        await updateJsonFile('package.json', 'packageManager', 'pnpm@12.26.0', true)
      } catch (error) {
        reportError('Error setting packageManager', error)
      }
    }
  }

  // 4 - pnpm-workspace.yaml file (only if pnpm is used)
  if (packageManager === 'pnpm') {
    try {
      if (pathExists('pnpm-workspace.yaml')) {
        await updateTextFile('pnpm-workspace.yaml', ['shamefully-hoist: true'], isAutoRun,
          'This will adjust \'pnpm-workspace.yaml\' file in your project. Continue?')
      } else {
        await createFileFromWebTemplate(`https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/${TARGET_VERSION}/core/bin/templates/pnpm-workspace.yaml.template`,
          'pnpm-workspace.yaml', isAutoRun, 'This will add \'pnpm-workspace.yaml\' file for your project. Continue?')
      }
    } catch (error) {
      reportError('Error setting \'pnpm-workspace.yaml\'', error)
    }
  }

  // 5 - adjust nuxt.config.ts
  try {
    // extend from nuxt-ignis layer
    await updateConfigFile('nuxt.config.ts', {
      extends: [
        'nuxt-ignis',
      ],
    }, isAutoRun, 'This will add \'nuxt-ignis\' module to your \'nuxt.config.ts\'. Continue?')

    // remove compatibility date if present
    await removeFromTextFile('nuxt.config.ts', 'compatibilityDate', isAutoRun, 'This will remove existing compatibility date from your \'nuxt.config.ts\'. Continue?')
  } catch (error) {
    reportError('Error adjusting \'nuxt.config.ts\'', error)
  }

  // 6 - .gitignore file
  try {
    await updateTextFile('.gitignore', [
      '',
      '# Nuxt Ignis files',
      '# configuration overview created upon Nuxt Ignis start',
      '_ignis-config.json',
      '_nuxt-config.json',
    ], isAutoRun, 'This will add Nuxt Ignis-related entries into your \'.gitignore\'. Continue?')
  } catch (error) {
    reportError('Error updating .gitignore file', error)
  }

  // 7 - replace default Nuxt app.vue with Nuxt Ignis default
  if (pathExists('app/app.vue')) {
    let appVueContent = ''
    try {
      appVueContent = readFileSync('app/app.vue', 'utf-8')
    } catch (error) {
      reportError('Failed to read existing \'app/app.vue\'', error)
    }
    if (appVueContent.includes('<NuxtWelcome />')) {
      const replaceAppVue = isAutoRun || await promptUser('Default Nuxt \'app/app.vue\' detected. This will replace it with Nuxt Ignis default. Continue?')
      if (replaceAppVue) {
        try {
          await createFileFromWebTemplate(`https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/${TARGET_VERSION}/core/app/app.vue`, 'app/app.vue', true)
        } catch (error) {
          reportError('Error replacing \'app/app.vue\'', error)
        }
      }
    }
  }

  // 8 - nuxt-spec related setup
  const setupNuxtSpec = isAutoRun || await promptUser('Nuxt Ignis comes with support for testing. Do you want to set up the default test settings now?')
  if (setupNuxtSpec) {
    // create vitest.config.ts
    try {
      await createFileFromWebTemplate('https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/config/templates/vitest.config.ts.template',
        'vitest.config.ts', true, 'This will create a new \'vitest.config.ts\' file for your project. Continue?')
    } catch (error) {
      reportError('Error setting up \'vitest.config.ts\'', error)
    }

    // create .nuxtrc to prevent @nuxt/test-utils setup from running automatically on first start
    if (!pathExists('.nuxtrc')) {
      try {
        await createFileFromWebTemplate(`https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/${TARGET_VERSION}/core/bin/templates/nuxtrc.template`, '.nuxtrc', isAutoRun, 'This will create a \'.nuxtrc\' file to prevent @nuxt/test-utils setup from running automatically when dev server starts. Continue?')
      } catch (error) {
        reportError('Error creating \'.nuxtrc\'', error)
      }
    }

    // add scripts for running tests into package.json
    try {
      await updateJsonFile('package.json', 'scripts', {
        'test': 'vitest run',
        'test-u': 'vitest run -u',
        'test-i': 'vitest',
      }, true, 'This will adjust the test-related commands in your \'package.json\'. Continue?')
    } catch (error) {
      reportError('Error adjusting scripts in \'package.json\'', error)
    }

    // create sample test files
    const createSampleTests = isAutoRun || await promptUser('Do you want to create sample tests in \'/test\' folder?')
    if (createSampleTests) {
      try {
        await createFileFromWebTemplate('https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/test/browser/vitest-browser.test.ts',
          'test/browser/vitest-browser.test.ts', true)
      } catch (error) {
        reportError('Error setting up \'vitest-browser.test.ts\'', error)
      }
      try {
        await createFileFromWebTemplate('https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/test/e2e/nuxt-e2e.test.ts',
          'test/e2e/nuxt-e2e.test.ts', true)
      } catch (error) {
        reportError('Error setting up \'nuxt-e2e.test.ts\'', error)
      }
      try {
        await createFileFromWebTemplate('https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/test/e2e/nuxt-visual.test.ts',
          'test/e2e/nuxt-visual.test.ts', true)
      } catch (error) {
        reportError('Error setting up \'nuxt-visual.test.ts\'', error)
      }
      try {
        await createFileFromWebTemplate('https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/test/nuxt/nuxt-unit.test.ts',
          'test/nuxt/nuxt-unit.test.ts', true)
      } catch (error) {
        reportError('Error setting up \'nuxt-unit.test.ts\'', error)
      }
      try {
        await createFileFromWebTemplate('https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/test/unit/vitest-unit.test.ts',
          'test/unit/vitest-unit.test.ts', true)
      } catch (error) {
        reportError('Error setting up \'vitest-unit.test.ts\'', error)
      }
    }
  }

  // 9 - clear node_modules and lock file(s)
  const prepareForReinstall = isAutoRun || await promptUser('Dependencies should be re-installed now. Do you want to remove node_modules and the lock file?')
  if (prepareForReinstall) {
    if (pathExists('node_modules')) {
      try {
        await deletePath('node_modules', true)
      } catch (error) {
        reportError('Error deleting \'node_modules\'', error)
      }
    }
    if (pathExists('package-lock.json')) {
      try {
        await deletePath('package-lock.json', true)
      } catch (error) {
        reportError('Error deleting \'package-lock.json\'', error)
      }
    }
    if (pathExists('pnpm-lock.yaml')) {
      try {
        await deletePath('pnpm-lock.yaml', true)
      } catch (error) {
        reportError('Error deleting \'pnpm-lock.yaml\'', error)
      }
    }
    if (pathExists('yarn.lock')) {
      try {
        await deletePath('yarn.lock', true)
      } catch (error) {
        reportError('Error deleting \'yarn.lock\'', error)
      }
    }
    if (pathExists('bun.lockb')) {
      try {
        await deletePath('bun.lockb', true)
      } catch (error) {
        reportError('Error deleting \'bun.lockb\'', error)
      }
    }
    if (pathExists('deno.lock')) {
      try {
        await deletePath('deno.lock', true)
      } catch (error) {
        reportError('Error deleting \'deno.lock\'', error)
      }
    }
  }

  // 10 - run install command
  const runInstall = isAutoRun || await promptUser(`Fresh \`${packageManager} install\` is required. Do you want to run it now?`)
  if (runInstall) {
    try {
      showMessage(`Running \`${packageManager} install\`...`)
      execSync(`${packageManager} install`, { stdio: 'inherit' })
    } catch (error) {
      reportError(`Error running \`${packageManager} install\``, error)
    }
  }

  if (hasFailure) {
    throw new Error('Nuxt Ignis setup completed with errors.')
  }

  // inform user
  showMessage('')
  showMessage('NUXT IGNIS SETUP COMPLETE', 2)
  if (!runInstall) {
    showMessage(`Proceed with \`${packageManager} install\` to get started.`)
  }
}
