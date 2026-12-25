#!/usr/bin/env node

import { createIgnisFile } from './utils.js'

/**
 * CLI tool to create default `.vscode/settings.json` file.
 * The file will be created in the `.vscode` folder.
 * In the final build, it will override the baked-in default.
 *
 * Usage: `npx nuxt-ignix set-vscode` in target folder.
 */
export async function setVSCode() {
  await createIgnisFile('cli/bin/templates/vscode-settings.json.template', '.vscode/settings.json', 'Error creating VS Code settings file')
}
