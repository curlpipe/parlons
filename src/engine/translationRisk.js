// Evidence points, not a probability. This stage never awards a correct answer.
const rejectionThreshold = 80
const riskWeights = {
  contrast: 95,
  direction: 85,
  count: 95,
  time: 90,
  omitted: 90,
  negation: 90,
  tense: 85,
  spelling: 85,
  otherSentence: 90,
  noun: 25,
  otherObject: 65,
  countedObject: 55,
  unlinked: 20,
  unrelated: 60,
  multiple: 20,
  framing: 20,
  question: 20,
  unfamiliar: 15,
  theme: 8,
  topic: 6,
  deepTopic: 10,
  content: 90,
  role: 95,
  rewrite: 55,
}
let meaningIndex
function fixedRejection(reason) {
  return { fixed: true, score: 100, threshold: rejectionThreshold, reasons: [reason] }
}
const lightWords = new Set(
  (
    'a an the to of it s that this is are be was were am on in for at by from with and or ' +
    'i you he she we they my your me us do does did have has had would could can will m d ve ll re ' +
    'le les la l un une des du de d au aux en à que qu qui est ce c il elle je j tu on ' +
    'vous nous ils elles se s et ou avec dans pour sur mon ma mes ton ta tes ai as a ' +
    'suis sont avez avons ont y ça ne n pas please merci ' +
    'what when where how why get got go going like want there here shall ' +
    'quoi quand comment où pourquoi être avoir aller vouloir faire quel quels quelle quelles ' +
    'était par ces cette son sa tous tout très plus moi te lui t aussi'
  ).split(' '),
)
function evidenceWords(text) {
  return norm(text).match(/[\p{L}\d]+/gu) || []
}
function meaningData() {
  if (meaningIndex) return meaningIndex
  const glosses = new Map(),
    compounds = new Map(),
    parts = new Map(),
    sentences = new Map(),
    nouns = new Set()
  function link(key, value) {
    if (!glosses.has(key)) glosses.set(key, new Set())
    glosses.get(key).add(value)
  }
  for (const card of Object.values(cards)) {
    if (card.type === 'sentence') {
      for (const [m, text, other] of [
        [2, card.fr, card.en[0]],
        ...card.en.map((en) => [0, en, card.fr]),
      ]) {
        const key = m + ':' + norm(text)
        if (!sentences.has(key)) sentences.set(key, [])
        sentences.get(key).push(other)
      }
    }
    if (card.kind !== 'word' || !['noun', 'verb', 'adj', 'adv', 'proper noun'].includes(card.type))
      continue
    const fr = evidenceWords(card.fr).join(' ')
    for (const translation of card.en) {
      const en = evidenceWords(translation).join(' ')
      if (!fr || !en) continue
      link('2:' + fr, en)
      link('0:' + en, fr)
      for (const key of ['2:' + fr, '0:' + en]) {
        const first = key.split(' ')[0]
        if (first !== key && (card.type === 'noun' || card.type === 'verb')) {
          const length = key.split(' ').length
          compounds.set(first, Math.max(compounds.get(first) || 0, length))
        }
        if (!parts.has(key)) parts.set(key, new Set())
        parts.get(key).add(card.type)
      }
      if (card.type === 'noun') {
        nouns.add('2:' + fr)
        nouns.add('0:' + en)
      }
    }
  }
  // Synonym edges only protect an answer from rejection. Never infer equivalence
  // transitively or use a missing dictionary entry as proof of a mistake.
  for (const edge of lexicalEdges) {
    const [m, , cue, , alternative] = edge.split(' ')
    if (alternative) link(m + ':' + alternative, cue)
  }
  const themes = new Map()
  for (const lesson of Object.values(course.modules || {})) {
    for (const [pack, keys] of Object.entries(lesson.packs || {})) {
      // A pack split for progression still supplies evidence about the same topic.
      const theme = (lesson.optionalPackMetadata?.[pack]?.theme ?? pack).replace(/\s+\d+$/, '')
      if (
        /^(verbs|nouns|adverbs|adjectives|other|general|miscellaneous|grammar|expressions|pronouns|prepositions|conjunctions)$/i.test(
          theme,
        )
      )
        continue
      for (const key of keys) {
        const card = cards[key]
        if (!card || !['noun', 'adj', 'verb', 'adv'].includes(card.type)) continue
        for (const [mode, terms] of [
          [2, [card.fr]],
          [0, card.en],
        ]) {
          for (const term of terms) {
            const word = evidenceWords(term).join(' ')
            if (word.length < 3 || lightWords.has(word)) continue
            const id = mode + ':' + word
            if (!themes.has(id)) themes.set(id, new Set())
            themes.get(id).add(theme)
          }
        }
      }
    }
  }
  meaningIndex = { glosses, sentences, nouns, themes, parts, compounds }
  return meaningIndex
}
// Keep dictionary compounds intact on either side of a translation.
function conceptTokens(text, mode) {
  const words = evidenceWords(text),
    { compounds, nouns, parts } = meaningData()
  const tokens = []
  for (let i = 0; i < words.length;) {
    // Match the longest entry, including inflected heads ("looked at").
    // Keep particles attached so "look for" and "look at" remain distinct.
    let size = 1,
      token = words[i]
    for (const head of wordRoots(words[i], mode)) {
      const limit = Math.min(compounds.get(mode + ':' + head) || 1, words.length - i)
      for (let n = limit; n > size; n--) {
        const phrase = [head, ...words.slice(i + 1, i + n)].join(' ')
        const key = mode + ':' + phrase
        if (parts.get(key)?.has('verb') || (head === words[i] && nouns.has(key))) {
          size = n
          token = phrase
          break
        }
      }
    }
    tokens.push(token)
    i += size
  }
  return tokens
}
function wordRoots(w, mode) {
  const roots = [w]
  if (!mode && w.endsWith('ing') && gerundBase(w)) roots.push(gerundBase(w))
  if (w.length > 3 && w.endsWith('s')) roots.push(w.slice(0, -1))
  if (!mode && w.endsWith('ies')) roots.push(w.slice(0, -3) + 'y')
  if (!mode && w === 'mice') roots.push('mouse')
  if (!mode && w === 'children') roots.push('child')
  for (const form of morphologyIndex()[mode ? 'fr' : 'en'].get(w) || []) roots.push(form.lemma)
  return roots
}
function contentLinks(text, mode) {
  const words = new Set(),
    meanings = new Set(),
    nouns = new Set()
  const tokens = conceptTokens(numericText(norm(text), mode ? 'fr' : 'en'), mode)
  for (const [i, w] of tokens.entries()) {
    if (/^\d+$/.test(w)) continue
    if (lightWords.has(w)) continue
    for (const root of wordRoots(w, mode)) {
      if (lightWords.has(root)) continue
      words.add(root)
      // Infinitives and inflected verbs can double as nouns (le lever, a run).
      if (root === w || w === root + 's' || w === 'mice' || w === 'children') {
        const forms = morphologyIndex()[mode ? 'fr' : 'en']
        const determined = /^(?:\d+|a|an|the|le|la|les|un|une|des)$/.test(tokens[i - 1])
        if (
          (determined || (!forms.has(w) && !(mode && verbs[w]))) &&
          meaningData().nouns.has(mode + ':' + root)
        )
          nouns.add(root)
      }
      for (const t of meaningData().glosses.get(mode + ':' + root) || []) meanings.add(t)
    }
  }
  return { words, meanings, nouns }
}
function overlaps(a, b) {
  for (const word of a) if (b.has(word)) return true
  return false
}
// Only compare simple counts confirmed in BOTH the prompt and reference.
// Times, units, ranges and multiple numbers can legitimately change rendering.
function explicitCount(text, mode) {
  if (
    /[:.,/]\d|\d\s*(?:h|am|pm|%|€)|\b(?:hours?|heures?|minutes?|o'clock|midi|minuit|hundred|cent|thousand|mille|dozen|douzaine|couple|pair|paire|half|demi|km|miles?|fois|twice)\b/i.test(
      text,
    )
  )
    return
  const counts = numericText(norm(text), mode ? 'fr' : 'en').match(/(?<![\p{L}\d])\d+(?![\p{L}\d])/gu)
  if (counts?.length === 1 && +counts[0] >= 2) return +counts[0]
}
// Find the finite verb after a pronoun, name or noun phrase. Use the
// inflected form to determine agreement, including irregular plurals.
function finiteClause(text, mode) {
  const s = norm(text).replace(/^j'/, 'je ').replace(/^l'/, 'l ')
  const words = s.split(' ')
  const forms = morphologyIndex()[mode ? 'fr' : 'en']
  const pronoun = mode
    ? Object.hasOwn(subjectSlots, words[0])
    : /^(i|you|he|she|it|we|they)(?:'|$)/.test(words[0])
  if (pronoun) return s
  if (!mode && /^(will|did|do|does|is|are|was|were) /.test(s)) return s
  const article = mode
    ? /^(le|la|les|l|un|une|des|mon|ma|mes|ce|cet|cette|ces|son|sa|ses|notre|nos|leur|leurs)$/
    : /^(the|a|an|this|that|these|those|my|your|his|her|its|our|their)$/
  for (let i = article.test(words[0]) ? 2 : 1; i < words.length; i++) {
    const w = words[i]
    if (/^(qui|que|si|if|who|which|that|and|et)$/.test(w)) return
    const readings = forms.get(w) || []
    if (mode) {
      const persons = new Set(
        readings
          .filter((f) => (f.index === 2 || f.index === 5) && predicateTenses[f.tense])
          .map((f) => f.index),
      )
      if (persons.size !== 1) continue
      return (persons.has(5) ? 'ils ' : 'il ') + words.slice(i).join(' ')
    }
    if (
      /^(will|shall|won't|would|is|are|was|were|do|does|did|has|have|had)$/.test(w) ||
      readings.some(
        (f) =>
          f.tense === 'past' ||
          (f.tense === 'present' &&
            (f.index === 2 || !meaningData().nouns.has('0:' + w) || words[i - 1].endsWith('s'))),
      )
    )
      return 'they ' + words.slice(i).join(' ')
  }
}
function timeFrame(text, mode) {
  // Scheduled presents and dependent clauses may translate across tenses.
  if (
    /[,;:—]|\b(if|si|when|quand|depuis|since|could|might|should|tomorrow|demain|tonight|later|soon|next|bientôt|prochaine?s?|ce soir|plus tard|after|après|dès que|in \d+|dans \d+|at \d+|à \d+)\b/i.test(
      text,
    )
  )
    return
  const clause = finiteClause(text, mode)
  if (!clause) return
  if (mode) {
    const simple = clause
      .replace(/^(\w+) (?:(?:ne|me|te|se|le|la|les|lui|leur|y|en) |[nmtsl]')+/, '$1 ')
      .replace(/^(\w+ \S+) (?:pas|plus|jamais) /, '$1 ')
    const groups = new Set(frenchPredicate(simple)?.valid.map((f) => f.group))
    if (groups.size !== 1) return
    const [group] = groups
    if (group === 'present' && /^\w+ (?:viens|vient|venons|venez|viennent) (?:de |d')/.test(simple))
      return 'past'
    return group
  }
  const words = clause
    .replace(/^(will|did|do|does|is|are|was|were) (\w+)/, '$2 $1')
    .replace(/^(\w+)'ll /, '$1 will ')
    .replace(/^(\w+)'ve /, '$1 have ')
    .replace(/^(\w+)'(?:m|re|s) /, '$1 is ')
    .replace(/\bwon't /, 'will not ')
    .replace(/n't /, ' not ')
    .split(' ')
  const [, verb, ...tail] = words
  if (/^(will|shall)$/.test(verb)) return 'future'
  if (verb === 'would') return 'conditional'
  if (/^(did|was|were|had)$/.test(verb)) return 'past'
  const [next, to, base] = tail.filter((w) => !/^(not|just|already|never)$/.test(w))
  if (/^(have|has)$/.test(verb) && morphologyIndex().participles.has(next)) return 'past'
  if (/^(am|is|are)$/.test(verb) && next === 'going' && to === 'to') {
    if (meaningData().nouns.has('0:' + base) && tail.length === 3) return
    if (base === 'be' || morphologyIndex().base.has(base)) return 'future'
  }
  if (/^(am|is|are|have|has|do|does)$/.test(verb)) return 'present'
  const forms = morphologyIndex().en.get(verb)
  if (!forms?.length) return
  if (forms.every((f) => f.tense === 'present')) return 'present'
  if (forms.every((f) => f.tense === 'past' || f.tense === 'participle')) return 'past'
}
// A name can move anywhere in a paraphrase. Confirm it on both sides
// before requiring it, including localised names such as Genève / Geneva.
function nameConflict(source, ref, value, mode) {
  const capitals = (text) => text.match(/(?<!\p{L})\p{Lu}\p{L}+/gu) || []
  const cues = new Set(capitals(source).map(norm))
  if (!cues.size) return
  const { parts, glosses } = meaningData()
  const answer = new Set(evidenceWords(value).flatMap(wordParts))
  for (const name of capitals(ref)) {
    const word = norm(name)
    if (answer.has(wordParts(word)[0]) || lightWords.has(word)) continue
    const key = mode + ':' + word
    const proper = parts.get(key)?.has('proper noun')
    const translations = glosses.get(key)
    const shared = cues.has(word)
    if (!shared && !(proper && translations && overlaps(translations, cues))) continue
    // Ordinary words at the start of a sentence and acronyms can be
    // rephrased. Allow unlisted personal names shared by both texts.
    if (!proper && (parts.has(key) || parts.has(2 - mode + ':' + word) || name === name.toUpperCase()))
      continue
    if (translations && [...translations].some((t) => cues.has(t) && answer.has(wordParts(t)[0])))
      continue
    const typo = [...answer].find((w) => closeSpelling(wordParts(word)[0], w))
    return typo
      ? 'Check the name. Expected “' + name + '” instead of “' + typo + '”.'
      : 'The name “' + name + '” is missing or changed.'
  }
}
function translationRisk(q, value, ref, coverage) {
  const mode = q.m,
    source = q.prompt || '',
    other = 2 - mode
  const reasons = []
  const factors = []
  function add(key, reason) {
    factors.push(key)
    reasons.push(reason)
  }
  const mismatch =
    nameConflict(source, ref, value, mode) ||
    spanConflict(ref, value, mode) ||
    (mode === 2 && predicateConflict(ref, value))
  if (mismatch) add('contrast', mismatch)
  else if (directionConflict(source, ref, value, mode))
    add('direction', 'The action or relationship is reversed.')
  const count = explicitCount(ref, mode),
    given = explicitCount(value, mode)
  if (count && count === explicitCount(source, other) && given && given !== count)
    add('count', 'Check the quantity. Expected ' + count + ' and found ' + given + '.')
  const time = timeFrame(ref, mode),
    actualTime = timeFrame(value, mode)
  if (time && actualTime && time !== actualTime && timeFrame(source, other) === time)
    add('time', 'The translation changes the time from ' + time + ' to ' + actualTime + '.')
  const expected = evidenceWords(ref),
    actual = evidenceWords(value)
  const simplify = (text) =>
    numericText(norm(text), mode ? 'fr' : 'en')
      .replace(/\b(des|some)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  if (
    count &&
    !given &&
    count === explicitCount(source, other) &&
    simplify(ref)
      .replace(/\b\d+\b/, '')
      .replace(/\s+/g, ' ')
      .trim() === simplify(value)
  )
    add('omitted', 'The original quantity (' + count + ') is missing.')
  // Match a change in polarity only if nothing else changed.
  const polarity = (text) =>
    norm(text)
      .replace(/^i'm /, 'i am ')
      .replace(/^(you|we|they)'re /, '$1 are ')
      .replace(/^(he|she|it)'s /, '$1 is ')
      .replace(/\bn'/g, '')
      .replace(/\bne /g, '')
      .replace(/\bcan't\b/g, 'can not')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/n't\b/g, ' not')
      .replace(/\b(?:do|does|did) not /g, 'not ')
  const strip = (s) =>
    s
      .replace(/\b(?:not|pas) /g, '')
      .replace(/\b(am|is|are|suis|es|est) (?:an?|une?) /g, '$1 ')
      .replace(/\s+/g, ' ')
      .trim()
  const aPol = polarity(ref),
    bPol = polarity(value)
  if (
    aPol !== bPol &&
    strip(aPol) === strip(bPol) &&
    !/\b(?:only|just|que|jamais|plus|saurais|cesse|peux|puis|ose|sans|until|unless)\b/.test(
      aPol + ' ' + bPol,
    ) &&
    /\b(?:not|pas)\b/.test(aPol) !== /\b(?:not|pas)\b/.test(bPol) &&
    !/\bne\b|\bn'/.test(norm(aPol.includes('pas') ? value : ref))
  )
    add('negation', 'Check the negation. The statement changes polarity.')
  const aligned =
    expected.length === actual.length && actual.filter((word, i) => word !== expected[i]).length === 1
  if (aligned) {
    const i = actual.findIndex((w, i) => w !== expected[i]),
      a = expected[i],
      b = actual[i]
    const forms = morphologyIndex()[mode ? 'fr' : 'en']
    const pairs = (forms.get(a) || []).flatMap((f) =>
      (forms.get(b) || []).filter((g) => g.lemma === f.lemma).map((g) => [f, g]),
    )
    if (
      pairs.length &&
      pairs.every(([f, g]) => f.tense !== g.tense) &&
      !/\b(?:si|if|depuis|since|demain|tomorrow|quand|when|please)\b/.test(norm(ref)) &&
      !pairs.some(([f, g]) => [f, g].some((v) => /conditionnel|subjonctif/.test(v.tense)))
    )
      add('tense', 'The verb changes tense while the rest of the sentence stays the same.')
  }
  // Require a nearby reference word and a matching neighbour in rewrites.
  for (const raw of coverage?.unknown || []) {
    const b = norm(raw),
      j = actual.indexOf(b)
    if (
      j < 0 ||
      b.length < 4 ||
      (j > 0 && /^\p{Lu}/u.test(raw)) ||
      morphologyIndex()[mode ? 'fr' : 'en'].has(b) ||
      /(?:re|er|our|or|ise|ize|res|ers|ised|ized|isation|ization)$/.test(b)
    )
      continue
    const a = expected.find((w, i) => {
      if (w === b || !closeSpelling(w, b)) return false
      if (aligned && i === j) return true
      const next = j + 1 < actual.length && actual[j + 1] === expected[i + 1]
      const prev = j > 0 && actual[j - 1] === expected[i - 1]
      return (next || prev) && (w.length >= 5 || [...w].sort().join('') === [...b].sort().join(''))
    })
    if (a) {
      add('spelling', 'Possible typo. Check “' + b + '” against “' + a + '”.')
      break
    }
  }
  const alternatives = meaningData().sentences.get(mode + ':' + norm(value))
  const answer = contentLinks(value, mode),
    target = contentLinks(ref, mode),
    prompt = contentLinks(source, other)
  const related = relatedShortMeaning(ref, value)
  const linked =
    overlaps(answer.words, target.words) ||
    overlaps(answer.meanings, target.meanings) ||
    overlaps(answer.meanings, prompt.words) ||
    overlaps(answer.words, prompt.meanings) ||
    related
  const strong = factors.length > 0
  const theme = sharedTheme(prompt, answer, mode)
  const shortConflict = !strong && !linked && shortUtteranceConflict(ref, value, mode)
  if (shortConflict) add('contrast', shortConflict)
  else if (
    !strong &&
    alternatives &&
    !related &&
    otherSentenceConflict(source, ref, value, mode, alternatives)
  ) {
    add('otherSentence', 'The changed details match a different course translation in both languages.')
  }
  // Anchor the noun to a bilingual dictionary pair before testing a different
  // object. Shared synonyms and hypernyms are left for review.
  const distinctNouns =
    answer.nouns.size &&
    target.nouns.size &&
    overlaps(target.nouns, prompt.meanings) &&
    !overlaps(answer.nouns, target.nouns) &&
    !overlaps(answer.nouns, prompt.meanings) &&
    !overlaps(answer.meanings, prompt.nouns)
  if (distinctNouns) {
    add('noun', 'The main noun has no matching translation in the prompt.')
    if (
      alternatives &&
      alternatives.every((t) => {
        const back = contentLinks(t, other)
        const shared = [...back.words].filter((word) => prompt.words.has(word)).length
        if (shared >= 2 && shared * 2 >= Math.min(back.words.size, prompt.words.size)) return false
        return (
          overlaps(back.nouns, answer.meanings) &&
          !overlaps(back.nouns, prompt.nouns) &&
          !overlaps(back.meanings, target.nouns)
        )
      })
    )
      add('otherObject', 'Another course sentence confirms a different subject or object.')
    else if (
      count &&
      count === explicitCount(source, other) &&
      given === count &&
      !linked &&
      contrastGroups.some(([, group]) => overlaps(group, answer.nouns) && overlaps(group, target.nouns))
    )
      add('countedObject', 'The quantity matches but the counted object changed.')
  }
  if (!linked && answer.words.size && target.words.size) {
    add('unlinked', 'No shared content words or vocabulary links were found.')
    if (
      alternatives &&
      alternatives.every((t) => {
        const back = contentLinks(t, other)
        return (
          back.words.size &&
          prompt.words.size &&
          !overlaps(back.words, prompt.words) &&
          !overlaps(back.meanings, prompt.meanings) &&
          !overlaps(back.meanings, target.words)
        )
      })
    ) {
      add(
        'unrelated',
        'This matches a different course sentence with unrelated wording in both languages.',
      )
      if (answer.words.size >= 2 && target.words.size >= 2)
        add('multiple', 'Several key words differ on both sides.')
      else if (expected.length >= 4 && actual.length >= 4)
        add('framing', 'The overlap is limited to common grammatical words.')
      if (value.includes('?') !== ref.includes('?'))
        add('question', 'The question and statement forms differ.')
    }
    if (coverage?.unknown.length >= 2) add('unfamiliar', 'Several words are unfamiliar.')
  }
  const role = roleConflict(ref, value, mode)
  const content = !strong && !role && contentConflict(q, ref, value, coverage)
  const gap = strong || role ? 0 : topicShift(q, expected, actual, linked)
  const signals = {
    factors,
    theme: !!theme && !strong,
    role: !!role,
    content: !!content && !content.rewrite,
    rewrite: !!content?.rewrite,
    gap,
  }
  const result = scoreEvidence(signals, riskWeights)
  if (content && result.baseScore < rejectionThreshold)
    reasons.splice(0, reasons.length, content.reason || content)
  if (role) reasons.push(role)
  return { ...result, role, reasons, threshold: rejectionThreshold, theme }
}

function scoreEvidence(signals, weights) {
  let points = 0
  for (const key of signals.factors) points += weights[key]
  const themeCredit = signals.theme ? Math.min(weights.theme, points) : 0
  const baseScore = Math.min(100, points - themeCredit)
  const topic = signals.gap === 10 ? weights.deepTopic : signals.gap ? weights.topic : 0
  const score = Math.min(
    100,
    Math.max(
      signals.role ? weights.role : 0,
      signals.content ? weights.content : 0,
      signals.rewrite ? weights.rewrite : 0,
      baseScore + topic,
    ),
  )
  return { baseScore, score, topic, themeCredit }
}
