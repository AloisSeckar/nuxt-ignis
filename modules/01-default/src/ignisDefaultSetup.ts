import { createResolver } from '@nuxt/kit'
import type { IgnisDefaultOptions, NuxtIgnisDefaultOptions } from './module'
import type { PublicRuntimeConfig, RuntimeConfig } from 'nuxt/schema'

function isEnabled(value: boolean | { enabled: boolean } | undefined, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value
  return value?.enabled ?? fallback
}

export const ignisDefaultOptions: IgnisDefaultOptions = {
  eslint: true,
  fonts: true,
  image: true,
  scripts: true,
  security: true,
  auth: true,
  vueuse: true,
  pinia: true,
  css: true,
}

export function ignisModuleDependencies(nuxtOptions: NuxtIgnisDefaultOptions) {
  console.debug('@nuxt-ignis/default - module dependencies are being resolved')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const modules: Record<string, any> = {}

  let options = nuxtOptions.ignis?.default
  if (!options) {
    // NOTE: this would never happen unless the module runs in isolation
    // otherwise Nuxt Ignis startup will always provide defaults via core\modules\utils\env.ts
    console.debug('@nuxt-ignis/default - No options were provided, setting defaults')
    options = { ...ignisDefaultOptions }
  }

  if (isEnabled(options?.eslint, true)) {
    // https://nuxt.com/modules/eslint
    modules['@nuxt/eslint'] = { }
    console.debug('@nuxt/eslint module installed')
  }

  // https://nuxt.com/modules/fonts
  if (isEnabled(options?.fonts, true)) {
    modules['@nuxt/fonts'] = { }
    console.debug('@nuxt/fonts module installed')
  }

  // https://image.nuxt.com/
  if (isEnabled(options?.image, true)) {
    modules['@nuxt/image'] = { }
    console.debug('@nuxt/image module installed')
  }

  // https://scripts.nuxt.com/
  if (isEnabled(options?.scripts, true)) {
    modules['@nuxt/scripts'] = { }
    console.debug('@nuxt/scripts module installed')
  }

  // https://nuxt.com/modules/security
  if (isEnabled(options?.security, true)) {
    // temp workaround for nuxt-security incompatibility with Vite v8
    // https://github.com/AloisSeckar/nuxt-ignis/issues/212
    // TODO remove once nuxt-security is updated
    modules['nuxt-security'] = {
      defaults: {
        removeLoggers: false,
      },
    }
    console.debug('nuxt-security module installed')
  }

  // https://github.com/atinux/nuxt-auth-utils
  if (isEnabled(options?.auth, true)) {
    modules['nuxt-auth-utils'] = { }
    console.debug('nuxt-auth-utils module installed')
  }

  // https://nuxt.com/modules/vueuse
  if (isEnabled(options?.vueuse, true)) {
    modules['@vueuse/nuxt'] = { }
    console.debug('@vueuse/nuxt module installed')
  }

  // https://pinia.vuejs.org/ssr/nuxt.html
  if (isEnabled(options?.pinia, true)) {
    modules['@pinia/nuxt'] = { }
    console.debug('@pinia/nuxt module installed')
  }

  return modules
}

export function ignisModuleSetup(nuxtOptions: NuxtIgnisDefaultOptions) {
  console.debug('@nuxt-ignis/default - module setup function runs')

  const options = nuxtOptions.ignis?.default

  // inject runtime config values
  nuxtOptions.runtimeConfig ||= {
    public: {} as PublicRuntimeConfig,
  } as RuntimeConfig

  const runtimeConfig = nuxtOptions.runtimeConfig!.public as { ignis?: { default?: IgnisDefaultOptions } }
  runtimeConfig.ignis ??= {}
  runtimeConfig.ignis.default ??= {}
  runtimeConfig.ignis.default.eslint ??= options?.eslint ?? true
  runtimeConfig.ignis.default.fonts ??= options?.fonts ?? true
  runtimeConfig.ignis.default.image ??= options?.image ?? true
  runtimeConfig.ignis.default.scripts ??= options?.scripts ?? true
  runtimeConfig.ignis.default.security ??= options?.security ?? true
  runtimeConfig.ignis.default.auth ??= options?.auth ?? true
  runtimeConfig.ignis.default.vueuse ??= options?.vueuse ?? true
  runtimeConfig.ignis.default.pinia ??= options?.pinia ?? true
  runtimeConfig.ignis.default.css ??= options?.css ?? true

  // additional processing
  const effectiveOptions = runtimeConfig.ignis.default

  // include default css file if enabled
  if (isEnabled(effectiveOptions.css, true)) {
    nuxtOptions.css ||= []
    const resolver = createResolver(import.meta.url)
    nuxtOptions.css.push(resolver.resolve('./runtime/css/ignis.css'))
    console.debug('default CSS file included')
  }
}
