import type { IgnisOptions } from '../02-features'

// custom bridge used to populate Ignis options from .env variables (if present)
// .env variables take precedence over options passed directly from nuxt.config.ts
export function envApply(opts: IgnisOptions) {
  // #215 - apply booleans only after validating the exact true/false value.
  const booleanEnv = (key: string, fallback: boolean): boolean => {
    const value = process.env[key]
    return value !== undefined ? value === 'true' : fallback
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
  opts.default.eslint = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_ESLINT', opts.default.eslint ?? true)
  opts.default.fonts = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_FONTS', opts.default.fonts ?? true)
  opts.default.image = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_IMAGE', opts.default.image ?? true)
  opts.default.scripts = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_SCRIPTS', opts.default.scripts ?? true)
  opts.default.security = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_SECURITY', opts.default.security ?? true)
  opts.default.auth = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_AUTH', opts.default.auth ?? true)
  opts.default.vueuse = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_VUEUSE', opts.default.vueuse ?? true)
  opts.default.pinia = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_PINIA', opts.default.pinia ?? true)
  opts.default.css = booleanEnv('NUXT_PUBLIC_IGNIS_DEFAULT_CSS', opts.default.css ?? true)

  // @nuxt-ignis/ui
  opts.ui ??= {}
  opts.ui.tailwind = booleanEnv('NUXT_PUBLIC_IGNIS_UI_TAILWIND', opts.ui.tailwind || opts.preset.ui === 'tailwind' || false)
  opts.ui.openprops = booleanEnv('NUXT_PUBLIC_IGNIS_UI_OPENPROPS', opts.ui.openprops || false)
  opts.ui.charts = booleanEnv('NUXT_PUBLIC_IGNIS_UI_CHARTS', opts.ui.charts || false)
  opts.ui.ui = booleanEnv('NUXT_PUBLIC_IGNIS_UI_UI', opts.ui.ui || opts.preset.ui === 'nuxt-ui' || false)

  // @nuxt-ignis/db
  opts.db ??= {}
  opts.db.neon ??= {}
  opts.db.neon.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_DB_NEON_ENABLED', opts.db.neon.enabled || opts.preset.db === 'neon' || false)
  opts.db.supabase ??= {}
  opts.db.supabase.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_DB_SUPABASE_ENABLED', opts.db.supabase.enabled || opts.preset.db === 'supabase' || false)
  opts.db.supabase.types = process.env.NUXT_PUBLIC_IGNIS_DB_SUPABASE_TYPES || opts.db.supabase.types || false

  // @nuxt-ignis/forms
  opts.forms ??= {}
  opts.forms.formkit ??= {}
  opts.forms.formkit.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_ENABLED', opts.forms.formkit.enabled || opts.preset.forms === 'formkit' || false)
  opts.forms.formkit.default = process.env.NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_DEFAULT || opts.forms.formkit.default || ''
  opts.forms.formkit.config = process.env.NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_CONFIG || opts.forms.formkit.config || ''
  opts.forms.vueform ??= {}
  opts.forms.vueform.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_FORMS_VUEFORM_ENABLED', opts.forms.vueform.enabled || opts.preset.forms === 'vueform' || false)

  // @nuxt-ignis/validation
  opts.validation ??= {}
  opts.validation.zod = booleanEnv('NUXT_PUBLIC_IGNIS_VALIDATION_ZOD', opts.validation.zod || opts.preset.validation === 'zod' || false)
  opts.validation.valibot = booleanEnv('NUXT_PUBLIC_IGNIS_VALIDATION_VALIBOT', opts.validation.valibot || opts.preset.validation === 'valibot' || false)

  // @nuxt-ignis/content
  opts.content ??= {}
  opts.content.content ??= {}
  opts.content.content.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_CONTENT_ENABLED', opts.content.content.enabled || false)
  opts.content.i18n ??= {}
  opts.content.i18n.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_I18N_ENABLED', opts.content.i18n.enabled || false)
  opts.content.i18n.default = process.env.NUXT_PUBLIC_IGNIS_CONTENT_I18N_DEFAULT || opts.content.i18n.default || 'en'
  opts.content.seo ??= {}
  opts.content.seo.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_SEO_ENABLED', opts.content.seo.enabled || false)
  opts.content.seo.staticsite = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_SEO_STATICSITE', opts.content.seo.staticsite || false)

  opts.content.social ??= {}
  opts.content.social.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_ENABLED', opts.content.social.enabled || false)
  opts.content.social.url = process.env.NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_URL || opts.content.social.url || ''
  opts.content.pslo ??= {}
  opts.content.pslo.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_PSLO_ENABLED', opts.content.pslo.enabled || false)
  opts.content.pslo.content = booleanEnv('NUXT_PUBLIC_IGNIS_CONTENT_PSLO_CONTENT', opts.content.pslo.content || false)

  // @nuxt-ignis/utils
  opts.utils ??= {}
  opts.utils.equipment ??= {}
  opts.utils.equipment.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_ENABLED', opts.utils.equipment.enabled || false)
  opts.utils.equipment.composables = process.env.NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_COMPOSABLES || opts.utils.equipment.composables || ''
  opts.utils.equipment.plugins = process.env.NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_PLUGINS || opts.utils.equipment.plugins || ''
  opts.utils.regexp ??= {}
  opts.utils.regexp.enabled = booleanEnv('NUXT_PUBLIC_IGNIS_UTILS_REGEXP_ENABLED', opts.utils.regexp.enabled || false)
}
