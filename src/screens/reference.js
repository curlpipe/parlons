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
    search: lookupText(
      [fr, ...(cards[extra.key]?.en || [en]), extra.example || '', extra.title || ''].join('|'),
    ),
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
 <select aria-label="Expression type" onchange="refGroup=this.value;refreshLibrary('expressions')">${options(['All types', 'Idioms', 'Expressions', 'Sentences'], refGroup)}</select>
 <select aria-label="Expression level" onchange="refBand=this.value;setCourseFilter('expressions')">${options(['All levels', ...levels], refBand)}</select>
 ${confidenceControl('expressions')} ${sortControl('expressions')}
 <input type="search" aria-label="Find an expression" placeholder="Search the collection" oninput="refQuery=this.value;refreshLibrary('expressions')"></div>${advancedFilters('expressions')}<section id="results"></section>`,
  )
  $('.filters input').value = refQuery
  renderEntries()
}
function renderEntries() {
  const scope = scopedCards('expressions')
  const term = lookupText(refQuery.trim())
  const filtered = sortedLibrary(
    expressionIndex().filter(
      (e) =>
        (!scope || scope.has(e.key)) &&
        (refGroup === 'All types' || refGroup === e.type) &&
        (refBand === 'All levels' || levels[e.l] === refBand) &&
        e.search.includes(term) &&
        matchesConfidence(e.key, 'expressions'),
    ),
    'expressions',
  )
  renderLibrary(
    'expressions',
    filtered,
    (e) =>
      libraryRow(
        e.key,
        button('Practise', 'practiceExpression(' + e.index + ')', 'link'),
        e.type,
        e.example,
      ),
    () =>
      practiseCards(
        filtered.map((e) => e.key),
        'Expressions & sentences',
      ),
  )
}

function practiceExpression(index) {
  const key = entries[index].key
  practicePhrase(key, entries[index].type)
}
