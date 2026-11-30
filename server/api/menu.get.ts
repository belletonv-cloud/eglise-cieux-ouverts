import { getFirestoreConfig, getAccessToken, getFirestoreDoc, parseFirestoreDoc } from '../utils/firebase'

export default defineEventHandler(async (event) => {
  // En mode test, sert le mock RAM — le menu réel de production ne doit
  // jamais être lu/écrit pendant un run de tests ou une session de dev mockée
  const isTest = process.env.NODE_ENV === 'test' || process.env.PW_TEST === '1' || process.env.TEST_ENV === '1'
  if (isTest) {
    const { getMenuMock } = await import('../utils/firestore-mock.js')
    return getMenuMock()
  }

  const config = getFirestoreConfig(event)
  if (!config) {
    throw createError({ statusCode: 500, message: 'Firestore non configuré' })
  }
  try {
    const accessToken = await getAccessToken(config.clientEmail, config.privateKey)
    const doc = await getFirestoreDoc(config.projectId, accessToken, 'settings', 'menu')
    if (!doc) return { menuItems: null, menuBgImage: '', logoEnTete: 'symbole' }
    const data = parseFirestoreDoc(doc)
    // `logoEnTete` (choix du logo de l'en-tête, réglé dans ⚙️ Config) est rangé
    // ici, avec le menu, parce que l'en-tête lit déjà /api/menu à chaque page :
    // le lire depuis /api/settings coûterait un appel de fonction de plus par
    // page vue sur le quota Cloudflare. Copie de settings/config, tenue à jour
    // par PUT /api/settings (voir index.put.ts).
    return {
      menuItems: data?.menuItems || null,
      menuBgImage: data?.menuBgImage || '',
      logoEnTete: data?.logoEnTete === 'complet' ? 'complet' : 'symbole',
    }
  } catch (err: any) {
    throw createError({ statusCode: 500, message: `Erreur chargement menu: ${err.message || err}` })
  }
})
