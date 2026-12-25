import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { hasText } from 'elrh-cosca'
import app from '../../package.json' with { type: 'json' }

const { version, packageManager, config } = app

// skip checks for dev versions (tag may not exist)
const skipCheck = version.includes('-dev.')
if (skipCheck) {
  console.warn(`Dev version ${version} - skipping version checks`)
}

// Nuxt Ignis version - should match package.json

const ignisVersion = `TARGET_VERSION = '${version}'`

describe(`Nuxt Ignis version should be the same in setup.js as in package.json (${version})`, () => {
  test('setup.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../../../cli/bin/setup.js'), pattern: ignisVersion })).toBe(true)
  })
})

const ignisLink = `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${version}/`

describe(`Nuxt Ignis links should lead to same version tag as in package.json (${version})`, () => {
  test('set-app-vue.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../../../cli/bin/set-app-vue.js'), pattern: ignisLink })).toBe(true)
  })

  test('set-css.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../../../cli/bin/set-css.js'), pattern: ignisLink })).toBe(true)
  })

  test('set-eslint.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../../../cli/bin/set-eslint.js'), pattern: ignisLink })).toBe(true)
  })

  test('set-netlify.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../../../cli/bin/set-netlify.js'), pattern: ignisLink })).toBe(true)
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
