import { allerVers } from './navigation.js'

document.querySelector('#adulte').addEventListener('pointerup', () => allerVers('adulte'))
document.querySelector('#enfant').addEventListener('pointerup', () => allerVers('enfant'))