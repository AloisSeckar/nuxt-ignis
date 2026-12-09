export default defineNuxtConfig({
  modules: ['@nuxt-ignis/db'],
  devtools: { enabled: true },
  compatibilityDate: 'latest',
  ignis: {
    db: {
      neon: {
        enabled: true,
      },
      supabase: {
        enabled: true,
      },
    },
  },
})
