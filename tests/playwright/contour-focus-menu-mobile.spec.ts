import { test, expect } from '@playwright/test'
import { resetMock } from './helpers/reset'

// Sur téléphone, ouvrir le menu par un toucher donnait le focus au premier
// lien, avec le contour rouge de :focus-visible (iPhone) alors que personne
// n'avait utilisé le clavier. Le contour ne doit rester que pour le clavier.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

test.beforeEach(async ({ request }) => {
  await resetMock(request)
})

test('menu mobile ouvert par toucher : pas de contour de focus sur le premier lien', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await page.locator('.burger').tap()
  await expect(page.locator('.site-header')).toHaveClass(/menu-open/)
  const premier = page.locator('.nav-mobile a[href]').first()
  await expect(premier).toBeFocused()
  expect(await premier.evaluate(el => getComputedStyle(el).outlineStyle)).toBe('none')
})

test('menu mobile ouvert au clavier : le contour de focus reste visible', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await page.locator('.burger').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.site-header')).toHaveClass(/menu-open/)
  const premier = page.locator('.nav-mobile a[href]').first()
  await expect(premier).toBeFocused()
  expect(await premier.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none')
})
