// Keep the active selection stable across practice, retry and back.
let libraryGroup = 'All words',
  wordLevel = 'All levels',
  libraryQuery = '',
  libraryPage = 0
const normalizeSearch = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/’/g, "'")
const matches = (query, ...values) =>
  values.some((v) => normalizeSearch(v).includes(normalizeSearch(query.trim())))
const options = (items, current) =>
  items.map((v) => `<option ${v === current ? 'selected' : ''}>${v}</option>`).join('')
const vocabularyKeys = keys.filter((k) => cards[k].kind === 'word')
// Classify the conversational sense only, leaving noun and adjective senses searchable.
const conversationalCards = new Set([
  '0-bonjour',
  '0-merci',
  '0-salut',
  '0-bonsoir',
  '0-oui',
  '0-non',
  '0-enchanté',
  '0-pardon',
  'lex-désolé',
])
// A lexical apostrophe (aujourd’hui) is different from a contracted subject and verb.
const libraryKeys = vocabularyKeys.filter((k) => {
  if (conversationalCards.has(k)) return false
  const fr = cards[k].fr
  return (
    /^[\p{L}]+(?:[-‐‑][\p{L}]+)*$/u.test(fr) || fr === 'aujourd’hui' || (verbs[fr] && /^s[’']/i.test(fr))
  )
})
const verbIndices = new Map(Object.keys(verbs).map((v, n) => [v, n]))
function lessonVerbs(i, words = studyKeys(i)) {
  return [
    ...new Set([
      ...modules[i].verbs,
      ...words.filter((k) => cards[k].group === 'Verbs').map((k) => cards[k].fr),
    ]),
  ].filter((v) => verbIndices.has(v))
}
const wordLesson = new Map(),
  verbLesson = new Map()
for (const u of units)
  for (const i of [...u.core, ...u.extra]) {
    if (modules[i].type === 'verb')
      for (const v of modules[i].verbs) if (!verbLesson.has(v)) verbLesson.set(v, i)
    for (const k of studyKeys(i)) {
      if (!wordLesson.has(k)) wordLesson.set(k, i)
      if (cards[k].group === 'Verbs' && !verbLesson.has(cards[k].fr)) verbLesson.set(cards[k].fr, i)
    }
  }
const wordBand = (k) => (wordLesson.has(k) ? pathLevel(wordLesson.get(k)) : 0)
const levelBadge = (l) => '<span class="cefr">' + levels[l] + '</span>'
function wordGroup(c) {
  if (c.group) return c.group
  if (c.gender) return 'Nouns'
  if (verbs[c.fr]) return 'Verbs'
  if (
    [
      'rouge',
      'bleu',
      'vert',
      'blanc',
      'noir',
      'jaune',
      'cher',
      'gentil',
      'drôle',
      'salé',
      'rose',
      'marron',
      'libre',
      'occupé',
      'habillé',
      'meilleur',
      'cassé',
      'neuf',
      'complet',
      'postal',
      'dernier',
    ].includes(c.fr)
  )
    return 'Adjectives'
  if (
    [
      'demain',
      'hier',
      'toujours',
      'souvent',
      'parfois',
      'jamais',
      'aujourd’hui',
      'bientôt',
      'normalement',
      'encore',
      'généralement',
      'aussi',
      'ensemble',
      'autrefois',
      'avant-hier',
      'ensuite',
      'cependant',
    ].includes(c.fr)
  )
    return 'Adverbs'
  return 'Other'
}
const lookupText = (s) =>
  normalizeSearch(s)
    .replace(/[-‐‑– …]+/g, '')
    .replace(/teeshirt/g, 'tshirt')
const searchIndex = libraryKeys.map((k) =>
  [cards[k].fr, cards[k].originalFr || '', ...cards[k].en].map(lookupText),
)

function library(restore = false) {
  if (!restore) libraryBack = origin()
  remember(() => library(true), '/library/words')
  view(
    previous('libraryBack()') +
      head(
        'Word library',
        libraryKeys.length + ' entries · Levels estimate when words appear in the course.',
      ) +
      sessionControl() +
      `<div class="filters"><select aria-label="Word group" onchange="libraryGroup=this.value;libraryPage=0;renderWords()">${options(['All words', 'Nouns', 'Adjectives', 'Adverbs', 'Verbs', 'Other'], libraryGroup)}</select>
 <select aria-label="Word level" onchange="wordLevel=this.value;libraryPage=0;renderWords()">${options(['All levels', ...levels], wordLevel)}</select>
 <input type="search" aria-label="Find a word" placeholder="Search French or English" oninput="libraryQuery=this.value;libraryPage=0;renderWords()"></div><section id="results"></section>`,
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
      (!term || searchIndex[index].some((x) => x.includes(term)))
    )
  })
}
function wordSet() {
  return selection().slice(libraryPage * 50, libraryPage * 50 + 50)
}
function renderWords() {
  const total = selection().length,
    pages = Math.ceil(total / 50)
  $('#results').innerHTML = !total
    ? '<p>No matches in this group.</p>'
    : `<div class="between"><p>${total} words · Set ${libraryPage + 1} of ${pages}</p><div>
 ${libraryPage ? button('Previous', 'libraryPage--;renderWords()', 'link') : ''}
 ${libraryPage + 1 < pages ? button('Next set ' + icon('ChevronRight', 16), 'libraryPage++;renderWords()', 'link') : ''}</div></div>
 ${modeButtons(17)}<article>${wordSet()
   .map((k) => {
     const c = cards[k],
       index = keys.indexOf(k)
     return `<div class="entry">${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'readCard(' + index + ')', 'sound')}
 <div class="grow"><div class="wordHeading"><b>${c.fr}${c.gender ? ' (' + c.gender + ')' : ''}</b> ${levelBadge(wordBand(k))}</div><p>${c.en.slice(0, 4).join(' · ')}</p></div>
 ${db.seen[k] ? icon('CircleCheck') : button(icon('Plus', 16) + 'Add', 'collect(keys[' + index + ']);save();renderWords()', 'link')}</div>`
   })
   .join('')}</article>`
}

