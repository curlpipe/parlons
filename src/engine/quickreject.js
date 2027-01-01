// Shared by the local grader and the API. An empty result means "keep checking".
function quickreject(value, refs, mode) {
  const text = value.normalize('NFC').trim().replace(/\s+/gu, ' ')
  if (!text) return 'Enter a translation.'
  const lower = text.toLowerCase()
  if (refs.some((r) => r.toLowerCase() === lower)) return ''
  const words = (s) => s.match(/[\p{L}\p{N}]+/gu) || []
  const tokens = words(text)
  const sizes = refs.map((r) => words(r).length)
  if (!tokens.length || (!/\p{Script=Latin}/u.test(text) && !/\d/.test(text)))
    return 'Write your answer in French or English.'
  if (
    tokens.length > Math.max(18, 4 * Math.max(...sizes)) ||
    text.length > Math.max(96, 4 * Math.max(...refs.map((r) => r.length)))
  )
    return 'This is much longer than the sentence. Check for extra text.'
  if (tokens.length <= 2 && text.length < 16 && Math.min(...sizes) >= 14)
    return 'This looks incomplete. Translate the whole sentence.'

  const flat = lower.normalize('NFD').replace(/\p{M}/gu, '')
  if (/^[a-z]*[bcdfghjklmnpqrstvwxz]{6,}[a-z]*[.!?]*$/.test(flat)) return 'Check the spelling.'

  // Only flag clear agreement errors at the start. Avoid clitic ambiguity
  // ("je vous suis") and constructions such as "if I were".
  const agreement =
    mode === 0
      ? /^(?:i (?:is|are|has|does)|(?:he|she|it) (?:am|are)|(?:we|they|you) (?:am|is|has|does))(?= |[.!?])/
      : /^(?:je (?:est|sont|sommes|etes|as|avons|avez|ont)|tu (?:suis|est|sommes|etes|sont|ai|avons|avez|ont)|(?:il|elle|on) (?:sommes|etes|sont|avons|avez|ont)|(?:ils|elles) (?:est|sommes|etes|avons|avez))(?= |[.!?])/
  if (agreement.test(flat + ' ')) return 'Check that the verb agrees with the subject.'

  // A repeated keystroke is clear when collapsing it restores the exact reference.
  if (
    refs.some(
      (r) =>
        lower.replace(/([a-z])\1{2,}/g, '$1') === r.toLowerCase() ||
        lower.replace(/([a-z])\1{2,}/g, '$1$1') === r.toLowerCase(),
    )
  )
    return 'Check the spelling. A letter appears too many times.'
  return ''
}

