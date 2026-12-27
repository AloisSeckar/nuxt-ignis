import type { ObjectEntries, ObjectSchema } from 'valibot'
// NOTE: cannot use @ts-expect-error here because it fools vue-tsc check
// vue-tsc runs separately for module root and for /playground, first run accepts
// the directive, but the second run marks it as unused which fails the type check
// ESLint on the other hand prohibits @ts-ignore so an explicit disable is needed
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore useValibot will only be called if added into imports by the module
import { useRuntimeConfig, useValibot } from '#imports'

// quick object schema validation - valibot variant
export async function isValidByValibot(schema: ObjectSchema<ObjectEntries, undefined>, obj: unknown): Promise<boolean> {
  const valibot = useRuntimeConfig().public.ignis.validation?.valibot
  if (valibot === true || (typeof valibot === 'object' && valibot.enabled === true)) {
    const v = (await useValibot())!
    return v.safeParse(schema, obj).success
  } else {
    console.warn('Valibot is not enabled, validation is not available.')
    return false
  }
}
