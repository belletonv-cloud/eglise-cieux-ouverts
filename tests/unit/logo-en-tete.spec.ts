import { test, expect } from '@playwright/test'
import { choisirLogoEnTete } from '../../utils/logoEnTete.js'

// L'en-tête rendu par le serveur doit annoncer le bon logo dès le premier
// affichage : sinon il s'élargit après coup (symbole → logo avec le nom) et
// pousse le menu.
test('le choix déjà recopié dans le menu est repris tel quel, sans recopie', () => {
  expect(choisirLogoEnTete({ logoEnTete: 'complet' }, { logoEnTete: 'symbole' })).toEqual({ logo: 'complet', copier: false })
  expect(choisirLogoEnTete({ logoEnTete: 'symbole' }, null)).toEqual({ logo: 'symbole', copier: false })
})

test("un menu enregistré avant la copie : on lit le choix de settings/config et on le recopie", () => {
  expect(choisirLogoEnTete({ menuItems: [] }, { logoEnTete: 'complet' })).toEqual({ logo: 'complet', copier: true })
  expect(choisirLogoEnTete(null, { logoEnTete: 'complet' })).toEqual({ logo: 'complet', copier: true })
})

test("aucun choix nulle part : « symbole », recopié pour ne pas relire à chaque page", () => {
  expect(choisirLogoEnTete(null, null)).toEqual({ logo: 'symbole', copier: true })
  expect(choisirLogoEnTete({}, { logoEnTete: 'autre' })).toEqual({ logo: 'symbole', copier: true })
})

test("lecture de settings/config en échec : repli « symbole » sans rien recopier", () => {
  expect(choisirLogoEnTete({}, null, false)).toEqual({ logo: 'symbole', copier: false })
})
