#!/usr/bin/env node

import { createIgnisFile } from './utils.js'

/**
 * CLI tool to create default `netlify.toml` file.
 * The file will be created in the root folder.
 * In the final build, it will override the baked-in default.
 *
 * Usage: `npx nuxt-ignix set-netlify` in target folder.
 */
export async function setNetlify() {
  await createIgnisFile('cli/bin/templates/netlify.toml.template', 'netlify.toml', 'Error creating Netlify TOML file')
}
