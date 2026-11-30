import { test, expect } from '@playwright/test'
import { resetMock } from './helpers/reset'

// Logo de l'en-tête réglable dans ⚙️ Config : « symbole » (défaut) ou « complet ».
test.describe('Logo de l\'en-tête', () => {
  test.beforeEach(async ({ request }) => {
    await resetMock(request)
  })

  test('par défaut, le symbole seul s\'affiche ; « complet » ajoute le nom', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('header.site-header img.logo')).toHaveAttribute('src', '/logo-nav.png')

    await request.put('/api/settings', { data: { contactEmails: ['contact@tests.fr'], logoEnTete: 'complet' } })
    await page.goto('/')
    await expect(page.locator('header.site-header img.logo')).toHaveAttribute('src', '/logo-text.png')
    await expect(page.locator('header.site-header img.logo')).toHaveAttribute('alt', 'Église Cieux Ouverts')
  })

  test('l\'API renvoie le choix, et toute valeur inconnue retombe sur « symbole »', async ({ request }) => {
    await request.put('/api/settings', { data: { contactEmails: ['contact@tests.fr'], logoEnTete: 'complet' } })
    expect((await (await request.get('/api/settings')).json()).logoEnTete).toBe('complet')
    await request.put('/api/settings', { data: { contactEmails: ['contact@tests.fr'], logoEnTete: 'n\'importe quoi' } })
    expect((await (await request.get('/api/settings')).json()).logoEnTete).toBe('symbole')
  })
})

test.describe('Logo de l\'en-tête : pas de bascule au chargement', () => {
  test.beforeEach(async ({ request }) => {
    await resetMock(request)
  })

  test('le HTML servi contient déjà le logo choisi (pas de symbole puis bascule)', async ({ request, page }) => {
    await request.put('/api/settings', { data: { contactEmails: ['contact@tests.fr'], logoEnTete: 'complet' } })
    const html = await (await request.get('/')).text()
    expect(html).toContain('src="/logo-text.png"')
    expect(html).not.toContain('src="/logo-nav.png" alt="Cieux Ouverts" class="logo"')
    await page.goto('/')
    await expect(page.locator('header.site-header img.logo')).toHaveAttribute('src', '/logo-text.png')
  })
})
