interface IgnisConfigPage {
  name?: string
  path?: string
}

// #210 - remove the development-only '_ignis-config' route from production builds
export function removeIgnisConfigPage(pages: IgnisConfigPage[], isDev: boolean): void {
  if (isDev) {
    return
  }

  const index = pages.findIndex(page => page.name === '_ignis-config' || page.path === '/_ignis-config')
  if (index !== -1) {
    pages.splice(index, 1)
  }
}
