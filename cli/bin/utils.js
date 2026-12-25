import { createFileFromWebTemplate } from 'elrh-cosca'

/** The Nuxt Ignis release used by setup and scaffold commands. */
export const IGNIS_VERSION = '0.7.0-dev.1'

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
    console.error(`${errorMessage}:\n`, error.message)
    throw error
  }
}
