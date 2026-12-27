import type { Nuxt, PublicRuntimeConfig, RuntimeConfig } from 'nuxt/schema'
import type { IgnisDBOptions, NuxtIgnisDBOptions } from './module'

function isEnabled(value: boolean | { enabled?: boolean } | undefined): boolean {
  if (typeof value === 'boolean') return value
  return value?.enabled ?? false
}

export function ignisModuleDependencies(nuxtOptions: NuxtIgnisDBOptions) {
  console.debug('@nuxt-ignis/db - module dependencies are being resolved')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const modules: Record<string, any> = {}

  const options = nuxtOptions.ignis?.db

  if (isEnabled(options?.neon)) {
    modules['nuxt-neon'] = { }
    console.debug('nuxt-neon module installed')
  }

  if (isEnabled(options?.supabase)) {
    modules['@nuxtjs/supabase'] = {
      defaults: {
        redirect: false, // https://github.com/supabase/supabase/issues/16551#issuecomment-1685300935
        types: (typeof options.supabase === 'object' ? options.supabase.types : false) || false as const,
      },
    }
    console.debug('@nuxtjs/supabase module installed')
  }

  return modules
}

export function ignisModuleSetup(nuxtOptions: NuxtIgnisDBOptions, nuxt: Nuxt) {
  console.debug('@nuxt-ignis/db - module setup function runs')

  const options = nuxtOptions.ignis?.db

  // inject runtime config values
  nuxtOptions.runtimeConfig ||= {
    public: {} as PublicRuntimeConfig,
  } as RuntimeConfig

  const runtimeConfig = nuxtOptions.runtimeConfig.public as { ignis?: { db?: IgnisDBOptions } }
  runtimeConfig.ignis ??= {}
  runtimeConfig.ignis.db ??= {}
  runtimeConfig.ignis.db.neon ??= {}
  if (typeof options?.neon === 'boolean') runtimeConfig.ignis.db.neon = { enabled: options.neon }
  else runtimeConfig.ignis.db.neon = options?.neon ?? { enabled: false }
  runtimeConfig.ignis.db.supabase ??= {}
  if (typeof options?.supabase === 'boolean') runtimeConfig.ignis.db.supabase = { enabled: options.supabase, types: false }
  else runtimeConfig.ignis.db.supabase = options?.supabase ?? { enabled: false, types: false }

  // additional processing

  // fix for nuxt-neon integration - increase default limit of Node.js event listeners
  // to prevent possible MaxListenersExceededWarning in dev mode
  if (isEnabled(options?.neon)) {
    nuxt.hook('vite:serverCreated', (viteServer) => {
      viteServer.middlewares.use((_req, res, next) => {
        res.setMaxListeners(20)
        next()
      })
    })
  }
}
