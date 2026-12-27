import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const state = vi.hoisted(() => ({
  files: new Map<string, string>(),
  directories: new Map<string, { name: string, directory: boolean }[]>(),
  writes: [] as string[],
}))

vi.mock('node:fs', () => ({
  readFileSync: (path: string) => {
    const contents = state.files.get(path)
    if (contents === undefined) throw new Error(`Missing fixture: ${path}`)
    return contents
  },
  writeFileSync: (path: string, contents: string) => {
    state.files.set(path, contents)
    state.writes.push(path)
  },
  readdirSync: (path: string) => {
    const entries = state.directories.get(path)
    if (!entries) throw new Error(`Missing directory fixture: ${path}`)
    return entries.map(entry => ({
      name: entry.name,
      isDirectory: () => entry.directory,
      isFile: () => !entry.directory,
    }))
  },
}))

vi.mock('node:child_process', () => ({
  execFileSync: vi.fn(),
}))

const root = resolve(__dirname, '../..')
const originalArgs = process.argv
const moduleNames = ['01-default', '02-ui', '03-db', '04-forms', '05-validation', '06-content', '07-utils']

function packagePath(directory: string) {
  return join(root, directory, 'package.json')
}

function fixturePackage(directory: string, name: string, version = '1.2.3-dev.2') {
  state.files.set(packagePath(directory), JSON.stringify({ name, version }, null, 2) + '\n')
}

function args(...values: string[]) {
  process.argv = [process.execPath, 'release-script', ...values]
}

function registryResponse(name: string, version: string) {
  const body = Buffer.from(JSON.stringify({ name, version }))
  return { ok: true, status: 200, body: { async *[Symbol.asyncIterator]() { yield body } } }
}

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  state.files.clear()
  state.directories.clear()
  state.writes.length = 0
  args()
  for (const module of moduleNames) fixturePackage(`modules/${module}`, `@nuxt-ignis/${module.slice(3)}`)
  fixturePackage('cli', 'nuxt-ignix')
  fixturePackage('core', 'nuxt-ignis')
})

afterEach(() => {
  process.argv = originalArgs
  vi.unstubAllGlobals()
})

test('sets every module and the CLI without modifying other files', async () => {
  args('--dev')
  await import('../../bin/set-versions.js')

  expect(state.writes).toHaveLength(8)
  for (const path of state.writes) {
    expect(JSON.parse(state.files.get(path)!).version).toBe('1.2.3-dev.3')
  }
  expect(execFileSync).not.toHaveBeenCalled()
})

test('filters modules and CLI independently and uses the requested version', async () => {
  args('ui,cli', '--version', '2.0.0', '--dev')
  await import('../../bin/set-versions.js')

  expect(state.writes).toEqual([packagePath('modules/02-ui'), packagePath('cli')])
  expect(JSON.parse(state.files.get(packagePath('cli'))!).version).toBe('2.0.0-dev.1')
  expect(JSON.parse(state.files.get(packagePath('modules/02-ui'))!).version).toBe('2.0.0-dev.1')
})

test('rejects unknown filters before changing any packages', async () => {
  args('ui,unknown')
  await expect(import('../../bin/set-versions.js')).rejects.toThrow('No module matched filter: unknown')
  expect(state.writes).toHaveLength(0)
})

test('preserves stable and dev version transitions and rejects invalid versions', async () => {
  const { nextVersion, parseVersionArgs } = await import('../../bin/utils/release-utils.js')
  expect(nextVersion('1.2.3-dev.2', parseVersionArgs([]))).toBe('1.2.3')
  expect(nextVersion('1.2.3', parseVersionArgs([]))).toBe('1.2.4')
  expect(nextVersion('1.2.3', parseVersionArgs(['--version', '2.0.0-dev.2', '--dev']))).toBe('2.0.0-dev.3')
  expect(() => parseVersionArgs(['--version', 'invalid'])).toThrow('Invalid version')
  expect(() => parseVersionArgs(['--version', 'v2.0.0'])).toThrow('Invalid version')
})

