// Choix du logo de l'en-tête (« symbole » ou « complet ») tel que le rendu
// serveur doit l'annoncer. Le choix est rangé dans settings/config (⚙️ Config),
// recopié dans settings/menu — que l'en-tête lit déjà à chaque page — par
// PUT /api/settings. Un document menu enregistré AVANT cette copie n'a pas le
// champ : le serveur répondait « symbole », puis le navigateur lisait
// /api/settings, apprenait « complet » et le logo s'élargissait d'un coup,
// poussant le menu (l'à-coup de la place du nom).
export function valeurLogoEnTete(valeur) {
  return valeur === 'complet' || valeur === 'symbole' ? valeur : null
}

// `menu` : settings/menu, `config` : settings/config (peuvent être null),
// `lectureOk` : false si la lecture de settings/config a échoué (on ne recopie
// alors rien : « symbole » n'est qu'un repli, pas la vraie valeur). Renvoie le
// choix à annoncer et si la copie dans settings/menu est à faire — y compris
// quand aucun des deux n'a de valeur (« symbole » est alors le vrai choix), pour
// ne pas relire settings/config à chaque page.
export function choisirLogoEnTete(menu, config, lectureOk = true) {
  const dansMenu = valeurLogoEnTete(menu?.logoEnTete)
  if (dansMenu) return { logo: dansMenu, copier: false }
  const dansConfig = valeurLogoEnTete(config?.logoEnTete)
  return { logo: dansConfig || 'symbole', copier: lectureOk }
}
