#!/usr/bin/env node

import { createIgnisFile } from './utils.js'

/**
 * CLI tool to create Nuxt default CSS file to allow adjusting it.
 * The file will be created as `app/assets/css/ignis.css` folder.
 * In the final build, it will override the baked-in default.
 *
 * Usage: `npx nuxt-ignix set-css` in target folder.
 */
export async function setCSS() {
  await createIgnisFile('modules/01-default/src/runtime/css/ignis.css', 'app/assets/css/ignis.css', 'Error creating Ignis CSS file')
}
