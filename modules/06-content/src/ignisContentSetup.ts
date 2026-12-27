import { randomBytes } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { addTemplate } from '@nuxt/kit'
import type { Nuxt, PublicRuntimeConfig, RuntimeConfig, NuxtOptions } from 'nuxt/schema'
import type { IgnisContentOptions, NuxtIgnisContentOptions } from './module'
import type { ModuleOptions as NuxtContentModuleOptions } from '@nuxt/content'

type NuxtContentOptions = Omit<NuxtOptions, 'content'> & {
  content?: Partial<NuxtContentModuleOptions>
}

// type augment for 'i18n:registerModule' hook
type I18nRegisterFn = (cfg: {
  langDir: string
  locales: Array<{ code: string, language: string, file: string }>
}) => void

function isEnabled(value: boolean | { enabled?: boolean } | undefined): boolean {
  if (typeof value === 'boolean') return value
  return value?.enabled ?? false
}

declare module '@nuxt/schema' {
  interface NuxtHooks {
    'i18n:registerModule': (register: I18nRegisterFn) => void
  }
}

export function ignisModuleDependencies(nuxtOptions: NuxtIgnisContentOptions) {
  console.debug('@nuxt-ignis/content - module dependencies are being resolved')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const modules: Record<string, any> = {}

  const options = nuxtOptions.ignis?.content

  // I18N
  if (isEnabled(options?.i18n)) {
    // evaluate passed in default locale
    let ignisDefaultLocale = typeof options?.i18n === 'object' ? options.i18n.default || 'en' : 'en'

    // scan locale files now so @nuxtjs/i18n has them when it initializes
    const localesDir = join(nuxtOptions.rootDir, 'i18n', 'locales')
    let localeFiles: string[] = []
    try {
      localeFiles = readdirSync(localesDir).filter(f => f.endsWith('.json'))
    } catch {
      console.warn(`No i18n locale files found in ${localesDir}`)
    }
    const localeCodes = localeFiles.map(f => f.replace('.json', ''))

    // ensure default locale exists and warn about misconfiguration
    if (localeCodes.length > 0 && !localeCodes.includes(ignisDefaultLocale)) {
      console.warn(`Configured default locale "${ignisDefaultLocale}" not found in ${localesDir}.`)
      console.warn(`Falling back to available "${localeCodes[0]}"`)
      ignisDefaultLocale = localeCodes[0]!
    }

    // pass config via `defaults` — moduleDependencies merges this into nuxt.options.i18n
    modules['@nuxtjs/i18n'] = {
      defaults: {
        locales: localeCodes.map(code => ({ code: code, file: `${code}.json` })),
        defaultLocale: ignisDefaultLocale,
      },
    }
    console.debug(`@nuxtjs/i18n module installed with locales: ${localeCodes.join(', ') || 'none'}`)
  }

  // SEO
  // module must be installed before @nuxt/content
  // (https://nuxtseo.com/docs/nuxt-seo/guides/nuxt-content)
  // + additional processing for modules included in SEO meta-module
  if (isEnabled(options?.seo)) {
    modules['@nuxtjs/seo'] = {}
    console.debug('@nuxtjs/seo module installed')

    // ogImage and Schema.org modules should be disabled with `ssr: false`
    if (nuxtOptions.ignis?.config?.nuxt?.ssr === false) {
      modules['nuxt-og-image'] = {
        defaults: { enabled: false },
      }
      modules['nuxt-schema-org'] = {
        defaults: { enabled: false },
      }
      console.debug('nuxt-og-image and nuxt-schema-org modules disabled due to ssr: false')
    }

    // enable zero-runtime sitemap generation for static sites
    if (typeof options?.seo === 'object' && options.seo.staticsite === true) {
      modules['@nuxtjs/sitemap'] = {
        defaults: { zeroRuntime: true },
      }
      modules['nuxt-og-image'] = {
        defaults: { zeroRuntime: true },
      }
      console.debug('@nuxtjs/sitemap configured to use zero-runtime')
    }

    // https://github.com/AloisSeckar/nuxt-ignis/issues/169
    // auto-generate NUXT_OG_IMAGE_SECRET if not provided by the user
    // but only if it is not surpressed by other config
    // and ONLY in dev mode
    // for production, original warning should be displayed
    const userOgImage = (nuxtOptions as { ogImage?: { enabled?: boolean, zeroRuntime?: boolean } }).ogImage
    const ssrEnabled = nuxtOptions.ignis?.config?.nuxt?.ssr !== false
    const ogImageDisabled = userOgImage?.enabled === false
    const zeroRuntime = userOgImage?.zeroRuntime === true || (typeof options?.seo === 'object' && options.seo.staticsite === true)
    const devMode = nuxtOptions.dev === true
    if (devMode && ssrEnabled && !ogImageDisabled && !zeroRuntime && !process.env.NUXT_OG_IMAGE_SECRET) {
      const secret = randomBytes(32).toString('hex')
      process.env.NUXT_OG_IMAGE_SECRET = secret
      console.debug('NUXT_OG_IMAGE_SECRET auto-generated for nuxt-og-image')

      // persist to project `.env` file for stability
      if (nuxtOptions.rootDir) {
        const envPath = join(nuxtOptions.rootDir, '.env')
        const existing = existsSync(envPath) ? readFileSync(envPath, 'utf8') : ''
        if (!/^\s*NUXT_OG_IMAGE_SECRET\s*=/m.test(existing)) {
          const sep = existing.length === 0 || existing.endsWith('\n') ? '' : '\n'
          const block = [
            '',
            '# Auto-generated by @nuxt-ignis/content',
            '# DO NOT ship this value in production!',
            '# Generate a fresh one with:',
            '#   npx nuxt-og-image generate-secret',
            `NUXT_OG_IMAGE_SECRET=${secret}`,
            '',
          ].join('\n')
          writeFileSync(envPath, existing + sep + block)
          console.debug(`NUXT_OG_IMAGE_SECRET persisted to .env file`)
        }
      }
    }
  }

  // Nuxt Content
  if (isEnabled(options?.content)) {
    modules['@nuxt/content'] = {
      defaults: {
        experimental: {
          sqliteConnector: 'native',
        },
      },
    }
    console.debug('@nuxt/content module installed')

    // auto-generate default configuration file if not exists
    const rootDir = nuxtOptions.rootDir
    const userConfig = existsSync(join(rootDir, 'content.config.ts'))
    if (!userConfig) {
      writeFileSync(
        join(rootDir, 'content.config.ts'),
        [
          '// Auto-generated by @nuxt-ignis/content',
          '// Extend the default {} object to customize the defaults',
          '// You can use the `defineContentCollection` helper to define more collections',
          '',
          `import { loadContentConfig } from '@nuxt-ignis/content/config'`,
          '',
          'export default loadContentConfig({',
          '  // your custom config here',
          '})',
          '',
        ].join('\n'),
      )
      console.debug('@nuxt-ignis/content - generated content.config.ts in project root')
    }
  }

  // Social Share
  if (isEnabled(options?.social)) {
    const socialUrl = typeof options?.social === 'object' ? options.social.url || '' : ''
    modules['@stefanobartoletti/nuxt-social-share'] = {
      defaults: {
        baseUrl: socialUrl,
      },
    }
    console.debug('@stefanobartoletti/nuxt-social-share module installed')
  }

  return modules
}

