// Les habitants de la gravure, partagés par la version adulte et la version enfant.
// Positions mesurées sur une grille de 324 de large (l'image fait 3699 × 3543 px :
// on garde les mêmes proportions, donc ça marche quelle que soit sa taille).
// gravite : 0 = à l'endroit pour nous · 90 = tête vers la gauche · 270 = tête vers la droite
export const IMAGE = { largeur: 324, hauteur: 324 * 3543 / 3699 }

export const PERSONNAGES = [
  { id: 'haut-centre', x: 110, y: 40, l: 34, h: 30, gravite: 90 },
  { id: 'gauche-assis', x: 37, y: 66, l: 28, h: 18, gravite: 90 },
  { id: 'centre', x: 136, y: 130, l: 34, h: 30, gravite: 90 },
  { id: 'bas-gauche', x: 52, y: 244, l: 48, h: 22, gravite: 90 },
  { id: 'droite', x: 186, y: 196, l: 44, h: 24, gravite: 270 },
  { id: 'table', x: 268, y: 198, l: 36, h: 44, gravite: 270 },
  { id: 'haut-droite', x: 248, y: 70, l: 20, h: 32, gravite: 0 },
  { id: 'bas-centre', x: 163, y: 240, l: 26, h: 52, gravite: 0 },
  { id: 'balcon', x: 96, y: 110, l: 24, h: 30, gravite: 0 },
]

// Applique à un élément HTML le "découpage" d'un personnage dans l'image :
// il affiche exactement ce morceau de la gravure.
export function decouper(el, p) {
  el.style.backgroundImage = 'url(/relativite.jpg)'
  el.style.backgroundRepeat = 'no-repeat'
  el.style.backgroundSize = `${(IMAGE.largeur / p.l) * 100}% ${(IMAGE.hauteur / p.h) * 100}%`
  el.style.backgroundPosition = `${(p.x / (IMAGE.largeur - p.l)) * 100}% ${(p.y / (IMAGE.hauteur - p.h)) * 100}%`
}

// Position et taille d'un personnage, en % de l'image
export function placer(el, p, marge = 0) {
  el.style.left = `${((p.x - marge) / IMAGE.largeur) * 100}%`
  el.style.top = `${((p.y - marge) / IMAGE.hauteur) * 100}%`
  el.style.width = `${((p.l + 2 * marge) / IMAGE.largeur) * 100}%`
  el.style.height = `${((p.h + 2 * marge) / IMAGE.hauteur) * 100}%`
}