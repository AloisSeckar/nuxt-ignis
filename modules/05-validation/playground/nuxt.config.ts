export default defineNuxtConfig({
  modules: ['../src/module'],
  devtools: { enabled: true },
  compatibilityDate: 'latest',
  ignis: {
    validation: {
      valibot: true,
    },
  },
})
