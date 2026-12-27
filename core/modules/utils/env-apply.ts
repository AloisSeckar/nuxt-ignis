import type { IgnisOptions } from '../02-features'

// custom bridge used to populate Ignis options from .env variables (if present)
// .env variables take precedence over options passed directly from nuxt.config.ts
export function envApply(opts: IgnisOptions) {
  // #215 - apply booleans only after validating the exact true/false value.
  const booleanEnv = (key: string, fallback: boolean): boolean => {
    const value = process.env[key]
    return value !== undefined ? value === 'true' : fallback
  }
  const integrationEnv = (key: string, fallback: boolean | Record<string, unknown>): boolean | Record<string, unknown> => {
    const value = process.env[key]
    if (value === undefined) return fallback
    if (value === 'true') return true
    if (value === 'false') return false
    return JSON.parse(value) as Record<string, unknown>
  }
  const enabledObjectEnv = (
    key: string,
    fallback: boolean | { enabled?: boolean, [key: string]: unknown },
  ): boolean | { enabled: boolean, [key: string]: unknown } | { enabled?: boolean, [key: string]: unknown } => {
    const value = process.env[key]
    if (value === undefined) return fallback
    if (value === 'true') {
      return typeof fallback === 'object'
        ? { ...fallback, enabled: true }
        : { enabled: true }
    }
    if (value === 'false') {
      return typeof fallback === 'object'
        ? { ...fallback, enabled: false }
        : { enabled: false }
    }
    const parsed = JSON.parse(value) as { enabled: boolean, [key: string]: unknown }
    return typeof fallback === 'object'
      ? { ...fallback, ...parsed }
      : parsed
  }

  // presets
  opts.preset ??= {}
  opts.preset.ui = process.env.NUXT_PUBLIC_IGNIS_PRESET_UI as 'nuxt-ui' | 'tailwind' | 'off' || opts.preset.ui || 'off'
  opts.preset.db = process.env.NUXT_PUBLIC_IGNIS_PRESET_DB as 'neon' | 'supabase' | 'off' || opts.preset.db || 'off'
  opts.preset.forms = process.env.NUXT_PUBLIC_IGNIS_PRESET_FORMS as 'vueform' | 'formkit' | 'off' || opts.preset.forms || 'off'
  opts.preset.validation = process.env.NUXT_PUBLIC_IGNIS_PRESET_VALIDATION as 'zod' | 'valibot' | 'off' || opts.preset.validation || 'off'

  // config
  opts.config ??= {}
  opts.config.html ??= {}
  opts.config.html.title = process.env.NUXT_PUBLIC_IGNIS_CONFIG_HTML_TITLE || opts.config.html.title || 'Nuxt Ignis App'
  opts.config.html.lang = process.env.NUXT_PUBLIC_IGNIS_CONFIG_HTML_LANG || opts.config.html.lang || 'en'
  opts.config.nuxt ??= {}
  opts.config.nuxt.ssr = booleanEnv('NUXT_PUBLIC_IGNIS_CONFIG_NUXT_SSR', opts.config.nuxt.ssr ?? true)
  opts.config.nuxt.pages = booleanEnv('NUXT_PUBLIC_IGNIS_CONFIG_NUXT_PAGES', opts.config.nuxt.pages ?? true)
  opts.config.nuxt.css = process.env.NUXT_PUBLIC_IGNIS_CONFIG_NUXT_CSS || opts.config.nuxt.css || undefined
  opts.config.nuxt.error = booleanEnv('NUXT_PUBLIC_IGNIS_CONFIG_NUXT_ERROR', opts.config.nuxt.error ?? true)
  opts.config.log ??= {}
  opts.config.log.level = process.env.NUXT_PUBLIC_IGNIS_CONFIG_LOG_LEVEL as 'info' | 'warn' | 'error' | 'debug' | undefined || opts.config.log.level || 'info'
  opts.config.warn ??= {}
  opts.config.warn.duplicates = booleanEnv('NUXT_PUBLIC_IGNIS_CONFIG_WARN_DUPLICATES', opts.config.warn.duplicates ?? true)

  // @nuxt-ignis/default
  opts.default ??= {}
  opts.default.eslint = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_ESLINT', opts.default.eslint ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['eslint']>
  opts.default.fonts = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_FONTS', opts.default.fonts ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['fonts']>
  opts.default.image = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_IMAGE', opts.default.image ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['image']>
  opts.default.scripts = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_SCRIPTS', opts.default.scripts ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['scripts']>
  opts.default.security = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_SECURITY', opts.default.security ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['security']>
  opts.default.auth = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_AUTH', opts.default.auth ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['auth']>
  opts.default.vueuse = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_VUEUSE', opts.default.vueuse ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['vueuse']>
  opts.default.pinia = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_PINIA', opts.default.pinia ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['pinia']>
  opts.default.css = integrationEnv('NUXT_PUBLIC_IGNIS_DEFAULT_CSS', opts.default.css ?? true) as NonNullable<NonNullable<IgnisOptions['default']>['css']>

  // @nuxt-ignis/ui
  opts.ui ??= {}
  opts.ui.tailwind = integrationEnv('NUXT_PUBLIC_IGNIS_UI_TAILWIND', opts.ui.tailwind || opts.preset.ui === 'tailwind' || false) as NonNullable<NonNullable<IgnisOptions['ui']>['tailwind']>
  opts.ui.openprops = integrationEnv('NUXT_PUBLIC_IGNIS_UI_OPENPROPS', opts.ui.openprops || false) as NonNullable<NonNullable<IgnisOptions['ui']>['openprops']>
  opts.ui.charts = integrationEnv('NUXT_PUBLIC_IGNIS_UI_CHARTS', opts.ui.charts || false) as NonNullable<NonNullable<IgnisOptions['ui']>['charts']>
  opts.ui.ui = integrationEnv('NUXT_PUBLIC_IGNIS_UI_UI', opts.ui.ui || opts.preset.ui === 'nuxt-ui' || false) as NonNullable<NonNullable<IgnisOptions['ui']>['ui']>

  // @nuxt-ignis/db
  opts.db ??= {}
  opts.db.neon = enabledObjectEnv('NUXT_PUBLIC_IGNIS_DB_NEON_ENABLED', opts.db.neon || opts.preset.db === 'neon' || false) as NonNullable<IgnisOptions['db']>['neon']
  opts.db.supabase = enabledObjectEnv('NUXT_PUBLIC_IGNIS_DB_SUPABASE_ENABLED', opts.db.supabase || opts.preset.db === 'supabase' || false) as NonNullable<IgnisOptions['db']>['supabase']
  if (typeof opts.db.supabase === 'object') {
    opts.db.supabase.types = process.env.NUXT_PUBLIC_IGNIS_DB_SUPABASE_TYPES || opts.db.supabase.types || false
  } else if (opts.db.supabase === true || opts.db.supabase === false) {
    opts.db.supabase = {
      enabled: opts.db.supabase,
      types: process.env.NUXT_PUBLIC_IGNIS_DB_SUPABASE_TYPES || false,
    }
  }

  // @nuxt-ignis/forms
  opts.forms ??= {}
  opts.forms.formkit = enabledObjectEnv('NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_ENABLED', opts.forms.formkit || opts.preset.forms === 'formkit' || false) as NonNullable<IgnisOptions['forms']>['formkit']
  if (typeof opts.forms.formkit === 'object') {
    opts.forms.formkit.default = process.env.NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_DEFAULT || opts.forms.formkit.default || ''
    opts.forms.formkit.config = process.env.NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_CONFIG || opts.forms.formkit.config || ''
  }
  opts.forms.vueform = enabledObjectEnv('NUXT_PUBLIC_IGNIS_FORMS_VUEFORM_ENABLED', opts.forms.vueform || opts.preset.forms === 'vueform' || false) as NonNullable<IgnisOptions['forms']>['vueform']

  // @nuxt-ignis/validation
  opts.validation ??= {}
  opts.validation.zod = integrationEnv('NUXT_PUBLIC_IGNIS_VALIDATION_ZOD', opts.validation.zod || opts.preset.validation === 'zod' || false) as NonNullable<IgnisOptions['validation']>['zod']
  opts.validation.valibot = integrationEnv('NUXT_PUBLIC_IGNIS_VALIDATION_VALIBOT', opts.validation.valibot || opts.preset.validation === 'valibot' || false) as NonNullable<IgnisOptions['validation']>['valibot']

  // @nuxt-ignis/content
  opts.content ??= {}
  opts.content.content = enabledObjectEnv('NUXT_PUBLIC_IGNIS_CONTENT_CONTENT_ENABLED', opts.content.content || false) as NonNullable<IgnisOptions['content']>['content']
  opts.content.i18n = enabledObjectEnv('NUXT_PUBLIC_IGNIS_CONTENT_I18N_ENABLED', opts.content.i18n || false) as NonNullable<IgnisOptions['content']>['i18n']
  if (typeof opts.content.i18n === 'object') {
    opts.content.i18n.default = process.env.NUXT_PUBLIC_IGNIS_CONTENT_I18N_DEFAULT || opts.content.i18n.default || 'en'
  }
  opts.content.seo = enabledObjectEnv('NUXT_PUBLIC_IGNIS_CONTENT_SEO_ENABLED', opts.content.seo || false) as NonNullable<IgnisOptions['content']>['seo']
  if (typeof opts.content.seo === 'object') {
    opts.content.seo.staticsite = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_SEO_STATICSITE', opts.content.seo.staticsite || false)
  }
  opts.content.social = enabledObjectEnv('NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_ENABLED', opts.content.social || false) as NonNullable<IgnisOptions['content']>['social']
  if (typeof opts.content.social === 'object') {
    opts.content.social.url = process.env.NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_URL || opts.content.social.url || ''
  }
  opts.content.pslo = enabledObjectEnv('NUXT_PUBLIC_IGNIS_CONTENT_PSLO_ENABLED', opts.content.pslo || false) as NonNullable<IgnisOptions['content']>['pslo']
  if (typeof opts.content.pslo === 'object') {
    opts.content.pslo.content = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_PSLO_CONTENT', opts.content.pslo.content || false)
  }

  // @nuxt-ignis/utils
  opts.utils ??= {}
  opts.utils.equipment = enabledObjectEnv('NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_ENABLED', opts.utils.equipment || false) as NonNullable<IgnisOptions['utils']>['equipment']
  if (typeof opts.utils.equipment === 'object') {
    opts.utils.equipment.composables = process.env.NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_COMPOSABLES || opts.utils.equipment.composables || ''
    opts.utils.equipment.plugins = process.env.NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_PLUGINS || opts.utils.equipment.plugins || ''
  }
  opts.utils.regexp = enabledObjectEnv('NUXT_PUBLIC_IGNIS_UTILS_REGEXP_ENABLED', opts.utils.regexp || false) as NonNullable<IgnisOptions['utils']>['regexp']
}
