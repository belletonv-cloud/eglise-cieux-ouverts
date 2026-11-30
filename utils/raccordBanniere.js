// Raccord d'un diaporama avec la bannière (hero) qui le précède : l'affiche
// remonte sur le bas de la photo. Les réglages sont en % de la hauteur de la
// fenêtre, séparés pour ordinateur et téléphone (≤ 600 px). Les valeurs par
// défaut sont aussi celles de repli de `assets/css/main.css` : les garder
// identiques aux deux endroits.
export const RACCORD = {
  haut: 88, // hauteur de la bannière
  chev: 22, // de combien l'affiche remonte sur la bannière
  ecart: 4, // écart entre le logo et l'affiche
  hautMobile: 74,
  chevMobile: 12,
  ecartMobile: 3,
}

export const LIMITES_RACCORD = {
  haut: [30, 100],
  chev: [0, 60],
  ecart: [0, 30],
}

function borne(valeur, [min, max], defaut) {
  const n = Number(valeur)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut
}

// CSS des variables pour le bloc `blockId` et la bannière juste avant lui.
// `blockId` vient des données de la page : réduit aux caractères d'un id.
export function raccordCss(blockId, p = {}) {
  const id = String(blockId).replace(/[^A-Za-z0-9_-]/g, '')
  if (!id) return ''
  const sel = `.block-wrapper[data-block-id="${id}"],.block-wrapper:has(+ .block-wrapper[data-block-id="${id}"])`
  const jeu = (suffixe, d) =>
    `--raccord-haut:${borne(p['raccordHaut' + suffixe], LIMITES_RACCORD.haut, d.haut)}vh;` +
    `--raccord-chev:${borne(p['raccordChev' + suffixe], LIMITES_RACCORD.chev, d.chev)}vh;` +
    `--raccord-ecart:${borne(p['raccordEcart' + suffixe], LIMITES_RACCORD.ecart, d.ecart)}vh;`
  return (
    `${sel}{${jeu('', RACCORD)}}` +
    `@media (max-width:600px){${sel}{${jeu('Mobile', { haut: RACCORD.hautMobile, chev: RACCORD.chevMobile, ecart: RACCORD.ecartMobile })}}}`
  )
}