export function ignisModuleSetup(nuxtOptions: NuxtIgnisContentOptions, nuxt: Nuxt) {
  console.debug('@nuxt-ignis/content - module setup function runs')

  const options = nuxtOptions.ignis?.content

  // inject runtime config values
  nuxtOptions.runtimeConfig ||= {
    public: {} as PublicRuntimeConfig,
  } as RuntimeConfig

  const runtimeConfig = nuxtOptions.runtimeConfig.public as { ignis?: { content?: IgnisContentOptions } }
  runtimeConfig.ignis ??= {}
  runtimeConfig.ignis.content ??= {}
  runtimeConfig.ignis.content.content = typeof options?.content === 'boolean'
    ? { enabled: options.content }
    : options?.content ?? { enabled: false }
  runtimeConfig.ignis.content.i18n = typeof options?.i18n === 'boolean'
    ? { enabled: options.i18n, default: 'en' }
    : options?.i18n ?? { enabled: false, default: 'en' }
  runtimeConfig.ignis.content.seo = typeof options?.seo === 'boolean'
    ? { enabled: options.seo, staticsite: false }
    : options?.seo ?? { enabled: false, staticsite: false }
  runtimeConfig.ignis.content.social = typeof options?.social === 'boolean'
    ? { enabled: options.social, url: '' }
    : options?.social ?? { enabled: false, url: '' }
  runtimeConfig.ignis.content.pslo = typeof options?.pslo === 'boolean'
    ? { enabled: options.pslo, content: false }
    : options?.pslo ?? { enabled: false, content: false }

  // additional processing
  const effectiveOptions = runtimeConfig.ignis.content

  // i18n
  if (isEnabled(effectiveOptions.i18n)) {
    // scan user's i18n/locales/*.json at build time and generate static imports
    const localesDir = join(nuxtOptions.rootDir, 'i18n', 'locales')
    let localeFiles: string[] = []
    try {
      localeFiles = readdirSync(localesDir).filter(f => f.endsWith('.json'))
    } catch {
      console.warn(`No i18n locale files found in ${localesDir}`)
    }

    const localeCodes = localeFiles.map(f => f.replace('.json', ''))

    // generate a build-time template with JSON imports
    // uses relative paths from .nuxt/ for cross-platform compatibility
    const buildDir = nuxtOptions.buildDir
    const template = addTemplate({
      filename: 'ignis-i18n-locales.mjs',
      write: true,
      getContents: () => {
        const imports = localeFiles.map((file) => {
          const code = file.replace('.json', '')
          const absPath = join(localesDir, file)
          let relPath = relative(buildDir, absPath).replace(/\\/g, '/')
          if (!relPath.startsWith('.')) {
            relPath = './' + relPath
          }
          return `import ${code} from '${relPath}' with { type: 'json' }`
        })
        return [
          '// Auto-generated by @nuxt-ignis/content',
          ...imports,
          '',
          `export const localeMessages = { ${localeCodes.join(', ')} }`,
          `export const localeNames = [${localeCodes.map(c => `{ code: '${c}', file: '${c}.json' }`).join(', ')}]`,
          '',
        ].join('\n')
      },
    })

    // register alias for both Nuxt app and Nitro server
    nuxtOptions.alias ??= {}
    nuxtOptions.alias['#ignis-i18n-locales'] = template.dst
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nitro = ((nuxtOptions as any).nitro ??= {})
    nitro.alias ??= {}
    nitro.alias['#ignis-i18n-locales'] = template.dst

    // register discovered locales with @nuxtjs/i18n via its dedicated hook
    // see: https://i18n.nuxtjs.org/docs/guide/extend-messages
    if (nuxt && localeCodes.length > 0) {
      nuxt.hook('i18n:registerModule', (register) => {
        register({
          langDir: localesDir,
          locales: localeCodes.map(code => ({
            code,
            language: code,
            file: `${code}.json`,
          })),
        })
      })
    }

    console.debug(`i18n enabled with default locale: ${effectiveOptions.i18n?.default}`)
    console.debug(`i18n locale files found: ${localeCodes.join(', ') || 'none'}`)
  }

  // elrh-pslo
  if (isEnabled(effectiveOptions.pslo)) {
    console.debug('elrh-pslo enabled')
  }

  // pslo content hook (requires nuxt instance)
  if (isEnabled(effectiveOptions?.pslo)
    && isEnabled(effectiveOptions?.content)
    && typeof effectiveOptions?.pslo === 'object'
    && effectiveOptions.pslo.content === true) {
    // integration with Nuxt Content
    // if enabled, all Nuxt Content page data will be treated with "preventSingleLetterOrphans" function

    // transformation hook to apply the changes
    nuxt.hook('content:file:beforeParse', async (ctx: { file: { id: string, body: string } }) => {
      const { preventSingleLetterOrphans } = await import('elrh-pslo')
      const { file } = ctx
      file.body = preventSingleLetterOrphans(file.body)
      console.debug(`Nuxt Content file ${file.id} processed with elrh-pslo`)
    })

    // fix to force Nuxt Content to invalidate its cache
    // otherwise the hook won't be applied for the first time
    // and we would have to manually delete cached files
    const options = nuxt.options as NuxtContentOptions
    options.content ??= {}
    options.content.build ??= {}
    options.content.build.markdown ??= {}
    const markdown = options.content.build.markdown as Record<string, unknown>
    markdown.__ignisPsloContent = true

    console.debug('elrh-pslo + @nuxt/content integration enabled')
  }

  if (isEnabled(effectiveOptions.social)) {
    // @ts-expect-error 'socialShare' option will exist at this point
    if (!nuxtOptions.socialShare?.baseUrl && !effectiveOptions.social?.url) {
      console.warn('Base URL for `nuxt-social-share` is not set. Check https://nuxt-ignis.com/3-7-features-utils.html#nuxt-social-share to set it up correctly.')
    }
  }
}
