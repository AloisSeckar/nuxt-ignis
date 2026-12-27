import { describe, expect, test } from 'vitest'
import { removeIgnisConfigPage } from '../../modules/utils/diagnostics'

describe('development-only configuration diagnostics', () => {
  test('keeps the diagnostics route in development', () => {
    const pages = [{ name: '_ignis-config', path: '/_ignis-config' }]

    removeIgnisConfigPage(pages, true)

    expect(pages).toHaveLength(1)
  })

  test('removes the diagnostics route in production', () => {
    const pages = [
      { name: 'index', path: '/' },
      { name: '_ignis-config', path: '/_ignis-config' },
    ]

    removeIgnisConfigPage(pages, false)

    expect(pages).toEqual([{ name: 'index', path: '/' }])
  })
})
