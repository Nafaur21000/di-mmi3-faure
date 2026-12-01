import './style/cercle.css'

const canal = new BroadcastChannel('mon-canal')
const cercle = document.querySelector('#cercle')

// Le VP ne calcule rien : il recopie ce que la table lui envoie
canal.addEventListener('message', (e) => {
  const { angle, echelle } = e.data
  cercle.style.transform = `rotate(${angle}deg) scale(${echelle})`
})