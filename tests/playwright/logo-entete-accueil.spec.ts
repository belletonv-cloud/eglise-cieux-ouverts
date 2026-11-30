import { test, expect } from '@playwright/test'
import { resetMock } from './helpers/reset'

/**
 * Sur l'accueil, le grand logo du hero et celui de l'en-tête étaient le même
 * logo, côte à côte. Avec le logo « complet », l'en-tête ne montre d'abord que
 * le symbole ; le nom se déploie une fois le logo du hero sorti de l'écran
 * (timeline de défilement, voir SiteHeader.vue). Pas de timeline possible hors
 * Chromium/Safari récents : on teste Chromium.
 */
test.use({ reducedMotion: 'no-preference' })

// Part du logo complet encore rognée à droite (72,6 % = symbole seul, 0 = logo entier).
const partRognee = (page: any) =>
  page.locator('.site-header .logo-complet').evaluate((el: HTMLElement) => {
    const m = getComputedStyle(el).clipPath.match(/inset\([^)]*?([\d.]+)%/)
    return m ? Number(m[1]) : 0
  })

test.beforeEach(async ({ request }) => {
  await resetMock(request)
  await request.put('/api/settings', { data: { contactEmails: ['contact@tests.fr'], logoEnTete: 'complet' } })
})

test('accueil : seul le symbole en haut, le nom se déploie une fois le hero passé', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await expect(page.locator('.hero-name')).toBeVisible()
  await expect.poll(() => partRognee(page)).toBeGreaterThan(72)

  await page.evaluate(() => window.scrollTo(0, 1200))
  await expect.poll(() => partRognee(page)).toBe(0)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(() => partRognee(page)).toBeGreaterThan(72)
})

test('page sans hero : le logo complet reste entier', async ({ page }) => {
  await page.goto('/contact', { waitUntil: 'load' })
  await expect(page.locator('.site-header .logo-complet')).toBeVisible()
  await expect.poll(() => partRognee(page)).toBe(0)
})
