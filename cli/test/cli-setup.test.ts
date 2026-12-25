import { execFileSync } from 'node:child_process'
import {
  createFileFromWebTemplate, deletePath, getPackageManager, hasJsonKey, pathExists,
  removeFromJsonFile, updateConfigFile, updateJsonFile, updateTextFile,
} from 'elrh-cosca'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import corePackage from '../../core/package.json' with { type: 'json' }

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
      patch: { 'nuxt-ignis': corePackage.version },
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
      url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${corePackage.version}/cli/bin/templates/pnpm-workspace.yaml.template`,
      targetPath: 'pnpm-workspace.yaml',
    }))
    expect(createFileFromWebTemplate).toHaveBeenCalledWith(expect.objectContaining({
      url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${corePackage.version}/cli/bin/templates/nuxtrc.template`,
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

  test('reports install failures', async () => {
    vi.mocked(execFileSync).mockImplementationOnce(() => {
      throw new Error('install failed')
    })
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Error running `pnpm install`'), 'install failed')
  })

  test.each(['setup failed', null])('reports non-Error setup failures', async (error) => {
    vi.mocked(updateJsonFile).mockRejectedValueOnce(error)
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(errorSpy).toHaveBeenCalledWith('Error adding \'nuxt-ignis\' dependency:\n', error)
  })

  test('rejects an unrecognized package manager before execution', async () => {
    vi.mocked(getPackageManager).mockReturnValueOnce('pnpm & echo' as ReturnType<typeof getPackageManager>)
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(setup(true)).rejects.toThrow('Nuxt Ignis setup completed with errors.')
    expect(execFileSync).not.toHaveBeenCalled()
  })
})
