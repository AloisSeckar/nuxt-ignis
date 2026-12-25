import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { hasText } from 'elrh-cosca'
import app from '../../core/package.json' with { type: 'json' }
import cliPackage from '../package.json' with { type: 'json' }
import { IGNIS_VERSION } from '../bin/utils.js'

const { version, packageManager } = app
const skipCheck = version.includes('-dev.')

test('uses the CLI package version as the target release', () => {
  expect(IGNIS_VERSION).toBe(cliPackage.version)
})

describe(`Nuxt Ignis CLI target version should match package.json (${version})`, () => {
  test('CLI target version', () => {
    expect(IGNIS_VERSION).toBe(version)
  })
})

const pnpmVersion = packageManager?.split('@')[1] || 'unknown'

describe(`pnpm version should be the same as in package.json (${pnpmVersion})`, () => {
  test('setup.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../bin/setup.js'), pattern: `jsonKey: 'packageManager', patch: 'pnpm@${pnpmVersion}'` })).toBe(true)
  })
})

const workspaceYaml = readFileSync(resolve(__dirname, '../../pnpm-workspace.yaml'), 'utf-8')
const specVersion = workspaceYaml.match(/'nuxt-spec':\s*(.+)/)?.[1]?.trim()
const specLink = `https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v${specVersion}/`

describe(`Nuxt Spec links should lead to same version tag as in package.json (${specVersion})`, () => {
  test('setup.js', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: resolve(__dirname, '../bin/setup.js'), pattern: specLink })).toBe(true)
  })
})