// Second pass only after the local grader has exhausted its alternatives.
// Each row lists incompatible replacements in an otherwise identical sentence.
const contrastGroups = [
  [
    'the person',
    [
      'i you he she we they',
      'me him her us them',
      'my your his our their',
      'mine yours his ours theirs',
      'je il elle nous ils elles',
      'mon ton son notre leur',
      'ma ta sa notre leur',
      'mes tes ses nos leurs',
      'moi toi lui nous eux',
      'brother sister mother father',
      'frère sœur mère père',
      'son daughter',
      'doctor dentist',
      'médecin dentiste',
      'nous vous',
      'me te',
    ],
  ],
  [
    'the number',
    [
      'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety',
      'zéro deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt trente quarante cinquante soixante',
      'first second third fourth fifth last',
      'premier deuxième troisième dernier',
      'première deuxième troisième dernière',
    ],
  ],
  [
    'the time',
    [
      'today yesterday tomorrow tonight',
      'hier demain maintenant aujourd’hui',
      'morning afternoon evening',
      'matin soir',
      'early late',
      'tôt tard',
      'before after',
      'avant après',
      'last next',
      'past future',
      'monday tuesday wednesday thursday friday saturday sunday',
      'lundi mardi mercredi jeudi vendredi samedi dimanche',
      'january february march april may june july august september october november december',
      'janvier février mars avril mai juin juillet août septembre octobre novembre décembre',
    ],
  ],
  [
    'the place or language',
    [
      'london paris lyon lille marseille bordeaux nice brussels berlin madrid montréal toulouse nantes',
      'londres paris lyon lille marseille bordeaux nice bruxelles berlin madrid montréal toulouse nantes',
      'france spain germany italy belgium canada england switzerland',
      'france espagne allemagne italie belgique canada angleterre suisse',
      'french english spanish german italian portuguese chinese japanese',
      'français anglais espagnol allemand italien portugais chinois japonais',
      'française anglaise espagnole allemande italienne portugaise chinoise japonaise',
    ],
  ],
  [
    'the verb',
    [
      'can must',
      'could must',
      'peux dois',
      'peut doit',
      'pouvez devez',
      'pouvons devons',
      'pourriez devriez',
      'pourrais devrais',
      'pourrait devrait',
      'faut fallait faudra',
      'vaut valait vaudra',
      'agree disagree',
      'book cancel',
      'réserver annuler',
      'suis étais serai',
      'est était sera',
      'sont étaient seront',
      'is was',
      'are were',
      'has had',
      'have had',
      'do did',
      'does did',
      'a avait aura',
      'buy sell',
      'bought sold',
      'acheter vendre',
      'aller rester',
      'partir rester',
      'give take',
      'win lose',
      'increase decrease',
      'open close',
      'ouvrir fermer',
      'love hate',
      'like hate',
      'aimer détester',
      'accept refuse',
      'accepter refuser',
    ],
  ],
  [
    'the meaning',
    [
      'more less',
      'more fewer',
      'plus moins',
      'with without',
      'avec sans',
      'right wrong',
      'right left',
      'against for',
      'pour contre',
      'easy difficult',
      'facile difficile',
      'large small',
      'sometimes always',
      'parfois toujours',
      'autrefois désormais',
      'droite gauche',
      'good bad',
      'vrai faux',
      'true false',
      'yes no',
      'oui non',
      'always never',
      'toujours jamais',
      'everyone nobody',
      'everything nothing',
      'hot cold',
      'chaud froid',
      'big small',
      'grand petit',
      'free busy',
      'open closed',
      'black white green blue yellow red purple pink orange brown',
      'noir blanc vert bleu jaune rouge violet rose orange marron',
      'train bus tram métro avion voiture vélo bateau',
      'train bus tram plane car bicycle boat',
      'room table',
      'chambre table',
      'hotel restaurant',
      'hôtel restaurant',
      'name address number',
      'nom adresse numéro',
      'film book',
      'film livre',
      'water milk coffee tea wine beer',
      'eau lait café thé vin bière',
      'cinema theatre',
      'cinéma théâtre',
      'ticket seat',
      'station airport',
      'gare aéroport',
      'bill menu',
      'addition menu',
      'mouse cat dog horse rabbit fish bird cow sheep goat pig',
      'souris chat chien cheval lapin poisson oiseau vache mouton chèvre cochon',
      'apple orange banana cherry pear strawberry peach lemon',
      'pomme orange banane cerise poire fraise pêche citron',
    ],
  ],
].flatMap(([reason, rows]) => rows.map((row) => [reason, new Set(row.split(' '))]))

