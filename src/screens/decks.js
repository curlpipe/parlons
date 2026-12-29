function modeButtons(i, kind) {
  return button(
    'Practise',
    'mixedDeck(' + i + ",'" + (kind === 'letter' || kind === 'number' ? kind : '') + "')",
  )
}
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
  const scope = new Set(all)
  const reviews = due(scope)
  view(
    previous('deckBack()') +
      head(
        kind
          ? kind === 'letter'
            ? 'Alphabet'
            : 'Numbers'
          : i <= -10000
            ? escapeText(packFor(i).title)
            : i < 0
              ? 'Global deck'
              : 'All vocabulary · ' + escapeText(modules[i].title),
        all.length + ' cards',
      ) +
      (all.length
        ? '<div class="lessonActions">' +
          modeButtons(i, kind) +
          (reviews.length
            ? button('Review due cards · ' + reviews.length, 'reviewDue(' + i + ')')
            : '') +
          '</div><article class="deckList">' +
          all
            .map((k) => {
              let c = cards[k]
              return `<div class="entry">${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'readCard(' + keyIndex.get(k) + ')', 'sound')}<div class="grow"><b>${escapeText(nounLabel(c))}</b><p>${escapeText(c.en.join(' · '))}</p></div><small>${reviewSummary(cardItem(k))}</small></div>`
            })
            .join('') +
          '</article>'
        : '<article>Start a lesson or add today’s word to collect your first card. ' +
          button('Go to Learn', 'go(0)', 'link') +
          '</article>'),
  )
}
function readCard(index) {
  speak(cards[keys[index]].fr)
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
