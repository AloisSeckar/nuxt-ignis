// https://github.com/AloisSeckar/nuxt-ignis/issues/171
// Invalid .env variables would override expected config objects and may cause
// unpredicted behavior. This rejects such variables before resolution starts.

const IGNIS_CONFIG_NODES: Record<string, string[]> = {
  // 1-level: top-level section roots
  NUXT_PUBLIC_IGNIS_CONFIG: [
    'NUXT_PUBLIC_IGNIS_CONFIG_HTML_TITLE',
    'NUXT_PUBLIC_IGNIS_CONFIG_HTML_LANG',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_SSR',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_PAGES',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_CSS',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_ERROR',
    'NUXT_PUBLIC_IGNIS_CONFIG_LOG_LEVEL',
    'NUXT_PUBLIC_IGNIS_CONFIG_WARN_DUPLICATES',
  ],
  NUXT_PUBLIC_IGNIS_PRESET: [
    'NUXT_PUBLIC_IGNIS_PRESET_UI',
    'NUXT_PUBLIC_IGNIS_PRESET_DB',
    'NUXT_PUBLIC_IGNIS_PRESET_FORMS',
    'NUXT_PUBLIC_IGNIS_PRESET_VALIDATION',
  ],
  NUXT_PUBLIC_IGNIS_DEFAULT: [
    'NUXT_PUBLIC_IGNIS_DEFAULT_ESLINT',
    'NUXT_PUBLIC_IGNIS_DEFAULT_FONTS',
    'NUXT_PUBLIC_IGNIS_DEFAULT_IMAGE',
    'NUXT_PUBLIC_IGNIS_DEFAULT_SCRIPTS',
    'NUXT_PUBLIC_IGNIS_DEFAULT_SECURITY',
    'NUXT_PUBLIC_IGNIS_DEFAULT_AUTH',
    'NUXT_PUBLIC_IGNIS_DEFAULT_VUEUSE',
    'NUXT_PUBLIC_IGNIS_DEFAULT_PINIA',
    'NUXT_PUBLIC_IGNIS_DEFAULT_CSS',
  ],
  NUXT_PUBLIC_IGNIS_UI: [
    'NUXT_PUBLIC_IGNIS_UI_UI',
    'NUXT_PUBLIC_IGNIS_UI_TAILWIND',
    'NUXT_PUBLIC_IGNIS_UI_OPENPROPS',
    'NUXT_PUBLIC_IGNIS_UI_CHARTS',
  ],
  NUXT_PUBLIC_IGNIS_DB: [
    'NUXT_PUBLIC_IGNIS_DB_NEON_ENABLED',
    'NUXT_PUBLIC_IGNIS_DB_SUPABASE_ENABLED',
    'NUXT_PUBLIC_IGNIS_DB_SUPABASE_TYPES',
  ],
  NUXT_PUBLIC_IGNIS_FORMS: [
    'NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_ENABLED',
    'NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_DEFAULT',
    'NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_CONFIG',
    'NUXT_PUBLIC_IGNIS_FORMS_VUEFORM_ENABLED',
  ],
  NUXT_PUBLIC_IGNIS_VALIDATION: [
    'NUXT_PUBLIC_IGNIS_VALIDATION_ZOD',
    'NUXT_PUBLIC_IGNIS_VALIDATION_VALIBOT',
  ],
  NUXT_PUBLIC_IGNIS_CONTENT: [
    'NUXT_PUBLIC_IGNIS_CONTENT_CONTENT_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_I18N_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_I18N_DEFAULT',
    'NUXT_PUBLIC_IGNIS_CONTENT_SEO_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_SEO_STATICSITE',
    'NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_URL',
    'NUXT_PUBLIC_IGNIS_CONTENT_PSLO_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_PSLO_CONTENT',
  ],
  NUXT_PUBLIC_IGNIS_UTILS: [
    'NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_ENABLED',
    'NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_COMPOSABLES',
    'NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_PLUGINS',
    'NUXT_PUBLIC_IGNIS_UTILS_REGEXP_ENABLED',
  ],

  // 2-level: sub-section roots
  NUXT_PUBLIC_IGNIS_CONFIG_HTML: [
    'NUXT_PUBLIC_IGNIS_CONFIG_HTML_TITLE',
    'NUXT_PUBLIC_IGNIS_CONFIG_HTML_LANG',
  ],
  NUXT_PUBLIC_IGNIS_CONFIG_NUXT: [
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_SSR',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_PAGES',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_CSS',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_ERROR',
  ],
  NUXT_PUBLIC_IGNIS_CONFIG_LOG: [
    'NUXT_PUBLIC_IGNIS_CONFIG_LOG_LEVEL',
  ],
  NUXT_PUBLIC_IGNIS_CONFIG_WARN: [
    'NUXT_PUBLIC_IGNIS_CONFIG_WARN_DUPLICATES',
  ],
  NUXT_PUBLIC_IGNIS_DB_NEON: [
    'NUXT_PUBLIC_IGNIS_DB_NEON_ENABLED',
  ],
  NUXT_PUBLIC_IGNIS_DB_SUPABASE: [
    'NUXT_PUBLIC_IGNIS_DB_SUPABASE_ENABLED',
    'NUXT_PUBLIC_IGNIS_DB_SUPABASE_TYPES',
  ],
  NUXT_PUBLIC_IGNIS_FORMS_FORMKIT: [
    'NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_ENABLED',
    'NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_DEFAULT',
    'NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_CONFIG',
  ],
  NUXT_PUBLIC_IGNIS_FORMS_VUEFORM: [
    'NUXT_PUBLIC_IGNIS_FORMS_VUEFORM_ENABLED',
  ],
  NUXT_PUBLIC_IGNIS_CONTENT_CONTENT: [
    'NUXT_PUBLIC_IGNIS_CONTENT_CONTENT_ENABLED',
  ],
  NUXT_PUBLIC_IGNIS_CONTENT_I18N: [
    'NUXT_PUBLIC_IGNIS_CONTENT_I18N_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_I18N_DEFAULT',
  ],
  NUXT_PUBLIC_IGNIS_CONTENT_SEO: [
    'NUXT_PUBLIC_IGNIS_CONTENT_SEO_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_SEO_STATICSITE',
  ],
  NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL: [
    'NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_URL',
  ],
  NUXT_PUBLIC_IGNIS_CONTENT_PSLO: [
    'NUXT_PUBLIC_IGNIS_CONTENT_PSLO_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_PSLO_CONTENT',
  ],
  NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT: [
    'NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_ENABLED',
    'NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_COMPOSABLES',
    'NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_PLUGINS',
  ],
  NUXT_PUBLIC_IGNIS_UTILS_REGEXP: [
    'NUXT_PUBLIC_IGNIS_UTILS_REGEXP_ENABLED',
  ],
}

