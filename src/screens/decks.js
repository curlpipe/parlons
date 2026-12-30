const packCatalog = path.flatMap((i) =>
  Object.entries(modules[i].packs).map(([title, keys]) => ({ i, title, keys })),
)
const packFor = (i) => packCatalog[-10000 - i]
const pool = (i) =>
  i <= -10000 ? packFor(i).keys : i === -1 ? globalKeys() : i === -2 ? selection() : studyKeys(i)
function openDeck(i, kind = '', restore = false) {
  if (i === -1) return globalDeck()
  if (i >= 0 && !requireLesson(i)) return
  if (i <= -10000 && !requireLesson(packFor(i).i)) return
  if (i <= -10000 && !packFor(i).keys.length) return lesson(packFor(i).i)
  if (path.includes(i) && !studyKeys(i).length) return lesson(i)
  if (!restore) deckBack = origin()
  remember(
    () => openDeck(i, kind, true),
    '/decks/' + i + (kind ? '?kind=' + encodeURIComponent(kind) : ''),
  )
  const all = pool(i).filter((k) => !kind || cards[k].kind === kind)
  stopSound()
  Parlons.showDeck(i, kind, all)
}
function reviewDue(i = -1) {
  const scope = new Set(pool(i))
  run(
    due(scope)
      .slice(0, limit())
      .map((q) => ({
        ...makeQuestion(i <= -10000 ? packFor(i).i : i >= 0 ? i : cards[q.k].module, cardItem(q.k), q.m),
        reviewing: true,
      })),
    'Spaced repetition',
    () => openDeck(i),
  )
}
function reviewSummary(item) {
  const dates = availableModes(item)
    .map((m) => review(item.id, m)?.due)
    .filter(Number.isFinite)
  if (!dates.length) return 'New'
  const days = Math.ceil((Math.min(...dates) - Date.now()) / reviewDay)
  return days <= 0 ? 'Review due' : days === 1 ? 'Review within a day' : 'Review in ' + days + ' days'
}
function genderItem(k) {
  let c = cards[k]
  return {
    id: 'gender:' + k,
    source: k,
    prompt: c.fr,
    answers: [c.gender === 'm' ? 'Masculine' : 'Feminine'],
    choices: ['Masculine', 'Feminine'],
    hint: c.en[0],
    fr: c.fr,
    area: 'Gender',
  }
}
