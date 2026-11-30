// Écrans de démarrage de l'application installée sur iPhone / iPad.
//
// Safari ne fabrique PAS d'écran de démarrage à partir du manifeste (Android,
// lui, le fait : icône + nom sur `background_color`). Sans image fournie, une
// page blanche s'affiche le temps que le site charge. iOS n'utilise une image
// que si ses dimensions correspondent EXACTEMENT à l'écran de l'appareil :
// d'où une image par taille d'écran, choisie par la media query de la balise
// <link rel="apple-touch-startup-image">.
//
// Source unique : nuxt.config.ts en tire les balises, et
// scripts/generate-ecrans-demarrage.mjs les images de public/demarrage/.
// Nouvel iPhone : ajouter sa ligne (largeur × hauteur en points CSS, densité),
// puis relancer `node scripts/generate-ecrans-demarrage.mjs`.

export const ECRANS_DEMARRAGE = [
  // iPhone
  { l: 440, h: 956, d: 3, appareils: 'iPhone 16 Pro Max, 17 Pro Max' },
  { l: 430, h: 932, d: 3, appareils: 'iPhone 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus' },
  { l: 428, h: 926, d: 3, appareils: 'iPhone 12/13 Pro Max, 14 Plus' },
  { l: 420, h: 912, d: 3, appareils: 'iPhone Air' },
  { l: 414, h: 896, d: 3, appareils: 'iPhone XS Max, 11 Pro Max' },
  { l: 414, h: 896, d: 2, appareils: 'iPhone XR, 11' },
  { l: 414, h: 736, d: 3, appareils: 'iPhone 6/7/8 Plus' },
  { l: 402, h: 874, d: 3, appareils: 'iPhone 16 Pro, 17, 17 Pro' },
  { l: 393, h: 852, d: 3, appareils: 'iPhone 14 Pro, 15, 15 Pro, 16' },
  { l: 390, h: 844, d: 3, appareils: 'iPhone 12, 13, 14, 16e' },
  { l: 375, h: 812, d: 3, appareils: 'iPhone X, XS, 11 Pro, 12/13 mini' },
  { l: 375, h: 667, d: 2, appareils: 'iPhone 6/7/8, SE 2e et 3e gén.' },
  { l: 320, h: 568, d: 2, appareils: 'iPhone SE 1re gén., 5s' },
  // iPad (portrait ; le paysage est généré aussi, voir plus bas)
  { l: 1032, h: 1376, d: 2, appareils: 'iPad Pro 13" (M4)' },
  { l: 1024, h: 1366, d: 2, appareils: 'iPad Pro 12,9"' },
  { l: 834, h: 1210, d: 2, appareils: 'iPad Pro 11" (M4)' },
  { l: 834, h: 1194, d: 2, appareils: 'iPad Pro 11"' },
  { l: 834, h: 1112, d: 2, appareils: 'iPad Air 10,5"' },
  { l: 820, h: 1180, d: 2, appareils: 'iPad Air, iPad 10e gén.' },
  { l: 810, h: 1080, d: 2, appareils: 'iPad 10,2"' },
  { l: 768, h: 1024, d: 2, appareils: 'iPad 9,7", iPad mini 5' },
  { l: 744, h: 1133, d: 2, appareils: 'iPad mini 6' },
]

/** Une entrée par image : portrait pour tous, paysage en plus pour les iPad. */
export function imagesDemarrage() {
  return ECRANS_DEMARRAGE.flatMap(({ l, h, d }) => {
    const ipad = l >= 744
    return (ipad ? ['portrait', 'landscape'] : ['portrait']).map((orientation) => {
      const largeurPx = (orientation === 'portrait' ? l : h) * d
      const hauteurPx = (orientation === 'portrait' ? h : l) * d
      return {
        href: `/demarrage/demarrage-${largeurPx}x${hauteurPx}.png`,
        largeurPx,
        hauteurPx,
        media: `(device-width: ${l}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: ${orientation})`,
      }
    })
  })
}
