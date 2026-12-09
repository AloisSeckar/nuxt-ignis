export default defineNuxtConfig({
  modules: ['../src/module'],
  devtools: { enabled: true },
  compatibilityDate: 'latest',
  ignis: {
    content: {
      content: {
        enabled: true,
      },
      i18n: {
        enabled: true,
      },
    },
  },
})
