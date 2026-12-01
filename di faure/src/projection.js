const canal = new BroadcastChannel('mon-canal')
    const carre = document.querySelector('#carre')

    canal.addEventListener('message', (e) => {
      if (e.data === 'clic') {
        carre.style.background = carre.style.background === 'red' ? 'grey' : 'red'
      }
    })