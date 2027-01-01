// Built once, after the practice bundle has loaded. Pack membership and
// recurring course phrases point to lessons, never directly to a grade.
let lessonIndex
function lessonEvidenceIndex() {
  if (lessonIndex) return lessonIndex
  const words = new Map(),
    phrases = new Map()
  function remember(map, key, id, weight) {
    if (!map.has(key)) map.set(key, new Map())
    const hits = map.get(key)
    hits.set(id, Math.max(hits.get(id) || 0, weight))
  }
  for (const [id, lesson] of Object.entries(course.modules)) {
    for (const key of [...lesson.keys, ...lesson.phrases]) {
      const card = cards[key]
      if (!card?.fr) continue
      const vocab = card.kind === 'word'
      if (vocab && !['verb', 'noun', 'proper noun', 'adj', 'adv'].includes(card.type)) continue
      for (const [lang, texts] of [
        [2, [card.fr]],
        [0, card.en],
      ]) {
        for (const text of texts) {
          const tokens = evidenceWords(text)
          const content = tokens.filter((w) => w.length >= 3 && !lightWords.has(w) && !/^\d+$/.test(w))
          for (const w of content)
            remember(
              words,
              lang + ':' + w,
              id,
              vocab && tokens.length === 1 && String(card.module) === id ? 3 : 1,
            )
          if (tokens.length >= 2 && content.length) {
            const first = lang + ':' + tokens[0]
            if (!phrases.has(first)) phrases.set(first, new Map())
            remember(phrases.get(first), tokens.join(' '), id, card.type === 'sentence' ? 5 : 6)
          }
        }
      }
    }
  }
  return (lessonIndex = { words, phrases })
}
function lessonProfile(tokens, lang) {
  const { words, phrases } = lessonEvidenceIndex()
  const points = new Map(),
    seen = new Set()
  function count(hits) {
    if (!hits || seen.has(hits)) return
    seen.add(hits)
    for (const [id, w] of hits) {
      if (w === 1 && hits.size > 8) continue
      points.set(id, (points.get(id) || 0) + (w >= 3 ? w : w / Math.sqrt(hits.size)))
    }
  }
  for (const [i, w] of tokens.entries()) {
    const spans = phrases.get(lang + ':' + w)
    if (spans) {
      for (let end = tokens.length; end >= i + 2; end--) {
        const phrase = spans.get(tokens.slice(i, end).join(' '))
        if (phrase) {
          count(phrase)
          break
        }
      }
    }
    if (w.length < 3 || lightWords.has(w)) continue
    const exact = words.get(lang + ':' + w)
    count(exact)
    for (const root of wordRoots(w, lang)) if (root !== w) count(words.get(lang + ':' + root))
  }
  const ranked = [...points].sort((a, b) => b[1] - a[1])
  const best = ranked[0]?.[1] || 0
  const lessons = new Set(ranked.filter(([, n]) => n >= Math.max(3, best * 0.8)).map(([id]) => id))
  return { best, lessons, units: new Set([...lessons].map((id) => course.modules[id].unit)) }
}
function topicShift(q, expected, actual, linked) {
  const [removed, inserted] = changedSpan(expected, actual)
  if (!removed.length || !inserted.length) return 0
  const left = lessonProfile(removed, q.m),
    right = lessonProfile(inserted, q.m)
  if (right.best < 3) return 0
  const id = cards[q.phraseKey]?.module
  const origin = course.modules[id]
  const prompt = lessonProfile(evidenceWords(q.prompt), 2 - q.m)
  if (left.best < 3 && prompt.best < 3) return 0
  // A single ambiguous English gloss ("book", "room") shouldn't outweigh
  // the units supported by both sides of the original course translation.
  const agreed = new Set([...left.units].filter((unit) => prompt.units.has(unit)))
  if (right.units.has(origin?.unit) || overlaps(right.units, agreed)) return 0
  if (!agreed.size && (overlaps(left.units, right.units) || overlaps(prompt.units, right.units)))
    return 0
  // Do not increase risk for a bilingual synonym in the changed span.
  if (linked) {
    const a = contentLinks(removed.join(' '), q.m),
      b = contentLinks(inserted.join(' '), q.m)
    if (overlaps(a.words, b.words) || overlaps(a.meanings, b.meanings)) return 0
  }
  return Math.min(Math.max(left.best, prompt.best), right.best) >= 5 ? 10 : 6
}