/**
 * Validates that:
 * 1) No protected config variable is set directly via .env file
 *    - For example having `NUXT_PUBLIC_IGNIS_CONFIG=true` would trigger an error.
 *    - This guard causes startup to fail fast when such issues are detected.
 * 2) Boolean and enum environment variables have valid values
 *    - Forbids passing anything else than `true` or `false` for boolean variables.
 *    - Restricts enum variables to their allowed set of string literals.
 */
export function envValidate(): void {
  const violations: string[] = []

  for (const [forbiddenKey, suggestions] of Object.entries(IGNIS_CONFIG_NODES)) {
    if (process.env[forbiddenKey] !== undefined) {
      violations.push(
        `  • "${forbiddenKey}" is an object node and must not be set directly.\n`
        + `    Use one of: ${suggestions.join(', ')}`,
      )
    }
  }

  // #215 - reject malformed boolean and enum values instead of silently disabling features

  const BOOLEAN_ENV_KEYS = [
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_SSR',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_PAGES',
    'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_ERROR',
    'NUXT_PUBLIC_IGNIS_CONFIG_WARN_DUPLICATES',
    'NUXT_PUBLIC_IGNIS_DEFAULT_ESLINT',
    'NUXT_PUBLIC_IGNIS_DEFAULT_FONTS',
    'NUXT_PUBLIC_IGNIS_DEFAULT_IMAGE',
    'NUXT_PUBLIC_IGNIS_DEFAULT_SCRIPTS',
    'NUXT_PUBLIC_IGNIS_DEFAULT_SECURITY',
    'NUXT_PUBLIC_IGNIS_DEFAULT_AUTH',
    'NUXT_PUBLIC_IGNIS_DEFAULT_VUEUSE',
    'NUXT_PUBLIC_IGNIS_DEFAULT_PINIA',
    'NUXT_PUBLIC_IGNIS_DEFAULT_CSS',
    'NUXT_PUBLIC_IGNIS_UI_TAILWIND',
    'NUXT_PUBLIC_IGNIS_UI_OPENPROPS',
    'NUXT_PUBLIC_IGNIS_UI_CHARTS',
    'NUXT_PUBLIC_IGNIS_UI_UI',
    'NUXT_PUBLIC_IGNIS_DB_NEON_ENABLED',
    'NUXT_PUBLIC_IGNIS_DB_SUPABASE_ENABLED',
    'NUXT_PUBLIC_IGNIS_FORMS_FORMKIT_ENABLED',
    'NUXT_PUBLIC_IGNIS_FORMS_VUEFORM_ENABLED',
    'NUXT_PUBLIC_IGNIS_VALIDATION_ZOD',
    'NUXT_PUBLIC_IGNIS_VALIDATION_VALIBOT',
    'NUXT_PUBLIC_IGNIS_CONTENT_CONTENT_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_I18N_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_SEO_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_SEO_STATICSITE',
    'NUXT_PUBLIC_IGNIS_CONTENT_SOCIAL_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_PSLO_ENABLED',
    'NUXT_PUBLIC_IGNIS_CONTENT_PSLO_CONTENT',
    'NUXT_PUBLIC_IGNIS_UTILS_EQUIPMENT_ENABLED',
    'NUXT_PUBLIC_IGNIS_UTILS_REGEXP_ENABLED',
  ]

  for (const key of BOOLEAN_ENV_KEYS) {
    const value = process.env[key]
    let valid = value === undefined || value === 'true' || value === 'false'
    const allowsObject = value !== undefined
      && key !== 'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_SSR'
      && key !== 'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_PAGES'
      && key !== 'NUXT_PUBLIC_IGNIS_CONFIG_NUXT_ERROR'
      && key !== 'NUXT_PUBLIC_IGNIS_CONFIG_WARN_DUPLICATES'
      && key !== 'NUXT_PUBLIC_IGNIS_CONTENT_SEO_STATICSITE'
      && key !== 'NUXT_PUBLIC_IGNIS_CONTENT_PSLO_CONTENT'
    if (allowsObject && !valid) {
      try {
        const parsed = JSON.parse(value) as unknown
        valid = typeof parsed === 'object'
          && parsed !== null
          && typeof (parsed as { enabled?: unknown }).enabled === 'boolean'
      } catch {
        valid = false
      }
    }
    if (!valid) {
      violations.push(
        `  • "${key}" must be "true", "false", or a JSON object with a boolean "enabled" property. Received: "${value}".`,
      )
    }
  }

  const ENUM_ENV_VALUES: Record<string, string[]> = {
    NUXT_PUBLIC_IGNIS_PRESET_UI: ['nuxt-ui', 'tailwind', 'off'],
    NUXT_PUBLIC_IGNIS_PRESET_DB: ['neon', 'supabase', 'off'],
    NUXT_PUBLIC_IGNIS_PRESET_FORMS: ['vueform', 'formkit', 'off'],
    NUXT_PUBLIC_IGNIS_PRESET_VALIDATION: ['zod', 'valibot', 'off'],
    NUXT_PUBLIC_IGNIS_CONFIG_LOG_LEVEL: ['info', 'warn', 'error', 'debug'],
  }

  for (const [key, allowedValues] of Object.entries(ENUM_ENV_VALUES)) {
    const value = process.env[key]
    if (value !== undefined && !allowedValues.includes(value)) {
      violations.push(
        `  • "${key}" must be one of: ${allowedValues.map(v => `"${v}"`).join(' | ')}. Received: "${value}".`,
      )
    }
  }

  if (violations.length) {
    throw new Error(
      `[nuxt-ignis] Invalid env variable(s) detected.\n`
      + `Resolution stopped. Fix your configuration before proceeding.\n\n`
      + violations.join('\n\n')
      + `\n\nSee https://nuxt-ignis.com/2-5-full-reference.html for the full list of valid env variables.`,
    )
  }
}
