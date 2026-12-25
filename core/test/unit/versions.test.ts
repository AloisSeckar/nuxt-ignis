import { describe, expect, test } from 'vitest'
import { hasText } from 'elrh-cosca'
import app from '../../package.json' with { type: 'json' }

const { version, config } = app

// skip existing release checks for dev versions
const skipCheck = version.includes('-dev.')
if (skipCheck) {
  console.warn(`Dev version ${version} - skipping release checks`)
}

// compatibility date - should match package.json

const date = config?.date || 'unknown'

describe(`nuxt.config.ts compatibilityDate should be the same as in package.json (${date})`, () => {
  test('nuxt.config.ts', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: 'nuxt.config.ts', pattern: `compatibilityDate: '${date}',` })).toBe(true)
  })
})
