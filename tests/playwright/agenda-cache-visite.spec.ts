import { test, expect } from '@playwright/test'
import { resetMock } from './helpers/reset'

// Agenda : la liste de la dernière visite est montrée tout de suite pendant
// que la liste à jour arrive (composables/useChurchEvents.js). Sans cela,
// l'agenda attendait le Worker des événements à chaque ouverture.

test.use({ timezoneId: 'Europe/Paris' })

const DATE = '2030-03-16'
const fiche = (o: any) => ({ status: 'active', exceptions: [], ...o })

// Vue « Cartes » : une carte par événement, avec son titre.
async function ouvrirCartes(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Cartes', exact: true }).click()
}

test.beforeEach(async ({ page, request }) => {
  await resetMock(request)
  await page.clock.setFixedTime(new Date('2030-03-12T10:00:00+01:00'))
})

test('deuxième visite : l\'agenda s\'affiche avant la réponse du Worker', async ({ page }) => {
  const liste = [fiche({ id: 1, title: 'Soirée louange', start_date: DATE })]
  await page.route('**/api/church-events*', (route) => route.fulfill({ json: liste }))
  await page.goto('/agenda')
  await ouvrirCartes(page)
  await expect(page.locator('.event-card', { hasText: 'Soirée louange' })).toBeVisible({ timeout: 15000 })

  // Worker devenu très lent : la liste de la visite précédente est déjà là.
  // Trois minutes plus tard : la liste gardée n'est plus « fraîche ».
  await page.clock.setFixedTime(new Date('2030-03-12T10:03:00+01:00'))
  await page.unroute('**/api/church-events*')
  let repondu = false
  await page.route('**/api/church-events*', async (route) => {
    await new Promise((r) => setTimeout(r, 4000))
    repondu = true
    await route.fulfill({ json: [fiche({ id: 1, title: 'Soirée louange (mise à jour)', start_date: DATE })] })
  })
  await page.reload()
  await ouvrirCartes(page)
  await expect(page.locator('.event-card', { hasText: 'Soirée louange' })).toBeVisible({ timeout: 3000 })
  expect(repondu).toBe(false)
  // Puis la liste à jour remplace l'ancienne.
  await expect(page.locator('.event-card', { hasText: 'Soirée louange (mise à jour)' })).toBeVisible({ timeout: 15000 })
})

test('panne du Worker après une visite réussie : la dernière liste reste affichée', async ({ page }) => {
  const liste = [fiche({ id: 1, title: 'Soirée louange', start_date: DATE })]
  await page.route('**/api/church-events*', (route) => route.fulfill({ json: liste }))
  await page.goto('/agenda')
  await ouvrirCartes(page)
  await expect(page.locator('.event-card', { hasText: 'Soirée louange' })).toBeVisible({ timeout: 15000 })

  await page.clock.setFixedTime(new Date('2030-03-12T10:03:00+01:00'))
  await page.unroute('**/api/church-events*')
  await page.route('**/api/church-events*', (route) => route.abort('failed'))
  await page.reload()
  await ouvrirCartes(page)
  await expect(page.locator('.event-card', { hasText: 'Soirée louange' })).toBeVisible({ timeout: 15000 })
  await expect(page.getByText("Les événements n'ont pas pu être chargés")).toHaveCount(0)
})

test('première visite sans cache : l\'erreur est toujours dite', async ({ page }) => {
  await page.route('**/api/church-events*', (route) => route.abort('failed'))
  await page.goto('/agenda')
  await expect(page.getByText("Les événements n'ont pas pu être chargés").first()).toBeVisible({ timeout: 15000 })
})

test('moins de 2 minutes après : aucune nouvelle demande au Worker', async ({ page }) => {
  let appels = 0
  await page.route('**/api/church-events*', (route) => { appels++; return route.fulfill({ json: [fiche({ id: 1, title: 'Soirée louange', start_date: DATE })] }) })
  await page.goto('/agenda')
  await ouvrirCartes(page)
  await expect(page.locator('.event-card', { hasText: 'Soirée louange' })).toBeVisible({ timeout: 15000 })
  expect(appels).toBe(1)
  // Autres pages vues dans la minute (en-tête avec le lien Événements, agenda) :
  await page.clock.setFixedTime(new Date('2030-03-12T10:01:00+01:00'))
  await page.goto('/')
  await page.goto('/agenda')
  await ouvrirCartes(page)
  await expect(page.locator('.event-card', { hasText: 'Soirée louange' })).toBeVisible({ timeout: 15000 })
  expect(appels).toBe(1)
})
