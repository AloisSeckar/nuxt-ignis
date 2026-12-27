#!/usr/bin/env node
import { nextVersion, parseVersionArgs, readPackage, writePackage } from './utils/release-utils.js'

const modules = [
  '01-default',
  '02-ui',
  '03-db',
  '04-forms',
  '05-validation',
  '06-content',
  '07-utils',
]
const options = parseVersionArgs(process.argv.slice(2))
const selected = new Set()

if (options.filters.length === 0) {
  for (const module of modules) selected.add(`modules/${module}`)
  selected.add('cli')
} else {
  for (const filter of options.filters) {
    if (filter === 'cli') {
      selected.add('cli')
      continue
    }
    const matches = modules.filter(module => module.includes(filter))
    if (matches.length === 0) throw new Error(`No module matched filter: ${filter}`)
    for (const module of matches) selected.add(`modules/${module}`)
  }
}

const changes = [...selected].map((directory) => {
  const pkg = readPackage(directory)
  return { directory, pkg, version: nextVersion(pkg.version, options) }
})

for (const { directory, pkg, version } of changes) {
  console.log(`${pkg.name}: ${pkg.version} -> ${version}`)
  pkg.version = version
  writePackage(directory, pkg)
}
