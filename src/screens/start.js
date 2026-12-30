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
  const message = 'Unable to open Parlons. Your saved progress is still in this browser.'
  if ($('#openingStatus')) openingFailure(message)
  else $('main').textContent = message
})
