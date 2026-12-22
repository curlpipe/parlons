const idiomBands = course.idiomBands
const entries = []
function addEntry(type, l, fr, en, extra = {}) {
  if (extra.i != null) extra.title = unitOf(extra.i).title + ' · ' + modules[extra.i].title
  entries.push({
    type,
    l,
    fr,
    en,
    index: entries.length,
    search: lookupText([fr, en, extra.example || '', extra.title || ''].join('|')),
    ...extra,
  })
}
function expressionIndex() {
  if (entries.length) return entries
  const phraseOwners = new Map(),
    idiomOwners = new Map()
  for (const i of path) {
    for (const id of modules[i].idiomIds || []) idiomOwners.set(id, i)
    for (const k of phraseKeys(i)) {
      const key = importKey(cards[k].fr)
      if (!phraseOwners.has(key)) phraseOwners.set(key, i)
    }
  }
  idioms.forEach(([fr, en], id) =>
    addEntry('Idioms', idiomBands[id], fr, en, {
      id,
      i: idiomOwners.get(id),
      example:
        course.idiomExamples[id][0] !== fr ? course.idiomExamples[id].slice(0, 2).join(' · ') : '',
    }),
  )
  for (const [type, rows] of [
    ['Connectors', expressions],
    ['Phrases', turns],
  ]) {
    for (const line of rows.split('\n')) {
      const [band, fr, en] = line.split('|')
      addEntry(type, levels.indexOf(band), fr, en, { i: phraseOwners.get(importKey(fr)) })
    }
  }
  const knownTurns = new Set(entries.map((x) => lookupText(x.fr)))
  for (const k of keys) {
    const c = cards[k]
    if (c.originalEn)
      addEntry('Phrases', wordBand(k), c.originalFr, c.originalEn.join(' · '), { i: wordLesson.get(k) })
    if (c.kind !== 'phrase' || knownTurns.has(lookupText(c.fr))) continue
    addEntry('Phrases', wordBand(k), c.fr, c.en.join(' · '), { i: wordLesson.get(k) })
    knownTurns.add(lookupText(c.fr))
  }
  for (const u of units)
    for (const i of [...u.core, ...u.extra]) {
      for (const q of sourcesFor(i).flatMap(sentenceBank)) {
        addEntry('Sentences', u.level - 1, q.prompt.replace('___', q.answer), q.english, {
          ...q,
          i,
          title: modules[i].title,
        })
      }
    }
  const existing = new Set(entries.map((x) => lookupText(x.fr)))
  for (const i of path)
    for (const [fr, en] of [...lessonExamples(i), ...(modules[i].importSentences || [])]) {
      const key = lookupText(fr)
      if (existing.has(key)) continue
      existing.add(key)
      addEntry('Sentences', pathLevel(i), fr, en, { i, title: modules[i].title })
    }
  return entries
}
let refGroup = 'All types',
  refBand = 'All levels',
  refQuery = '',
  refPage = 0,
  refBack
function browseExpressions(restore = false) {
  if (!restore) refBack = origin()
  remember(() => browseExpressions(true), '/library/expressions')
  view(
    previous('refBack()') +
      head(
        'Expressions & sentences',
        'Search French text, English meanings or lesson titles. Levels are suggested study bands.',
      ) +
      `<div class="filters">
 <select aria-label="Expression type" onchange="refGroup=this.value;filterEntries()">${options(['All types', 'Idioms', 'Phrases', 'Connectors', 'Sentences'], refGroup)}</select>
 <select aria-label="Expression level" onchange="refBand=this.value;filterEntries()">${options(['All levels', ...levels], refBand)}</select>
 <input type="search" aria-label="Find an expression" placeholder="Search the collection" oninput="refQuery=this.value;filterEntries()"></div><section id="results"></section>`,
  )
  $('.filters input').value = refQuery
  renderEntries()
}
function filterEntries() {
  refPage = 0
  renderEntries()
}
function renderEntries() {
  const term = lookupText(refQuery.trim())
  const filtered = expressionIndex().filter(
    (e) =>
      (refGroup === 'All types' || refGroup === e.type) &&
      (refBand === 'All levels' || levels[e.l] === refBand) &&
      e.search.includes(term),
  )
  const pages = Math.ceil(filtered.length / 25)
  $('#results').innerHTML = filtered.length
    ? `<div class="between"><small aria-live="polite">${filtered.length} results · Page ${refPage + 1} of ${pages}</small>
 <div>${refPage ? button('Previous', 'refPage--;renderEntries()', 'link') : ''}
 ${refPage + 1 < pages ? button('Next', 'refPage++;renderEntries()', 'link') : ''}</div></div>
 <article>${filtered
   .slice(refPage * 25, refPage * 25 + 25)
   .map(
     (e) => `<div class="entry">
 ${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'speak(entries[' + e.index + '].fr)', 'sound')}
 <div class="grow"><small>${levelBadge(e.l)} · ${e.type}</small><br><b lang="fr">${e.fr}</b>
 <p>${escapeText(e.en)}</p>${e.title ? '<small>' + e.title + '</small>' : ''}${e.example ? '<p>' + e.example + '</p>' : ''}${e.id != null ? button('Practise in context', 'practiceExpression(' + e.id + ')', 'link') : ''}
 ${attribution(e)}</div></div>`,
   )
   .join('')}</article>`
    : '<p>No matches. Try a different level or search term.</p>'
}

function practiceExpression(id) {
  run(idiomItems(id), 'Idiom practice', home)
}
