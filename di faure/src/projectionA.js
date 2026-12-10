import { ecouter } from './canal.js'
import { suivreLaTable } from './navigation.js'

suivreLaTable()

const oeuvre = document.querySelector('#oeuvre')

// La roue tourne → l'œuvre tourne
ecouter((msg) => {
  if (msg.type === 'angle') oeuvre.style.transform = `rotate(${msg.angle}deg)`
})