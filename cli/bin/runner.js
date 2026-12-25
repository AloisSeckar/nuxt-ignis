import { getPackageManager, showDebug, showError, showMessage, showWarning } from 'elrh-cosca'
import { getErrorDetails, IGNIS_VERSION } from './utils.js'

/**
 * CLI tool to scaffold necessary adjustments in project folder.
 *
 * Supported commands:
 * `setup` - setup Nuxt Ignis in current folder
 * `set-app-vue` - scaffolds default app/app.vue file to allow editing it
 * `set-css` - scaffolds default CSS file to allow editing it
 * `set-eslint` - scaffolds default ESLint config file to allow editing it
 * `set-netlify` - scaffolds default netlify.toml file to allow editing it
 * `set-vscode` - scaffolds default .vscode/settings.json file to allow editing it
 *
 * Second parameter for `setup` might be a boolean to indicate auto mode
 * (no prompts, force = true) or manual mode (with prompts, force = false).
 */

/**
 * Run a CLI command using the supplied arguments and return its exit status.
 * @param {string[]} args - Command and options.
 * @returns {Promise<number>} Exit status.
 */
export async function runCLI(args = process.argv.slice(2)) {
  let status = 0
  try {
    showMessage({ message: '========================================', color: 'yellow' })
    showMessage({ message: `NUXT IGNIS CLI v${IGNIS_VERSION}`, color: 'magenta', linesBefore: 0 })

    switch (args[0]) {
      case 'setup':
        await (await import('./setup.js')).nuxtIgnisSetup(parseAutoRunArg(args[1]))
        break
      case 'set-app-vue':
        await (await import('./set-app-vue.js')).setAppVue()
        break
      case 'set-css':
        await (await import('./set-css.js')).setCSS()
        break
      case 'set-eslint':
        await (await import('./set-eslint.js')).setESLint()
        break
      case 'set-netlify':
        await (await import('./set-netlify.js')).setNetlify()
        break
      case 'set-vscode':
        await (await import('./set-vscode.js')).setVSCode()
        break
      default:
        showWarning(`[Nuxt Ignis] Usage: \`${getCmd()} nuxt-ignix setup|set-css|set-eslint|set-app-vue|set-netlify|set-vscode [true|false]\``)
        status = 1
    }
  } catch (error) {
    showError(`[Nuxt Ignis] CLI failed: ${String(getErrorDetails(error))}`)
    if (error instanceof Error && error.stack) {
      showDebug({ message: error.stack, linesBefore: 0 })
    }
    status = 1
  } finally {
    showMessage({ message: `NUXT IGNIS CLI v${IGNIS_VERSION} FINISHED`, color: 'magenta' })
    showMessage({ message: '========================================', color: 'yellow', linesBefore: 0 })
  }
  return status
}

/**
 * Parse the setup mode, or reject an invalid value.
 * @param {string | undefined} value - Requested setup mode.
 * @returns {boolean} Whether automatic setup is enabled.
 */
export function parseAutoRunArg(value) {
  if (value === undefined || value === 'false') return false
  if (value === 'true') return true
  throw new Error('The setup mode must be "true" or "false".')
}

// try detecting what package manager was used
// to give user apropriate usage hint
function getCmd() {
  const packageManager = getPackageManager()
  switch (packageManager) {
    case 'pnpm':
      return 'pnpx'
    case 'yarn':
      return 'yarn dlx'
    case 'bun':
      return 'bunx'
    case 'deno':
      return 'deno run --allow-run npm:npx'
    default:
      return 'npx'
  }
}
