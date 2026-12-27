#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { install, isVersion, ROOT } from './utils/release-utils.js'

const args = process.argv.slice(2)
if (args.length > 1 || (args.length === 1 && args[0] !== '--dev')) {
  throw new Error('Usage: node bin/bump-deps.js [--dev]')
}
const tag = args.includes('--dev') ? 'dev' : 'latest'
const catalogPath = join(ROOT, 'pnpm-workspace.yaml')
const lines = readFileSync(catalogPath, 'utf8').split('\n')
/** @type {{ name: string, index: number, prefix: string, value: string, suffix: string, version: string }[]} */
const entries = []
let inCatalog = false

for (let index = 0; index < lines.length; index++) {
  const original = lines[index]
  const line = original.endsWith('\r') ? original.slice(0, -1) : original
  if (/^catalog:\s*(?:#.*)?\r?$/.test(line)) {
    if (inCatalog) throw new Error('Duplicate catalog')
    inCatalog = true
    continue
  }
  if (!inCatalog) continue
  if (/^\S/.test(line)) break
  const match = line.match(/^( {2}(?:'([^']+)'|"([^"]+)"|([^:'"\s]+)):\s*)([^\s#]+)([\s#].*)?$/)
  if (!match) {
    if (/^ {2}['"]?(?:nuxt-ignix|@nuxt-ignis\/)/.test(line)) throw new Error(`Invalid catalog entry: ${line.trim()}`)
    continue
  }
  const name = match[2] ?? match[3] ?? match[4]
  if (name !== 'nuxt-ignix' && !/^@nuxt-ignis\/[a-z0-9][a-z0-9-]*$/.test(name)) continue
  if (entries.some(entry => entry.name === name)) throw new Error(`Duplicate catalog entry: ${name}`)
  const value = match[5]
  const unquoted = /^(['"]).*\1$/.test(value) ? value.slice(1, -1) : value
  if (!isVersion(unquoted)) throw new Error(`Invalid catalog version for ${name}: ${value}`)
  entries.push({ name, index, prefix: match[1], value, suffix: (match[6] ?? '') + (original.endsWith('\r') ? '\r' : ''), version: '' })
}

if (!entries.some(entry => entry.name === 'nuxt-ignix') || !entries.some(entry => entry.name.startsWith('@nuxt-ignis/'))) {
  throw new Error('Internal package catalog entries are missing')
}

for (const entry of entries) {
  const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(entry.name)}/${tag}`, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok || !response.body) {
    throw new Error(`Registry request failed for ${entry.name}@${tag}: HTTP ${response.status}`)
  }
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 1024 * 1024) throw new Error(`Registry response too large for ${entry.name}`)
    chunks.push(chunk)
  }
  const metadata = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  if (metadata.name !== entry.name || !isVersion(metadata.version)) {
    throw new Error(`Invalid registry response for ${entry.name}@${tag}`)
  }
  entry.version = metadata.version
}

for (const entry of entries) {
  const quote = /^['"]/.test(entry.value) ? entry.value[0] : ''
  lines[entry.index] = `${entry.prefix}${quote}${entry.version}${quote}${entry.suffix}`
  console.log(`${entry.name}: ${entry.value} -> ${entry.version}`)
}
writeFileSync(catalogPath, lines.join('\n'))
install()
