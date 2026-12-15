// Les 3 icônes de vitesse dessinées à la main, façon gravure (plus d'emoji).
// Il suffit de mettre <span data-icone="tortue"></span> dans une page
// et d'ajouter <script type="module" src="/src/icones.js"></script> : le dessin est mis tout seul.

const ENCRE = '#2b2621'

// hachures (les ombres de gravure), une par icône pour éviter les id en double
const hachures = (id) => `
  <defs>
    <pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="5" stroke="${ENCRE}" stroke-width="1.2" />
    </pattern>
  </defs>`

export const ICONES = {
  // tortue : carapace en hexagones (un petit clin d'œil aux pavages d'Escher)
  tortue: `
    <svg viewBox="0 0 100 100" class="icone">
      ${hachures('h-tortue')}
      <line x1="8" y1="80" x2="92" y2="80" class="sol" />
      <path d="M26,70 l-2,10 h9 l1,-10 M62,70 l1,10 h9 l-2,-10" class="corps" />
      <path d="M78,62 q8,-2 10,-10 q2,-8 -6,-10 q-8,0 -9,8 l-3,10 z" class="corps" />
      <circle cx="84" cy="49" r="1.8" class="oeil" />
      <path d="M16,66 l-7,3 l8,1" class="corps" />
      <path d="M14,70 Q14,26 48,24 Q82,26 80,70 Z" class="carapace" />
      <path d="M14,70 Q14,26 48,24 Q82,26 80,70 Z" fill="url(#h-tortue)" opacity=".35" />
      <path d="M38,38 l10,-6 l10,6 v12 l-10,6 l-10,-6 z
               M38,38 l-12,4 M58,38 l12,4 M38,50 l-14,8 M58,50 l14,8 M48,56 v14 M48,32 v-8" class="motif" />
      <line x1="14" y1="70" x2="80" y2="70" class="motif" />
    </svg>`,

  // lièvre : longues oreilles, quelques traits de vitesse derrière
  lapin: `
    <svg viewBox="0 0 100 100" class="icone">
      ${hachures('h-lapin')}
      <line x1="8" y1="82" x2="92" y2="82" class="sol" />
      <path d="M6,52 h12 M2,62 h14 M8,72 h10" class="vitesse-trait" />
      <circle cx="22" cy="58" r="6" class="corps" />
      <path d="M24,74 Q20,44 50,46 Q70,48 72,62 Q74,78 58,80 L30,80 Q24,80 24,74 Z" class="corps" />
      <path d="M30,80 Q34,66 46,70 Q50,76 44,80 Z" fill="url(#h-lapin)" stroke="${ENCRE}" stroke-width="2" />
      <path d="M64,74 l4,8 h8 l-6,-10" class="corps" />
      <path d="M62,8 Q54,10 58,32 L64,36 Q68,14 62,8 Z" class="corps" />
      <path d="M74,6 Q66,8 68,32 L74,36 Q80,12 74,6 Z" class="corps" />
      <path d="M61,14 Q59,22 61,30 M73,12 Q71,22 72,30" class="motif" />
      <path d="M58,40 Q62,28 74,30 Q88,32 88,44 Q88,56 74,56 Q60,56 58,40 Z" class="corps" />
      <circle cx="78" cy="40" r="2.2" class="oeil" />
      <circle cx="88" cy="46" r="1.6" class="oeil" />
      <path d="M86,50 l8,-1 M86,52 l8,2" class="motif" />
    </svg>`,

  // fusée : en biais, avec sa flamme et beaucoup de traits de vitesse
  fusee: `
    <svg viewBox="0 0 100 100" class="icone">
      ${hachures('h-fusee')}
      <path d="M10,64 l14,-14 M6,80 l20,-20 M22,90 l14,-14" class="vitesse-trait" />
      <g transform="rotate(40 50 50)">
        <path d="M42,72 Q50,100 58,72 Z" class="flamme" />
        <path d="M46,72 Q50,88 54,72 Z" class="flamme-coeur" />
        <path d="M38,56 L24,76 L40,72 Z M62,56 L76,76 L60,72 Z" class="corps" />
        <path d="M38,56 L24,76 L40,72 Z M62,56 L76,76 L60,72 Z" fill="url(#h-fusee)" />
        <path d="M50,6 C66,20 68,46 62,72 L38,72 C32,46 34,20 50,6 Z" class="corps" />
        <path d="M50,6 C58,14 62,24 63,34 L37,34 C38,24 42,14 50,6 Z" fill="url(#h-fusee)" />
        <line x1="37" y1="34" x2="63" y2="34" class="motif" />
        <circle cx="50" cy="48" r="8" class="corps" />
        <circle cx="50" cy="48" r="4" class="hublot" />
        <line x1="39" y1="66" x2="61" y2="66" class="motif" />
      </g>
    </svg>`,
}

// remplit tous les [data-icone] de la page
document.querySelectorAll('[data-icone]').forEach((el) => {
  el.innerHTML = ICONES[el.dataset.icone] ?? ''
})