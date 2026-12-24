import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { hasText } from 'elrh-cosca'
import app from '../../core/package.json' with { type: 'json' }

const { version, packageManager } = app

// skip checks for dev versions (tag may not exist)
const skipCheck = version.includes('-dev.')
if (skipCheck) {
  console.warn(`Dev version ${version} - skipping version checks`)
}

// Nuxt Ignis version - should match package.json

const ignisLink = `https://github.com/AloisSeckar/nuxt-ignis/blob/v${version}/`

describe(`Nuxt Ignis links should lead to same version tag as in package.json (${version})`, () => {
  test('2-1-configuration.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '2-1-configuration.md', pattern: ignisLink })).toBe(true)
  })

  test('3-2-features-ui.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '3-2-features-ui.md', pattern: ignisLink })).toBe(true)
  })

  test('3-4-features-forms.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '3-4-features-forms.md', pattern: ignisLink })).toBe(true)
  })

  // TODO: review the state
  /*
  test('3-6-features-content.md', () => {
    expect(hasText({ targetPath: '3-6-features-content.md', pattern: ignisLink })).toBe(true)
  })
  */

  test('3-9-features-devex.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '3-9-features-devex.md', pattern: ignisLink })).toBe(true)
  })

  test('3-11-features-built-ins.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '3-11-features-built-ins.md', pattern: ignisLink })).toBe(true)
  })

  test('3-12-features-cli.md', () => {
    if (skipCheck) return 
    expect(hasText({ targetPath: '3-12-features-cli.md', pattern: ignisLink })).toBe(true)
  })
})

describe(`Nuxt Ignis version should be the same as in package.json (${version})`, () => {
  test('1-4-installation.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '1-4-installation.md', pattern: `"nuxt-ignis": "${version}"` })).toBe(true)
  })
})

// pnpm version - should match package.json

const pnpmVersion = packageManager?.split('@')[1] || 'unknown'

describe(`pnpm version should be the same as in package.json (${pnpmVersion})`, () => {
  test('1-4-installation.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '1-4-installation.md', pattern: `"packageManager": "pnpm@${pnpmVersion}"` })).toBe(true)
  })
})


// Nuxt Spec version - should match pnpm catalog

const workspaceYaml = readFileSync(resolve(__dirname, '../../pnpm-workspace.yaml'), 'utf-8')
const specVersion = workspaceYaml.match(/'nuxt-spec':\s*(.+)/)?.[1]?.trim()

const specLink = `https://github.com/AloisSeckar/nuxt-spec/tree/v${specVersion}/`

describe(`Nuxt Spec links should lead to same version tag as in package.json (${specVersion})`, () => {
  test('1-4-installation.md', () => {
    if (skipCheck) return
    expect(hasText({ targetPath: '1-4-installation.md', pattern: specLink })).toBe(true)
  })
})
