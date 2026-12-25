import { createConfigForNuxt } from '@nuxt/eslint-config/flat'
import { ignisEslintRules } from '../eslint.rules.mjs'

export default createConfigForNuxt({
  features: {
    tooling: true,
    stylistic: true,
  },
})
  .append(ignisEslintRules)
