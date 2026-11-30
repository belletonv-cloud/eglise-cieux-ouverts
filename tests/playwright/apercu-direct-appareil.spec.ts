import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers/admin'
import { resetMock } from './helpers/reset'

/**
 * Aperçu tablette/mobile (iframe) en direct : une modification faite dans le
 * panneau doit apparaître dans l'aperçu tout de suite, SANS sauvegarder et
 * SANS changer de page (avant, l'iframe ne montrait que le contenu enregistré).
 */
test.beforeEach(async ({ request }) => { await resetMock(request) })
test.afterEach(async ({ request }) => { await resetMock(request) })

const NOUVEAU = 'Titre vu en direct'

test("l'aperçu mobile montre une modification avant toute sauvegarde", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await loginAsAdmin(page)
  await page.locator('.device-btn').nth(2).click()
  const cadre = page.frameLocator('.device-iframe')
  const bloc = cadre.locator('.block-wrapper[data-block-type="bienvenue"]').first()
  await bloc.waitFor({ state: 'attached', timeout: 10000 })
  await bloc.dispatchEvent('click')

  const sidebar = page.locator('.admin-sidebar')
  await expect(sidebar).toBeVisible({ timeout: 8000 })
  const champ = sidebar.locator('.auto-field').filter({ has: page.locator('.field-label', { hasText: /^Titre$/ }) }).locator('.field-input').first()
  await champ.fill(NOUVEAU)

  await expect.poll(async () => (await bloc.innerText()).replace(/\s+/g, ''), { timeout: 5000 })
    .toContain(NOUVEAU.replace(/\s+/g, ''))
})
