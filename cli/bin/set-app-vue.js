#!/usr/bin/env node

import { createIgnisFile } from './utils.js'

/**
 * CLI tool to create Nuxt default app.vue file to allow adjusting it.
 * The file will be created as `app/app.vue` folder.
 * In the final build, it will override the baked-in default.
 *
 * Usage: `npx nuxt-ignix set-app-vue` in target folder.
 */
export async function setAppVue() {
  await createIgnisFile('core/app/app.vue', 'app/app.vue', 'Error creating Ignis `app.vue` file')
}
