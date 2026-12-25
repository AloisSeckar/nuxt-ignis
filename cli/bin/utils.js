import { readFileSync } from 'node:fs'
import { createFileFromWebTemplate, showError } from 'elrh-cosca'

/** Current `nuxt-ignis` version (derived from `package.json`). */
export const IGNIS_VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

/**
 * Get the message from an Error or return the thrown value.
 * @param {unknown} error - Thrown value.
 * @returns {unknown} Error message or original value.
 */
export function getErrorDetails(error) {
  return error instanceof Error ? error.message : error
}

/**
 * Download a Nuxt Ignis template and report any failure.
 * @param {string} sourcePath - Path in the Nuxt Ignis repository.
 * @param {string} targetPath - Path to create in the project.
 * @param {string} errorMessage - Message to report if the download fails.
 * @returns {Promise<void>} Resolves when the template is processed.
 */
export async function createIgnisFile(sourcePath, targetPath, errorMessage) {
  try {
    await createFileFromWebTemplate({
      url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${IGNIS_VERSION}/${sourcePath}`,
      targetPath,
    })
  } catch (error) {
    showError(`${errorMessage}: ${String(getErrorDetails(error))}`)
    throw error
  }
}
