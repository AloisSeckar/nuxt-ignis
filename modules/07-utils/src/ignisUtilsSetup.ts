import type { PublicRuntimeConfig, RuntimeConfig } from 'nuxt/schema'
import type { IgnisUtilsOptions, NuxtIgnisUtilsOptions } from './module'

function isEnabled(value: boolean | { enabled?: boolean } | undefined): boolean {
  if (typeof value === 'boolean') return value
  return value?.enabled ?? false
}

export function ignisModuleDependencies(nuxtOptions: NuxtIgnisUtilsOptions) {
  console.debug('@nuxt-ignis/utils - module dependencies are being resolved')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const modules: Record<string, any> = {}

  const options = nuxtOptions.ignis?.utils

  // https://www.vue.equipment/
  if (isEnabled(options?.equipment)) {
    const equipmentConfig: Record<string, unknown> = {}
    const equipment = typeof options?.equipment === 'object' ? options.equipment : {}

    if (equipment.composables && equipment.composables.length > 0) {
      equipmentConfig.composables = equipment.composables.split(',').map(s => s.trim())
    }
    if (equipment.plugins && equipment.plugins.length > 0) {
      equipmentConfig.plugins = equipment.plugins.split(',').map(s => s.trim())
    }

    modules['@maas/vue-equipment/nuxt'] = {
      defaults: equipmentConfig,
    }
    console.debug('@maas/vue-equipment/nuxt module installed')
  }

  // https://regexp.dev/
  if (isEnabled(options?.regexp)) {
    modules['magic-regexp/nuxt'] = {}
    console.debug('magic-regexp/nuxt module installed')
  }

  return modules
}

export function ignisModuleSetup(nuxtOptions: NuxtIgnisUtilsOptions) {
  console.debug('@nuxt-ignis/utils - module setup function runs')

  const options = nuxtOptions.ignis?.utils

  // inject runtime config values
  nuxtOptions.runtimeConfig ||= {
    public: {} as PublicRuntimeConfig,
  } as RuntimeConfig

  const runtimeConfig = nuxtOptions.runtimeConfig.public as { ignis?: { utils?: IgnisUtilsOptions } }
  runtimeConfig.ignis ??= {}
  runtimeConfig.ignis.utils ??= {}
  runtimeConfig.ignis.utils.equipment = typeof options?.equipment === 'boolean'
    ? { enabled: options.equipment, composables: '', plugins: '' }
    : options?.equipment ?? { enabled: false, composables: '', plugins: '' }
  runtimeConfig.ignis.utils.regexp = typeof options?.regexp === 'boolean'
    ? { enabled: options.regexp }
    : options?.regexp ?? { enabled: false }
}
