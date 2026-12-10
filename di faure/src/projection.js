import { ecouter } from './canal.js'

const monde = document.querySelector('#monde')

ecouter((angle) => {
  monde.setAttribute('transform', `rotate(${angle})`)
})