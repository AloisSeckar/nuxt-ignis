import { defineNuxtModule, addPlugin, createResolver } from '@nuxt/kit'
import { ignisModuleDependencies, ignisModuleSetup } from './ignisUISetup'
import type { NuxtOptions } from 'nuxt/schema'

export interface IgnisUIOptions {
  ui?: boolean | { enabled: boolean }
  tailwind?: boolean | { enabled: boolean }
  openprops?: boolean | { enabled: boolean }
  charts?: boolean | { enabled: boolean }
}

export type NuxtIgnisUIOptions = NuxtOptions & {
  ignis: {
    ui?: IgnisUIOptions
  }
}

declare module 'nuxt/schema' {
  interface IgnisPublicRuntimeConfig {
    ui?: IgnisUIOptions
  }
  interface IgnisOptions {
    ui?: IgnisUIOptions
  }
  interface NuxtConfig {
    ignis?: Partial<IgnisOptions> | false
  }
}

export default defineNuxtModule<IgnisUIOptions>({
  meta: {
    name: '@nuxt-ignis/ui',
  },
  moduleDependencies(nuxt) {
    return ignisModuleDependencies(nuxt.options as NuxtIgnisUIOptions)
  },
  setup(_options, nuxt) {
    ignisModuleSetup(nuxt.options as NuxtIgnisUIOptions, nuxt)

    const resolver = createResolver(import.meta.url)
    addPlugin(resolver.resolve('./runtime/plugin'))
  },
})
