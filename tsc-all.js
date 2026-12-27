#!/usr/bin/env node
// Service script to type-check CLI, core, docs, demos and modules one by one (cross-platform)
//
// Usage:
//   node tsc-all.js              # type-check all sub-projects
//   node tsc-all.js core         # only core
//   node tsc-all.js 06           # entries whose label contains "06"
//   node tsc-all.js 06-01,07-02  # specific entries (comma-separated)

import { spawnSync } from 'child_process'
import { readdirSync, statSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

// WHAT: Filters out TypeScript errors originating from auto-generated .nuxt/ files.
// WHY:  TypeScript always follows imports into .nuxt/*.ts files (e.g. #content/components)
//       regardless of tsconfig "exclude", so upstream codegen bugs in .nuxt/ can fail
//       vue-tsc across core, demos, and modules.
const ERROR_HEADER_RE = /^\S.*(?::\d+:\d+ - |\(\d+,\d+\): )error TS\d+:/
const NUXT_PATH_RE = /^(?:[^\s:(]+[\\/])?\.nuxt[\\/]/
const ANY_ERROR_RE = / error TS\d+:/

function filterNuxtErrors(rawOutput) {
  const normalized = rawOutput.replace(/\r\n/g, '\n')
  const rawErrorCount = (normalized.match(ANY_ERROR_RE) || []).length

  // No recognisable TS errors (e.g. command/config failure) — keep raw output
  if (rawErrorCount === 0) {
    return { passed: false, output: rawOutput }
  }

  const kept = []
  let inNuxtBlock = false

  for (const line of normalized.split('\n')) {
    if (/^Found \d+ error/.test(line) || /ELIFECYCLE/.test(line)) {
      continue
    }
    if (ERROR_HEADER_RE.test(line)) {
      inNuxtBlock = NUXT_PATH_RE.test(line)
    }
    if (!inNuxtBlock) {
      kept.push(line)
    }
  }

  const remainingErrorCount = kept.filter(l => ANY_ERROR_RE.test(l)).length
  if (remainingErrorCount === 0) {
    return { passed: true, output: '' }
  }

  const output = `${kept.join('\n').replace(/\n+$/, '')}\n\nFound ${remainingErrorCount} error${remainingErrorCount === 1 ? '' : 's'}.\n`
  return { passed: false, output }
}

const ROOT_DIR = dirname(fileURLToPath(import.meta.url))
const DEMOS_DIR = join(ROOT_DIR, 'demos')
const MODULES_DIR = join(ROOT_DIR, 'modules')

const subDirs = (dir) =>
  readdirSync(dir)
    .filter(entry => statSync(join(dir, entry)).isDirectory())
    .sort()

const ALL_TARGETS = [
  { label: 'bin', dir: join(ROOT_DIR, 'bin') },
  { label: 'core', dir: join(ROOT_DIR, 'core') },
  { label: 'cli', dir: join(ROOT_DIR, 'cli') },
  { label: 'docs', dir: join(ROOT_DIR, 'docs') },
  ...subDirs(DEMOS_DIR).map(entry => ({ label: `demos/${entry}`, dir: join(DEMOS_DIR, entry) })),
  ...subDirs(MODULES_DIR).map(entry => ({ label: `modules/${entry}`, dir: join(MODULES_DIR, entry) })),
]

const filterArg = process.argv[2] || ''
let targets

if (filterArg) {
  const filters = filterArg.split(',').map(f => f.trim())
  targets = ALL_TARGETS.filter(t => filters.some(filter => t.label.includes(filter)))
  if (targets.length === 0) {
    console.error(`No targets matched filter: ${filterArg}`)
    process.exit(1)
  }
  console.log(`=== Nuxt Ignis Type Check (filtered: ${filterArg}) ===`)
}
else {
  targets = [...ALL_TARGETS]
  console.log('=== Nuxt Ignis Type Check (all) ===')
}

console.log('')

// WHAT: Uses the pnpm executable exposed by `pnpm` itself (npm_execpath) without a shell.
// WHY:  Avoids `shell: true` with args (DEP0190). npm_execpath may be a JS entry (run via Node)
//       or a native binary (spawned directly).
const PNPM_EXEC = process.env.npm_execpath
const isJsEntry = !!PNPM_EXEC && /\.[cm]?js$/.test(PNPM_EXEC)
const pnpmCommand = isJsEntry ? process.execPath : (PNPM_EXEC || 'pnpm')
const pnpmPrefix = isJsEntry ? [PNPM_EXEC] : []

const startTime = performance.now()
const results = []

for (const { label, dir } of targets) {
  console.log(`[${label}] Checking types...`)
  const result = spawnSync(pnpmCommand, [...pnpmPrefix, 'test:types'], {
    cwd: dir,
    stdio: 'pipe',
    encoding: 'utf8',
  })

  if (result.status === 0) {
    results.push({ label, success: true })
    console.log(`[${label}] PASSED\n`)
    continue
  }

  const rawOutput = (result.stdout || '') + (result.stderr || '')
  const { passed, output } = filterNuxtErrors(rawOutput)

  if (passed) {
    results.push({ label, success: true })
    console.log(`[${label}] PASSED\n`)
  }
  else {
    process.stderr.write(output)
    results.push({ label, success: false })
    console.error(`[${label}] FAILED\n`)
  }
}

const elapsed = ((performance.now() - startTime) / 1000).toFixed(1)
const passed = results.filter(r => r.success).length
const failed = results.filter(r => !r.success).length

console.log('=== Results ===')
for (const { label, success } of results) {
  console.log(`  ${success ? '✓' : '✗'} ${label}`)
}
console.log('')
console.log(`${passed} passed, ${failed} failed — ${elapsed}s`)

if (failed > 0) {
  process.exit(1)
}
