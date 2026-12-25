#!/usr/bin/env node

import { createFileFromWebTemplate } from 'elrh-cosca'

/**
 * CLI tool to create Nuxt default app.vue file to allow adjusting it.
 * The file will be created as `app/app.vue` folder.
 * In the final build, it will override the baked-in default.
 *
 * Usage: `npx nuxt-ignix set-app-vue` in target folder.
 */
export async function setAppVue() {
  try {
    await createFileFromWebTemplate({
      url: 'https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v0.7.0-dev.1/core/app/app.vue',
      targetPath: 'app/app.vue',
    })
  } catch (error) {
    console.error('Error creating Ignis `app.vue` file:\n', error.message)
    throw error
  }
}
