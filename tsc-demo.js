#!/usr/bin/env node
// WHAT: Runs vue-tsc --noEmit and filters out errors originating from core source files
//       and auto-generated .nuxt/ build artifacts.
// WHY:  Demo projects extend nuxt-ignis as a Nuxt layer. Nuxt generates .nuxt/imports.d.ts
//       and .nuxt/types/components.d.ts that re-export/reference core source (.ts/.vue) files,
//       and modules like @nuxt/content map virtual aliases (e.g. #content/components) to
//       generated .nuxt/*.ts files. TypeScript always follows /// <reference path> and
//       import/export chains regardless of tsconfig "exclude", so both core source files and
//       auto-generated .nuxt/ files end up compiled in the demo's context.
//       This script discards those errors so only genuine demo-level type errors are reported.

import { spawnSync } from 'node:child_process'

// Run vue-tsc with output captured so we can filter it
const result = spawnSync('vue-tsc', ['--noEmit'], {
  stdio: 'pipe',
  encoding: 'utf8',
  shell: true,
  cwd: process.cwd(),
})

// No errors at all — done
if (result.status === 0) {
  process.exit(0)
}

const rawOutput = ((result.stdout || '') + (result.stderr || '')).replace(/\r\n/g, '\n')
const lines = rawOutput.split('\n')

// TypeScript error header comes in two formats depending on whether output is a TTY:
//   non-pretty (piped): "path(line,col): error TS2345: message"
//   pretty (TTY):       "path:line:col - error TS2345: message"
// When stdio is 'pipe', TypeScript always uses the non-pretty parentheses format.
// Both formats contain " error TS\d+:" which is used for counting and detection.
// Core errors have paths starting with "../../core/" or "..\..\core\" (Windows backslashes).
// Auto-generated Nuxt errors have paths under ".nuxt/" (e.g. ".nuxt/content/components.ts").
const ERROR_HEADER_RE = /^\S.*(?::\d+:\d+ - |\(\d+,\d+\): )error TS\d+:/
const CORE_PATH_RE = /^\.\.[\\/]\.\.[\\/]core[\\/]/
const NUXT_PATH_RE = /^(?:[^\s:(]+[\\/])?\.nuxt[\\/]/
const ANY_ERROR_RE = / error TS\d+:/

// Safety: if no recognisable errors found (unexpected output / command failure),
// pass the raw output through unchanged so nothing is silently swallowed.
const rawErrorCount = (rawOutput.match(ANY_ERROR_RE) || []).length
if (rawErrorCount === 0) {
  process.stderr.write(rawOutput)
  process.exit(result.status ?? 1)
}

const kept = []
let inIgnoredBlock = false

for (const line of lines) {
  // Skip the "Found X errors." summary — we'll emit a corrected one at the end
  if (/^Found \d+ error/.test(line)) {
    continue
  }

  // Detect an error header line and update the ignored-block flag
  if (ERROR_HEADER_RE.test(line)) {
    inIgnoredBlock = CORE_PATH_RE.test(line) || NUXT_PATH_RE.test(line)
  }

  // Context lines (code excerpt + underlines) inherit the preceding header's flag
  if (!inIgnoredBlock) {
    kept.push(line)
  }
}

// Count remaining non-ignored errors
const remainingErrorCount = kept.filter(l => ANY_ERROR_RE.test(l)).length

if (remainingErrorCount > 0) {
  const output = kept.join('\n').replace(/\n+$/, '')
  process.stdout.write(output + '\n\n')
  process.stdout.write(`Found ${remainingErrorCount} error${remainingErrorCount === 1 ? '' : 's'}.\n`)
  process.exit(1)
}

// All errors were from ignored paths (core or .nuxt) — exit cleanly
process.exit(0)
