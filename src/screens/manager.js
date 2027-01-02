// Keep the active selection stable across practice, retry and back.
let libraryGroup = 'All words',
  wordLevel = 'All levels',
  libraryQuery = '',
  wordDeckType = 'all'
const wordGroups = ['All words', 'Nouns', 'Adjectives', 'Adverbs', 'Verbs', 'Other']
const wordDeckTypes = { all: 'All decks', core: 'Core decks only', optional: 'Optional decks only' }
const matchesWordDeckType = (optional) =>
  wordDeckType === 'all' || optional === (wordDeckType === 'optional')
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
let wordDeckIndex
function wordDecks(key) {
  if (!wordDeckIndex) {
    wordDeckIndex = new Map()
    for (const deck of packCatalog) {
      for (const member of deck.keys) {
        if (!wordDeckIndex.has(member)) wordDeckIndex.set(member, [])
        wordDeckIndex.get(member).push(deck)
      }
    }
  }
  return wordDeckIndex.get(key) ?? []
}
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
      modules[cards[k].module]?.title || '',
      unitOf(cards[k].module)?.title || '',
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
function libraryAddress(kind) {
  const words = kind === 'words'
  const isVerb = kind === 'verbs'
  const params = new URLSearchParams()
  const fields = isVerb
    ? [
        ['q', verbSearch, ''],
        ['tense', tense, 'All tenses'],
        ['level', verbLevel, 'All levels'],
        ['ending', verbFamily, 'All endings'],
        ['sort', libraryOrder.verbs, 'lesson'],
      ]
    : [
        ['q', words ? libraryQuery : refQuery, ''],
        ['type', words ? libraryGroup : refGroup, words ? 'All words' : 'All types'],
        ['level', words ? wordLevel : refBand, 'All levels'],
        ['confidence', confidenceFilter[kind], 'all'],
        ['sort', libraryOrder[kind], 'lesson'],
        ...(words ? [['deckType', wordDeckType, 'all']] : []),
        ...Object.entries(courseFilters[kind]),
      ]
  for (const [key, value, fallback] of fields) {
    if (value && value !== fallback) params.set(key, value)
  }
  const path = isVerb && verbLesson >= 0 ? '/lessons/' + verbLesson + '/verbs' : '/library/' + kind
  return path + (params.size ? '?' + params : '')
}
function readLibraryAddress(kind, search) {
  const params = new URLSearchParams(search)
  const choice = (key, choices, fallback) =>
    choices.includes(params.get(key)) ? params.get(key) : fallback
  const selectedLevel = choice('level', levels, 'All levels')
  const query = params.get('q') || ''
  loaded[kind] = 50
  if (kind === 'verbs') {
    verbSearch = query
    tense = choice('tense', tenseNames, 'All tenses')
    verbLevel = selectedLevel
    verbFamily = params.get('ending') === '-oir' ? '-ir' : choice('ending', verbEndings, 'All endings')
    libraryOrder.verbs = choice(
      'sort',
      Object.keys(librarySorts).filter((key) => !key.endsWith('confidence')),
      'lesson',
    )
    return
  }
  if (kind === 'words') {
    libraryGroup = choice('type', wordGroups, 'All words')
    wordLevel = selectedLevel
    libraryQuery = query
    wordDeckType = choice('deckType', Object.keys(wordDeckTypes), 'all')
  } else {
    refGroup = choice('type', expressionGroups, 'All types')
    refBand = selectedLevel
    refQuery = query
  }
  confidenceFilter[kind] = choice('confidence', Object.keys(confidenceLabels), 'all')
  libraryOrder[kind] = choice('sort', Object.keys(librarySorts), 'lesson')
  const state = (courseFilters[kind] = {})
  for (const index of [0, 1, 2]) {
    const [key, , options] = scopeControls(kind)[index]
    state[key] = choice(
      key,
      options.map(([id]) => String(id)),
      '',
    )
  }
}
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
  const hasScope = unit || lesson || pack
  if (!hasScope && (kind !== 'words' || wordDeckType === 'all')) return null
  const selected = new Set()
  for (const i of hasScope ? scopeLessons(kind) : path) {
    const m = modules[i]
    if (kind === 'words') {
      for (const [name, keys] of Object.entries(m.packs)) {
        if ((!pack || pack === name) && matchesWordDeckType(optionalPack(i, name))) {
          for (const k of keys) selected.add(k)
        }
      }
      continue
    }
    if (pack && !Object.hasOwn(m.packs, pack)) continue
    const members = pack ? m.packs[pack] : Object.values(m.packs).flat()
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
function matchesConfidence(k, kind) {
  const filter = confidenceFilter[kind]
  if (filter === 'all') return true
  return confidence(k).level === filter
}
function refreshLibrary(kind) {
  loaded[kind] = 50
  Parlons.visit(libraryAddress(kind), true)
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
    if (field === 'confidence') {
      rank = confidence(key).rate
    }
    return { item, fr: c.fr, rank: rank == null || rank < 0 ? Infinity : rank * direction }
  })
  if (field === 'french') rows.sort((a, b) => direction * frenchOrder.compare(a.fr, b.fr))
  else rows.sort((a, b) => a.rank - b.rank)
  return rows.map((r) => r.item)
}
function lessonSource(i) {
  if (i == null) return ''
  return 'Lesson ' + lessonNumber(i) + ' · ' + modules[i].title
}
function library(restore = false, search) {
  if (!restore) libraryBack = origin()
  if (search !== undefined) readLibraryAddress('words', search)
  remember(() => library(true), libraryAddress('words'))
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
  return confidenceFromHistory(availableModes(cardItem(k)).map((mode) => db.history[cardId(k, mode)]))
}
let conjugationBack,
  verbSearch = '',
  tense = 'All tenses',
  verbLevel = 'All levels',
  verbFamily = 'All endings',
  verbLesson = -1
const verbEndings = ['All endings', '-er', '-ir', '-re']
let verbCatalog
function getVerbCatalog() {
  if (verbCatalog) return verbCatalog
  verbCatalog = new Map()
  const names = course.verbNames ? new Set(course.verbNames) : null
  for (const key of libraryKeys) {
    const { type, fr, en } = cards[key]
    if (type !== 'verb' || (names ? !names.has(fr) : !verbs[fr])) continue
    if (!verbCatalog.has(fr)) verbCatalog.set(fr, { key, verb: fr, meanings: new Set() })
    for (const gloss of en) verbCatalog.get(fr).meanings.add(gloss)
  }
  return verbCatalog
}
const tenseLabel = (t) => (t === 'past participle' ? 'participe passé' : t)
function conjugate(i, restore = false, search) {
  if (!coursePartReady('verbs')) {
    return withCoursePart('verbs', () => conjugate(i, restore, search))
  }
  if (!restore) {
    conjugationBack = origin()
    verbSearch = ''
    tense = 'All tenses'
    verbLevel = 'All levels'
    verbFamily = 'All endings'
    loaded.verbs = 50
  }
  if (search !== undefined) readLibraryAddress('verbs', search)
  verbLesson = i
  remember(() => conjugate(i, true), libraryAddress('verbs'))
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
function verbSelection() {
  const i = verbLesson
  return [...getVerbCatalog().values()].filter(
    (v) =>
      (verbLevel === 'All levels' || cards[v.key].level === verbLevel) &&
      (verbFamily === 'All endings' || v.verb.endsWith(verbFamily.slice(1))) &&
      matches(verbSearch, v.verb, ...v.meanings) &&
      verbRows(i, v).length,
  )
}
