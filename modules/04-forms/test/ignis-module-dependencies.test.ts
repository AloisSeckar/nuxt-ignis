import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { join } from 'node:path'
import { ignisModuleDependencies } from '../src/ignisFormsSetup'
import type { NuxtIgnisFormsOptions } from '../src/module'

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'

vi.mock('node:fs', () => ({
  existsSync: vi.fn(() => false),
  mkdirSync: vi.fn(),
  writeFileSync: vi.fn(),
}))

const MOCK_ROOT_DIR = '/mock/project'

describe('@nuxt-ignis/forms - resolving module dependencies', () => {
  let debugSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {})
    vi.mocked(existsSync).mockReset().mockReturnValue(false)
    vi.mocked(writeFileSync).mockClear()
    vi.mocked(mkdirSync).mockClear()
  })

  afterEach(() => {
    debugSpy.mockRestore()
  })

  test('should add no modules by default', () => {
    expect(ignisModuleDependencies({} as NuxtIgnisFormsOptions)).toEqual({})

    expect(debugSpy).toHaveBeenCalledWith('@nuxt-ignis/forms - module dependencies are being resolved')
    expect(debugSpy).toHaveBeenCalledTimes(1)
  })

  test('should add @vueform/nuxt module if Vueform enabled', () => {
    expect(ignisModuleDependencies({
      rootDir: MOCK_ROOT_DIR,
      ignis: {
        forms: {
          vueform: {
            enabled: true,
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({
      '@vueform/nuxt': {},
    })

    expect(writeFileSync).toHaveBeenCalledWith(
      join(MOCK_ROOT_DIR, 'vueform.config.ts'),
      expect.stringContaining('loadVueformConfig'),
    )
    expect(debugSpy).toHaveBeenCalledWith('@nuxt-ignis/forms - module dependencies are being resolved')
    expect(debugSpy).toHaveBeenCalledWith('@vueform/nuxt module installed')
    expect(debugSpy).toHaveBeenCalledTimes(4)
  })

  test('should add no modules if Vueform disabled', () => {
    expect(ignisModuleDependencies({
      ignis: {
        forms: {
          vueform: {
            enabled: false,
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({})

    expect(debugSpy).toHaveBeenCalledWith('@nuxt-ignis/forms - module dependencies are being resolved')
    expect(debugSpy).toHaveBeenCalledTimes(1)
  })

  test('should add @formkit/nuxt module if FormKit enabled', () => {
    expect(ignisModuleDependencies({
      rootDir: MOCK_ROOT_DIR,
      ignis: {
        forms: {
          formkit: {
            enabled: true,
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({
      '@formkit/nuxt': {
        defaults: {
          autoImport: true,
          default: 'en',
          configFile: './formkit.config.ts',
        },
      },
    })

    expect(debugSpy).toHaveBeenCalledWith('@nuxt-ignis/forms - module dependencies are being resolved')
    expect(debugSpy).toHaveBeenCalledWith('@formkit/nuxt module installed')
    expect(debugSpy).toHaveBeenCalledTimes(3)
  })

  test('should add @formkit/nuxt module with custom config if FormKit enabled with options', () => {
    expect(ignisModuleDependencies({
      rootDir: MOCK_ROOT_DIR,
      ignis: {
        forms: {
          formkit: {
            enabled: true,
            default: 'de',
            config: './custom-formkit.config.ts',
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({
      '@formkit/nuxt': {
        defaults: {
          autoImport: true,
          default: 'de',
          configFile: './custom-formkit.config.ts',
        },
      },
    })

    expect(debugSpy).toHaveBeenCalledWith('@nuxt-ignis/forms - module dependencies are being resolved')
    expect(debugSpy).toHaveBeenCalledWith('@formkit/nuxt module installed')
    expect(debugSpy).toHaveBeenCalledTimes(2)
  })

  test('should add no modules if FormKit disabled', () => {
    expect(ignisModuleDependencies({
      ignis: {
        forms: {
          formkit: {
            enabled: false,
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({})

    expect(debugSpy).toHaveBeenCalledWith('@nuxt-ignis/forms - module dependencies are being resolved')
    expect(debugSpy).toHaveBeenCalledTimes(1)
  })

  test('should add both modules if both Vueform and FormKit enabled', () => {
    expect(ignisModuleDependencies({
      rootDir: MOCK_ROOT_DIR,
      ignis: {
        forms: {
          vueform: {
            enabled: true,
          },
          formkit: {
            enabled: true,
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({
      '@vueform/nuxt': {},
      '@formkit/nuxt': {
        defaults: {
          autoImport: true,
          default: 'en',
          configFile: './formkit.config.ts',
        },
      },
    })

    expect(debugSpy).toHaveBeenCalledWith('@nuxt-ignis/forms - module dependencies are being resolved')
    expect(debugSpy).toHaveBeenCalledWith('@vueform/nuxt module installed')
    expect(debugSpy).toHaveBeenCalledWith('@formkit/nuxt module installed')
    expect(debugSpy).toHaveBeenCalledTimes(6)
  })

  test('should use user vueform.config.ts when it exists in project root', () => {
    vi.mocked(existsSync).mockImplementation((p) => {
      return String(p) === join(MOCK_ROOT_DIR, 'vueform.config.ts')
    })
    expect(ignisModuleDependencies({
      rootDir: MOCK_ROOT_DIR,
      ignis: {
        forms: {
          vueform: {
            enabled: true,
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({
      '@vueform/nuxt': {},
    })
    expect(writeFileSync).toHaveBeenCalledTimes(1)
    expect(writeFileSync).toHaveBeenCalledWith(join(MOCK_ROOT_DIR, 'vueform.d.ts'), expect.any(String))
  })

  test('should use user formkit.config.ts when it exists in project root', () => {
    vi.mocked(existsSync).mockImplementation((p) => {
      return String(p) === join(MOCK_ROOT_DIR, 'formkit.config.ts')
    })
    expect(ignisModuleDependencies({
      rootDir: MOCK_ROOT_DIR,
      ignis: {
        forms: {
          formkit: {
            enabled: true,
          },
        },
      },
    } as NuxtIgnisFormsOptions)).toEqual({
      '@formkit/nuxt': {
        defaults: {
          autoImport: true,
          default: 'en',
          configFile: './formkit.config.ts',
        },
      },
    })
  })
})
