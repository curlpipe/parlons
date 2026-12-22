function modeButtons(i, kind = '') {
  return (
    '<div class="modes">' +
    modes
      .map((label, m) => button(icon(symbols[m]) + label, `skill(${i},${m},'${kind}')`, 'outline'))
      .join('') +
    '</div>'
  )
}
const packCatalog = path.flatMap((i) => {
  const groups = new Map(Object.entries(modules[i].packs || {}))
  for (const j of modules[i].banks || []) {
    const name = modules[j].packTitle
    groups.set(name, [...new Set([...(groups.get(name) || []), ...bankKeys(j)])])
  }
  return [...groups].map(([title, keys]) => ({
    i,
    title: title?.trim() || modules[i].title,
    keys: keys.filter((k) => !isPhrase(k)),
  }))
})
// Existing numeric URLs must keep pointing to the same original packs.
for (const i of path)
  for (const [title, items] of Object.entries(modules[i].themes || {}))
    packCatalog.push({ i, title, keys: items })
// Append missing themes after all existing packs to preserve saved deck URLs.
const lessonPacks = new Map(path.map((i) => [i, []]))
packCatalog.forEach((p, n) => {
  if (p.keys.length) lessonPacks.get(p.i).push(n)
})
for (const i of path) {
  const indexes = lessonPacks.get(i)
  const assigned = new Set(indexes.flatMap((n) => packCatalog[n].keys))
  const remaining = studyKeys(i).filter((k) => !assigned.has(k) && !modules[i].importKeys?.includes(k))
  if (!remaining.length) continue
  const title = modules[i].type === 'verb' ? unitOf(i).title + ' · Verbs' : modules[i].title
  const existing = indexes.map((n) => packCatalog[n]).find((p) => p.title === title)
  if (existing) existing.keys.unshift(...remaining)
  else indexes.unshift(packCatalog.push({ i, title, keys: remaining }) - 1)
}
for (const i of path) {
  const extra = modules[i].importKeys?.filter((k) => !isPhrase(k))
  if (extra?.length)
    lessonPacks
      .get(i)
      .push(packCatalog.push({ i, title: modules[i].title + ' · More words', keys: extra }) - 1)
}
const packId = (n) => -10000 - n
const packFor = (i) => packCatalog[-10000 - i]
const pool = (i) =>
  i <= -10000
    ? packFor(i).keys
    : i <= -100
      ? unitCards(-100 - i)
      : i === -1
        ? globalKeys()
        : i === 17
          ? wordSet()
          : studyKeys(i)
// Keep one scheduling key per card even when lessons teach different senses.
function lessonCard(k, owner) {
  const en = modules[owner]?.senses?.[k]
  return en ? { ...cards[k], en } : cards[k]
}
function openDeck(i, kind = '', restore = false) {
  if (i >= 0 && ![1, 17, 18, 19, 20].includes(i) && !requireLesson(i)) return
  if (i <= -10000 && !requireLesson(packFor(i).i)) return
  if (i <= -10000 && !packFor(i).keys.length) return lesson(packFor(i).i)
  if (path.includes(i) && !studyKeys(i).length) return lesson(i)
  if (!restore) deckBack = origin()
  remember(
    () => openDeck(i, kind, true),
    i === -1 ? '/library/global' : '/decks/' + i + (kind ? '?kind=' + encodeURIComponent(kind) : ''),
  )
  if (kind === 'letter') i = 18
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
            ? packFor(i).title
            : i <= -100
              ? unitOf(-100 - i).title + ' · Unit deck'
              : i < 0
                ? 'Global deck'
                : i === 18
                  ? 'Alphabet'
                  : i === 19
                    ? 'Days & time'
                    : 'All vocabulary · ' + modules[i].title,
        all.length + ' cards',
      ) +
      (all.length
        ? sessionControl() +
          modeButtons(i, kind) +
          (i === -1
            ? row('Masculine or feminine?', 'Practise noun gender', 'Languages', 1, 'gender(-1)')
            : '') +
          (reviews.length
            ? button('Review due cards · ' + reviews.length, 'reviewDue(' + i + ')')
            : '') +
          '<article>' +
          all
            .map((k) => {
              let c = lessonCard(k, i <= -10000 ? packFor(i).i : i)
              return `<div class="entry">${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'readCard(' + keys.indexOf(k) + ')', 'sound')}<div class="grow"><b>${nounLabel(c)}</b><p>${c.en[0]}</p></div><small>${modes.filter((_, m) => review(k, m)?.box > 0).length}/4 skills passed</small></div>`
            })
            .join('') +
          '</article>'
        : '<article>Start a lesson or add today’s word to collect your first card. ' +
          button('Go to Learn', 'go(0)', 'link') +
          '</article>'),
  )
}
function readCard(index) {
  speak(withArticle(cards[keys[index]]))
}
function games(i) {
  if (isDrill(i)) {
    const root = unitOf(i).id
    return (
      numberLinks() +
      (root === 18
        ? ''
        : row('Numbers · Unit deck', 'All unlocked numbers', 'Hash', 1, 'openDeck(-101)'))
    )
  }
  const m = modules[i],
    games = []
  if ([38, 19, 42, 64].includes(i)) games.push(numberLinks())

  if (lessonVerbs(i).length)
    games.push(row('Conjugation', 'Verbs in this lesson', 'PenLine', 4, 'conjugate(' + i + ')'))
  if (lessonGrammar(i).length) games.push(grammarLink(i))
  return games.join('')
}
function words(all, m, n = limit()) {
  return priority(all, (k) => cardId(k, m))
    .slice(0, n)
    .map((k) => ({ k, m }))
}
function skill(i, m, kind) {
  if (kind === 'letter') i = 18
  if (i >= 0 && ![1, 17, 18, 19, 20].includes(i) && !requireLesson(i)) return
  const items = words(
    pool(i).filter((k) => !kind || cards[k].kind === kind),
    m,
  )
  const owner = i <= -10000 ? packFor(i).i : i
  if (modules[owner]?.examples && available(owner)) {
    const activity = ['core', 'dictation', 'write', 'say'][m]
    const a = activities(owner).find((a) => a.id === activity)
    for (const q of items) {
      q.lesson = owner
      const location = a?.locate(q.k)
      if (location) Object.assign(q, { owner, activity, ...location })
    }
  }
  run(items, modes[m], () => (i === 17 ? library() : openDeck(i, kind)))
}
function reviewDue(i = -1) {
  const scope = new Set(pool(i))
  run(
    due(scope)
      .slice(0, limit())
      .map((q) => ({ ...q, senseOwner: i <= -10000 ? packFor(i).i : i })),
    'Spaced repetition',
    () => openDeck(i),
  )
}
function gender(i) {
  run(
    priority(
      (i < 0 ? keys : studyKeys(i)).filter((k) => cards[k].gender),
      (k) => 'gender:' + k,
    )
      .slice(0, limit())
      .map((k) => genderItem(k, i)),
    'Noun gender',
    () => (i < 0 ? decks() : lesson(i)),
  )
}
function genderItem(k, owner) {
  let c = lessonCard(k, owner)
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
