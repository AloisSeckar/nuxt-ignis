import { execFileSync } from 'node:child_process'
import {
  createFileFromWebTemplate, deletePath, getPackageManager, hasJsonKey,
  pathExists, promptUser, removeFromJsonFile, showError,
  updateConfigFile, updateJsonFile, updateTextFile,
} from 'elrh-cosca'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import cliPackage from '../package.json' with { type: 'json' }

vi.mock('node:child_process', () => ({
  execFileSync: vi.fn(),
}))

vi.mock('elrh-cosca', () => ({
  createFileFromWebTemplate: vi.fn(),
  deletePath: vi.fn(),
  getPackageManager: vi.fn(() => 'pnpm'),
  hasJsonKey: vi.fn(() => true),
  pathExists: vi.fn(({ targetPath }: { targetPath: string }) => targetPath === 'node_modules'),
  promptUser: vi.fn(),
  removeFromJsonFile: vi.fn(),
  removeFromTextFile: vi.fn(),
  showError: vi.fn(),
  showMessage: vi.fn(),
  updateConfigFile: vi.fn(),
  updateJsonFile: vi.fn(),
  updateTextFile: vi.fn(),
}))

const standaloneSetup = await import('../bin/setup.js')

describe('standalone CLI setup', () => {
  const setup = standaloneSetup.nuxtIgnisSetup
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('uses the scaffolding API and valid release URLs', async () => {
    await setup(true)

    expect(updateJsonFile).toHaveBeenCalledWith(expect.objectContaining({
      targetPath: 'package.json',
      jsonKey: 'dependencies',
      patch: { 'nuxt-ignis': cliPackage.version },
      force: true,
    }))
    expect(hasJsonKey).toHaveBeenCalledWith({ targetPath: 'package.json', jsonKey: 'dependencies.nuxt' })
    expect(removeFromJsonFile).toHaveBeenCalledWith({ targetPath: 'package.json', jsonKey: 'dependencies.nuxt', force: true })
    expect(updateConfigFile).toHaveBeenCalledWith(expect.objectContaining({
      targetPath: 'nuxt.config.ts',
      newConfig: { extends: ['nuxt-ignis'] },
      force: true,
    }))
    expect(updateTextFile).toHaveBeenCalledWith(expect.objectContaining({ targetPath: '.gitignore', createMissing: true }))
    expect(createFileFromWebTemplate).toHaveBeenCalledWith(expect.objectContaining({
      url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${cliPackage.version}/cli/bin/templates/pnpm-workspace.yaml.template`,
      targetPath: 'pnpm-workspace.yaml',
    }))
    expect(createFileFromWebTemplate).toHaveBeenCalledWith(expect.objectContaining({
      url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${cliPackage.version}/cli/bin/templates/nuxtrc.template`,
      targetPath: '.nuxtrc',
    }))
    expect(pathExists).toHaveBeenCalledWith({ targetPath: 'node_modules' })
    expect(deletePath).toHaveBeenCalledWith({ targetPath: 'node_modules', force: true })
    if (process.platform === 'win32') {
      expect(execFileSync).toHaveBeenCalledWith(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'pnpm', 'install'], { stdio: 'inherit' })
    } else {
      expect(execFileSync).toHaveBeenCalledWith('pnpm', ['install'], { stdio: 'inherit' })
    }
  })

  test('configures coverage and includes the visual regression baseline', async () => {
    await setup(true)

    expect(updateJsonFile).toHaveBeenCalledWith(expect.objectContaining({
      jsonKey: 'scripts',
      patch: { 'test': 'vitest run', 'test-u': 'vitest run -u', 'test-c': 'vitest run --coverage', 'test-i': 'vitest' },
      force: true,
    }))
    expect(createFileFromWebTemplate).toHaveBeenCalledWith(expect.objectContaining({
      url: 'https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v0.4.3/test/e2e/__baseline__/wrong.png',
      targetPath: 'test/e2e/__baseline__/wrong.png',
      force: true,
    }))
  })

  test('respects manual choices for test configuration and optional commands', async () => {
    vi.mocked(promptUser)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)

    await setup()

    expect(createFileFromWebTemplate).toHaveBeenCalledWith(expect.objectContaining({
      targetPath: 'vitest.config.ts',
      force: true,
    }))
    expect(updateJsonFile).toHaveBeenCalledWith(expect.objectContaining({
      jsonKey: 'scripts',
      force: true,
    }))
    expect(createFileFromWebTemplate).not.toHaveBeenCalledWith(expect.objectContaining({
      targetPath: 'test/e2e/__baseline__/wrong.png',
    }))
    expect(execFileSync).not.toHaveBeenCalled()
  })

  test.each([
    ['npm', ['exec', '--no', '--']],
    ['pnpm', ['exec']],
    ['yarn', ['exec']],
    ['bun', ['run']],
    ['deno', ['run', '--cached-only', '-A']],
  ] as const)('runs prepare, browser installation and the sample test with %s', async (manager, prefix) => {
    vi.mocked(getPackageManager).mockReturnValueOnce(manager)
    await setup(true)

    const tool = (name: string) => manager === 'deno' ? `npm:${name}` : name
    const commands = [
      ['install'],
      [...prefix, tool('nuxt'), 'prepare'],
      [...prefix, tool('playwright'), 'install'],
      [...prefix, tool('vitest'), 'run', 'test/browser/vitest-browser.test.ts', '--update'],
    ]
    expect(execFileSync).toHaveBeenCalledTimes(commands.length)
    commands.forEach((args, index) => {
      if (process.platform === 'win32') {
        expect(execFileSync).toHaveBeenNthCalledWith(index + 1, process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', manager, ...args], { stdio: 'inherit' })
      } else {
        expect(execFileSync).toHaveBeenNthCalledWith(index + 1, manager, args, { stdio: 'inherit' })
      }
    })
  })

  test('does not generate a screenshot when sample tests are declined', async () => {
    vi.mocked(promptUser)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)

    await setup()

    expect(execFileSync).toHaveBeenCalledTimes(2)
  })

  test('reports install failures', async () => {
    vi.mocked(execFileSync).mockImplementationOnce(() => {
      throw new Error('install failed')
    })
    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(showError).toHaveBeenCalledWith('Error running `pnpm install`: install failed')
    expect(execFileSync).toHaveBeenCalledTimes(3)
  })

  test('reports screenshot generation failures', async () => {
    vi.mocked(execFileSync)
      .mockImplementationOnce(() => Buffer.from(''))
      .mockImplementationOnce(() => Buffer.from(''))
      .mockImplementationOnce(() => Buffer.from(''))
      .mockImplementationOnce(() => {
        throw new Error('screenshot failed')
      })

    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(showError).toHaveBeenCalledWith('Error generating the sample browser screenshot: screenshot failed')
  })

  test('reports Nuxt prepare failures and skips screenshot generation', async () => {
    vi.mocked(execFileSync)
      .mockImplementationOnce(() => Buffer.from(''))
      .mockImplementationOnce(() => {
        throw new Error('prepare failed')
      })

    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(showError).toHaveBeenCalledWith('Error running Nuxt prepare: prepare failed')
    expect(execFileSync).toHaveBeenCalledTimes(3)
  })

  test('skips screenshot generation when browser installation fails', async () => {
    vi.mocked(execFileSync)
      .mockImplementationOnce(() => Buffer.from(''))
      .mockImplementationOnce(() => Buffer.from(''))
      .mockImplementationOnce(() => {
        throw new Error('browser install failed')
      })

    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(showError).toHaveBeenCalledWith('Error installing Playwright browsers: browser install failed')
    expect(execFileSync).toHaveBeenCalledTimes(3)
  })

  test.each(['setup failed', null])('reports non-Error setup failures', async (error) => {
    vi.mocked(updateJsonFile).mockRejectedValueOnce(error)
    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(showError).toHaveBeenCalledWith(`Error adding 'nuxt-ignis' dependency: ${String(error)}`)
  })

  test('rejects an unrecognized package manager before execution', async () => {
    vi.mocked(getPackageManager).mockReturnValueOnce('pnpm & echo' as ReturnType<typeof getPackageManager>)
    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(execFileSync).not.toHaveBeenCalled()
  })
})
