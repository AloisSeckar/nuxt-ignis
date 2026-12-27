import { defineNuxtModule, addPlugin, createResolver } from '@nuxt/kit'
import { ignisModuleDependencies, ignisModuleSetup } from './ignisFormsSetup'
import type { NuxtOptions } from 'nuxt/schema'

export interface IgnisFormsOptions {
  formkit?: boolean | {
    enabled?: boolean
    default?: string
    config?: string
  }
  vueform?: boolean | {
    enabled?: boolean
  }
}

export type NuxtIgnisFormsOptions = NuxtOptions & {
  ignis: {
    forms?: IgnisFormsOptions
  }
}

declare module 'nuxt/schema' {
  interface IgnisPublicRuntimeConfig {
    forms?: IgnisFormsOptions
  }
  interface IgnisOptions {
    forms?: IgnisFormsOptions
  }
  interface NuxtConfig {
    ignis?: Partial<IgnisOptions> | false
  }
}

export default defineNuxtModule<IgnisFormsOptions>({
  meta: {
    name: '@nuxt-ignis/forms',
  },
  moduleDependencies(nuxt) {
    return ignisModuleDependencies(nuxt.options as NuxtIgnisFormsOptions)
  },
  setup(_options, nuxt) {
    ignisModuleSetup(nuxt.options as NuxtIgnisFormsOptions)

    const resolver = createResolver(import.meta.url)
    addPlugin(resolver.resolve('./runtime/plugin'))
  },
})
