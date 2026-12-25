import { execFileSync } from 'node:child_process'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeEach, expect, test, vi } from 'vitest'

vi.mock('node:child_process', () => ({
  execFileSync: vi.fn(),
}))

beforeEach(() => {
  vi.clearAllMocks()
  vi.resetModules()
})

test('runs the CLI test script in the CLI directory', async () => {
  await import('../ignis-cli-test.js')

  const cwd = dirname(fileURLToPath(new URL('../ignis-cli-test.js', import.meta.url)))
  if (process.platform === 'win32') {
    expect(execFileSync).toHaveBeenCalledWith(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'pnpm', 'test'], { cwd, stdio: 'inherit' })
  } else {
    expect(execFileSync).toHaveBeenCalledWith('pnpm', ['test'], { cwd, stdio: 'inherit' })
  }
})

test('propagates test command failures', async () => {
  vi.mocked(execFileSync).mockImplementationOnce(() => {
    throw new Error('test command failed')
  })

  await expect(import('../ignis-cli-test.js')).rejects.toThrow('test command failed')
})
