// Content checks compare dictionary concepts separately from shared framing.
// A matching location adverb cannot stand in for the object of a search.
const framingWords = new Set(
  'near nearby around close here there where how can could find looking look cherchez cherche trouver près ici loin proximité voudrais veux need want please est ce que il y a'.split(
    ' ',
  ),
)
// Only use a derived adjective if its base exists in the vocabulary.
function adjectiveRoots(word, mode, parts) {
  if (!mode) return []
  const s = word.replace(/s$/, '')
  return [
    s.replace(/e$/, ''),
    s.replace(/(?:nne|lle)$/, (t) => t[0]),
    s.replace(/ive$/, 'if'),
    s.replace(/euse$/, 'eux'),
    s.replace(/ère$/, 'er'),
    s.replace(/aux$/, 'al'),
  ].filter((w) => w !== s && parts.get('2:' + w)?.has('adj'))
}
function contentFocus(text, mode, classify = false) {
  const { parts, glosses, themes } = meaningData()
  const roots = new Set(),
    meanings = new Set(),
    topics = new Set(),
    nouns = new Set()
  // Measure phrases describe the quantity, not the thing being translated.
  const focus = norm(text).replace(
    /\b(?:pairs?|sets?|pieces?|packs?) of |(?:^| )(?:paires?|lots?|morceaux?) de /g,
    ' ',
  )
  const typed = classify && { verb: new Set(), adj: new Set(), adv: new Set() }
  const tokens = conceptTokens(focus, mode)
  for (const [i, token] of tokens.entries()) {
    const candidates = wordRoots(token, mode)
    if (typed) {
      const forms = morphologyIndex()[mode ? 'fr' : 'en']
      const determined = /^(the|an|a|le|la|les|un|une|des|du)$/.test(tokens[i - 1])
      for (const root of [...candidates, ...adjectiveRoots(token, mode, parts)]) {
        const types = parts.get(mode + ':' + root)
        if (!types) continue
        if (types.has('adj')) typed.adj.add(root)
        if (types.has('adv') && !/^(not|ne|pas|n)$/.test(root)) typed.adv.add(root)
        if (
          types.has('verb') &&
          !/^(be|have|do|être|avoir)$/.test(root) &&
          !(determined && parts.get(mode + ':' + token)?.has('noun')) &&
          (!forms.has(token) || forms.get(token).some((f) => f.lemma === root))
        )
          typed.verb.add(root)
      }
    }
    if (lightWords.has(token) || framingWords.has(token)) continue
    for (const root of candidates) {
      const key = mode + ':' + root
      if (!parts.has(key) || framingWords.has(root) || lightWords.has(root)) continue
      roots.add(root)
      if (
        parts.get(key).has('noun') &&
        (root === token || token === root + 's' || !morphologyIndex()[mode ? 'fr' : 'en'].has(token))
      )
        nouns.add(root)
      for (const word of glosses.get(key) || []) meanings.add(word)
      for (const name of themes.get(key) || []) {
        if (
          !/^(slang|formal vocabulary|regional french|colloquial french|the alphabet|people & basic replies)$/i.test(
            name,
          )
        )
          topics.add(name)
      }
    }
  }
  return { roots, meanings, topics, nouns, typed, tokens }
}
function licensedWording(prompt, value, mode) {
  const source = ' ' + norm(prompt) + ' ',
    answer = ' ' + norm(value) + ' '
  for (const table of [senseIndex(), senseIndex(false, true), senseIndex(true)]) {
    for (const key of source.trim().split(' ')) {
      for (const { cue, terms } of table[mode ? 1 : 0].get(key) || []) {
        if (!source.includes(' ' + cue + ' ')) continue
        if (
          terms.some((t) => {
            const term = t.replace(/'s$/, '')
            return (
              term.length >= 3 &&
              !lightWords.has(term) &&
              !framingWords.has(term) &&
              answer.includes(' ' + term + ' ')
            )
          })
        )
          return true
      }
    }
  }
  return false
}
function topicNamesConcept(topics, concept, mode) {
  const english = mode ? concept.meanings : concept.roots
  for (const name of topics) {
    for (const word of evidenceWords(name)) {
      if (word.length >= 4 && wordRoots(word, 0).some((root) => english.has(root))) return true
    }
  }
  return false
}
// Confirm each noun against the source independently. A shared verb
// or another correct object cannot account for a missing detail.
function missingConcepts(mode, expected, source, answer, value, coverage) {
  const { glosses } = meaningData()
  const words = new Set(evidenceWords(value))
  const missing = []
  let confirmed = 0
  for (const noun of expected.nouns) {
    const translations = glosses.get(mode + ':' + noun)
    if (!translations) continue
    const cues = [...translations].filter((w) => source.nouns.has(w))
    if (!cues.length) continue
    confirmed++
    if (
      answer.roots.has(noun) ||
      words.has(noun) ||
      cues.some((w) => answer.meanings.has(w) || licensedWording(w, value, mode))
    )
      continue
    const english = mode ? cues : [noun]
    if (english.includes('euro') && value.includes('€')) continue
    const direction = english.find((w) => /^(north|south|east|west)$/.test(w))
    if (
      direction &&
      (words.has(direction + 'ern') ||
        (mode && direction === 'south' && /\b(?:midi|méridional\w*)\b/iu.test(value)))
    )
      continue
    // Some nouns are identical across languages, including many place
    // names. These and compass directions usually survive a paraphrase.
    missing.push({ noun, stable: cues.includes(noun) || !!direction })
  }
  if (!missing.length) return
  const added = [...answer.nouns].filter((w) => !expected.roots.has(w) && !source.meanings.has(w))
  const swapped = missing.some(({ noun }) =>
    contrastGroups.some(([, group]) => group.has(noun) && added.some((w) => group.has(w))),
  )
  if (
    missing.some((item) => item.stable) ||
    swapped ||
    missing.length >= 2 ||
    (confirmed >= 2 && !added.length) ||
    (!answer.nouns.size && coverage?.unknown.length >= 2)
  )
    return (
      'Missing or changed meaning. Check ' + missing.map(({ noun }) => '“' + noun + '”').join(', ') + '.'
    )
}
// An omission needs a bilingual match and evidence that the answer
// actually dropped the word, rather than expressing it in a new way.
const suggestionWords = /^(?:can|could|should|shall|would|let|may|might|pouvoir|devoir)$/
// With a shared object these may describe the same action. Defer to
// review rather than accepting them as interchangeable in every context.
const viewingActions = new Set([
  'look at',
  'look over',
  'read',
  'check',
  'see',
  'view',
  'browse',
  'examine',
])
function predicateDetails(mode, expected, source, answer, value) {
  const { glosses } = meaningData()
  const meaning = (w) => glosses.get(mode + ':' + w)
  const article = (w) => (!mode && w === 'an' ? 'a' : w)
  const original = new Set(expected.tokens.map(article))
  const extras = answer.tokens.filter((w) => !original.has(article(w)))
  const labels = { verb: 'verb', adj: 'adjective', adv: 'adverb' }
  for (const type of Object.keys(labels)) {
    const before = expected.typed[type],
      after = answer.typed[type]
    const added = [...after].filter(
      (w) => !before.has(w) && !(type === 'verb' && after.size > 1 && suggestionWords.test(w)),
    )
    for (const word of before) {
      if (after.has(word) || answer.tokens.includes(word)) continue
      const translations = meaning(word)
      const cues = [...source.typed[type]].filter((w) => translations?.has(w))
      if (!cues.length || cues.some((w) => answer.meanings.has(w) || licensedWording(w, value, mode)))
        continue
      if (added.some((w) => meaning(w) && overlaps(meaning(w), translations))) continue
      if (!extras.length && answer.tokens.length < expected.tokens.length)
        return 'Missing ' + labels[type] + ' meaning. Check “' + word + '”.'
      // A replacement must account for all new wording. Leave free
      // paraphrases and changes of grammatical construction for review.
      if (added.length !== 1 || !meaning(added[0])) continue
      const sameObject =
        type === 'verb' &&
        overlaps(expected.nouns, answer.nouns) &&
        !expected.nouns.has(word) &&
        !answer.nouns.has(added[0])
      if (type === 'verb' && overlaps(expected.nouns, answer.nouns)) {
        const viewing = (w) => (mode ? overlaps(meaning(w), viewingActions) : viewingActions.has(w))
        if (viewing(word) && viewing(added[0])) continue
      }
      if (
        extras.length !== 1 &&
        !(
          sameObject && extras.filter((w) => !lightWords.has(w) && !suggestionWords.test(w)).length === 1
        )
      )
        continue
      if (overlaps(meaning(added[0]), source.typed[type]) || source.meanings.has(added[0])) continue
      if (expected.tokens.length !== answer.tokens.length && !overlaps(expected.nouns, answer.nouns))
        continue
      return 'Check the ' + labels[type] + '. “' + added[0] + '” changes the meaning of “' + word + '”.'
    }
  }
}
function contentConflict(q, ref, value, coverage) {
  const m = q.m
  const travel = travelConflict(q.prompt, ref, value, m)
  if (travel) return travel
  const a = contentFocus(ref, m, true),
    b = contentFocus(value, m, true),
    p = contentFocus(q.prompt, 2 - m, true)
  const changed = predicateDetails(m, a, p, b, value)
  if (changed) return changed
  if (!a.roots.size || !p.roots.size) return
  const missing = missingConcepts(m, a, p, b, value, coverage)
  if (missing) return missing
  const [removed, inserted] = changedSpan(conceptTokens(ref, m), conceptTokens(value, m))
  const original = contentFocus(removed.join(' '), m),
    replacement = contentFocus(inserted.join(' '), m)
  // A shared modifier inside a rewritten phrase can carry its core meaning,
  // even when it has no standalone entry in the course vocabulary.
  if (
    removed.some(
      (w) =>
        w.length > 3 &&
        inserted.includes(w) &&
        !lightWords.has(w) &&
        !framingWords.has(w) &&
        !wordRoots(w, m).some((root) => meaningData().parts.has(m + ':' + root)),
    )
  )
    return
  if (
    !original.roots.size ||
    topicNamesConcept(replacement.topics, original, m) ||
    topicNamesConcept(original.topics, replacement, m)
  )
    return
  const lostNouns = [...a.nouns].filter((w) => !b.roots.has(w))
  const added = [...b.nouns].filter((w) => !a.roots.has(w))
  if (lostNouns.length === 1 && added.length) {
    const [x] = lostNouns
    const { glosses, themes } = meaningData()
    const from = glosses.get(m + ':' + x)
    const single = removed.length === 1 && inserted.length === 1
    const sameFrame = overlaps(a.roots, b.roots) || (original.topics.size && replacement.topics.size)
    if (
      from &&
      overlaps(from, p.nouns) &&
      (single || (sameFrame && a.nouns.size === 1)) &&
      added.every((word) => {
        const meanings = glosses.get(m + ':' + word)
        // An activity and a countable instance can have different
        // dictionary entries, e.g. "hiking" and "a hike".
        if (!m && (activityForm(x, word) || activityForm(word, x))) return false
        return (
          meanings &&
          !overlaps(meanings, p.roots) &&
          !overlaps(from, meanings) &&
          !p.meanings.has(word) &&
          !licensedWording(q.prompt, word, m) &&
          !overlaps(themes.get(m + ':' + x) || [], themes.get(m + ':' + word) || new Set()) &&
          (single || (!x.includes(word) && !word.includes(x)))
        )
      })
    )
      return 'Check the noun. “' + added.join(' ') + '” replaces “' + x + '” with a different meaning.'
  }
  // Only defer broad clause rewrites after checking the actual nouns.
  if (
    /[,;:—]/.test(ref) &&
    /[,;:—]/.test(value) &&
    (removed.length > 1 || inserted.length > 1) &&
    !a.tokens.some((w) => b.tokens.includes(w) && !lightWords.has(w))
  )
    return
  // Allow a compound to be expressed by its parts ("hairdresser" / "hair cut").
  if (
    replacement.roots.size > 1 &&
    [...original.roots].some((root) =>
      [...replacement.roots].some((part) => part.length >= 4 && root.startsWith(part)),
    )
  )
    return
  if (!replacement.roots.size && !b.roots.size) {
    // Never infer nonsense solely from a word missing in our dictionary.
    const tokens = evidenceWords(value)
    if (
      tokens.length >= 3 &&
      tokens.every((w) => lightWords.has(w) || framingWords.has(w)) &&
      overlaps(a.nouns, p.meanings) &&
      !tokens.some((w) => /^(it|that|this|one|ça|cela|celui|elle)$/.test(w))
    )
      return 'The answer has only framing words. Check the main noun.'
    return
  }
  if (
    !replacement.roots.size ||
    overlaps(original.roots, replacement.roots) ||
    overlaps(original.meanings, replacement.meanings) ||
    overlaps(replacement.roots, p.meanings) ||
    overlaps(replacement.meanings, p.roots) ||
    overlaps(original.topics, replacement.topics)
  )
    return
  if (licensedWording(q.prompt, inserted.join(' '), m)) return
  const given = new Set(evidenceWords(value))
  if (
    original.roots.size >= 2 &&
    replacement.roots.size >= 2 &&
    overlaps(original.roots, p.meanings) &&
    !evidenceWords(ref).some((w) => !lightWords.has(w) && !framingWords.has(w) && given.has(w)) &&
    !overlaps(a.roots, b.roots) &&
    !overlaps(a.meanings, b.meanings)
  )
    return {
      rewrite: true,
      reason: 'The main words in the answer point to a different topic from the prompt.',
    }
}
// Travel can be expressed by a verb in one language and a prepositional
// phrase in the other. Only compare an unambiguous, confirmed mode.
const travelModes = [
  [
    /\b(?:walk(?:s|ed|ing)?|on foot|by foot)\b/,
    /(?:^| )(?:à pied|march(?:e|es|ons|ez|ent|er|ant|é))(?= |$)/,
  ],
  [/\b(?:by (?:bike|bicycle)|cycl(?:e|ing|ed)|biking)\b/, /(?:^| )(?:à|en) (?:vélo|bicyclette)(?= |$)/],
  [/\b(?:by car|driv(?:e|es|ing)|drove)\b/, /\ben voiture\b/],
  [/\b(?:by|on the|take the) bus\b/, /\b(?:en|pren(?:ds?|ons|ez|nent|dre) le) bus\b/],
  [/\b(?:by|on the|take the) train\b/, /\b(?:en|pren(?:ds?|ons|ez|nent|dre) le) train\b/],
]
function travelConflict(prompt, ref, value, mode) {
  const find = (text, french) => {
    const normalized = norm(text)
    const matches = travelModes.filter((pair) => pair[Number(french)].test(normalized))
    return matches.length === 1 ? matches[0] : null
  }
  const expected = find(ref, mode === 2)
  if (!expected || expected !== find(prompt, mode === 0)) return
  const answer = norm(value)
  if (expected === travelModes[0]) {
    if (!mode && /(?:^| )(?:à pieds?|at foot|(?:on|by|with) (?:our |the )?feet)(?= |$)/.test(answer))
      return 'Use “on foot” or a form of “walk” to describe travelling on foot.'
    if (mode && /(?:^| )(?:à pieds|on foot)(?= |$)/.test(answer))
      return 'Use “à pied” or a form of “marcher” to describe travelling on foot.'
  }
  const actual = find(value, mode === 2)
  if (actual && actual !== expected) return 'The translation changes the way someone travels.'
}
function activityForm(ing, base) {
  if (!ing.endsWith('ing') || base.length < 3) return false
  const stem = ing.slice(0, -3)
  return stem === base || stem + 'e' === base || stem === base + base.at(-1)
}
function changedSpan(left, right) {
  let i = 0,
    a = left.length,
    b = right.length
  while (i < a && left[i] === right[i]) i++
  while (a > i && b > i && left[a - 1] === right[b - 1]) {
    a--
    b--
  }
  return [left.slice(i, a), right.slice(i, b)]
}
function sharedTheme(prompt, answer, mode) {
  const index = meaningData().themes
  const seen = new Set()
  for (const w of prompt.words) for (const name of index.get(2 - mode + ':' + w) || []) seen.add(name)
  for (const w of answer.words)
    for (const name of index.get(mode + ':' + w) || []) if (seen.has(name)) return name
}
// A different course card can paraphrase the same idea. These links
// only defer to review, never award a correct answer.
function relatedShortMeaning(ref, value) {
  const a = norm(ref),
    b = norm(value)
  if (/\b(?:vegetarian|vegan|végétarien(?:ne)?|végane?)s?$/.test(a))
    return /\b(?:(?:don't|doesn't|not|never) eat (?:any )?meat|avoid meat|mang\p{L}* (?:pas|jamais) de viande)$/u.test(
      b,
    )
  const service =
    /\b(?:being served|serving you|being helped|help(?:ing)? you|assisting you|attending to you|(?:look(?:ing)? after|tak(?:e|ing|en) care of) you|s'occupe de vous|vous sert)\b/
  return service.test(a) && service.test(b)
}
// With little dictionary overlap, compare the kind of utterance before
// relying on lesson topics. A question mark alone isn't required.
function shortUtteranceConflict(ref, value, mode) {
  const expected = norm(ref),
    actual = norm(value)
  if (evidenceWords(ref).length > 7 || /[;:]/.test(ref)) return
  if (
    /\b(?:vegetarian|vegan|végétarien(?:ne)?|végane?)s?$/.test(expected) &&
    !/\b(?:not|pas|never)\b|n't\b/.test(expected + ' ' + actual) &&
    /\b(?:meat eaters?|carnivores?|eat(?:s)? meat|mang\p{L}* de la viande)$/u.test(actual)
  )
    return 'The answer describes eating meat, which contradicts the original diet.'
  const greeting =
    /^(?:hello|hi|hey|bonjour|salut|bonsoir|coucou|good (?:morning|day|afternoon|evening))\b/
  const statement = /^(?:i|we|he|she|they|it|je|nous|il|elle|ils|elles|on|j)(?: |')/
  const address = /\b(?:madam|ma'am|sir|miss|monsieur|madame|mademoiselle)\b/
  if (greeting.test(expected) && expected.split(' ').length <= 3) {
    if (
      (/\b(?:madam|madame)\b/.test(expected) && /\b(?:sir|monsieur)\b/.test(actual)) ||
      (/\b(?:sir|monsieur)\b/.test(expected) && /\b(?:madam|ma'am|madame)\b/.test(actual))
    )
      return 'Check the form of address.'
    if (!greeting.test(actual) && !address.test(actual) && statement.test(actual))
      return 'The original is a greeting. Your answer makes an unrelated statement.'
  }
  if (!ref.includes('?') || !/\b(?:you|vous|tu)\b/.test(expected)) return
  if (statement.test(actual) && !value.includes('?') && !/\b(?:you|vous|tu|te)\b/.test(actual))
    return 'The question addresses someone directly. Your statement changes the subject.'
  const a = contentFocus(ref, mode, true),
    b = contentFocus(value, mode, true)
  if (!a.typed.verb.size || !b.typed.verb.size || overlaps(a.typed.verb, b.typed.verb)) return
  if (
    /^are you being \w+$/.test(expected) &&
    /^are you \w+ing$/.test(actual) &&
    !overlaps(a.meanings, b.meanings)
  )
    return 'The question asks about something being done to you. Your answer asks what you are doing.'
  if (
    b.nouns.size &&
    !a.nouns.size &&
    [...b.nouns].some((w) => !b.typed.verb.has(w)) &&
    !overlaps(a.topics, b.topics) &&
    !overlaps(a.meanings, b.meanings)
  )
    return 'The action and object do not match the question.'
}
// Compare the part of each translation that remains after shared scaffolding
// is removed. The course's reverse translation must independently disagree.
function otherSentenceConflict(source, ref, value, mode, alternatives) {
  function difference(a, b, lang) {
    const [x, y] = changedSpan(evidenceWords(a), evidenceWords(b))
    if (!x.length || !y.length) return
    const l = contentLinks(x.join(' '), lang),
      r = contentLinks(y.join(' '), lang)
    if (!l.words.size || !r.words.size || overlaps(l.words, r.words) || overlaps(l.meanings, r.meanings))
      return
    return [l, r]
  }
  const target = difference(ref, value, mode)
  if (!target) return false
  return alternatives.every((back) => {
    const original = difference(source, back, 2 - mode)
    if (!original) return false
    const [x, y] = target,
      [a, b] = original
    if (overlaps(x.words, b.meanings) || overlaps(y.words, a.meanings)) return false
    const anchored = (l, r) => overlaps(l.meanings, r.words) || overlaps(l.words, r.meanings)
    return (
      anchored(x, a) ||
      anchored(y, b) ||
      (x.words.size + y.words.size >= 4 && a.words.size + b.words.size >= 4)
    )
  })
}
const subjectSlots = { je: 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }
function frenchPredicate(text) {
  const tokens = evidenceWords(text.replace(/^[jJ]['’]/, 'je '))
  const person = subjectSlots[tokens[0]]
  if (typeof person !== 'number' || tokens.length < 2) return
  const forms = morphologyIndex().fr
  const first = forms.get(tokens[1]) || []
  const lemmas = new Set(first.map((f) => f.lemma))
  if (
    /^(?:ai|as|a|avons|avez|ont|suis|es|est|sommes|êtes|sont|avais|avait|avions|aviez|avaient|aurais|aurait|aurions|auriez|auraient|vais|vas|va|allons|allez|vont)$/.test(
      tokens[1],
    )
  ) {
    for (const participle of [
      tokens[2],
      tokens[2]?.replace(/e?s?$/, ''),
      tokens[2]?.replace(/s$/, ''),
    ]) {
      for (const f of forms.get(participle) || []) lemmas.add(f.lemma)
    }
    if (verbs[tokens[2]]) lemmas.add(tokens[2])
  }
  // Read only the relevant verb tables. Longest match prevents an auxiliary
  // from being graded independently of its participle.
  const readings = []
  for (const lemma of lemmas) {
    for (const [tense, group] of Object.entries(predicateTenses)) {
      const row = verbs[lemma]?.[tense]
      if (!Array.isArray(row)) continue
      row.forEach((v, index) => {
        if (!v) return
        const words = evidenceWords(v)
        const match = words.every(
          (w, i) =>
            w === tokens[i + 1] ||
            (i === 1 &&
              group === 'past' &&
              tokens[i + 1] === w.replace(/s$/, '') + 'e' + (index >= 3 ? 's' : '')),
        )
        if (words.length && match) readings.push({ index, lemma, group, size: words.length })
      })
    }
  }
  if (!readings.length) return
  const size = Math.max(...readings.map((f) => f.size))
  const best = readings.filter((f) => f.size === size)
  return {
    person,
    subject: tokens[0],
    tail: tokens.slice(1 + size).join(' '),
    best,
    valid: best.filter((f) => f.index === person),
  }
}
const predicateTenses = {
  present: 'present',
  imparfait: 'past',
  'passé simple': 'past',
  'passé composé': 'past',
  'plus-que-parfait': 'past',
  'futur simple': 'future',
  'futur proche': 'future',
  'conditionnel présent': 'conditional',
  'conditionnel passé': 'conditional',
}
function predicateConflict(ref, value) {
  const a = frenchPredicate(ref),
    b = frenchPredicate(value)
  if (!a?.valid.length || !b) return
  const shared = a.valid.flatMap((f) => b.best.filter((g) => f.lemma === g.lemma).map((g) => [f, g]))
  if (!shared.length) return
  if (
    !b.valid.length &&
    a.subject === b.subject &&
    a.tail === b.tail &&
    !/^(?:je|tu|il|elle|on|ils|elles) (?:le|la|les|leur|lui|nous|vous|en|y|se|me|te) /i.test(value)
  )
    return 'Check the verb ending for ' + b.subject + '.'
  if (a.tail !== b.tail) return
  const pairs = shared.filter(([, g]) => g.index === b.person)
  if (!pairs.length) return
  if (a.person !== b.person) {
    if ([a.subject, b.subject].includes('on') || [a.person, b.person].every((i) => i === 1 || i === 4))
      return
    return 'The subject and conjugation refer to a different person.'
  }
  if (/\b(si|quand|depuis|lorsque|pourriez|voudrais|voudriez|aimerais)\b/i.test(ref + ' ' + value))
    return
  if (
    pairs.every(
      ([f, g]) =>
        f.group !== g.group &&
        [f.group, g.group].includes('past') &&
        [f.group, g.group].some((t) => t === 'conditional' || t === 'future'),
    )
  )
    return 'Check whether the action happened or was only hypothetical or planned.'
}

// Direction can survive a full rewrite. Require independent evidence in
// both course languages, plus a shared anchor in the learner's version.
const directionPairs = [
  [
    'open opens opened opening',
    'close closes closed closing shut shuts',
    'ouvrir ouvert ouverte',
    'fermer fermé fermée',
  ],
  [
    'start begin beginning begins starts started began',
    'end finish finishes finished ends ended',
    'commencer débuter début',
    'terminer finir fin',
  ],
  ['win wins winning won', 'lose loses losing lost', 'gagner remporter', 'perdre'],
  ['before', 'after', 'avant', 'après'],
  ['above over', 'below under underneath', 'dessus', 'sous dessous'],
  ['increase raise raised', 'lower reduce reduced', 'augmenter monter', 'baisser réduire diminuer'],
  ['accept accepted accepts', 'reject rejected refuse refused', 'accepter', 'refuser rejeter'],
  ['arrive arrived arrives', 'depart departed leave leaves', 'arriver arrivée', 'partir quitter départ'],
  ['always', 'never rarely', 'toujours', 'jamais rarement'],
].map((row) => row.map((side) => new Set(side.split(' '))))
function directionConflict(source, ref, value, mode) {
  if (
    [source, ref, value].some((s) =>
      /[;:—]|\b(?:not|never mind|no|ne|ni|pas|sans|without|instead|plutôt|rather|both|entre|between)\b|n['’]t|(?:^| )n['’]/i.test(
        s,
      ),
    )
  )
    return
  const forms = (s, m) => new Set(evidenceWords(s).flatMap((w) => wordRoots(w, m)))
  const a = forms(ref, mode),
    b = forms(value, mode),
    cue = forms(source, 2 - mode)
  for (const row of directionPairs) {
    const side = (set, m) => Number(overlaps(set, row[m])) - Number(overlaps(set, row[m + 1]))
    const expected = side(a, mode)
    if (!expected || side(cue, 2 - mode) !== expected || side(b, mode) !== -expected) continue
    const shared = [...a].filter(
      (w) =>
        b.has(w) &&
        w.length >= 3 &&
        !lightWords.has(w) &&
        !framingWords.has(w) &&
        !row[mode].has(w) &&
        !row[mode + 1].has(w),
    )
    // "Lunch before class" and "class after lunch" describe the same order.
    const anchorSide = (s, w) => {
      const tokens = evidenceWords(s)
      const pivot = tokens.findIndex((t) => side(new Set(wordRoots(t, mode)), mode))
      const position = tokens.findIndex((t) => wordRoots(t, mode).includes(w))
      return Math.sign(position - pivot)
    }
    if (shared.length && shared.every((w) => anchorSide(ref, w) === anchorSide(value, w))) return true
  }
  return false
}

// Opposing semantic classes. Alternatives within one side are never conflicts.
const semanticOpposites = [
  'adorer aimer apprécier|détester haïr',
  'like love enjoy|hate dislike',
  'recommend|discourage',
  'recommander|déconseiller',
  'please|displease',
  'plaire|déplaire déranger',
  'gêner déranger|arranger',
  'informer prévenir avertir|consulter',
  'notify inform|consult',
  'criticise criticize|praise',
  'praise|condemn',
  'remercier|reprocher',
  'propose suggest|reject refuse',
  'proposer envisager|rejeter refuser',
  'accept approve|decline deny',
  'record|omit',
  'prévoir|éviter',
  'ask|tell',
  'teach|learn',
  'assume|deny',
  'admettre|nier',
  'affirmer|nier',
  'exit depart|arrive',
  'leave|join',
  'quitter|rejoindre',
  'keep|lose',
  'sit|stand',
  'talk speak|listen',
  'write writing|talk talking',
  'dire|faire',
  'signaler|cacher',
  'trouver|vendre',
  'chercher|trouver',
  'build|destroy',
  'warn|reassure',
  'hurt|kill',
  'foresee|prevent',
  'remember|forget',
  'inevitable|avoidable',
  'inévitable|évitable',
  'fascinating|boring',
  'formidable|affreux',
  'passionnante passionnant|ennuyeux ennuyeuse',
  'intelligent smart clever|stupid silly idiot',
  'easily|hardly',
  'facilement|difficilement',
  'immense immenses|minimal minime minimes',
  'misleading|convincing',
  'convaincant|spécieux',
  'disappear|appear',
  'disparaître|apparaître subsister',
  'silent silence|noise noisy',
  'silence|bruit',
  'never|already',
  'barely|already',
  'suddenly|eventually',
  'immediately|finally',
  'aloud|silently',
  'minuscules minuscule|majuscules majuscule',
  'very highly|rarely',
  'still|therefore',
  'while|because',
  'aussi|moins',
  'should|must',
  'vouloir|devoir pouvoir',
  'davantage|moins',
  'agree agreed agreeing|disagree disagreed disagreeing',
  'accepter approuver|refuser rejeter',
  'accept approve grant agree|reject refuse decline',
  'support back|oppose resist',
  'soutenir appuyer|refuser rejeter',
  'confirmer corroborer|contredire démentir',
  'allow permit|forbid prevent force',
  'permettre autoriser|interdire empêcher contraindre',
  'cause lead|prevent avert',
  'entraîner causer|empêcher éviter',
  'increase raise rise rising|reduce decrease fall falling',
  'augmenter monter accroître|diminuer réduire baisser',
  'hausse augmentation|baisse diminution',
  'start begin opening|end finish stop closing',
  'commencer débuter amorcer|finir terminer achever',
  'open opening|close closing',
  'arrive come return|leave depart',
  'arriver venir revenir|partir quitter',
  'enter|leave exit',
  'entrer|sortir',
  'stay remain|leave depart',
  'rester|partir quitter',
  'find keep|lose',
  'trouver garder|perdre',
  'add include|omit exclude remove',
  'ajouter inclure|omettre exclure supprimer',
  'reveal show|conceal hide',
  'révéler montrer|masquer cacher',
  'laugh smile|cry weep',
  'rire marrer sourire|pleurer',
  'adore aimer|détester',
  'meet see|phone call ring',
  'write text|speak call phone',
  'écrire|lire parler',
  'question ask|reply answer',
  'question|réponse',
  'read reading|write writing',
  'win|lose',
  'gagner|perdre',
  'give|sell',
  'report|hide',
  'buy purchase|rent hire',
  'clean|dirty',
  'propre|sale',
  'hot chaud|cold froid',
  'grand grande gros grosse|petit petite',
  'old ancienne ancien vieille vieux|new nouveau nouvelle neuf neuve',
  'high haut haute|low bas basse',
  'fast faster quicker quick rapide|slow slower lent lente',
  'good well better best|bad badly worse worst',
  'bien bon bonne mieux meilleur|mal mauvais mauvaise pire',
  'full|empty',
  'long longue|short court courte',
  'strong strongly fort|weak mildly faible',
  'early earlier|late later',
  'inside|outside',
  'dedans intérieur|dehors extérieur',
  'under below|above over',
  'near nearby close|far',
  'près proche|loin',
  'here|there',
  'before|after',
  'previous preceding|next ensuing',
  'always|rarely never',
  'toujours|jamais rarement',
  'usually often|never rarely',
  'many much most|little few least',
  'beaucoup davantage nombreux|peu rares',
  'all everyone everybody|some nobody none',
  'tous toutes|certains certaines',
  'anything something everything|nothing',
  'someone somebody everyone everybody|nobody',
  'with|without',
  'completely entirely absolutely|partly partially',
  'mainly mostly|only exclusively',
  'surtout principalement|uniquement seulement',
  'about roughly approximately|exactly precisely',
  'environ approximativement|exactement précisément',
  'later|immediately',
  'although though despite|because therefore',
  'but yet however|therefore consequently',
  'malgré quoique|car parce donc',
  'pourtant mais|donc',
  'yes|no',
  'bonjour salut|bonsoir',
  'hello hi|goodbye bye',
  'sorry|thanks',
  'pardon|merci',
  'must|might may',
  'must|can',
  'should|might',
  'will|did',
  'will|might',
  'can|did',
  'pouvoir|devoir',
  'must|could',
].map((row) => row.split('|').map((part) => new Set(part.split(' '))))

// These are closed choices, not synonyms. Check the actual replacement,
// including gender/number variants and inflected verbs.
const distinctChoices = [
  'doctor nurse dentist',
  'docteur infirmier dentiste',
  'lift escalator stairs',
  'jumper shirt skirt trousers',
  'bus tram taxi metro train bike motorbike',
  'kitchen bedroom garage',
  'cooker fridge kettle',
  'driver passenger pedestrian',
  'aisle window',
  'programme ticket receipt invoice',
  'estimation receipt',
  'postcard envelope stamp',
  'booking destination',
  'trolley suitcase bag pushchair',
  'bill cheque contract ticket',
  'town village city neighbourhood',
  'building hotel airport station',
  'hôtel immeuble gare',
  'night day week month year',
  'heure instant jour semaine mois an',
  'billion million trillion',
  'milliard million',
  'médecin avocat électricien ingénieur',
  'author editor reader',
  'auteur éditeur lecteur',
  'resident mayor minister',
  'speaker audience',
  'price name date figure',
  'photograph photo poster',
  'electronic postal',
  'électronique postale',
  'result method cost rule',
  'result method finding rule',
  'fund time',
  'name figure price',
  'calendar price date',
  'calendrier prix date',
  'chiffre prix date',
  'store restaurant',
  'bill menu receipt',
  'ticket programme cheque',
  'contract novel',
  'contrat roman',
  'theft accident',
  'vol accident',
  'running cycling',
  'brochure contract',
  'sondage contrat',
  'person day',
  'personne jour',
  'question remarque réponse',
  'letter number word',
  'south north east west',
  'canadian french spanish italian german australian american british japanese chinese',
  'canadian french spanish italian german australian american english japanese chinese',
  'canadien français espagnol italien allemand australien américain japonais chinois anglais',
  'canadienne française espagnole italienne allemande australienne américaine japonaise chinoise anglaise',
  'sud nord est ouest',
  'spring summer autumn winter',
  'printemps été automne hiver',
  'morning afternoon evening night noon midnight dawn',
  'matinée soirée midi minuit aube',
  'minute heure journée semaine mois année',
  'second minute hour',
  'kilometre mile',
  'kilometer mile',
  'litre gallon',
  'kilo pound',
  'breakfast lunch dinner',
  'bread milk water butter',
  'pain lait eau beurre',
  'railway bus metro taxi bike motorbike train car plane',
  'voiture moto vélo train bus avion métro',
  'flat house garage room',
  'museum hotel restaurant cinema bank station',
  'musée hôtel restaurant cinéma banque gare',
  'head back leg arm foot',
  'nom verbe adjectif adverbe',
  'noun verb adjective adverb',
  'rouge bleue verte noire blanche jaune grise violette',
  'doctor nurse lawyer teacher engineer electrician',
  'médecin infirmier avocat professeur ingénieur électricien',
  'king duke prince',
  'roi duc prince',
  'mayor minister',
  'maire ministre',
  'teacher student pupil',
  'employeur salarié',
  'employee employer customer',
  'grandmother grandfather',
  'father mother brother sister',
  'colleague brother sister',
  'mother daughter',
  'author reader',
  'producer consumer',
  'producteur consommateur',
  'date price cost name',
  'prix date nom',
  'time price',
  'cost deadline',
  'coût délai',
  'price timetable',
  'name number address',
  'document passport ticket',
  'billet passeport',
  'work school',
  'market office',
  'marché bureau',
  'sea mountain',
  'mer montagne',
  'book film photo',
  'cheque invoice ticket',
  'word sentence',
  'mot verbe',
  'what why when where whose',
  'why whether',
  'why if',
  'who when',
  'qui quand',
  'liège lyon paris marseille lille',
].map((s) => new Set(s.split(' ')))
const inflectedChoices = [
  ...distinctChoices,
  ...contrastGroups.filter(([type]) => type !== 'the person').map(([, s]) => s),
]

function spanConflict(ref, value, mode) {
  const [x, y] = changedSpan(evidenceWords(ref), evidenceWords(value))
  if (!x.length || !y.length || Math.max(x.length, y.length) > 4) return
  const l = x.join(' '),
    r = y.join(' ')
  const quantity = singleQuantity(l, mode),
    given = singleQuantity(r, mode)
  if (
    quantity !== undefined &&
    given !== undefined &&
    quantity !== given &&
    !/[:/.,]\d|\b(?:am|pm|h|heures?|minutes?|miles?|km|pounds?|kilos?)\b/i.test(ref + ' ' + value) &&
    Math.abs(quantity - given) !== 12
  )
    return 'Check the number or quantity.'
  const relation = contrastRelation(l, r)
  if (relation) return relation
  if (mode === 2) {
    const frames = [x, y].map((tokens) => {
      const subject = tokens.find((w) => Object.hasOwn(subjectSlots, w))
      if (!subject) return
      const verb = tokens.find((w) => w !== subject && morphologyIndex().fr.has(w))
      if (!verb) return
      const readings = morphologyIndex()
        .fr.get(verb)
        .filter((f) => f.index === subjectSlots[subject])
      if (!readings.length) return
      return { subject, readings }
    })
    if (frames.every(Boolean)) {
      const [p, q] = frames
      const pairs = p.readings.flatMap((f) =>
        q.readings.filter((g) => g.lemma === f.lemma).map((g) => [f, g]),
      )
      if (pairs.length) {
        if (
          p.subject !== q.subject &&
          !['tu vous', 'vous tu', 'on nous', 'nous on'].includes(p.subject + ' ' + q.subject) &&
          ![p.subject, q.subject].includes('on') &&
          subjectSlots[p.subject] !== subjectSlots[q.subject]
        )
          return 'The pronoun and verb now refer to someone else.'
        if (
          pairs.every(([f, g]) => [f.tense, g.tense].sort().join('|') === 'imparfait|present') &&
          !/\b(si|depuis|vouloir|pouvoir|souhaiter|aimer|venir)\b/.test(
            norm(ref) + ' ' + pairs[0][0].lemma,
          )
        )
          return 'Check the switch between past and present.'
      }
    }
  }
  if (
    /^\d+(st|nd|rd|th|e|ème)$/.test(l) &&
    /^\d+(st|nd|rd|th|e|ème)$/.test(r) &&
    parseInt(l) !== parseInt(r)
  )
    return 'Check the ordinal number.'
  const strip = (words) =>
    words.filter(
      (w) => !['un', 'une', 'la', 'le', 'les', 'l', 'du', 'de', 'des', 'a', 'an', 'the'].includes(w),
    )
  const a = strip(x),
    b = strip(y)
  if (a.length !== 1 || b.length !== 1 || a[0] === b[0]) return
  const first = new Set(wordRoots(a[0], mode)),
    second = new Set(wordRoots(b[0], mode))
  if (overlaps(first, second)) return
  if (inflectedChoices.some((s) => overlaps(s, first) && overlaps(s, second)))
    return 'Check the replacement of “' + l + '” with “' + r + '”.'
  if (
    semanticOpposites.some(
      ([p, n]) =>
        (overlaps(first, p) && overlaps(second, n)) || (overlaps(second, p) && overlaps(first, n)),
    )
  )
    return 'The substitution changes the meaning of “' + l + '”.'
}
function singleQuantity(text, mode) {
  const n = numericText(text.replace(/^(?:un|une|an) /, '1 '), mode ? 'fr' : 'en')
  if (/^\d+$/.test(n)) return Number(n)
  const unit = n.match(/^(\d+) (?:o clock|euros?|dollars?|lettres?|letters?|billets?|tickets?)$/)
  return unit ? Number(unit[1]) : undefined
}

// Compare complete spans. Each slash separates different values on the same
// dimension and a comma groups forms that should never conflict here.
const relationAxes = {
  time: [
    'today/yesterday/tomorrow/next week/tonight',
    'aujourd hui/hier/demain/la semaine prochaine/ce soir',
    'immediately,right away,now,without delay/later,afterwards,tomorrow',
    'tout de suite,maintenant,immédiatement,sans délai/plus tard,demain',
    'the day before/the next day,the following day',
    'la veille/le lendemain,au lendemain',
    'before,beforehand/after,afterwards,as soon as',
    'avant/après,dès',
    'au départ,au début/à la fin',
    'still/no longer',
    'encore/ne plus',
    'early,in advance/late,later',
    'à l avance/plus tard',
    'now,at present,currently/previously,formerly',
    'once,once only/time and again,frequently',
    'dawn/noon/midnight',
    'autrefois/actuellement,désormais',
    'is,this is,that is,it is,it s,that s,s/is not/was,it was,that was,this was',
    'is this,is that,is it/was it,was this,was that',
    'c est,voici/c était,était ce',
  ],
  obligation: [
    'have to,need to,must,ought to/might,may,can,could',
    'must,have to,need to/cannot,can t',
    'shall,will,ll/did,had',
    'il faut,il me faut/on peut,nous pouvons,je peux',
    'on pourrait,nous pourrions/nous devons,on doit',
    'want,would like/need,require',
    'of course,certainly,definitely/perhaps,maybe,possibly/probably',
    'bien sûr,certainement/peut être/probablement',
    'reportedly,allegedly/definitely,certainly',
  ],
  logic: [
    'even though,although,though,despite/because,because of,since/so that,in order to',
    'quoique,bien que,malgré/à cause de,parce que,parce qu,car/pour que,afin que',
    'according to/despite',
    'selon,d après,à en croire/malgré',
    'also,but also,in addition/instead of,rather than',
    'aussi,mais aussi/au lieu de',
    'when/why,because',
    'quand/parce que,parce qu',
    'if,whether or not/why,so',
    'on the other hand,on the other/as a result,therefore',
    'en somme/au contraire',
    'except,except for,excluding/including',
    'sauf,hormis/y compris',
    'on purpose/by mistake',
    'avec/sans',
    'including/excluding',
  ],
  quantity: [
    'a lot,much,a great deal/a little,a bit,very little',
    'a bit,a little/too',
    'a lot of,many/few',
    'beaucoup,tellement/un peu,si peu,très peu',
    'un peu/trop',
    'bien des/peu de',
    'everyone,everybody/no one,nobody,no one ever/someone,somebody,a few',
    'tout le monde,chacun/personne,personne ne,nul ne/quelqu un',
    'more and more/less and less',
    'plus en plus/moins en moins',
    'environ,à peu près/exactement,pile',
    'half a/one',
    'hundred,one hundred/ten,10',
    'huitante,quatre vingt/nonante,quatre vingt dix',
    'billion,billions/million,millions',
    'all,both/some',
    'only/also',
    'just/also',
    'each/none',
    'always/never,rarely,scarcely',
  ],
  direction: [
    'here,around here/there,over there',
    'ici,par ici/là bas,par là bas',
    'near,around/far from',
    'opposite,in front of/behind',
    'en face de,devant/derrière',
    'outside/inside,in',
    'from/to',
    'before/after',
    'to the left/to the right',
    'where/what time,when/why/how much',
    'where/how',
    'what/whose',
    'où/quand/qui/pourquoi',
    'from here/to here',
    'at home/at work',
    'à l école/au travail',
  ],
  action: [
    'yes,yes please/no,no thanks',
    'hello,hi,good morning/good night,goodbye,bye',
    'thank you,thanks/sorry',
    'allô,bonjour/au revoir',
    'hello,hi/goodbye',
    'get up,wake up/go to bed,fall asleep',
    'start,begin/finish,stop,end',
    'commencera,commence/prendra fin,finit',
    'commencé à/fini de',
    'come back,return/leave,depart',
    'switching on,turning on/switching off,turning off',
    'agree on/disagree about',
    's entendre/se disputer',
    'back up,support/contradict,oppose',
    'rule out/confirm',
    'led to,caused/prevented',
    'keep going/stop',
    'hurry up/slow down',
    'à voix haute/en silence',
    'word for word/roughly',
    'au mot près/en gros',
    'on time/late',
    'en retard/à temps',
    'alone/with someone',
    'still/no longer',
    'at stake/assured,guaranteed',
    'capital letters,capitals/lower case',
    'i m,we are/they are',
    'i m/we re,he s,she s',
    'je m/il s,elle s',
  ],
}
const relationIndex = Object.entries(relationAxes).flatMap(([axis, rows]) =>
  rows.map((row) => {
    const index = new Map()
    row.split('/').forEach((side, i) => side.split(',').forEach((term) => index.set(term, i)))
    return { axis, index }
  }),
)
function contrastRelation(l, r) {
  for (const { axis, index } of relationIndex)
    if (index.has(l) && index.has(r) && index.get(l) !== index.get(r))
      return 'Check the ' + axis + ' expressed by “' + r + '”.'
}
