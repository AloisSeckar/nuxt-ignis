import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { hasText } from 'elrh-cosca'
import app from '../../package.json' with { type: 'json' }
import { IGNIS_VERSION } from '../../../cli/bin/utils.js'

const { version, packageManager, config } = app

// skip existing release checks for dev versions
const skipCheck = version.includes('-dev.')
if (skipCheck) {
  console.warn(`Dev version ${version} - skipping release checks`)
}

// Nuxt Ignis version - should match package.json

describe(`Nuxt Ignis CLI target version should match package.json (${version})`, () => {
  test('CLI target version', () => {
    expect(IGNIS_VERSION).toBe(version)
  })
})

// pnpm version - should match package.json

const pnpmVersion = packageManager?.split('@')[1] || 'unknown'

describe(`pnpm version should be the same as in package.json (${pnpmVersion})`, () => {
  test('setup.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../../../cli/bin/setup.js'), pattern: `jsonKey: 'packageManager', patch: 'pnpm@${pnpmVersion}'` })).toBe(true)
  })
})

// compatbility date - should match package.json

const date = config?.date || 'unknown'

describe(`nuxt.config.ts compatibilityDate should be the same as in package.json (${date})`, () => {
  test('setup.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: 'nuxt.config.ts', pattern: `compatibilityDate: '${date}',` })).toBe(true)
  })
})

// Nuxt Spec version - should match pnpm catalog

const workspaceYaml = readFileSync(resolve(__dirname, '../../../pnpm-workspace.yaml'), 'utf-8')
const specVersion = workspaceYaml.match(/'nuxt-spec':\s*(.+)/)?.[1]?.trim()

const specLink = `https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v${specVersion}/`

describe(`Nuxt Spec links should lead to same version tag as in package.json (${specVersion})`, () => {
  test('setup.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../../../cli/bin/setup.js'), pattern: specLink })).toBe(true)
  })
})
