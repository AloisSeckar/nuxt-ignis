#!/usr/bin/env node

import { createFileFromWebTemplate } from 'elrh-cosca'

/**
 * CLI tool to create default `.vscode/settings.json` file.
 * The file will be created in the `.vscode` folder.
 * In the final build, it will override the baked-in default.
 *
 * Usage: `npx nuxt-ignix set-vscode` in target folder.
 */
export async function setVSCode() {
  try {
    await createFileFromWebTemplate({
      url: 'https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v0.7.0-dev.1/cli/bin/templates/vscode-settings.json.template',
      targetPath: '.vscode/settings.json',
    })
  } catch (error) {
    console.error('Error creating VS Code settings file:\n', error.message)
    throw error
  }
}
