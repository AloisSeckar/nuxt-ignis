import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import semver from 'semver'

const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Z-]+(?:\.[0-9A-Z-]+)*)?(?:\+[0-9A-Z-]+(?:\.[0-9A-Z-]+)*)?$/i

/** Workspace root containing the release scripts and packages. */
export const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))))

/** Return whether a value is a complete, valid semantic version. */
export function isVersion(value) {
  return typeof value === 'string' && VERSION.test(value) && Boolean(semver.valid(value))
}

/** Parse version flags from args and return the flags and remaining package filters. */
export function parseVersionArgs(args) {
  let version
  let dev = false
  const filters = []

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--version') {
      if (version !== undefined || !args[i + 1] || args[i + 1].startsWith('-')) {
        throw new Error('Provide exactly one version after --version')
      }
      version = args[++i]
      if (!isVersion(version)) throw new Error(`Invalid version: ${version}`)
    } else if (arg === '--dev') {
      if (dev) throw new Error('Duplicate --dev argument')
      dev = true
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown argument: ${arg}`)
    } else {
      filters.push(...arg.split(/[,\s]+/).filter(Boolean))
    }
  }
  return { version, dev, filters }
}

/** Return the next version for a current version and parsed version flags. */
export function nextVersion(current, { version, dev }) {
  if (!isVersion(current)) throw new Error(`Invalid current version: ${current}`)
  const base = version ?? current
  const devSuffix = /-dev\.(\d+)$/

  if (dev) {
    const match = base.match(devSuffix)
    if (match) {
      const next = Number(match[1]) + 1
      if (!Number.isSafeInteger(next)) throw new Error(`Cannot bump version: ${base}`)
      return base.replace(devSuffix, `-dev.${next}`)
    }
    if (semver.prerelease(base) || base.includes('+')) {
      throw new Error(`Cannot add a dev suffix to version: ${base}`)
    }
    return `${base}-dev.1`
  }
  if (version) return version
  if (devSuffix.test(current)) return current.replace(devSuffix, '')
  if (semver.prerelease(current) || current.includes('+')) {
    throw new Error(`Cannot bump version: ${current}`)
  }
  const next = semver.inc(current, 'patch')
  if (!next) throw new Error(`Cannot bump version: ${current}`)
  return next
}

/** Read a package manifest from a workspace-relative directory and return it. */
export function readPackage(directory) {
  return JSON.parse(readFileSync(join(ROOT, directory, 'package.json'), 'utf8'))
}

/** Write a package manifest to a workspace-relative directory. */
export function writePackage(directory, pkg) {
  writeFileSync(join(ROOT, directory, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)
}

/** Run pnpm install at the workspace root and propagate failures. */
export function install() {
  if (process.platform === 'win32') {
    execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'pnpm', 'install'], { cwd: ROOT, stdio: 'inherit' })
  } else {
    execFileSync('pnpm', ['install'], { cwd: ROOT, stdio: 'inherit' })
  }
}
