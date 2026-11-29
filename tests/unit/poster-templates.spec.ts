import { test, expect } from '@playwright/test'
import { existsSync, readFileSync } from 'fs'
import { resolve } from 'path'
import { modeleParId, MODELES_AFFICHES, POLICES_AFFICHES, dateEnToutesLettres, heureAffiche, modelePourEvenement, textesParDefaut, modelePourImage, datesEnToutesLettres, reglagesAffiche, urlAffiche, joursAnnonces, textesAfficheSeance } from '../../utils/posterTemplates.js'

// Affiches automatiques de l'agenda (utils/posterTemplates.js).
const racine = resolve(__dirname, '../..')

test.describe('Affiches : textes par défaut', () => {
  test('date en toutes lettres, jour en majuscule, lue en heure locale', () => {
    expect(dateEnToutesLettres('2026-11-27')).toBe('Vendredi 27 novembre')
    expect(dateEnToutesLettres('2026-12-25')).toBe('Vendredi 25 décembre')
    expect(dateEnToutesLettres('2027-01-01')).toBe('Vendredi 1 janvier')
    expect(dateEnToutesLettres('')).toBe('')
    expect(dateEnToutesLettres('n\'importe quoi')).toBe('')
  })

  test('heure au format des affiches', () => {
    expect(heureAffiche('19:30')).toBe('19H30')
    expect(heureAffiche('20:00')).toBe('20H')
    expect(heureAffiche('09:15')).toBe('9H15')
    expect(heureAffiche('')).toBe('')
  })

  test('modèle choisi d\'après le titre de la fiche, textes pré-remplis', () => {
    const m = modelePourEvenement('Soirée Cieux Ouverts ❤️‍🔥')
    expect(m.id).toBe('soiree-cieux-ouverts')
    expect(textesParDefaut(m, { date: '2026-12-25', heure: '19:30' })).toEqual({ date: 'Vendredi 25 décembre', heure: '19H30' })
    // Sans modèle à lui : le modèle « Tout événement », qui écrit aussi titre et rythme.
    const g = modelePourEvenement('Atelier cuisine 🍲')
    expect(g.id).toBe('evenement')
    expect(textesParDefaut(g, { date: '2026-12-02', heure: '19:30', titre: 'Atelier cuisine 🍲', rythme: 'chaque mercredi' })).toEqual({
      titre: 'Atelier cuisine',
      rythme: 'Chaque mercredi',
      date: 'Mercredi 2 décembre',
      heure: '19H30',
    })
    expect(modelePourImage('/affiches/modeles/evenement.jpg')?.id).toBe('evenement')
  })

  test('modèles du PowerPoint : proposés d\'après le titre, rythme + heure (ou date si pas de rythme)', () => {
    const v = { date: '2026-12-17', heure: '19:30', rythme: 'chaque jeudi' }
    const cas: [string, string, Record<string, string>][] = [
      ['Réunion de Prières 🙏', 'reunion-de-prieres', { horaire: 'CHAQUE JEUDI • 19H30' }],
      ['Autel de louange', 'autel-de-louange', { horaire: 'Chaque jeudi • 19H30' }],
      ['École du disciple', 'ecole-du-disciple', { horaire: 'CHAQUE JEUDI • 19H30' }],
      ['Célébration', 'celebration', { rythme: 'CHAQUE JEUDI' }],
      ['Agapes', 'agape', { horaire: 'Chaque jeudi • 19H30' }],
    ]
    for (const [titre, id, attendu] of cas) {
      const m = modelePourEvenement(titre)
      expect(m.id, titre).toBe(id)
      expect(textesParDefaut(m, v), titre).toEqual(attendu)
    }
    // Événement d'un jour (pas de rythme) : la date prend la place du rythme.
    expect(textesParDefaut(modelePourEvenement('Autel de louange'), { date: '2026-12-17', heure: '19:30' })).toEqual({ horaire: 'Jeudi 17 décembre • 19H30' })
    // Variante « date » de l'Autel de louange : choisie dans la liste, jamais d'office.
    const d = modelePourImage('/affiches/modeles/autel-de-louange-date.jpg')!
    expect(textesParDefaut(d, { date: '2026-12-17', heure: '19:30' })).toEqual({ date: 'JEUDI 17 DÉCEMBRE', heure: '19H30' })
    // Chaque fond est reconnu, et un seul modèle par fond.
    const fonds = MODELES_AFFICHES.map(m => m.fond)
    expect(new Set(fonds).size).toBe(fonds.length)
  })

  test('quatre autres modèles : jour, date courte et heure écrits depuis la séance', () => {
    const v = { date: '2026-12-07', heure: '18:30' }
    const cas: [string, string, Record<string, string>][] = [
      ['Sentin-Elles', 'sentin-elles', { jour: 'LUN. 7 DÉC.', heure: '18H30' }],
      ['Jeûne & prières', 'jeune-et-prieres', { jour: '7', mois: 'DÉCEMBRE' }],
      ['Soirée de prières pour les malades', 'soiree-priere-malades', { date: '7 DÉCEMBRE', accueil: 'ACCUEIL 18H30' }],
      ['Café-ciné 🎬', 'cafe-cine', { date: '7 DÉCEMBRE', heure: '18H30' }],
    ]
    for (const [titre, id, attendu] of cas) {
      const m = modelePourEvenement(titre)
      expect(m.id, titre).toBe(id)
      expect(textesParDefaut(m, v), titre).toEqual(attendu)
    }
    // Sans heure ni date : zones vides (rien n'est écrit), pas « undefined ».
    expect(textesParDefaut(modelePourEvenement('Sentin-Elles'), {})).toEqual({ jour: '', heure: '' })
  })

  test('six modèles de plus : jour abrégé, date, rythme et heure', () => {
    const v = { date: '2027-04-18', heure: '14:00', rythme: '3e dimanche du mois' }
    const cas: [string, string, Record<string, string>][] = [
      ['Chemin de liberté', 'chemin-de-liberte', { horaire: '18 avril 14H' }],
      ['Groupe de marche', 'groupe-de-marche', { date: '18 AVRIL 14H', rythme: '3E DIMANCHE DU MOIS' }],
      ['Funny Time', 'funny-time', { jour: 'DIM.', date: '18 AVRIL' }],
      ['Testimony Time', 'testimony-time', { jour: 'DIM.', date: '18 AVRIL' }],
      ['Explorateurs Time', 'explorateurs-time', { horaire: '3e dimanche du mois • 14H' }],
      ['Les fondements de la foi', 'fondements-de-la-foi', { horaire: '3e dimanche du mois, 14H' }],
    ]
    for (const [titre, id, attendu] of cas) {
      const m = modelePourEvenement(titre)
      expect(m.id, titre).toBe(id)
      expect(textesParDefaut(m, v), titre).toEqual(attendu)
    }
  })

  test('modèle Soirée « rythme » : rythme de la fiche + heure, jamais choisi d\'office', () => {
    const m = modelePourImage('/affiches/modeles/soiree-cieux-ouverts-rythme.jpg')
    expect(m?.id).toBe('soiree-cieux-ouverts-rythme')
    expect(textesParDefaut(m, { date: '2026-11-27', heure: '20:00', rythme: 'chaque dernier vendredi du mois' })).toEqual({
      rythme: 'Chaque dernier vendredi du mois',
      heure: '20H',
    })
    expect(modelePourEvenement('Soirée Cieux Ouverts').id).toBe('soiree-cieux-ouverts')
  })
})

