import { test, expect } from '@playwright/test'
import { resetMock } from './helpers/reset'

/**
 * Sur l'accueil, le grand logo du hero et celui de l'en-tête étaient le même
 * logo, côte à côte. Le logo de l'en-tête n'apparaît maintenant qu'une fois
 * celui du hero sorti de l'écran (timeline de défilement, voir SiteHeader.vue).
 * Pas de timeline possible hors Chromium/Safari récents : on teste Chromium.
 */
test.use({ reducedMotion: 'no-preference' })

const opaciteLogoEntete = (page: any) =>
  page.locator('.site-header .brand').evaluate((el: HTMLElement) => Number(getComputedStyle(el).opacity))

test.beforeEach(async ({ request }) => {
  await resetMock(request)
})

test('accueil : logo d\'en-tête caché en haut, visible une fois le hero passé', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await expect(page.locator('.hero-name')).toBeVisible()
  await expect.poll(() => opaciteLogoEntete(page)).toBeLessThan(0.05)

  await page.evaluate(() => window.scrollTo(0, 1200))
  await expect.poll(() => opaciteLogoEntete(page)).toBeGreaterThan(0.95)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(() => opaciteLogoEntete(page)).toBeLessThan(0.05)
})

test('page sans hero : le logo d\'en-tête reste visible', async ({ page }) => {
  await page.goto('/contact', { waitUntil: 'load' })
  await expect.poll(() => opaciteLogoEntete(page)).toBe(1)
})
