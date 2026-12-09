export default defineNuxtConfig({
  modules: ['../src/module'],
  devtools: { enabled: true },
  compatibilityDate: 'latest',
  ignis: {
    utils: {
      equipment: {
        enabled: true,
      },
      regexp: {
        enabled: true,
      },
    },
  },
})
