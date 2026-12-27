import type { IgnisOptions } from '../02-features'

/** Default module is active unless every feature is explicitly disabled. */
export function isDefaultActive(opts: IgnisOptions): boolean {
  const d = opts.default
  if (!d) return true
  if (!Object.keys(d).length) return true // empty object (all features are still true by defaut)
  return !!(isIntegrationEnabled(d.eslint, true) || isIntegrationEnabled(d.fonts, true) || isIntegrationEnabled(d.image, true) || isIntegrationEnabled(d.scripts, true) || isIntegrationEnabled(d.security, true) || isIntegrationEnabled(d.auth, true) || isIntegrationEnabled(d.vueuse, true) || isIntegrationEnabled(d.pinia, true))
}

/** UI module is active when any UI feature is enabled or a UI preset is selected. */
export function isUiActive(opts: IgnisOptions): boolean {
  if (isPresetSet(opts.preset?.ui)) return true
  const u = opts.ui
  if (!u) return false
  return !!(isIntegrationEnabled(u.ui) || isIntegrationEnabled(u.tailwind) || isIntegrationEnabled(u.openprops) || isIntegrationEnabled(u.charts))
}

/** DB module is active when any DB connector is enabled or a DB preset is selected. */
export function isDbActive(opts: IgnisOptions): boolean {
  if (isPresetSet(opts.preset?.db)) return true
  const d = opts.db
  if (!d) return false
  return !!(isIntegrationEnabled(d.neon) || isIntegrationEnabled(d.supabase))
}

/** Forms module is active when any form provider is enabled or a forms preset is selected. */
export function isFormsActive(opts: IgnisOptions): boolean {
  if (isPresetSet(opts.preset?.forms)) return true
  const f = opts.forms
  if (!f) return false
  return !!(isIntegrationEnabled(f.formkit) || isIntegrationEnabled(f.vueform))
}

/** Validation module is active when any validation lib is enabled or a validation preset is selected. */
export function isValidationActive(opts: IgnisOptions): boolean {
  if (isPresetSet(opts.preset?.validation)) return true
  const v = opts.validation
  if (!v) return false
  return !!(isIntegrationEnabled(v.zod) || isIntegrationEnabled(v.valibot))
}

/** Content module is active when any content feature is enabled. */
export function isContentActive(opts: IgnisOptions): boolean {
  const c = opts.content
  if (!c) return false
  return !!(isIntegrationEnabled(c.content) || isIntegrationEnabled(c.i18n) || isIntegrationEnabled(c.seo) || isIntegrationEnabled(c.social) || isIntegrationEnabled(c.pslo))
}

/** Utils module is active when any utility feature is enabled. */
export function isUtilsActive(opts: IgnisOptions): boolean {
  const u = opts.utils
  if (!u) return false
  return !!(isIntegrationEnabled(u.equipment) || isIntegrationEnabled(u.regexp))
}

/**
 * Checks whether an integration option is enabled.
 *
 * @param value boolean or `{ enabled }` object from the integration config
 * @param fallback value returned when `value` is an object without `enabled`
 * @returns true if the integration is enabled
 */
export function isIntegrationEnabled(value: boolean | { enabled?: boolean } | undefined, fallback = false): boolean {
  if (typeof value === 'boolean') return value
  return value?.enabled ?? fallback
}

function isPresetSet(value: string | undefined): boolean {
  return !!value && value !== 'off'
}
