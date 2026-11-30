import { test, expect } from '@playwright/test'
import { resetMock } from './helpers/reset'

// Le diaporama placé juste après le hero remonte sur ses nuages : l'affiche est
// visible dès l'arrivée, y compris sur téléphone où le hero (700 px en ligne)
// prenait plus d'un écran à lui seul.
const HERO = {
  id: 'h',
  type: 'hero',
  props: { image: '/foule-croix.png', height: 700, nameImage: '/images/hero-name-image.png' },
  visibility: { desktop: true, tablet: true, mobile: true },
}
const DIAPORAMA = {
  id: 'd',
  type: 'diaporama',
  props: {
    agenda: false,
    items: [{ image: '/images/slides/noel-2026-12-13.jpg', alt: 'Affiche A', link: '', fin: '' }],
  },
  visibility: { desktop: true, tablet: true, mobile: true },
}

async function seed(request: any, blocks: any[]) {
  await resetMock(request)
  const res = await request.put('/api/pages/accueil', { data: { blocks } })
  expect(res.ok()).toBe(true)
}

for (const [nom, taille] of [
  ['ordinateur', { width: 1440, height: 900 }],
  ['téléphone', { width: 390, height: 664 }],
] as const) {
  test(`${nom} : l'affiche commence dans le premier écran et recouvre le hero`, async ({ page, request, context }) => {
    await context.route('**/api/church-events**', (route) => route.fulfill({ json: [] }))
    await seed(request, [HERO, DIAPORAMA])
    await page.setViewportSize(taille)
    await page.goto('/')
    const affiche = page.locator('.dia-piste')
    await expect(affiche).toBeVisible({ timeout: 15000 })
    const hero = await page.locator('.block-main-hero').boundingBox()
    const piste = await affiche.boundingBox()
    // Le hero n'est plus à 700 px et ne remplit plus l'écran...
    expect(hero!.height).toBeLessThan(taille.height * 0.9)
    // ... l'affiche démarre avant la fin du hero (chevauchement) ...
    expect(piste!.y).toBeLessThan(hero!.y + hero!.height)
    // ... et elle est bien dans le premier écran.
    expect(piste!.y).toBeLessThan(taille.height * 0.75)
  })
}

test('un hero seul ou un diaporama ailleurs ne changent pas', async ({ page, request, context }) => {
  await context.route('**/api/church-events**', (route) => route.fulfill({ json: [] }))
  await seed(request, [HERO])
  await page.goto('/')
  await expect(page.locator('.block-main-hero')).toBeVisible({ timeout: 15000 })
  const h = await page.locator('.block-main-hero').evaluate((el) => Math.round(el.getBoundingClientRect().height))
  expect(h).toBe(700)
})

test('réglages du raccord : remontée plus forte, ou case décochée = plus de chevauchement', async ({ page, request, context }) => {
  await context.route('**/api/church-events**', (route) => route.fulfill({ json: [] }))
  await page.setViewportSize({ width: 1440, height: 900 })
  const mesure = async (props: Record<string, unknown>) => {
    await seed(request, [HERO, { ...DIAPORAMA, props: { ...DIAPORAMA.props, ...props } }])
    await page.goto('/')
    await expect(page.locator('.dia-piste')).toBeVisible({ timeout: 15000 })
    const hero = await page.locator('.block-main-hero').boundingBox()
    const piste = await page.locator('.dia-piste').boundingBox()
    const logo = await page.locator('.hero-name').boundingBox()
    return { hero: hero!, piste: piste!, logo: logo! }
  }
  const defaut = await mesure({})
  // Hauteur du hero réglée : 60 % de 900 px.
  const haut = await mesure({ raccordHaut: 60, raccordChev: 22 })
  expect(Math.round(haut.hero.height)).toBe(540)
  // Remontée plus forte : l'affiche démarre plus haut, le logo aussi (il la suit).
  const chev = await mesure({ raccordChev: 40 })
  expect(chev.piste.y).toBeLessThan(defaut.piste.y)
  // Écart logo / affiche plus grand : le logo s'éloigne de l'affiche.
  const ecart = await mesure({ raccordEcart: 20 })
  expect(ecart.piste.y - (ecart.logo.y + ecart.logo.height)).toBeGreaterThan(defaut.piste.y - (defaut.logo.y + defaut.logo.height) + 100)
  // Case décochée : le diaporama reste après le hero, comme avant.
  const sans = await mesure({ raccord: false })
  expect(Math.round(sans.hero.height)).toBe(700)
  expect(sans.piste.y).toBeGreaterThanOrEqual(sans.hero.y + sans.hero.height)
})
