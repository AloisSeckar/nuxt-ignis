#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import {
  createFileFromWebTemplate, deletePath, getPackageManager, hasJsonKey,
  pathExists, promptUser, removeFromJsonFile, removeFromTextFile, showError, showMessage,
  updateConfigFile, updateJsonFile, updateTextFile,
} from 'elrh-cosca'
import { getErrorDetails, IGNIS_VERSION } from './utils.js'

/**
 * CLI tool to setup Nuxt Ignis for a new project.
 *
 * Usage: `npx nuxt-ignix setup [true|false]` in target folder.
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
 * 11) generate Nuxt types and auto-imports
 * 12) install Playwright browsers and generate sample reference screenshots
 */
export async function nuxtIgnisSetup(autoRun = false) {
  // #216 - track caught setup failures and do not always return success
  let hasFailure = false

  /**
   * Error reporting helper making sure any error encountered during setup
   * is displayed and flagged.
   *
   * @param {string} message Explanation to be displayed to user.
   * @param {unknown} error The caught error object itself.
   */
  const reportError = (message, error) => {
    showError(`${message}: ${String(getErrorDetails(error))}`)
    hasFailure = true
  }

  showMessage('NUXT IGNIS SETUP')
  showMessage('This CLI tool will help you include Nuxt Ignis in your project.')
  showMessage({ message: 'Refer to the documentation for more information.', linesBefore: 2 })

  const isAutoRun = autoRun || await promptUser('Do you want to set everything up automatically (no more prompts)?')
  showMessage('')

  const packageManager = getPackageManager()
  let browserTestCreated = false

  // 1 - add nuxt-ignis dependency to package.json
  try {
    await updateJsonFile({
      targetPath: 'package.json',
      jsonKey: 'dependencies',
      patch: { 'nuxt-ignis': IGNIS_VERSION },
      force: isAutoRun,
      prompt: 'This will add \'nuxt-ignis\' dependency to your \'package.json\'. Proceed?',
    })
  } catch (error) {
    reportError('Error adding \'nuxt-ignis\' dependency', error)
  }

  // 2 - remove now obsolete nuxt, vue and vue-router from package.json
  const removeDeps = isAutoRun || await promptUser('As \'nuxt-ignis\' provides \'nuxt\', \'vue\' and \'vue-router\' dependencies out of the box, do you want to remove them from your \'package.json\' to avoid duplications and possible version clashes?')
  if (removeDeps) {
    for (const section of ['dependencies', 'devDependencies']) {
      for (const name of ['nuxt', 'vue', 'vue-router']) {
        const jsonKey = `${section}.${name}`
        if (hasJsonKey({ targetPath: 'package.json', jsonKey })) {
          try {
            await removeFromJsonFile({ targetPath: 'package.json', jsonKey, force: true })
          } catch (error) {
            reportError(`Error removing '${name}' ${section === 'dependencies' ? 'dependency' : 'devDependency'}`, error)
          }
        }
      }
    }
  }

  // 3 - adjust pnpm settings in package.json (only if pnpm is used)
  if (packageManager === 'pnpm') {
    const pnpmSettings = isAutoRun || await promptUser('This will add package manager definition in your \'package.json\'. Proceed?')
    if (pnpmSettings) {
      // set pnpm as package manager
      try {
        await updateJsonFile({ targetPath: 'package.json', jsonKey: 'packageManager', patch: 'pnpm@12.26.0', force: true })
      } catch (error) {
        reportError('Error setting packageManager', error)
      }
    }
  }

  // 4 - pnpm-workspace.yaml file (only if pnpm is used)
  if (packageManager === 'pnpm') {
    try {
      if (pathExists({ targetPath: 'pnpm-workspace.yaml' })) {
        await updateTextFile({
          targetPath: 'pnpm-workspace.yaml',
          rowsToAdd: ['shamefullyHoist: true'],
          force: isAutoRun,
          prompt: 'This will adjust \'pnpm-workspace.yaml\' file in your project. Continue?',
        })
      } else {
        await createFileFromWebTemplate({
          url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${IGNIS_VERSION}/cli/bin/templates/pnpm-workspace.yaml.template`,
          targetPath: 'pnpm-workspace.yaml',
          force: isAutoRun,
          prompt: 'This will add \'pnpm-workspace.yaml\' file for your project. Continue?',
        })
      }
    } catch (error) {
      reportError('Error setting \'pnpm-workspace.yaml\'', error)
    }
  }

  // 5 - adjust nuxt.config.ts
  try {
    // extend from nuxt-ignis layer
    await updateConfigFile({
      targetPath: 'nuxt.config.ts',
      newConfig: { extends: ['nuxt-ignis'] },
      force: isAutoRun,
      prompt: 'This will add \'nuxt-ignis\' module to your \'nuxt.config.ts\'. Continue?',
    })

    // remove compatibility date if present
    await removeFromTextFile({
      targetPath: 'nuxt.config.ts',
      searchText: 'compatibilityDate',
      force: isAutoRun,
      prompt: 'This will remove existing compatibility date from your \'nuxt.config.ts\'. Continue?',
    })
  } catch (error) {
    reportError('Error adjusting \'nuxt.config.ts\'', error)
  }

  // 6 - .gitignore file
  try {
    await updateTextFile({
      targetPath: '.gitignore',
      rowsToAdd: [
        '',
        '# Nuxt Ignis files',
        '# configuration overview created upon Nuxt Ignis start',
        '_ignis-config.json',
        '_nuxt-config.json',
        '',
        '# Nuxt Spec files',
        '# vitest output folder',
        '.vitest',
        '# vitest coverage output folder',
        'coverage',
        '# nuxt-spec screenshots folder',
        '__current__',
        '# nuxt-spec HTML test reports folder',
        '__reports__',
      ],
      createMissing: true,
      allowDuplicates: true,
      force: isAutoRun,
      prompt: 'This will add Nuxt Ignis-related entries into your \'.gitignore\'. Continue?',
    })
  } catch (error) {
    reportError('Error updating .gitignore file', error)
  }

  // 7 - replace default Nuxt app.vue with Nuxt Ignis default
  if (pathExists({ targetPath: 'app/app.vue' })) {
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
          await createFileFromWebTemplate({
            url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${IGNIS_VERSION}/core/app/app.vue`,
            targetPath: 'app/app.vue',
            force: true,
          })
        } catch (error) {
          reportError('Error replacing \'app/app.vue\'', error)
        }
      }
    }
  }

  // 8 - nuxt-spec related setup
  const setupNuxtSpec = isAutoRun || await promptUser('Nuxt Ignis comes with support for testing. Do you want to set up the default test settings now?')
  if (setupNuxtSpec) {
    // The test setup prompt approves these configuration changes.
    // create vitest.config.ts
    try {
      await createFileFromWebTemplate({
        url: 'https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/config/templates/vitest.config.ts.template',
        targetPath: 'vitest.config.ts',
        force: true,
        prompt: 'This will create a new \'vitest.config.ts\' file for your project. Continue?',
      })
    } catch (error) {
      reportError('Error setting up \'vitest.config.ts\'', error)
    }

    // create .nuxtrc to prevent @nuxt/test-utils setup from running automatically on first start
    if (!pathExists({ targetPath: '.nuxtrc' })) {
      try {
        await createFileFromWebTemplate({
          url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${IGNIS_VERSION}/cli/bin/templates/nuxtrc.template`,
          targetPath: '.nuxtrc',
          force: true, // user gives bulk agreement on line 187
          prompt: 'This will create a \'.nuxtrc\' file to prevent @nuxt/test-utils setup from running automatically when dev server starts. Continue?',
        })
      } catch (error) {
        reportError('Error creating \'.nuxtrc\'', error)
      }
    }

    // add scripts for running tests into package.json
    try {
      await updateJsonFile({
        targetPath: 'package.json',
        jsonKey: 'scripts',
        patch: { 'test': 'vitest run', 'test-u': 'vitest run -u', 'test-c': 'vitest run --coverage', 'test-i': 'vitest' },
        force: true, // user gives bulk agreement on line 187
        prompt: 'This will adjust the test-related commands in your \'package.json\'. Continue?',
      })
    } catch (error) {
      reportError('Error adjusting scripts in \'package.json\'', error)
    }

    // create sample test files
    const createSampleTests = isAutoRun || await promptUser('Do you want to create sample tests in \'/test\' folder?')
    if (createSampleTests) {
      for (const path of ['browser/vitest-browser.test.ts', 'e2e/nuxt-e2e.test.ts', 'e2e/nuxt-visual.test.ts', 'e2e/__baseline__/wrong.png', 'nuxt/nuxt-unit.test.ts', 'unit/vitest-unit.test.ts']) {
        try {
          await createFileFromWebTemplate({
            url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/test/${path}`,
            targetPath: `test/${path}`,
            force: true,
          })
          if (path === 'browser/vitest-browser.test.ts') {
            browserTestCreated = true
          }
        } catch (error) {
          reportError(`Error setting up '${path.split('/').pop()}'`, error)
        }
      }
    }
  }

  // 9 - clear node_modules and lock file(s)
  const prepareForReinstall = isAutoRun || await promptUser('Dependencies should be re-installed now. Do you want to remove node_modules and the lock file?')
  if (prepareForReinstall) {
    for (const targetPath of ['node_modules', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb', 'deno.lock']) {
      if (pathExists({ targetPath })) {
        try {
          await deletePath({ targetPath, force: true })
        } catch (error) {
          reportError(`Error deleting '${targetPath}'`, error)
        }
      }
    }
  }

  // 10 - run install command
  const runInstall = isAutoRun || await promptUser(`Fresh \`${packageManager} install\` is required. Do you want to run it now?`)
  let installSucceeded = false
  if (runInstall) {
    try {
      showMessage(`Running \`${packageManager} install\`...`)
      runCommand(packageManager, ['install'])
      installSucceeded = true
    } catch (error) {
      reportError(`Error running \`${packageManager} install\``, error)
    }
  }

  // 11 - generate Nuxt types and auto-imports
  const runPrepare = isAutoRun || await promptUser('Nuxt will need to generate types and auto-imports. Do you want to run `nuxt prepare` command now?')
  if (runPrepare) {
    try {
      showMessage('Running `nuxt prepare`...')
      runTool(packageManager, 'nuxt', ['prepare'])
    } catch (error) {
      reportError('Error running Nuxt prepare', error)
    }
  }

  // 12 - install Playwright browsers and generate sample reference screenshots
  const runPlaywrightInstall = isAutoRun || await promptUser('E2E tests with Nuxt Spec will require Playwright browsers. Do you want to install Playwright browsers and prepare sample test baselines?')
  let playwrightInstalled = false
  if (runPlaywrightInstall) {
    try {
      showMessage('Installing Playwright browsers...')
      runTool(packageManager, 'playwright', ['install'])
      playwrightInstalled = true
    } catch (error) {
      reportError('Error installing Playwright browsers', error)
    }
  }

  if (!hasFailure && browserTestCreated && installSucceeded && playwrightInstalled) {
    try {
      showMessage('Generating sample test baselines...')
      runTool(packageManager, 'vitest', ['run', 'test/browser/vitest-browser.test.ts', '--update'])
    } catch (error) {
      reportError('Error generating the sample browser screenshot', error)
    }
  }

  if (hasFailure) {
    throw new Error('Nuxt Ignis setup completed with errors.')
  }

  // inform user
  showMessage('')
  showMessage({ message: 'NUXT IGNIS SETUP COMPLETE', linesBefore: 2 })
  if (!runInstall) {
    showMessage(`Proceed with \`${packageManager} install\` to get started.`)
  }
  if (!runPrepare) {
    showMessage('Run Nuxt prepare to generate types and auto-imports.')
  }
  if (!runPlaywrightInstall) {
    showMessage('Install Playwright browsers before running browser or end-to-end tests.')
  }
}

/**
 * @param {string} packageManager
 * @param {string} tool
 * @param {string[]} args
 */
function runTool(packageManager, tool, args) {
  switch (packageManager) {
    case 'npm':
      return runCommand(packageManager, ['exec', '--no', '--', tool, ...args])
    case 'pnpm':
    case 'yarn':
      return runCommand(packageManager, ['exec', tool, ...args])
    case 'bun':
      return runCommand(packageManager, ['run', tool, ...args])
    case 'deno':
      return runCommand(packageManager, ['run', '--cached-only', '-A', `npm:${tool}`, ...args])
    default:
      throw new Error(`Unsupported package manager: ${packageManager}`)
  }
}

/**
 * @param {string} packageManager
 * @param {string[]} args
 */
function runCommand(packageManager, args) {
  if (!['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(packageManager)) {
    throw new Error(`Unsupported package manager: ${packageManager}`)
  }
  if (process.platform === 'win32') {
    if (![packageManager, ...args].every(token => /^[\w@.\-:/=]+$/.test(token))) {
      throw new Error('Refusing to run a command with unsafe arguments.')
    }
    execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', packageManager, ...args], { stdio: 'inherit' })
  } else {
    execFileSync(packageManager, args, { stdio: 'inherit' })
  }
}
