export default defineNuxtConfig({
  modules: ['../src/module'],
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
