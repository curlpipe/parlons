const idiomBands = course.idiomBands
const entries = []
function addEntry(type, l, fr, en, extra = {}) {
  if (extra.i != null) extra.title = lessonSource(extra.i)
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
  if (!entries.length)
    for (const k of keys.filter(isPhrase)) {
      const c = cards[k]
      addEntry(
        { sentence: 'Sentences', expression: 'Expressions', idiom: 'Idioms' }[c.type],
        levels.indexOf(c.level),
        c.fr,
        c.en[0],
        { i: c.module, example: c.explanation, key: k },
      )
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
      `<div class="filters libraryFilters">
 <select aria-label="Expression type" onchange="refGroup=this.value;filterEntries()">${options(['All types', 'Idioms', 'Expressions', 'Sentences'], refGroup)}</select>
 <select aria-label="Expression level" onchange="refBand=this.value;filterEntries()">${options(['All levels', ...levels], refBand)}</select>
 ${sortControl('expressions')}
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
  const filtered = sortedLibrary(
    expressionIndex().filter(
      (e) =>
        (refGroup === 'All types' || refGroup === e.type) &&
        (refBand === 'All levels' || levels[e.l] === refBand) &&
        e.search.includes(term),
    ),
    'expressions',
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
 <div class="grow"><small>${levelBadge(e.l)} · ${e.type}</small> ${accuracyBars(e.key)}<br><b lang="fr">${escapeText(e.fr)}</b>
 <p>${escapeText(e.en)}</p>${e.title ? '<small>' + escapeText(e.title) + '</small>' : ''}${e.example ? '<p>' + escapeText(e.example) + '</p>' : ''}${button('Practise', 'practiceExpression(' + e.index + ')', 'link')}
 </div></div>`,
   )
   .join('')}</article>`
    : '<p>No matches. Try a different level or search term.</p>'
}

function practiceExpression(index) {
  const key = entries[index].key
  practicePhrase(key, entries[index].type)
}
