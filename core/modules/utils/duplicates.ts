import type { IgnisOptions } from '../02-features'
import { isIntegrationEnabled } from './activation'

export function checkForDuplicateModules(ignis: IgnisOptions) {
  // UI
  if (isIntegrationEnabled(ignis.ui?.ui) && isIntegrationEnabled(ignis.ui?.tailwind)) {
    console.warn('You have both Nuxt UI and Tailwind CSS active. Nuxt Ignis is ignoring Tailwind CSS setting, as Nuxt UI already includes it. If this is intentional, you can set `ignis.config.warn.duplicates` to `false` to surpress this warning.')
  }

  // DB
  if (isIntegrationEnabled(ignis.db?.neon) && isIntegrationEnabled(ignis.db?.supabase)) {
    console.warn('You have both DB connector modules (Neon and Supabase) active, which is not recommended. If this is intentional, you can set `ignis.config.warn.duplicates` to `false` to surpress this warning.')
  }

  // Forms
  if (isIntegrationEnabled(ignis.forms?.vueform) && isIntegrationEnabled(ignis.forms?.formkit)) {
    console.warn('You have both Form solution provider modules (Vueform and Formkit) active, which is not recommended. If this is intentional, you can set `ignis.config.warn.duplicates` to `false` to surpress this warning.')
  }

  // Validation
  if (isIntegrationEnabled(ignis.validation?.zod) && isIntegrationEnabled(ignis.validation?.valibot)) {
    console.warn('You have both validation libraries (Zod and Valibot) active, which is not recommended. If this is intentional, you can set `ignis.config.warn.duplicates` to `false` to surpress this warning.')
  }
}
