function decks() {
  page = 1
  remember(decks, '/library')
  stopSound()
  Parlons.showLibrary()
}
function stats() {
  page = 2
  remember(stats, '/statistics')
  stopSound()
  Parlons.showStatistics()
}
boot().catch((error) => {
  console.error(error)
  $('main').textContent =
    'Unable to open Parlons. Reload to try again. Your saved progress has not been reset.'
})
