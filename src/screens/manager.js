// Keep the active selection stable across practice, retry and back.
let libraryGroup = 'All words',
  wordLevel = 'All levels',
  libraryQuery = ''
const normalizeSearch = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/’/g, "'")
const matches = (query, ...values) =>
  values.some((v) => normalizeSearch(v).includes(normalizeSearch(query.trim())))
const vocabularyKeys = keys.filter((k) => cards[k].kind === 'word')
const libraryKeys = vocabularyKeys
const wordLesson = new Map(libraryKeys.map((k) => [k, cards[k].module]))
const wordBand = (k) => levels.indexOf(cards[k].level)
const wordGroup = (c) => c.group
const lookupText = (s) =>
  normalizeSearch(s)
    .replace(/[-‐‑– …]+/g, '')
    .replace(/teeshirt/g, 'tshirt')
let searchIndex
function wordIndex() {
  return (searchIndex ??= libraryKeys.map((k) =>
    [
      cards[k].fr,
      cards[k].context || '',
      ...cards[k].en,
      modules[wordLesson.get(k)]?.title || '',
      unitOf(wordLesson.get(k))?.title || '',
    ].map(lookupText),
  ))
}
// These are display preferences only. The course order, practice pool and
// original expression indices stay unchanged when a library is sorted.
const librarySorts = {
  lesson: 'Unit & lesson ↑',
  '-lesson': 'Unit & lesson ↓',
  french: 'French · A–Z',
  '-french': 'French · Z–A',
  level: 'Level · A1–C2',
  '-level': 'Level · C2–A1',
  confidence: 'Confidence ↑',
  '-confidence': 'Confidence ↓',
  new: 'Unpractised first',
}
const libraryOrder = { words: 'lesson', expressions: 'lesson', verbs: 'lesson' }
const frenchOrder = new Intl.Collator('fr', { numeric: true, ignorePunctuation: true })
const lessonOrder = new Map(path.map((id, i) => [id, i]))
// Place entries without a lesson after the final lesson of their study band.
const bandEnd = new Map(units.map((u) => [levels[u.level - 1], lessonOrder.get(u.core.at(-1)) + 0.5]))
const loaded = { words: 50, expressions: 50, verbs: 50 }
const confidenceFilter = { words: 'all', expressions: 'all' }
// A card can be assigned more than once. Filter by the actual lesson lists,
// independent of the first occurrence used for the library's source label.
const courseFilters = { words: {}, expressions: {} }
function scopeLessons(kind) {
  const { unit, lesson } = courseFilters[kind]
  const level = kind === 'words' ? wordLevel : refBand
  return units
    .filter(
      (u) =>
        (level === 'All levels' || levels[u.level - 1] === level) && (!unit || String(u.id) === unit),
    )
    .flatMap((u) => u.core.filter((i) => !lesson || String(i) === lesson))
}
function scopeControls(kind) {
  const state = courseFilters[kind]
  const level = kind === 'words' ? wordLevel : refBand
  const pool = units.filter((u) => level === 'All levels' || levels[u.level - 1] === level)
  const lessons = pool.filter((u) => !state.unit || String(u.id) === state.unit).flatMap((u) => u.core)
  const packs = [...new Set(scopeLessons(kind).flatMap((i) => Object.keys(modules[i].packs)))].sort(
    frenchOrder.compare,
  )
  return [
    ['unit', 'unit', pool.map((u) => [u.id, levels[u.level - 1] + ' · ' + u.title])],
    ['lesson', 'lesson', lessons.map((i) => [i, lessonSource(i)])],
    ['pack', 'vocabulary pack', packs.map((name) => [name, name])],
  ]
}
function setCourseFilter(kind, key, value) {
  const state = courseFilters[kind]
  if (!key || key === 'unit') state.lesson = ''
  if (!key || key !== 'pack') state.pack = ''
  if (!key) state.unit = ''
  else state[key] = value
  refreshLibrary(kind)
}
const phraseTokens = (s) =>
  ' ' +
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\d]+/gu, ' ')
    .trim() +
  ' '
