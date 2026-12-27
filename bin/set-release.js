#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { install, nextVersion, parseVersionArgs, readPackage, ROOT, writePackage } from './utils/release-utils.js'

const options = parseVersionArgs(process.argv.slice(2))
if (options.filters.length) throw new Error(`Unexpected arguments: ${options.filters.join(', ')}`)

const pkg = readPackage('core')
const version = nextVersion(pkg.version, options)
const docsDir = join(ROOT, 'docs')
const textExtensions = new Set(['.md', '.vue', '.js', '.mjs', '.ts', '.mts', '.json', '.css', '.html', '.txt', '.yml', '.yaml'])
const link = /https:\/\/github\.com\/AloisSeckar\/nuxt-ignis\/blob\/v[^/\s)"'<>`${}]+(?=[/\s)"'<>`]|$)/g
const changes = []

function collectDocs(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || (directory === join(docsDir, '.vitepress') && ['cache', 'dist'].includes(entry.name))) continue
      collectDocs(path)
    } else if (entry.isFile() && textExtensions.has(extname(entry.name))) {
      const contents = readFileSync(path, 'utf8')
      let updated = contents.replace(link, `https://github.com/AloisSeckar/nuxt-ignis/blob/v${version}`)
      if (path === join(docsDir, '1-4-installation.md')) {
        const example = /("nuxt-ignis":\s*")[^"]+(")/g
        if (!example.test(updated)) throw new Error('Installation version example not found')
        updated = updated.replace(example, (_, prefix, suffix) => `${prefix}${version}${suffix}`)
      }
      if (updated !== contents) changes.push({ path, updated })
    }
  }
}

collectDocs(docsDir)
console.log(`${pkg.name}: ${pkg.version} -> ${version}`)
pkg.version = version
writePackage('core', pkg)
for (const { path, updated } of changes) writeFileSync(path, updated)
install()