let family = 'All verbs',
  verbSearch = '',
  tense = 'Mixed practice'
const familyNames = [...new Set(Object.values(verbs).map((v) => v.family))]
const limitSize = limit
let referenceTenses
let courseFromProgress = false
function courseVerbs(i) {
  if (!courseFromProgress) return known(i)
  return [...new Set([0, ...path.filter(finished)].flatMap((j) => modules[j].verbs))]
}
function managerPool(i) {
  return (
    family === 'Lesson verbs'
      ? lessonVerbs(i)
      : family === 'Course verbs'
        ? courseVerbs(i)
        : Object.keys(verbs)
  ).filter(
    (v) =>
      (family === 'All verbs' ||
        family === 'Course verbs' ||
        family === 'Lesson verbs' ||
        verbs[v].family === family) &&
      matches(verbSearch, v, ...verbs[v].glosses),
  )
}
let conjugationBack
function conjugate(i, restore = false) {
  if (!restore) conjugationBack = origin()
  remember(() => conjugate(i, true), i < 0 ? '/library/verbs' : '/lessons/' + i + '/verbs')
  courseFromProgress = i < 0
  const limit = i < 0 ? (path.filter(finished).at(-1) ?? 0) : i
  if (!restore) {
    family = i < 0 ? 'All verbs' : lessonVerbs(i).length ? 'Lesson verbs' : 'Course verbs'
    verbSearch = ''
    tense = family === 'Lesson verbs' ? focusedTense(i) : 'Mixed practice'
  }
  view(
    previous('conjugationBack()') +
      head(
        'Conjugation',
        Object.keys(verbs).length +
          ' verbs · ' +
          familyNames.length +
          ' families · ' +
          Object.keys(tenses).length +
          ' tenses',
      ) +
      `<div class="filters">
 <select aria-label="Verb family" onchange="family=this.value;verbSearch='';$('.filters input').value='';renderVerbs(${i},${limit})">${options(['All verbs', 'Course verbs', ...(i >= 0 && lessonVerbs(i).length ? ['Lesson verbs'] : []), ...familyNames], family)}</select>
 <input type="search" aria-label="Find a verb" placeholder="Search French or English" oninput="verbSearch=this.value;renderVerbs(${i},${limit})">
 <select aria-label="Tense" onchange="tense=this.value;renderVerbs(${i},${limit})">${options(['Mixed practice', ...Object.keys(tenses)], tense)}</select>
 </div><section id="results"></section>`,
  )
  $('.filters input').value = verbSearch
  renderVerbs(i, limit)
}
function renderVerbs(i, limit) {
  const list = managerPool(limit)
  const available = Object.keys(tenses).filter((t) =>
    tense === 'Mixed practice'
      ? !['Lesson verbs', 'Course verbs'].includes(family) || tenses[t] <= modules[limit].stage
      : t === tense,
  )
  referenceTenses = available
  const count = Math.min(
    limitSize(),
    list.reduce((n, v) => n + verbs[v].persons.length, 0) * available.length,
  )
  $('#results').innerHTML = !list.length
    ? '<p>No matching verbs. Try a different family.</p>'
    : `<div class="between"><p>${list.length} verbs · ${available.length} tenses</p>${button('Practice ' + count + icon('ArrowRight', 16), `startVerbs(${i},${limit})`)}</div>
 <article><h3>Verb reference</h3>${list.map((v) => `<details ontoggle="if(this.open)reference(this,${verbIndices.get(v)},${i},${limit})"><summary>${v} · ${verbs[v].meaning}</summary><section></section></details>`).join('')}</article>`
}
function reference(el, index, i, limit) {
  const v = Object.keys(verbs)[index]
  el.querySelector('section').innerHTML =
    button('Practice ' + v, 'startVerbs(' + i + ',' + limit + ',' + index + ')', 'link') +
    '<p>' +
    verbs[v].family +
    ' · ' +
    verbs[v].aux +
    ' + ' +
    verbs[v].pp +
    '</p>' +
    referenceTenses.map((t) => '<b>' + t + '</b>' + forms(v, t)).join('')
}
function startVerbs(i, limit, index) {
  const list = index === undefined ? managerPool(limit) : [Object.keys(verbs)[index]]
  run(
    verbQuiz(
      ['Lesson verbs', 'Course verbs'].includes(family) ? limit : path.at(-1),
      tense === 'Mixed practice' ? '' : tense,
      limitSize(),
      list,
    ),
    tense,
    () => conjugate(i, true),
  )
}
