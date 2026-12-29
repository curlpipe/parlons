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
const options = (items, current) =>
  items.map((v) => `<option ${v === current ? 'selected' : ''}>${escapeText(v)}</option>`).join('')
const vocabularyKeys = keys.filter((k) => cards[k].kind === 'word')
const libraryKeys = vocabularyKeys
const wordLesson = new Map(libraryKeys.map((k) => [k, cards[k].module]))
const wordBand = (k) => levels.indexOf(cards[k].level)
const levelBadge = (l) => (l < 0 ? '' : '<span class="cefr">' + levels[l] + '</span>')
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
  default: 'Default order',
  french: 'French · A–Z',
  '-french': 'French · Z–A',
  level: 'Level · A1–C2',
  '-level': 'Level · C2–A1',
  lesson: 'Unit & lesson ↑',
  '-lesson': 'Unit & lesson ↓',
  confidence: 'Confidence ↑',
  '-confidence': 'Confidence ↓',
  new: 'Unpractised first',
}
const libraryOrder = { words: 'default', expressions: 'default', verbs: 'french' }
const frenchOrder = new Intl.Collator('fr', { numeric: true, ignorePunctuation: true })
const lessonOrder = new Map(path.map((id, i) => [id, i]))
function sortControl(kind) {
  const choices = Object.entries(librarySorts)
    .filter(([key]) => kind !== 'verbs' || !['new', 'confidence', '-confidence'].includes(key))
    .map(
      ([key, label]) =>
        `<option value="${key}" ${libraryOrder[kind] === key ? 'selected' : ''}>${label}</option>`,
    )
    .join('')
  return `<select aria-label="Sort ${kind}" onchange="setLibrarySort('${kind}',this.value)">${choices}</select>`
}
const loaded = { words: 50, expressions: 50, verbs: 50 }
const confidenceFilter = { words: 'all', expressions: 'all' }
function confidenceControl(kind) {
  const choices = {
    all: 'All confidence levels',
    low: 'Low · 0–2 bars',
    developing: '3 bars',
    high: '4 bars',
    full: '5 bars',
    new: 'Unpractised',
  }
  return `<select aria-label="Filter ${kind} by confidence" onchange="confidenceFilter['${kind}']=this.value;refreshLibrary('${kind}')">${Object.entries(
    choices,
  )
    .map(
      ([id, label]) =>
        `<option value="${id}" ${confidenceFilter[kind] === id ? 'selected' : ''}>${label}</option>`,
    )
    .join('')}</select>`
}
function matchesConfidence(k, kind) {
  const filter = confidenceFilter[kind]
  if (filter === 'all') return true
  const { total, bars } = confidence(k)
  if (!total) return filter === 'new'
  if (filter === 'low') return bars <= 2
  return bars === { developing: 3, high: 4, full: 5 }[filter]
}
function refreshLibrary(kind) {
  loaded[kind] = 50
  if (kind === 'verbs') return renderVerbs()
  if (kind === 'words') renderWords()
  else renderEntries()
}
function setLibrarySort(kind, value) {
  libraryOrder[kind] = value
  refreshLibrary(kind)
}
function sortedLibrary(items, kind) {
  const order = libraryOrder[kind]
  if (order === 'default') return items
  const field = order.replace(/^-/, ''),
    direction = order.startsWith('-') ? -1 : 1
  // Evaluate each score once, never in the comparison loop.
  const rows = items.map((item) => {
    const key = kind === 'words' ? item : item.key
    const c = cards[key]
    let rank
    if (field === 'lesson') rank = lessonOrder.get(c.module)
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
  view(
    previous('libraryBack()') +
      head('Word library', libraryKeys.length + ' entries · Search by French, English or context.') +
      `<div class="filters libraryFilters"><select aria-label="Word group" onchange="libraryGroup=this.value;refreshLibrary('words')">${options(['All words', 'Nouns', 'Adjectives', 'Adverbs', 'Verbs', 'Other'], libraryGroup)}</select>
 <select aria-label="Word level" onchange="wordLevel=this.value;refreshLibrary('words')">${options(['All levels', ...levels], wordLevel)}</select>
 ${confidenceControl('words')} ${sortControl('words')}
 <input type="search" aria-label="Find a word" placeholder="Search French or English" oninput="libraryQuery=this.value;refreshLibrary('words')"></div><section id="results"></section>`,
  )
  $('.filters input').value = libraryQuery
  renderWords()
}
function selection() {
  const term = lookupText(libraryQuery.trim())
  return libraryKeys.filter((k, index) => {
    const c = cards[k]
    return (
      (libraryGroup === 'All words' || wordGroup(c) === libraryGroup) &&
      (wordLevel === 'All levels' || levels[wordBand(k)] === wordLevel) &&
      (!term || wordIndex()[index].some((x) => x.includes(term))) &&
      matchesConfidence(k, 'words')
    )
  })
}
const keyIndex = new Map(keys.map((k, i) => [k, i]))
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
  return { right, total, bars: total ? Math.ceil((5 * right) / total) : 0 }
}
function accuracyBars(k) {
  const { right, total, bars } = confidence(k)
  const label = total
    ? 'Confidence · ' + right + ' of ' + total + ' correct (' + Math.round((100 * right) / total) + '%)'
    : 'Confidence · No attempts yet'
  return `<span class="accuracyBars" role="img" title="${label}" aria-label="${label}">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= bars ? 'filled' : ''}"></i>`).join('')}</span>`
}
function librarySource(i) {
  if (i == null) return ''
  const title = lessonSource(i)
  return '<small class="librarySource">' + escapeText(title) + '</small>'
}
let libraryObserver
function renderLibrary(kind, items, row, practice) {
  libraryObserver?.disconnect()
  const results = $('#results')
  if (!items.length) {
    results.innerHTML = '<p role="status">No matches. Try changing the filters or search.</p>'
    return
  }
  const noun = kind === 'words' ? 'word' : kind === 'verbs' ? 'verb' : 'result'
  results.innerHTML = `<div class="libraryActions"><span role="status">${items.length} ${noun}${items.length === 1 ? '' : 's'}</span>
  <button class="btn" type="button">${kind === 'verbs' ? 'Practise tables' : 'Practise results'}</button></div><article class="libraryList"></article><button type="button" class="link">Load more ${noun}s</button>`
  results.querySelector('.btn').onclick = practice
  const more = results.lastElementChild
  const list = more.previousElementSibling
  let shown = 0
  function appendBatch() {
    if (!more.isConnected) return
    const end = Math.min(items.length, shown ? shown + 50 : loaded[kind])
    list.insertAdjacentHTML('beforeend', items.slice(shown, end).map(row).join(''))
    shown = end
    loaded[kind] = Math.max(50, end)
    if (end === items.length) {
      libraryObserver?.disconnect()
      more.remove()
    }
  }
  more.onclick = appendBatch
  appendBatch()
  if (more.isConnected && 'IntersectionObserver' in window) {
    libraryObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) appendBatch()
      },
      { rootMargin: '400px' },
    )
    libraryObserver.observe(more)
  }
}
function libraryRow(k, action, type = '', example = '') {
  const c = cards[k],
    index = keyIndex.get(k)
  return `<div class="entry libraryEntry">
 ${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'readCard(' + index + ')', 'sound')}
 <div class="grow">
 <div class="wordHeading"><b lang="fr">${escapeText(c.fr)}${c.gender ? ' (' + c.gender + ')' : ''}</b>
 <span class="libraryMeta">${levelBadge(wordBand(k))}${type ? '<small>' + escapeText(type) + '</small>' : ''}${accuracyBars(k)}</span></div>
 <p>${escapeText(c.en.join(' · '))}</p>${example ? '<p>' + escapeText(example) + '</p>' : ''}
 ${librarySource(c.module)}</div><div class="libraryAction">${action}</div></div>`
}
function renderWords() {
  renderLibrary(
    'words',
    sortedLibrary(selection(), 'words'),
    (k) =>
      libraryRow(
        k,
        db.seen[k]
          ? icon('CircleCheck')
          : button(
              icon('Plus', 16) + 'Add',
              'collect(keys[' + keyIndex.get(k) + ']);save();renderWords()',
              'link',
            ),
      ),
    () => mixedDeck(-2),
  )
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
  view(
    previous('conjugationBack()') +
      head(
        'Conjugation',
        i < 0
          ? 'Choose a tense or open a verb to practise a single table.'
          : escapeText(modules[i].title),
      ) +
      `<div class="filters libraryFilters">
 <select aria-label="Tense" onchange="tense=this.value;refreshLibrary('verbs')">${['All tenses', ...tenseNames].map((t) => `<option value="${escapeText(t)}" ${t === tense ? 'selected' : ''}>${escapeText(tenseLabel(t))}</option>`).join('')}</select>
 <select aria-label="Verb level" onchange="verbLevel=this.value;refreshLibrary('verbs')">${options(['All levels', ...levels], verbLevel)}</select>
 <select aria-label="Verb ending" onchange="verbFamily=this.value;refreshLibrary('verbs')">${options(['All endings', '-er', '-ir', '-re', '-oir'], verbFamily)}</select>
 ${sortControl('verbs')}
 <input type="search" aria-label="Find a verb" placeholder="Search French or English" oninput="verbSearch=this.value;refreshLibrary('verbs')"></div><section id="results"></section>`,
  )
  $('.filters input').value = verbSearch
  renderVerbs()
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
function renderVerbs() {
  const i = verbLesson
  const list = [...verbCatalog.values()].filter(
    (v) =>
      (verbLevel === 'All levels' || cards[v.key].level === verbLevel) &&
      (verbFamily === 'All endings' ||
        (v.verb.endsWith(verbFamily.slice(1)) && !(verbFamily === '-ir' && v.verb.endsWith('oir')))) &&
      matches(verbSearch, v.verb, ...v.meanings) &&
      verbRows(i, v).length,
  )
  renderLibrary(
    'verbs',
    sortedLibrary(list, 'verbs'),
    ({ verb, key, meanings }) =>
      `<details class="verbEntry" data-key="${key}"><summary><span class="grow"><span class="wordHeading"><b lang="fr">${escapeText(verb)}</b>${levelBadge(wordBand(key))}</span><span>${escapeText([...meanings].join(' · '))}</span></span></summary></details>`,
    () =>
      practiseTables(
        i,
        list.flatMap((v) => verbRows(i, v)),
      ),
  )
  $('#results').addEventListener('toggle', expandVerb, true)
}
function expandVerb({ target: el }) {
  if (!el.open || !el.matches('.verbEntry') || el.childElementCount > 1) return
  const i = verbLesson
  for (const row of verbRows(i, verbCatalog.get(cards[el.dataset.key].fr))) {
    const forms = conjugated(row)
    if (!forms.length) continue
    const section = document.createElement('section')
    section.innerHTML = `<div class="verbTitle"><h3>${escapeText(tenseLabel(row.tense))}</h3><button class="link">Practise</button></div><div class="verbForms">${forms.map((f) => `<button lang="fr" class="outline">${icon('Volume2', 16)}${escapeText(f.fr)}</button>`).join('')}</div>`
    section.querySelector('.link').onclick = () => practiseTables(i, [row])
    section.querySelectorAll('.outline').forEach((btn, n) => (btn.onclick = () => speak(forms[n].fr)))
    el.append(section)
  }
}