// Compare roles only around an unchanged, unambiguous active predicate.
// Reordering an adjunct or switching to the passive should stay reviewable.
function roleConflict(ref, value, mode) {
  const lang = mode ? 'fr' : 'en'
  const tokenize = (text) => evidenceWords(numericText(norm(text), lang))
  const a = tokenize(ref),
    b = tokenize(value)
  if (a.length !== b.length || a.length < 3) return
  const times = mode ? ['hier', 'demain', 'maintenant'] : ['yesterday', 'today', 'tomorrow', 'tonight']
  const adj = (tokens) => tokens.filter((t) => times.includes(t))
  const x = adj(a),
    y = adj(b)
  if (
    x.length === 1 &&
    y.length === 1 &&
    x[0] !== y[0] &&
    a.filter((w) => w !== x[0]).join(' ') === b.filter((w) => w !== y[0]).join(' ')
  )
    return 'The time of the action changed.'
  const changes = a.flatMap((w, i) => (w === b[i] ? [] : [i]))
  if (changes.length !== 2) return
  const [i, j] = changes
  if (a[i] !== b[j] || a[j] !== b[i]) return
  if (/^\d+$/.test(a[i]) && /^\d+$/.test(a[j])) {
    if (/[:/.,]\d/.test(ref + value)) return
    if (['from to', 'de à'].includes(a[i - 1] + ' ' + a[j - 1]))
      return 'Check the start and end of the range.'
    if (
      a[i + 1] &&
      a[j + 1] &&
      a[i + 1] !== a[j + 1] &&
      [a[i + 1], a[j + 1]].every((w) =>
        wordRoots(w, mode).some((root) => meaningData().nouns.has(mode + ':' + root)),
      )
    )
      return 'The quantities are attached to different objects.'
  }
  if (/[,:;—]/.test(ref + value)) return
  const proper = (w) =>
    [ref, value].every((t) => courseWords(t).some((s) => norm(s) === w && /^\p{Lu}/u.test(s)))
  if (
    proper(a[i]) &&
    proper(a[j]) &&
    i > 0 &&
    ['from to', 'de à', 'de vers'].includes(a[i - 1] + ' ' + a[j - 1])
  )
    return 'The origin and destination have been exchanged.'
  if (j <= i + 1 || i > 1) return
  const middle = a.slice(i + 1, j)
  if (middle.some((w) => ['and', 'et', 'or', 'ou', 'with', 'avec', 'between', 'entre'].includes(w)))
    return
  const names = [a[i], a[j]].every(proper)
  const nouns = [a[i], a[j]].every((w) =>
    wordRoots(w, mode).some((root) => meaningData().nouns.has(mode + ':' + root)),
  )
  if (!(names || nouns)) return
  if (
    names &&
    i === 0 &&
    ['to', 'à'].includes(middle.at(-1)) &&
    middle.some((w) =>
      wordRoots(w, mode).some((root) =>
        [
          'give',
          'send',
          'show',
          'lend',
          'sell',
          'donner',
          'envoyer',
          'montrer',
          'prêter',
          'vendre',
        ].includes(root),
      ),
    )
  )
    return 'The sender and recipient have been exchanged.'
  const auxiliary = /^(has|have|had|a|ont|avait|avaient|was|were|is|are|est|sont)$/.test(middle[0])
  const verb = middle[auxiliary ? 1 : 0]
  if (!verb) return
  const forms = morphologyIndex()[lang].get(verb) || []
  const passive = auxiliary && ['by', 'par'].includes(middle[2])
  if (auxiliary && !forms.some((f) => f.tense === 'participle')) return
  if (
    (forms.some(
      (f) =>
        ![
          'be',
          'être',
          'sembler',
          'resemble',
          'ressembler',
          'equal',
          'meet',
          'rencontrer',
          'marry',
          'épouser',
        ].includes(f.lemma),
    ) ||
      /^(chase|chases|chased)$/.test(verb)) &&
    middle
      .slice(passive ? 3 : auxiliary ? 2 : 1)
      .every((w) => ['the', 'a', 'an', 'le', 'la', 'les', 'un', 'une', 'l'].includes(w))
  )
    return 'Check who performs the action and who receives it.'
}
