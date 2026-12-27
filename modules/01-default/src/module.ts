import { addPlugin, createResolver, defineNuxtModule } from '@nuxt/kit'
import { ignisDefaultOptions, ignisModuleDependencies, ignisModuleSetup } from './ignisDefaultSetup'
import type { NuxtOptions } from 'nuxt/schema'

export interface IgnisDefaultOptions {
  eslint?: boolean | { enabled: boolean }
  fonts?: boolean | { enabled: boolean }
  image?: boolean | { enabled: boolean }
  scripts?: boolean | { enabled: boolean }
  security?: boolean | { enabled: boolean }
  vueuse?: boolean | { enabled: boolean }
  pinia?: boolean | { enabled: boolean }
  auth?: boolean | { enabled: boolean }
  // include default css file
  css?: boolean | { enabled: boolean }
}

export type NuxtIgnisDefaultOptions = Partial<NuxtOptions> & {
  ignis: {
    default?: IgnisDefaultOptions
  }
}

declare module 'nuxt/schema' {
  interface IgnisPublicRuntimeConfig {
    default?: IgnisDefaultOptions
  }
  interface IgnisOptions {
    default?: IgnisDefaultOptions
  }
  interface NuxtConfig {
    ignis?: Partial<IgnisOptions> | false
  }
}

export default defineNuxtModule<IgnisDefaultOptions>({
  meta: {
    name: '@nuxt-ignis/default',
  },
  defaults: {
    ...ignisDefaultOptions,
  },
  moduleDependencies(nuxt) {
    return ignisModuleDependencies(nuxt.options as NuxtIgnisDefaultOptions)
  },
  setup(_options, nuxt) {
    ignisModuleSetup(nuxt.options as NuxtIgnisDefaultOptions)

    const resolver = createResolver(import.meta.url)
    addPlugin(resolver.resolve('./runtime/plugin'))
  },
})
