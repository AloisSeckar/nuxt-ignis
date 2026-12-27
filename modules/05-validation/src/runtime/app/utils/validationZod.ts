import type { ZodObject } from 'zod'
import { useRuntimeConfig } from '#imports'

// quick object schema validation - zod variant
export async function isValidByZod(schema: ZodObject, obj: unknown): Promise<boolean> {
  const zod = useRuntimeConfig().public.ignis.validation?.zod
  if (zod === true || (typeof zod === 'object' && zod.enabled === true)) {
    return schema.safeParse(obj).success
  } else {
    console.warn('Zod is not enabled, validation is not available.')
    return false
  }
}
