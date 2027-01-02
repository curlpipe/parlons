// URLs describe durable screens. A live exercise stays on its launch URL:
// microphone state and ungraded answers cannot safely be reconstructed by a reload.
const indexOfLevel = (code) => levels.indexOf(code?.toUpperCase())
function learn({ band }) {
  const l = indexOfLevel(band)
  level = l >= 0 && !levelProgress(l).locked ? l : activeLevel()
  home()
}
function atLesson(open) {
  return ({ id }, location) => {
    const i = Number(id)
    if (!path.includes(i) || !available(i)) return home()
    renderer = () => lesson(i)
    open(i, location)
  }
}
function atLibrary(open) {
  return (_, location) => {
    renderer = decks
    open(location)
  }
}
function deckRoute({ id }, url) {
  const i = Number(id),
    kind = new URLSearchParams(url.search).get('kind') || ''
  if (!Number.isInteger(i) || !['', 'letter', 'number', 'word'].includes(kind)) return decks()
  if (i <= -10000) {
    const parent = packFor(i)?.i
    if (parent == null) return decks()
    renderer = available(parent) ? () => lesson(parent) : decks
  } else if (!path.includes(i) || !available(i)) return home()
  else renderer = () => lesson(i)
  openDeck(i, kind)
}

export const routes = [
  ['/practice/custom', 0, (_, location) => Parlons.openCustom(undefined, location.search)],
  ['/practice/settings', 3, () => Parlons.settings()],
  ['/learn/:band?', 0, learn],
  ['/lessons/:id', 0, atLesson((i) => lesson(i))],
  ['/lessons/:id/verbs', 0, atLesson((i, { search }) => conjugate(i, false, search))],
  ['/lessons/:id/grammar', 0, atLesson((i) => lesson(i))],
  ['/placement', 0, () => testHome()],
  [
    '/exams/:band',
    0,
    ({ band }) => {
      const l = indexOfLevel(band)
      if (l >= 0 && examReady(l)) examHome(l)
      else home()
    },
  ],
  ['/practice/listening', 0, () => lesson(currentLesson())],
  ['/idioms/:id', 0, ({ id }) => (idioms[Number(id)] ? idiom(Number(id)) : home())],
  ['/decks/:id', 0, deckRoute],
  ['/library', 1, () => decks()],
  ['/library/global', 1, atLibrary(() => openDeck(-1))],
  ['/library/words', 1, atLibrary(({ search }) => library(false, search))],
  ['/library/expressions', 1, atLibrary(({ search }) => browseExpressions(false, search))],
  ['/library/verbs', 1, atLibrary(({ search }) => conjugate(-1, false, search))],
  ['/statistics', 2, () => stats()],
  ['*', 0, () => learn({})],
]
export function oldAddress() {
  if (location.hash.startsWith('#/')) return location.hash.slice(1)
  return (
    {
      '#first': '/lessons/0',
      '#placement': '/placement',
      '#practice': '/lessons/' + currentLesson(),
      '#decks': '/library',
      '#stats': '/statistics',
    }[location.hash] || '/learn'
  )
}