test('updates release links and the installation example before installing', async () => {
  const docs = join(root, 'docs')
  const installation = join(docs, '1-4-installation.md')
  const nested = join(docs, 'nested', 'example.md')
  const template = join(docs, 'nested', 'versions.test.ts')
  state.directories.set(docs, [
    { name: '1-4-installation.md', directory: false },
    { name: 'nested', directory: true },
  ])
  state.directories.set(join(docs, 'nested'), [
    { name: 'example.md', directory: false },
    { name: 'versions.test.ts', directory: false },
  ])
  state.files.set(installation, '"nuxt-ignis": "1.2.3-dev.2"\nhttps://github.com/AloisSeckar/nuxt-ignis/blob/v1.2.3-dev.2/core/a')
  state.files.set(nested, 'https://github.com/AloisSeckar/nuxt-ignis/blob/v0.1.0/core/a')
  state.files.set(template, 'https://github.com/AloisSeckar/nuxt-ignis/blob/v${version}/core/a')
  args('--version', '2.0.0')

  await import('../../bin/set-release.js')

  expect(JSON.parse(state.files.get(packagePath('core'))!).version).toBe('2.0.0')
  expect(state.files.get(installation)).toContain('"nuxt-ignis": "2.0.0"')
  expect(state.files.get(installation)).toContain('/blob/v2.0.0/core/a')
  expect(state.files.get(nested)).toContain('/blob/v2.0.0/core/a')
  expect(state.files.get(template)).toContain('/blob/v${version}/core/a')
  const command = process.platform === 'win32' ? process.env.ComSpec || 'cmd.exe' : 'pnpm'
  const commandArgs = process.platform === 'win32' ? ['/d', '/s', '/c', 'pnpm', 'install'] : ['install']
  expect(execFileSync).toHaveBeenCalledWith(command, commandArgs, { cwd: root, stdio: 'inherit' })
})

test.each(['latest', 'dev'])('updates only internal catalog entries using the %s tag', async (tag) => {
  const catalog = join(root, 'pnpm-workspace.yaml')
  state.files.set(catalog, "catalog:\r\n  'nuxt-ignix': 1.0.0\r\n  '@nuxt-ignis/ui': '1.0.0' # UI\r\n  'other': 1.0.0\r\n")
  const fetchMock = vi.fn(async (url: string) => {
    const name = decodeURIComponent(url.split('/').at(-2)!)
    return registryResponse(name, tag === 'dev' ? '2.0.0-dev.1' : '2.0.0')
  })
  vi.stubGlobal('fetch', fetchMock)
  if (tag === 'dev') args('--dev')

  await import('../../bin/bump-deps.js')

  expect(fetchMock).toHaveBeenCalledTimes(2)
  expect(fetchMock.mock.calls.every(([url]) => url.endsWith(`/${tag}`))).toBe(true)
  expect(state.files.get(catalog)).toContain(`'@nuxt-ignis/ui': '${tag === 'dev' ? '2.0.0-dev.1' : '2.0.0'}' # UI\r\n`)
  expect(state.files.get(catalog)).toContain("'other': 1.0.0")
  expect(execFileSync).toHaveBeenCalledOnce()
})

test('does not change the catalog or install if a registry request fails', async () => {
  const catalog = join(root, 'pnpm-workspace.yaml')
  state.files.set(catalog, "catalog:\n  'nuxt-ignix': 1.0.0\n  '@nuxt-ignis/ui': 1.0.0\n")
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(registryResponse('nuxt-ignix', '2.0.0'))
    .mockResolvedValueOnce({ ok: false, status: 404, body: null }))

  await expect(import('../../bin/bump-deps.js')).rejects.toThrow('HTTP 404')
  expect(state.writes).toHaveLength(0)
  expect(execFileSync).not.toHaveBeenCalled()
})

test('reports installation failures after updating the release', async () => {
  const docs = join(root, 'docs')
  state.directories.set(docs, [{ name: '1-4-installation.md', directory: false }])
  state.files.set(join(docs, '1-4-installation.md'), '"nuxt-ignis": "1.2.3-dev.2"')
  vi.mocked(execFileSync).mockImplementationOnce(() => { throw new Error('install failed') })

  await expect(import('../../bin/set-release.js')).rejects.toThrow('install failed')
  expect(JSON.parse(state.files.get(packagePath('core'))!).version).toBe('1.2.3')
})
