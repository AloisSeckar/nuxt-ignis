#!/usr/bin/env node

import { createFileFromWebTemplate } from 'elrh-cosca'

/**
 * CLI tool to create an ESLint configuration file with Nuxt Ignis defaults.
 *
 * Usage: `npx nuxt-ignix set-eslint` in target folder.
 */
export async function setESLint() {
  try {
    await createFileFromWebTemplate({
      url: 'https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v0.7.0-dev.1/cli/bin/templates/eslint.config.mjs.template',
      targetPath: 'eslint.config.mjs',
    })
  } catch (error) {
    console.error('Error creating ESLint config file:\n', error.message)
    throw error
  }
}
