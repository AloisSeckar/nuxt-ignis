export default defineNuxtConfig({
  modules: ['../src/module'],
  devtools: { enabled: true },
  compatibilityDate: 'latest',
  ignis: {
    default: {
      eslint: true,
      fonts: true,
      image: true,
      scripts: true,
      security: true,
      vueuse: true,
      pinia: true,
    },
  },
})
