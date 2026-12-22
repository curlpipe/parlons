const importFields = { words: 3, phrases: 2, sentences: 2, idioms: 7, grammar: 7, culture: 4 }
const importGroups = {
  m: 'Nouns',
  f: 'Nouns',
  adj: 'Adjectives',
  adv: 'Adverbs',
  v: 'Verbs',
}
const importKey = (s) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/['‘]/g, '’')
    .replace(/œ/g, 'oe')
    .replace(/[.!?…]+$/u, '')
    .replace(/\s+/g, ' ')
    .trim()
// Match typographic variants without changing saved card IDs or the displayed French.
const importMatchKey = (text) =>
  importKey(text)
    .replace(/[\s\p{Pd}]+/gu, ' ')
    .replace(/\s*’\s*/gu, '’')
    .trim()
// Check the surface form independently of the model's proposed part of speech.
// Preserve accents (à / a, où / ou) and match whole words, never prefixes.
const functionWords = new Set(
  `le la les l un une des du de d au aux à en dans sur sous par pour avec sans chez vers entre parmi devant derrière depuis pendant malgré selon contre avant après durant hors envers jusque jusqu’à dès via sauf près
je j tu il elle on nous vous ils elles me m te t se s lui leur leurs moi toi soi eux y ce c cet cette ces ceci cela ça celui celle ceux celles celui-ci celui-là celle-ci celle-là ceux-ci ceux-là celles-ci celles-là
mon ma mes ton ta tes son sa ses notre nos votre vos mien mienne miens miennes tien tienne tiens tiennes sien sienne siens siennes nôtre nôtres vôtre vôtres
qui que qu quoi dont où lequel laquelle lesquels lesquelles auquel auxquels auxquelles duquel desquels desquelles quel quelle quels quelles chacun chacune quiconque quelqu’un quelques-uns quelques-unes autrui nul nulle eux-mêmes moi-même toi-même soi-même vous-même nous-mêmes tout tous toute toutes aucun aucune chaque quelque quelques plusieurs rien personne
et ou mais donc or ni car si quand comme lorsque puisque tandis afin parce ne n pas plus qu’il qu’elle c’est j’ai il-y-a`.split(
    /\s+/,
  ),
)
function contentWord(fr, tag) {
  const key = importKey(fr)
  if (!Object.hasOwn(importGroups, tag) || !/[a-zà-ÿœ]/i.test(key)) return false
  // Common homographs can be genuine nouns (un pas, le son, une personne).
  if (
    (tag === 'm' || tag === 'f') &&
    ['pas', 'son', 'personne', 'or', 'vers', 'avant', 'derrière'].includes(key)
  )
    return true
  if (functionWords.has(key) || /^(?:l|j|d|qu|c|m|t|n)’/.test(key)) return false
  if (/^s’/.test(key) && tag !== 'v') return false
  if (tag === 'v') return /(?:er|ir|re|oir)$/.test(key)
  return !/^(?:se |s’)/.test(key)
}
function validatePacks(raw, course, extra = [], expected, previous = []) {
  const bands = new Map(
    course.units.flatMap((u) =>
      u.core.map((i) => [i, ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][u.level - 1]]),
    ),
  )

  const parsed = JSON.parse(raw)
  const packs = Array.isArray(parsed) ? parsed : [parsed]
  if (!packs.length) throw Error('No packs found.')
  const seen = new Set()
  const notes = new Set()
  const remember = (fr) => seen.add(importMatchKey(fr))
  for (const c of Object.values(course.cards))
    if (!c.archived) {
      remember(c.fr)
      if (c.originalFr) remember(c.originalFr)
    }
  for (const fr of Object.keys(course.english)) remember(fr)
  for (const [fr] of course.idioms) remember(fr)
  for (const [fr] of course.idiomExamples) remember(fr)
  for (const fr of extra) remember(fr)
  for (const i of bands.keys()) {
    const m = course.modules[i]
    if (m.culture) {
      notes.add(importMatchKey(m.culture[1]))
      remember(m.culture[2])
    }
    if (m.cultureContext) notes.add(importMatchKey(m.cultureContext))
    for (const [fr] of [...(m.cultureExamples || []), ...(m.importSentences || [])]) remember(fr)
    for (const row of [m.clinic, m.guide, ...(m.importGrammar || []), ...(m.importCulture || [])])
      if (row) {
        notes.add(importMatchKey(row[1]))
        remember(row[2])
        if (row[4]) remember(row[4])
      }
  }
  for (const pack of previous) {
    for (const key of ['words', 'phrases', 'sentences', 'idioms'])
      for (const row of pack[key] || []) remember(row[0])
    for (const row of [...(pack.grammar || []), ...(pack.culture || [])]) {
      notes.add(importMatchKey(row[1]))
      remember(row[2])
      if (row[4]) remember(row[4])
    }
    for (const row of pack.idioms || []) remember(row[2])
  }
  const skipped = [],
    filtered = []
  const clean = [],
    review = []
  for (const pack of packs) {
    if (
      !pack ||
      !bands.has(pack.lesson) ||
      pack.level !== bands.get(pack.lesson) ||
      (expected != null && expected !== 'all' && pack.lesson !== expected)
    )
      throw Error(
        'Select the matching CEFR level and lesson. Keep the numeric lesson ID from the prompt.',
      )
    const out = { lesson: pack.lesson, level: pack.level }
    const keep = pack.keepWords ?? []
    if (!Array.isArray(keep) || keep.some((w) => typeof w !== 'string'))
      throw Error('Invalid word selection.')
    const approved = new Set(Number.isInteger(expected) ? [] : keep.map(importMatchKey))
    review.push(out)
    for (const key of Object.keys(pack))
      if (key !== 'keepWords' && !Object.hasOwn(importFields, key) && !Object.hasOwn(out, key))
        throw Error('Unknown field ' + key)
    for (const [key, width] of Object.entries(importFields)) {
      const rows = pack[key] === undefined ? [] : pack[key]
      if (!Array.isArray(rows) || rows.length > 500)
        throw Error(key + ' must be an array of up to 500 rows.')
      out[key] = []
      for (const [index, row] of rows.entries()) {
        const label = key + ' row ' + (index + 1)
        if (!Array.isArray(row) || row.length !== width)
          throw Error(label + ' needs ' + width + ' fields.')
        const values = row.map((value) => {
          if (
            typeof value !== 'string' ||
            !value.trim() ||
            value.length > 2000 ||
            /[<>|\u0000-\u001f]/.test(value)
          )
            throw Error(label + ' needs nonempty plain text without tags, pipes or line breaks.')
          return value.trim().normalize('NFC')
        })
        const [fr, , tag] = values
        if (key === 'words') {
          // A spaced variant can be a known compound even if it would
          // otherwise fail the single-word check.
          if (contentWord(fr, tag) && seen.has(importMatchKey(fr))) {
            skipped.push(fr)
            continue
          }
          const validForm =
            /^(?:se |s['’])?[\p{L}’'\p{Pd}]+$/u.test(fr) &&
            /\p{L}/u.test(fr) &&
            !/^(?:l['’]|j['’])/i.test(fr) &&
            (!/^se /i.test(fr) || tag === 'v')
          if (!contentWord(fr, tag) || !validForm) {
            const reason = !validForm
              ? 'Remove the article (chemise instead of la chemise), or move a full expression to phrases.'
              : !Object.hasOwn(importGroups, tag)
                ? 'Unrecognised word type'
                : functionWords.has(importKey(fr))
                  ? 'Common function word'
                  : 'Check word form'
            if (!validForm || !approved.has(importMatchKey(fr))) {
              filtered.push({ pack: out, row: values, reason, blocked: !validForm })
              continue
            }
          }
        }
        if (key === 'sentences' && fr.includes('___'))
          throw Error(label + ' must contain the complete French sentence.')
        if (key === 'idioms' && new Set(values.slice(4).map(importKey)).size !== 3)
          throw Error(label + ' needs three different situations.')
        const grammar = key === 'grammar' || key === 'culture'
        const id = importMatchKey(grammar ? values[1] : fr)
        const registry = grammar ? notes : seen
        if (!id || !/\p{L}/u.test(id)) throw Error(label + ' needs text.')
        if (registry.has(id)) {
          skipped.push(fr)
          continue
        }
        if (key === 'words' && approved.has(id) && !contentWord(fr, tag)) (out.keepWords ??= []).push(fr)
        registry.add(id)
        out[key].push(values)
      }
    }
    if (Object.keys(importFields).some((k) => out[k].length)) clean.push(out)
  }
  // A manual override may bypass the vocabulary heuristic, never a duplicate
  // or an invalid headword. Check after all packs so accepted rows win.
  for (const entry of filtered) {
    if (entry.blocked) continue
    const id = importMatchKey(entry.row[0])
    if (seen.has(id)) {
      entry.blocked = true
      entry.reason = 'Already in the course or this batch'
    } else seen.add(id)
  }
  return { clean, skipped, filtered, review }
}

if (typeof module !== 'undefined') module.exports = validatePacks
