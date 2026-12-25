import { createRequire } from 'node:module'
import { createFileFromWebTemplate, getPackageManager, showDebug, showError, showMessage, showWarning } from 'elrh-cosca'
import { afterEach, describe, expect, test, vi } from 'vitest'
import cliPackage from '../package.json' with { type: 'json' }

vi.mock('elrh-cosca', () => ({
  createFileFromWebTemplate: vi.fn(),
  getPackageManager: vi.fn(() => 'npm'),
  showDebug: vi.fn(),
  showError: vi.fn(),
  showMessage: vi.fn(),
  showWarning: vi.fn(),
}))

const standaloneCLI = await import('../bin/runner.js')

test('exposes only the nuxt-ignix executable', () => {
  expect(Object.keys(cliPackage.bin)).toEqual(['nuxt-ignix'])
})

test('forwards direct CLI invocation arguments and exit status to the standalone CLI package', async () => {
  const argv = process.argv
  const exitCode = process.exitCode
  const forwardRunCLI = vi.fn().mockResolvedValue(1)
  const cliModule = createRequire(new URL('../../core/bin/cli.js', import.meta.url)).resolve('nuxt-ignix/cli')
  vi.doMock(cliModule, () => ({ runCLI: forwardRunCLI }))
  process.argv = ['node', 'cli.js', 'setup', 'true']

  try {
    await import('../../core/bin/cli.js')
    expect(forwardRunCLI).toHaveBeenCalledWith(['setup', 'true'])
    expect(process.exitCode).toBe(1)
  } finally {
    vi.doUnmock(cliModule)
    process.argv = argv
    process.exitCode = exitCode
  }
})

test('runs the standalone executable regardless of its invocation path', async () => {
  const argv = process.argv
  const exitCode = process.exitCode
  const runCLI = vi.fn().mockResolvedValue(1)
  process.argv = ['node', 'linked-cli', 'set-css']
  vi.doMock('../bin/runner.js', () => ({ runCLI }))

  try {
    await import('../bin/cli.js')
    expect(runCLI).toHaveBeenCalledWith(['set-css'])
    expect(process.exitCode).toBe(1)
  } finally {
    vi.doUnmock('../bin/runner.js')
    process.argv = argv
    process.exitCode = exitCode
  }
})

describe('standalone CLI', () => {
  test('parses true and false as booleans', () => {
    expect(standaloneCLI.parseAutoRunArg('true')).toBe(true)
    expect(standaloneCLI.parseAutoRunArg('false')).toBe(false)
    expect(standaloneCLI.parseAutoRunArg(undefined)).toBe(false)
  })

  test('rejects an invalid setup mode', () => {
    expect(() => standaloneCLI.parseAutoRunArg('yes')).toThrow('must be "true" or "false"')
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  test.each([
    [['set-css'], 0],
    [['invalid-command'], 1],
  ])('wraps %s output with the CLI package version', async (args, expectedStatus) => {
    expect(await standaloneCLI.runCLI(args as string[])).toBe(expectedStatus)
    expect(vi.mocked(showMessage).mock.calls).toEqual([
      [{ message: '========================================', color: 'yellow' }],
      [{ message: `NUXT IGNIS CLI v${cliPackage.version}`, color: 'magenta', linesBefore: 0 }],
      [{ message: `NUXT IGNIS CLI v${cliPackage.version} FINISHED`, color: 'magenta' }],
      [{ message: '========================================', color: 'yellow', linesBefore: 0 }],
    ])
  })

  test.each([undefined, ['invalid-command']])('writes usage warning for %s', async (args) => {
    const status = await standaloneCLI.runCLI(args as string[] | undefined)

    expect(status).toBe(1)
    expect(showWarning).toHaveBeenCalledWith(expect.stringContaining('npx nuxt-ignix setup'))
  })

  test.each([
    [new Error('unexpected failure'), 'unexpected failure'],
    ['unexpected failure', 'unexpected failure'],
    [null, null],
  ])('reports unexpected thrown values and returns failure status', async (error, message) => {
    vi.mocked(getPackageManager).mockImplementationOnce(() => {
      throw error
    })
    expect(await standaloneCLI.runCLI(['invalid-command'])).toBe(1)
    expect(showError).toHaveBeenCalledWith(`[Nuxt Ignis] CLI failed: ${String(message)}`)
    expect(showMessage).toHaveBeenCalledWith({ message: `NUXT IGNIS CLI v${cliPackage.version} FINISHED`, color: 'magenta' })
    expect(showMessage).toHaveBeenLastCalledWith({ message: '========================================', color: 'yellow', linesBefore: 0 })
    if (error instanceof Error) {
      expect(showDebug).toHaveBeenCalledWith({ message: error.stack, linesBefore: 0 })
    } else {
      expect(showDebug).not.toHaveBeenCalled()
    }
  })

  test.each([
    ['set-app-vue', 'app/app.vue', 'core/app/app.vue'],
    ['set-css', 'app/assets/css/ignis.css', 'modules/01-default/src/runtime/css/ignis.css'],
    ['set-eslint', 'eslint.config.mjs', 'cli/bin/templates/eslint.config.mjs.template'],
    ['set-netlify', 'netlify.toml', 'cli/bin/templates/netlify.toml.template'],
    ['set-vscode', '.vscode/settings.json', 'cli/bin/templates/vscode-settings.json.template'],
  ])('passes %s template options to the scaffolding helper', async (action, targetPath, sourcePath) => {
    const status = await standaloneCLI.runCLI([action])

    expect(status).toBe(0)
    expect(createFileFromWebTemplate).toHaveBeenCalledWith({
      url: `https://raw.githubusercontent.com/AloisSeckar/nuxt-ignis/refs/tags/v${cliPackage.version}/${sourcePath}`,
      targetPath,
    })
  })

  test.each([
    ['set-app-vue', 'Error creating Ignis `app.vue` file'],
    ['set-css', 'Error creating Ignis CSS file'],
    ['set-eslint', 'Error creating ESLint config file'],
    ['set-netlify', 'Error creating Netlify TOML file'],
    ['set-vscode', 'Error creating VS Code settings file'],
  ])('reports %s failures and returns failure status', async (action, message) => {
    vi.mocked(createFileFromWebTemplate).mockRejectedValueOnce(new Error('template unavailable'))

    const status = await standaloneCLI.runCLI([action])

    expect(status).toBe(1)
    expect(showError).toHaveBeenCalledWith(`${message}: template unavailable`)
  })

  test.each(['template unavailable', null])('reports non-Error template failures', async (error) => {
    vi.mocked(createFileFromWebTemplate).mockRejectedValueOnce(error)
    expect(await standaloneCLI.runCLI(['set-css'])).toBe(1)
    expect(showError).toHaveBeenCalledWith(`Error creating Ignis CSS file: ${String(error)}`)
    expect(showError).toHaveBeenCalledWith(`[Nuxt Ignis] CLI failed: ${String(error)}`)
  })
})