function quickConflict(value, refs, mode) {
  const tokenize = (text) => {
    let s = text.normalize('NFC').toLowerCase().replace(/’/g, "'")
    if (mode === 2)
      s = s
        .replace(/\best-ce qu(?:e |')/g, '')
        .replace(/aujourd'hui/g, 'aujourd’hui')
        .replace(/\by (avait|aura|a)-(?:t-)?il\b/g, 'il y $1')
        .replace(
          /\b(peux|dois|peut|doit|pouvez|devez|pouvons|devons|pourriez|devriez|faut|fallait|vaut|valait|avait|a)-(?:t-)?(je|on|vous|nous|il|elle)\b/g,
          '$2 $1',
        )
    else
      s = s
        .replace(/\b(can't|cannot)\b/g, 'can not')
        .replace(/\bwon't\b/g, 'will not')
        .replace(/n't\b/g, ' not')
    return s.match(/aujourd’hui|[\p{L}\d]+/gu) || []
  }
  const actual = tokenize(value)
  function conflict(ref) {
    const expected = tokenize(ref)
    let i = 0,
      a = expected.length,
      b = actual.length
    while (i < a && expected[i] === actual[i]) i++
    while (a > i && b > i && expected[a - 1] === actual[b - 1]) {
      a--
      b--
    }
    const left = expected.slice(i, a).join(' '),
      right = actual.slice(i, b).join(' ')
    if (!left || !right) {
      const marker = left || right
      if (
        mode === 0 &&
        marker === 'not' &&
        !/\b(?:only|just|until|unless|whether|necessarily)\b/.test(
          actual.join(' ') + ' ' + expected.join(' '),
        )
      )
        return 'the negation'
      if (
        mode === 2 &&
        marker === 'pas' &&
        ![...expected, ...actual].some((w) =>
          ['ne', 'n', 'plus', 'jamais', 'sans', 'que', 'rien'].includes(w),
        )
      )
        return 'the negation'
      return ''
    }
    if (left === right) return ''
    if (
      mode === 0 &&
      /^(i|you)$/.test(left) &&
      /^(i|you)$/.test(right) &&
      /^(how|where|what|when|can|could|do|should|would)\b/i.test(ref)
    )
      return ''
    if (
      /^\d+$/.test(left) &&
      /^\d+$/.test(right) &&
      Number(left) !== Number(right) &&
      Math.abs(Number(left) - Number(right)) !== 12 &&
      !/[:.,/]\d|\d\s+\d|\d\s*(?:h|am|pm|%|€)/i.test(ref + ' ' + value)
    )
      return 'the number'
    return contrastGroups.find(([, set]) => set.has(left) && set.has(right))?.[0] || ''
  }
  const reason = conflict(refs[0])
  return reason && refs.slice(1).every(conflict) ? 'Check ' + reason + '.' : ''
}
// Practice loads the full phrase and verb tables lazily. Never cache a partial lexicon.
const courseLexicons = new Map()
function courseWords(text) {
  return text.match(/\p{L}+(?:['’‑-]\p{L}+)*/gu) || []
}
function wordParts(word) {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/œ/g, 'oe')
    .split(/['’‑-]/)
}
function courseWordCoverage(text, mode, prompt) {
  const words = courseWords(text.normalize('NFC'))
  if (words.length < 3 || (course.parts && !practiceContentReady())) return
  if (!courseLexicons.has(mode)) {
    const known = new Set()
    function add(value) {
      if (typeof value !== 'string') {
        if (value && typeof value === 'object') Object.values(value).forEach(add)
        return
      }
      for (const word of courseWords(value)) for (const part of wordParts(word)) known.add(part)
    }
    for (const card of Object.values(cards)) {
      if (mode === 0) card.en.forEach(add)
      else add(card.fr)
    }
    if (mode === 2) {
      for (const verb of Object.values(verbs)) add(verb)
    }
    courseLexicons.set(mode, known)
  }
  const known = courseLexicons.get(mode)
  const names = new Set(
    courseWords(prompt || '')
      .filter((w) => /^\p{Lu}/u.test(w))
      .flatMap(wordParts),
  )
  // The course often stores just the singular. Reuse the dictionary's
  // inflection handling before treating a regular plural as unfamiliar.
  const unknown = words.filter((word) =>
    wordParts(word).some(
      (part) =>
        !known.has(part) &&
        !names.has(part) &&
        !(part.endsWith('s') && wordRoots(part, mode).some((root) => known.has(root))),
    ),
  )
  return { unknown, total: words.length }
}
function courseWordLimit({ unknown, total }) {
  // Leave short idioms open to review. In longer answers two unknown
  // words can already account for most of the meaningful vocabulary.
  if (total >= 4 && unknown.length >= 2 && unknown.length * 4 >= total)
    return 'The cutoff is 25% with at least two unfamiliar words.'
  if (unknown.length === total) return 'None of the words are recognised.'
}
function unknownCourseWords(text, mode, prompt) {
  const coverage = courseWordCoverage(text, mode, prompt)
  const reason = coverage && courseWordLimit(coverage)
  if (reason) return { ...coverage, reason }
}
if (typeof module !== 'undefined') module.exports = quickreject
