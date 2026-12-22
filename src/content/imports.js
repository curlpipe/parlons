// Run before the word, deck and practice indexes are created. The browser and
// checked-in packs use the same parser. Never treat AI output as HTML or JS.
const { modules, cards, verbs, idioms } = course
const importStorage = 'parlons-course-packs-v1'
const importFields = { words: 3, phrases: 2, sentences: 2, idioms: 7, grammar: 7 }
const importGroups = {
  m: 'Nouns',
  f: 'Nouns',
  adj: 'Adjectives',
  adv: 'Adverbs',
  v: 'Verbs',
  other: 'Other',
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
function parseCoursePacks(raw, expected) {
  const parsed = JSON.parse(raw)
  const packs = Array.isArray(parsed) ? parsed : [parsed]
  if (!packs.length) throw Error('No packs found.')
  const seen = new Set()
  const notes = new Set()
  const remember = (fr) => seen.add(importKey(fr))
  for (const c of Object.values(course.cards))
    if (!c.archived) {
      remember(c.fr)
      if (c.originalFr) remember(c.originalFr)
    }
  for (const fr of Object.keys(course.english)) remember(fr)
  for (const [fr] of course.idioms) remember(fr)
  for (const [fr] of course.idiomExamples) remember(fr)
  for (const line of (expressions + '\n' + turns).split('\n')) if (line) remember(line.split('|')[1])
  for (const i of path) {
    const m = course.modules[i]
    for (const [fr] of [...(m.cultureExamples || []), ...(m.importSentences || [])]) remember(fr)
    for (const row of [m.clinic, m.guide, ...(m.importGrammar || [])])
      if (row) {
        notes.add(importKey(row[1]))
        remember(row[2])
        remember(row[4])
      }
  }
  // Preview can also consult the complete rendered dictionary.
  if (expected != null) for (const e of expressionIndex()) remember(e.fr)
  const skipped = []
  const clean = []
  for (const pack of packs) {
    if (
      !pack ||
      !path.includes(pack.lesson) ||
      pack.level !== levels[pathLevel(pack.lesson)] ||
      (expected != null && expected !== 'all' && pack.lesson !== expected)
    )
      throw Error(
        'Select the matching CEFR level and lesson. Keep the numeric lesson ID from the prompt.',
      )
    const out = { lesson: pack.lesson, level: pack.level }
    for (const key of Object.keys(pack))
      if (!Object.hasOwn(importFields, key) && !Object.hasOwn(out, key))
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
          if (!Object.hasOwn(importGroups, tag))
            throw Error(label + ' needs m, f, adj, adv, v or other.')
          if (
            !/^(?:se |s['’])?[\p{L}’'-]+$/u.test(fr) ||
            /^(?:l['’]|j['’])/i.test(fr) ||
            (/^se /i.test(fr) && tag !== 'v')
          )
            throw Error(label + ' must be a bare headword. Put phrases in phrases.')
        }
        if (key === 'idioms' && new Set(values.slice(4).map(importKey)).size !== 3)
          throw Error(label + ' needs three different situations.')
        const grammar = key === 'grammar'
        const id = importKey(grammar ? values[1] : fr)
        const registry = grammar ? notes : seen
        if (!id || !/\p{L}/u.test(id)) throw Error(label + ' needs text.')
        if (registry.has(id)) {
          skipped.push(fr)
          continue
        }
        registry.add(id)
        out[key].push(values)
      }
    }
    if (Object.keys(importFields).some((k) => out[k].length)) clean.push(out)
  }
  return { clean, skipped }
}
function attachCoursePacks(packs) {
  for (const pack of packs) {
    const i = pack.lesson,
      m = course.modules[i]
    for (const kind of ['word', 'phrase']) {
      for (const [fr, en, tag] of pack[kind + 's']) {
        const key = 'extra-' + encodeURIComponent(importKey(fr))
        course.cards[key] = {
          fr,
          en: [en],
          kind,
          module: i,
          gender: ['m', 'f'].includes(tag) ? tag : undefined,
          group: importGroups[tag],
        }
        ;(m.importKeys ??= []).push(key)
      }
    }
    for (const [fr, en, example, translation, ...situations] of pack.idioms) {
      ;(m.idiomIds ??= []).push(course.idioms.length)
      course.idioms.push([fr, en])
      course.idiomBands.push(levels.indexOf(pack.level))
      course.idiomExamples.push([example, translation])
      course.scenarios.push(situations)
    }
    ;(m.importGrammar ??= []).push(...pack.grammar)
    const known = new Set((m.importSentences || []).map(([fr]) => importKey(fr)))
    const examples = [...pack.sentences, ...pack.grammar.flatMap((r) => [r.slice(2, 4), r.slice(4, 6)])]
    for (const pair of examples) {
      const id = importKey(pair[0])
      if (known.has(id)) continue
      known.add(id)
      ;(m.importSentences ??= []).push(pair)
    }
  }
}
let localPacks = [],
  importWarning = '',
  initialPackText = null
if (course.imports?.length) attachCoursePacks(parseCoursePacks(JSON.stringify(course.imports)).clean)
try {
  const raw = (initialPackText = localStorage.getItem(importStorage))
  if (raw && raw !== '[]') {
    localPacks = parseCoursePacks(raw).clean
    attachCoursePacks(localPacks)
  }
} catch (error) {
  importWarning = 'Local content could not be loaded. ' + error.message
}