test.describe('Affiches automatiques : reconnaissance du fond', () => {
  test('le fond d\'un modèle est reconnu, en adresse relative ou absolue', () => {
    expect(modelePourImage('/affiches/modeles/soiree-cieux-ouverts.jpg')?.id).toBe('soiree-cieux-ouverts')
    expect(modelePourImage('https://www.cieuxouverts.bzh/affiches/modeles/soiree-cieux-ouverts.jpg')?.id).toBe('soiree-cieux-ouverts')
  })

  test('une image ordinaire n\'est pas une affiche automatique', () => {
    expect(modelePourImage('/api/media/uploads/123_affiche.jpg')).toBeNull()
    expect(modelePourImage('/images/slides/soiree-cieux-ouverts-2026-11-27.jpg')).toBeNull()
    expect(modelePourImage('')).toBeNull()
    expect(modelePourImage(null)).toBeNull()
  })
})

test.describe('Affiches : fichiers fournis', () => {
  test('deux jours écrits en une seule fois', () => {
    expect(datesEnToutesLettres(['2027-03-19', '2027-03-20'])).toBe('Vendredi 19 et samedi 20 mars')
    expect(datesEnToutesLettres(['2027-01-31', '2027-02-01'])).toBe('Dimanche 31 janvier et lundi 1 février')
    expect(datesEnToutesLettres('2027-03-19')).toBe('Vendredi 19 mars')
  })

  test('réglages portés par l\'adresse de l\'image : rythme et jours annoncés', () => {
    const m = MODELES_AFFICHES[0]
    expect(reglagesAffiche(m.fond)).toEqual({ rythme: null, jours: [] })
    expect(reglagesAffiche(`${m.fond}?r=Chaque+vendredi&j=0,1`)).toEqual({ rythme: 'Chaque vendredi', jours: [0, 1] })
    expect(reglagesAffiche(`${m.fond}?r=`)).toEqual({ rythme: '', jours: [] })
    expect(urlAffiche(m)).toBe(m.fond)
    const u = urlAffiche(m, { rythme: 'Chaque vendredi', jours: [-1, 0] })
    expect(reglagesAffiche(u)).toEqual({ rythme: 'Chaque vendredi', jours: [-1, 0] })
    expect(modelePourImage(u)?.id).toBe(m.id)
    expect(joursAnnonces('2027-03-19', [0, 1])).toEqual(['2027-03-19', '2027-03-20'])
    expect(joursAnnonces('2027-03-20', [-1, 0])).toEqual(['2027-03-19', '2027-03-20'])
  })

  test('« Tout événement » version date : la prochaine date au lieu du rythme, son propre fond', () => {
    const m = modeleParId('evenement-date')!
    expect(modelePourImage(m.fond)?.id).toBe('evenement-date')
    const t = textesParDefaut(m, { date: '2026-12-04', heure: '19:30', titre: 'Atelier cuisine 🍲', rythme: 'Chaque vendredi' })
    expect(t.date).toBe('Vendredi 4 décembre')
    expect(t.rythme).toBeUndefined()
    expect(t.heure).toBe('19H30')
    expect(modelePourEvenement('Atelier cuisine 🍲').id).toBe('evenement')
  })

  test('deux fiches (une par jour) donnent les mêmes textes d\'affiche', () => {
    const m = MODELES_AFFICHES[0]
    const a = textesAfficheSeance(urlAffiche(m, { jours: [0, 1] }), { date: '2027-03-19', heure: '19:30', titre: 'X' })
    const b = textesAfficheSeance(urlAffiche(m, { jours: [-1, 0] }), { date: '2027-03-20', heure: '19:30', titre: 'X' })
    expect(JSON.stringify(a?.textes)).toBe(JSON.stringify(b?.textes))
  })

  test('chaque fond et chaque police existent dans public/', () => {
    for (const m of MODELES_AFFICHES) expect(existsSync(resolve(racine, 'public' + m.fond)), m.fond).toBe(true)
    for (const p of POLICES_AFFICHES) expect(existsSync(resolve(racine, 'public' + p.fichier)), p.fichier).toBe(true)
  })

  test('chaque zone utilise une police fournie (jamais une police système en repli)', () => {
    const familles = POLICES_AFFICHES.map(p => p.famille)
    for (const m of MODELES_AFFICHES) for (const z of m.zones) expect(familles).toContain(z.famille)
  })

  test('les fonds de modèles ne sont pas proposés dans « Images du site »', () => {
    const images: string[] = JSON.parse(readFileSync(resolve(racine, 'utils/siteImages.json'), 'utf-8'))
    expect(images.some(i => i.startsWith('/affiches/modeles/'))).toBe(false)
  })
})
