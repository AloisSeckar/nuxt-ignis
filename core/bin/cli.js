#!/usr/bin/env node

import { getPackageManager } from 'elrh-cosca'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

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

// execute actions based on first param
// additional params might be passed into the called functions
export async function runCLI(args = process.argv.slice(2)) {
  let status = 0
  try {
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
        console.warn(`Usage: \`${getCmd()} nuxt-ignis setup|set-css|set-eslint|set-app-vue|set-netlify|set-vscode [true|false]\``)
        status = 1
    }
  } catch (error) {
    console.error('Unexpected Nuxt Ignis error:', error.message)
    status = 1
  }
  return status
}

// #216 - ensure that true/false values are correctly processed for auto-run setting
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

// only run when CLI script is directly invoked
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(await runCLI())
}
