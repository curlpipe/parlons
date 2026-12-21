import { hasProgress, readProgress, download } from '../storage/progress'

hasProgress().then((available) => {
  if (!available) return
  document.querySelector('#previous').hidden = false
  document.querySelector('.hero a').textContent = 'Continue learning →'
  document.querySelector('#previous button').onclick = async () => download(await readProgress())
})
