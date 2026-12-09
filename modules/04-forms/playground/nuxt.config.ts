export default defineNuxtConfig({
  modules: ['../src/module'],
  devtools: { enabled: true },
  compatibilityDate: 'latest',
  ignis: {
    forms: {
      formkit: {
        enabled: true,
        default: 'en',
      },
    },
  },
})
