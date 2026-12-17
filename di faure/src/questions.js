// Les questions du quiz, par niveau.
// Toutes les réponses sont des NOMBRES (on répond avec le pavé numérique)
// et elles sont toutes dans les cartes de la version adulte.
// propositions : les 4 choix montrés si on demande un indice (la bonne réponse est dedans)
export const QUESTIONS = {
    facile: [
      { texte: 'Combien de gravités différentes y a-t-il dans Relativité ?', reponse: 3, propositions: [1, 2, 3, 4] },
      { texte: 'En quelle année Escher a-t-il créé Relativité ?', reponse: 1953, propositions: [1898, 1938, 1953, 1972] },
      { texte: 'De combien de degrés faut-il tourner pour passer d’une gravité à une autre ?', reponse: 90, propositions: [45, 90, 180, 360] },
    ],
    moyen: [
      { texte: 'En quelle année est né Escher?', reponse: 1898, propositions: [1872, 1898, 1912, 1953] },
      { texte: "Combien y a-t-il de personnages dans Relativité ?", reponse: 16, propositions: [3, 9, 16, 24] },
      { texte: 'Combien d’escaliers relient le bâtiment ?', reponse: 7, propositions: [3, 5, 7, 12] },
    ],
    difficile: [
      { texte: 'En quelle année Escher est-il mort ?', reponse: 1972, propositions: [1953, 1968, 1972, 1989] },
      { texte: 'Quel âge avait Escher quand il a créé Relativité ?', reponse: 55, propositions: [35, 48, 55, 62] },
      { texte: 'Dans le tableaun, combien de personnages prennent les escaliers ?', reponse: 6, propositions: [4, 5, 6, 8] },
    ],
  }
  
  // Points : bonne réponse tapée seul = 2 points, avec l'indice = 1 point
  export const POINTS = { sansIndice: 2, avecIndice: 1 }