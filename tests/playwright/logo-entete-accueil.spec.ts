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

// Changer de page ne doit pas faire sauter le nom : il se déploie (ou se replie)
// progressivement. On échantillonne la part rognée pendant la navigation.
async function echantillonner(page: any, action: () => Promise<void>) {
  await page.evaluate(() => {
    ;(window as any).__parts = []
    const el = document.querySelector('.site-header .logo-complet') as HTMLElement
    const t = setInterval(() => {
      const m = getComputedStyle(el).clipPath.match(/inset\([^)]*?([\d.]+)%/)
      ;(window as any).__parts.push(m ? Number(m[1]) : 0)
    }, 30)
    ;(window as any).__stop = () => clearInterval(t)
  })
  await action()
  await page.waitForTimeout(1200)
  const r = await page.evaluate(() => { (window as any).__stop(); return (window as any).__parts as number[] })
  return r
}

test('accueil → autre page : le nom se déploie progressivement', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await expect.poll(() => partRognee(page)).toBeGreaterThan(72)
  const parts = await echantillonner(page, () => page.locator('.site-header a[href="/contact"]').first().click())
  expect(parts.at(-1)).toBe(0)
  expect(parts.some((p) => p > 5 && p < 67)).toBe(true) // valeurs intermédiaires
})

test('autre page → accueil : le nom se replie progressivement', async ({ page }) => {
  await page.goto('/contact', { waitUntil: 'load' })
  await expect.poll(() => partRognee(page)).toBe(0)
  const parts = await echantillonner(page, () => page.locator('.site-header a.brand').click())
  expect(parts.at(-1)).toBeGreaterThan(72)
  expect(parts.some((p) => p > 5 && p < 67)).toBe(true)
})
