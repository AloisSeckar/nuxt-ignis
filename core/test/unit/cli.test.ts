import { createFileFromWebTemplate } from 'elrh-cosca'
import { afterEach, describe, expect, test, vi } from 'vitest'

vi.mock('elrh-cosca', () => ({
  createFileFromWebTemplate: vi.fn(),
  getPackageManager: vi.fn(() => 'npm'),
}))

const { parseAutoRunArg, runCLI } = await import('../../bin/cli.js')

describe('CLI setup mode', () => {
  test('parses true and false as booleans', () => {
    expect(parseAutoRunArg('true')).toBe(true)
    expect(parseAutoRunArg('false')).toBe(false)
    expect(parseAutoRunArg(undefined)).toBe(false)
  })

  test('rejects an invalid setup mode', () => {
    expect(() => parseAutoRunArg('yes')).toThrow('must be "true" or "false"')
  })
})

describe('CLI exit status', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test.each([undefined, ['invalid-command']])('writes usage warning for %s', async (args) => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const status = await runCLI(args as string[] | undefined)

    expect(status).toBe(1)
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Usage:'))
  })

  test('returns failure status when a scaffold fails', async () => {
    vi.mocked(createFileFromWebTemplate).mockRejectedValueOnce(new Error('template unavailable'))

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const status = await runCLI(['set-css'])

    expect(status).toBe(1)
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Error creating Ignis CSS file'), 'template unavailable')
  })
})
