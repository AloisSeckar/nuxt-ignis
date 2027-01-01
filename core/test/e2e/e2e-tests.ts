import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import { setup, createPage, url } from '@nuxt/test-utils/e2e'
import { compareScreenshot } from 'nuxt-spec/utils'

export async function testDemo(demo: string) {
  describe(`demos/${demo}`, async () => {
    // start the Nuxt application
    await setup(getSetupConfig(demo))

    // check that demo started and index page is rendered as expected

    test('index page renders correctly', async () => {
      await testIndexPage(demo)
    })

    if (demo === '01-01-default') {
      test('native form controls inherit the surrounding font family', async () => {
        const page = await createPage('/')
        const mismatches = await page.evaluate(() => {
          const parent = document.createElement('div')
          parent.style.fontFamily = 'Georgia, serif'
          document.body.append(parent)
          const family = getComputedStyle(parent).fontFamily
          const controls = ['input', 'button', 'textarea', 'select']
          const different = controls.filter((tag) => {
            const control = document.createElement(tag)
            parent.append(control)
            return getComputedStyle(control).fontFamily !== family
          })
          parent.remove()
          return different
        })
        expect(mismatches).toEqual([])
      })
    }
  })
}

function getSetupConfig(demo: string) {
  return {
    rootDir: fileURLToPath(new URL(`../../../demos/${demo}`, import.meta.url)),
    server: true,
    // we point to pre-built outputs of demo apps for faster tests
    build: false,
    nuxtConfig: {
      nitro: {
        output: {
          dir: fileURLToPath(new URL(`../../../demos/${demo}/.output`, import.meta.url)),
        },
      },
    },
  }
}

async function testIndexPage(demo: string) {
  const page = await createPage(undefined, { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
  await page.goto(url('/'), { waitUntil: 'hydration' })

  // by default visual tests allow 2% difference in pixels due to cross-platform differences
  // can be adjusted on 0-1 scale by setting VITE_TEST_DIFF_RATIO in .env file
  const diffRatio = process.env.VITE_TEST_DIFF_RATIO ? parseFloat(process.env.VITE_TEST_DIFF_RATIO) : 0.02

  expect(await compareScreenshot(page, { fileName: `${demo}-index.jpg`, maxDiffPixelRatio: diffRatio })).toEqual(true)
}
