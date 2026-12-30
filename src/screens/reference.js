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
  stopSound()
  Parlons.showCatalog('expressions')
}
function expressionSelection() {
  const scope = scopedCards('expressions')
  const term = lookupText(refQuery.trim())
  return expressionIndex().filter(
    (e) =>
      (!scope || scope.has(e.key)) &&
      (refGroup === 'All types' || refGroup === e.type) &&
      (refBand === 'All levels' || levels[e.l] === refBand) &&
      e.search.includes(term) &&
      matchesConfidence(e.key, 'expressions'),
  )
}

function practiceExpression(index) {
  const key = entries[index].key
  practicePhrase(key, entries[index].type)
}
