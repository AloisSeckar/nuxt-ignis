#!/usr/bin/env node

import { createIgnisFile } from './utils.js'

/**
 * CLI tool to create an ESLint configuration file with Nuxt Ignis defaults.
 *
 * Usage: `npx nuxt-ignix set-eslint` in target folder.
 */
export async function setESLint() {
  await createIgnisFile('cli/bin/templates/eslint.config.mjs.template', 'eslint.config.mjs', 'Error creating ESLint config file')
}
