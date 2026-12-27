import { useRuntimeConfig } from '#imports'

type ZodModule = typeof import('zod')
type ZodZ = ZodModule['z']

/**
 * Exposes Zod schema validation functions.
 * Requires Zod integration to be enabled.
 *
 * Usage: `const z = (await useZod())!`
 *
 * @returns Zod `z` object for schema validation
 */
export const useZod = async (): Promise<ZodZ | undefined> => {
  const zod = useRuntimeConfig().public.ignis.validation?.zod
  if (zod === true || (typeof zod === 'object' && zod.enabled === true)) {
    const zod = await import('zod')
    return zod.z
  } else {
    console.warn('Zod is not enabled, validation is not available.')
  }
}
