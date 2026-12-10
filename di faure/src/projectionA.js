
import { ecouter } from './canal.js'
import { suivreLaTable } from './navigation.js'
import { dessinerDans, HAUT, escalier, palier, fenetre } from './dessin.js'

// On écoute la table EN PREMIER : comme ça, même si le dessin avait un souci,
// la rotation et le retour à l'accueil marcheraient quand même.
suivreLaTable()
const monde = document.querySelector('#monde')
ecouter((msg) => {
  if (msg.type === 'angle') monde.setAttribute('transform', `rotate(${msg.angle})`)
})

// =============================================================
// Le bâtiment : 3 gravités, des escaliers qui s'enchaînent
// =============================================================
dessinerDans(document.querySelector('#batiment'))

// le décor du fond : des fenêtres sur le jardin, chacune dans un sens
fenetre({ position: [-120, -120], haut: HAUT.droite })
fenetre({ position: [-20, 183], haut: HAUT.haut })

// --- Gravité 1 : "le haut" est en haut — le grand escalier qui traverse tout
let p = palier({ depart: [-185, 150], longueur: 40, haut: HAUT.haut })
p = escalier({ depart: p, n: 6, haut: HAUT.haut, personnages: [1, 4] })
p = palier({ depart: p, longueur: 56, haut: HAUT.haut, arche: true })
escalier({ depart: p, n: 5, haut: HAUT.haut, personnages: [2] })

// --- Gravité 2 : "le haut" est à gauche — l'escalier finit sous le grand escalier
p = palier({ depart: [120, 178], longueur: 35, haut: HAUT.gauche })
p = escalier({ depart: p, n: 4, haut: HAUT.gauche, personnages: [1] })
palier({ depart: p, longueur: 45, haut: HAUT.gauche, personnages: [25] })

// --- Gravité 3 : "le haut" est à droite — l'escalier descend du plafond
p = palier({ depart: [-60, -182], longueur: 30, haut: HAUT.droite })
p = escalier({ depart: p, n: 4, haut: HAUT.droite, personnages: [2] })
palier({ depart: p, longueur: 45, haut: HAUT.droite, personnages: [12] })

// --- encore un peu de chaque monde sur les côtés
p = palier({ depart: [-165, -20], longueur: 30, haut: HAUT.droite })
escalier({ depart: p, n: 4, haut: HAUT.droite, personnages: [2] })
p = palier({ depart: [165, -40], longueur: 30, haut: HAUT.gauche })
escalier({ depart: p, n: 3, haut: HAUT.gauche, personnages: [1] })