function scopedCards(kind) {
  const { unit, lesson, pack } = courseFilters[kind]
  if (!unit && !lesson && !pack) return null
  const selected = new Set()
  for (const i of scopeLessons(kind)) {
    const m = modules[i]
    if (pack && !Object.hasOwn(m.packs, pack)) continue
    const members = pack ? m.packs[pack] : Object.values(m.packs).flat()
    if (kind === 'words') {
      for (const k of members) selected.add(k)
      continue
    }
    if (!pack) {
      for (const k of m.phrases) selected.add(k)
      continue
    }
    const terms = new Set(members.map((k) => phraseTokens(cards[k].fr)))
    for (const a of m.assignments)
      if (members.includes(a.key)) for (const f of conjugated(a)) terms.add(phraseTokens(f.answer))
    for (const k of m.phrases) {
      const text = phraseTokens(cards[k].fr)
      for (const term of terms)
        if (text.includes(term)) {
          selected.add(k)
          break
        }
    }
  }
  return selected
}
const confidenceLabels = { unknown: 'Unknown', weak: 'Weak', known: 'Known', strong: 'Strong' }
function matchesConfidence(k, kind) {
  const filter = confidenceFilter[kind]
  if (filter === 'all') return true
  return confidence(k).level === filter
}
function refreshLibrary(kind) {
  loaded[kind] = 50
  Parlons.updateLibrary(kind)
}
function setLibrarySort(kind, value) {
  libraryOrder[kind] = value
  refreshLibrary(kind)
}
function sortedLibrary(items, kind) {
  const order = libraryOrder[kind]
  const field = order.replace(/^-/, ''),
    direction = order.startsWith('-') ? -1 : 1
  // Evaluate each score once, never in the comparison loop.
  const rows = items.map((item) => {
    const key = kind === 'words' ? item : item.key
    const c = cards[key]
    let rank
    if (field === 'lesson') rank = lessonOrder.get(c.module) ?? bandEnd.get(c.level)
    if (field === 'level') rank = levels.indexOf(c.level)
    if (field === 'confidence' || field === 'new') {
      const { right, total } = confidence(key)
      rank = field === 'new' ? Number(total > 0) : total ? right / total : null
    }
    return { item, fr: c.fr, rank: rank == null || rank < 0 ? Infinity : rank * direction }
  })
  if (field === 'french') rows.sort((a, b) => direction * frenchOrder.compare(a.fr, b.fr))
  else rows.sort((a, b) => a.rank - b.rank)
  return rows.map((r) => r.item)
}
function lessonSource(i) {
  if (i == null) return ''
  const unit = unitOf(i)
  return 'Unit ' + unit.number + ' · Lesson ' + (unit.core.indexOf(i) + 1) + ' · ' + modules[i].title
}
function library(restore = false) {
  if (!restore) libraryBack = origin()
  remember(() => library(true), '/library/words')
  stopSound()
  Parlons.showCatalog('words')
}
function selection() {
  const scope = scopedCards('words')
  const term = lookupText(libraryQuery.trim())
  return libraryKeys.filter((k, index) => {
    const c = cards[k]
    return (
      (!scope || scope.has(k)) &&
      (libraryGroup === 'All words' || wordGroup(c) === libraryGroup) &&
      (wordLevel === 'All levels' || levels[wordBand(k)] === wordLevel) &&
      (!term || wordIndex()[index].some((x) => x.includes(term))) &&
      matchesConfidence(k, 'words')
    )
  })
}
function confidence(k) {
  let total = 0,
    wrong = 0
  for (const m of availableModes(cardItem(k))) {
    const h = db.history[cardId(k, m)]
    if (h) {
      total += h.total
      wrong += h.wrong
    }
  }
  const right = total - wrong
  const accuracy = right / total
  const level = !total ? 'unknown' : accuracy <= 0.4 ? 'weak' : accuracy <= 0.6 ? 'known' : 'strong'
  return { right, total, level }
}
let conjugationBack,
  verbSearch = '',
  tense = 'All tenses',
  verbLevel = 'All levels',
  verbFamily = 'All endings',
  verbLesson = -1
const verbCatalog = new Map()
for (const key of libraryKeys) {
  const { type, fr, en } = cards[key]
  if (type !== 'verb' || !verbs[fr]) continue
  if (!verbCatalog.has(fr)) verbCatalog.set(fr, { key, verb: fr, meanings: new Set() })
  for (const gloss of en) verbCatalog.get(fr).meanings.add(gloss)
}
const tenseLabel = (t) => (t === 'past participle' ? 'participe passé' : t)
function conjugate(i, restore = false) {
  if (!restore) {
    conjugationBack = origin()
    verbSearch = ''
    tense = 'All tenses'
    verbLevel = 'All levels'
    verbFamily = 'All endings'
    loaded.verbs = 50
  }
  verbLesson = i
  remember(() => conjugate(i, true), i < 0 ? '/library/verbs' : '/lessons/' + i + '/verbs')
  stopSound()
  Parlons.showCatalog('verbs')
}
function verbRows(i, { verb, key }) {
  const assignments =
    i < 0
      ? (tense === 'All tenses' ? tenseNames : [tense]).map((tense) => ({ key, verb, tense }))
      : modules[i].assignments.filter((a) => a.verb === verb)
  return assignments.filter(
    (a) =>
      (tense === 'All tenses' || a.tense === tense) &&
      verbs[verb][a.tense === 'présent' ? 'present' : a.tense],
  )
}
function practiseTables(i, assignments) {
  const questions = []
  for (const a of shuffle(assignments)) {
    const rows = conjugated(a)
    if (!rows.length) continue
    const form = rows[0]
    questions.push(makeQuestion(i < 0 ? undefined : i, { kind: 'verb', id: form.id, form, rows }, 5))
    if (questions.length >= limit()) break
  }
  if (questions.length) run(questions, 'ConjiTable', origin())
}
function verbSelection() {
  const i = verbLesson
  return [...verbCatalog.values()].filter(
    (v) =>
      (verbLevel === 'All levels' || cards[v.key].level === verbLevel) &&
      (verbFamily === 'All endings' ||
        (v.verb.endsWith(verbFamily.slice(1)) && !(verbFamily === '-ir' && v.verb.endsWith('oir')))) &&
      matches(verbSearch, v.verb, ...v.meanings) &&
      verbRows(i, v).length,
  )
}
