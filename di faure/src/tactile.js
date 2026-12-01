const canal = new BroadcastChannel('mon-canal')

document.querySelector('#bouton').addEventListener('click', () => {
  canal.postMessage('clic')
})