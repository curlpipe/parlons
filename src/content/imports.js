// Run before the word, deck and practice indexes are created. The browser and
// checked-in packs use the same parser. Never treat AI output as HTML or JS.
const { modules, cards, verbs, idioms } = course
const importStorage = 'parlons-course-packs-v1'
function parseCoursePacks(raw, expected) {
  const extra = (expressions + '\n' + turns)
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('|')[1])
  if (expected != null) for (const e of expressionIndex()) extra.push(e.fr)
  return validatePacks(raw, course, extra, expected)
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
          group:
            kind === 'word'
              ? Object.hasOwn(importGroups, tag)
                ? importGroups[tag]
                : 'Other'
              : undefined,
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
    ;(m.importCulture ??= []).push(...pack.culture)
    const known = new Set((m.importSentences || []).map(([fr]) => importMatchKey(fr)))
    const examples = [
      ...pack.sentences,
      ...pack.grammar.flatMap((r) => [r.slice(2, 4), r.slice(4, 6)]),
      ...pack.culture.map((r) => r.slice(2, 4)),
    ]
    for (const pair of examples) {
      const id = importMatchKey(pair[0])
      if (known.has(id)) continue
      known.add(id)
      ;(m.importSentences ??= []).push(pair)
    }
  }
}
// Older browser packs used positional scores including now-excluded function words.
const previousPackWords = new Map()
function restorePacks(raw) {
  const { clean, filtered } = parseCoursePacks(raw)
  if (filtered.length) {
    const stored = JSON.parse(raw)
    for (const pack of Array.isArray(stored) ? stored : [stored]) {
      const words =
        previousPackWords.get(pack.lesson) ??
        new Map(
          (modules[pack.lesson].importKeys || [])
            .filter((k) => cards[k].kind === 'word')
            .map((k) => [k, cards[k].gender]),
        )
      previousPackWords.set(pack.lesson, words)
      for (const [fr, en, tag] of pack.words || []) {
        const k = 'extra-' + encodeURIComponent(importKey(fr))
        if (!cards[k] && !words.has(k)) {
          words.set(k, tag)
          if (!contentWord(fr, tag)) cards[k] = { fr, en: [en], kind: 'word', archived: true }
        }
      }
    }
  }
  attachCoursePacks(clean)
  return clean
}
let localPacks = [],
  importWarning = '',
  initialPackText = null
if (course.imports?.length) restorePacks(JSON.stringify(course.imports))
try {
  const raw = (initialPackText = localStorage.getItem(importStorage))
  if (raw && raw !== '[]') {
    localPacks = restorePacks(raw)
  }
} catch (error) {
  importWarning = 'Local content could not be loaded. ' + error.message
}
