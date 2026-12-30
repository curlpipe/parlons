// Local translation analysis. Compare complete ordered clauses; never
// score by word overlap. All feedback strings are static UI text.
function coursePattern(text, q) {
  const key = q.phraseKey ?? q.item?.id
  const table = course.language
  const slots = table?.index[key]
  if (
    !Array.isArray(slots) ||
    !cards[key] ||
    cards[key].fr !== q.fr ||
    !cards[key].en.includes(q.m === 2 ? q.prompt : q.answers[0])
  )
    return text
  for (const slot of slots) {
    const [mode, initial, ...terms] = table.patterns[slot]
    if (mode !== q.m) continue
    const padded = ' ' + text + ' '
    for (const term of terms) {
      const at = padded.indexOf(' ' + term + ' ')
      if (at < 0 || (initial && at !== 0)) continue
      text = (padded.slice(0, at + 1) + terms[0] + padded.slice(at + 1 + term.length)).trim()
      break
    }
  }
  return text
}

// Lazily build only the forms we use. Never guess the infinitive from a
// suffix when a change in tense or subject could otherwise pass.
let morphology
function morphologyIndex() {
  if (morphology) return morphology
  const translations = new Map(),
    fr = new Map(),
    en = new Map(),
    participles = new Set(),
    base = new Set()
  function add(map, word, lemma, tense, index) {
    if (!word || !/^\p{L}+$/u.test(word)) return
    // Inflections are single alphabetic tokens. Avoid sentence parsing
    // for every cell in the conjugation tables.
    const form = word.toLowerCase().normalize('NFC').replaceAll('œ', 'oe')
    if (!map.has(form)) map.set(form, [])
    map.get(form).push({ lemma, tense, index })
  }
  for (const [verb, row] of Object.entries(verbs)) {
    for (const tense of [
      'present',
      'imparfait',
      'futur simple',
      'conditionnel présent',
      'subjonctif présent',
      'passé simple',
    ]) {
      const forms = row[tense]
      if (Array.isArray(forms)) forms.forEach((word, i) => add(fr, word, verb, tense, i))
    }
    add(fr, row['past participle'], verb, 'participle')
  }
  for (const c of Object.values(cards)) {
    if (c.type !== 'verb') continue
    if (!translations.has(c.fr)) translations.set(c.fr, new Set())
    for (const gloss of c.en) {
      const word = norm(gloss).split(' ')[0]
      translations.get(c.fr).add(word)
      if (base.has(word)) continue
      base.add(word)
      const [past, pp = past] = englishParts[word] || [regularPast(word)]
      participles.add(pp)
      add(en, word, word, 'present')
      add(en, thirdPerson(word), word, 'present', 2)
      add(en, past, word, 'past')
      add(en, pp, word, 'participle')
    }
  }
  for (const word of ['is', 'am', 'are']) add(en, word, 'be', 'present')
  add(en, 'were', 'be', 'past')
  morphology = { translations, fr, en, participles, base }
  return morphology
}
function thirdPerson(word) {
  if (word === 'be') return 'is'
  if (word === 'have') return 'has'
  return /[^aeiou]y$/.test(word)
    ? word.slice(0, -1) + 'ies'
    : word + (/(ss|sh|ch|x|o|z|s)$/.test(word) ? 'es' : 's')
}
function regularPast(word) {
  if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + 'ied'
  const stem =
    /^(admit|permit|commit|infer|log|occur|omit|plan|prefer|refer|regret|submit|travel|step|stop|drop|shop|skip|trap|fit)$/.test(
      word,
    )
      ? word + word.at(-1)
      : word
  return stem + (word.endsWith('e') ? 'd' : 'ed')
}
function expandAuxiliaries(text) {
  return text
    .replace(/\b(there|who|what|where|that|how|when)'ll\b/g, '$1 will')
    .replace(/\b(would|should|could|might|must)'ve\b/g, '$1 have')
    .replace(
      /\b(i|we|you|they|he|she|it)'d (?=((?:(?:already|never|just|barely|hardly|often|simply|still|really|gladly|quite|first) )*)([a-z]+))/g,
      (all, who, adverbs, word) => {
        const { participles, base } = morphologyIndex()
        if (
          word === 'better' ||
          word === 'had' ||
          word === 'been' ||
          (!base.has(word) && (participles.has(word) || word.endsWith('ed')))
        )
          return who + ' had '
        if (base.has(word) || ['have', 'be', 'rather', 'prefer', 'like'].includes(word))
          return who + ' would '
        return all
      },
    )
    .replace(
      /\b(he|she|it|who|what|where|how|when|there|that|here|everything|everyone|everybody|somebody|someone|something|nobody|nothing)'s (?=((?:already |just |never |recently )*)([a-z]+))/g,
      (all, who, adv, word) => {
        if (
          word === 'been' ||
          word === 'got' ||
          word === 'gone' ||
          (adv &&
            (morphologyIndex().participles.has(word) ||
              verbAlternatives()[0]
                .get(word)
                ?.some((v) => v.slot === 3)))
        )
          return who + ' has '
        return who + ' is '
      },
    )
    .replace(
      /\b(i|you|he|she|we|they|it) (think|believe|suppose|thought|hope|know|knew|feel|said|say|noticed|heard|understand|realised|realized) that (?=(?:i|you|he|she|we|they|it|the) )/g,
      '$1 $2 ',
    )
}
const frSubjects = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
const frenchSubject = (person, word) =>
  person === 'je' && /^[aeiouyàâéèêîôû]/u.test(word) ? "j'" + word : person + ' ' + word
const obligationForms = ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent']
// Generate the dependent verb from the actual person and required mood.
// No replacement inside a negation, hypothetical or multi-clause sentence.
function obligation(text, q) {
  const advice = /\b(?:should|ought to)\b/i.test(q.prompt)
  if (
    !q.fr ||
    !q.prompt ||
    (!advice && !/\b(?:must|have to|has to|need to|needs to)\b/i.test(q.prompt)) ||
    /[,;?!]/.test(q.fr)
  )
    return text
  const m = text.match(
    /^(je|tu|il|elle|on|nous|vous|ils|elles) (\p{L}+) ((?:nous |vous |lui |leur |me |te )?)(\p{L}+)( .*)?$/u,
  )
  if (!m) return text
  const [, who, modal, object, lemma, rest = ''] = m
  const index = frSubjects.indexOf(who.replace(/^elle/, 'il').replace(/^on$/, 'il'))
  const forms = advice ? verbs.devoir?.['conditionnel présent'] : obligationForms
  if (forms?.[index] !== modal || !Object.hasOwn(verbs, lemma)) return text
  const form = verbs[lemma]['subjonctif présent']?.[index]
  if (!form || !/^(\p{L}+)$/u.test(form) || (who === 'je' && form.startsWith('h'))) return text
  return (
    (advice ? 'il faudrait ' : 'il faut ') +
    (/^(il|elle|on)/.test(who) ? "qu'" : 'que ') +
    frenchSubject(who, object + form) +
    rest
  )
}

function durationOrder(x, q) {
  // Move a complete duration only when it is attached to one clause.
  if (q.m === 2)
    return x.replace(
      /^(depuis (?:\d+|un|une|plusieurs) (?:ans?|mois|jours?|semaines?|heures?|minutes?)) ((?:je |j'|on |il |elle |nous |ils |elles |vous |tu ).+)$/,
      '$2 $1',
    )
  if (!/\bdepuis\b/.test(norm(q.fr))) return x
  return x.replace(
    /^(i|you|he|she|they|we) (has|have) been (living|working|studying|teaching|waiting) (?=.+ (?:since|for) )/,
    (_, who, aux, v) =>
      who +
      ' ' +
      aux +
      ' ' +
      { living: 'lived', working: 'worked', studying: 'studied', teaching: 'taught', waiting: 'waited' }[
        v
      ] +
      ' ',
  )
}

// Opening constructions are anchored by the source. The rest of the
// translation is still evaluated in full, including the following verb.
const openingsEN = [
  [/^à (?:ta|votre) place /, /^(?:in your (?:position|shoes|place)|if i were you) /, 'if i were you '],
  [
    /^(?:cependant|pourtant|néanmoins|toutefois) /,
    /^(?:nevertheless|nonetheless|however|yet) /,
    'however ',
  ],
  [/^en théorie /, /^(?:in theory|theoretically) /, 'in theory '],
  [
    /^à y regarder de plus près /,
    /^(?:on|upon) closer (?:inspection|examination) /,
    'on closer inspection ',
  ],
  [
    /^faute de mieux /,
    /^for (?:want|lack) of a better (?:option|alternative) /,
    'for lack of a better option ',
  ],
  [/^toujours est il que /, /^(?:be that as it may|the fact remains that) /, 'the fact remains that '],
  [
    /^(?:je ne saurais dire|je ne sais pas|je me demande) si /,
    /^(i (?:could not say|cannot say|do not know|wonder)) (?:if|whether) /,
    '$1 whether ',
  ],
  [/^(?:je suis de|je viens de) /, /^i (?:am|come) from /, 'i am from '],
  [
    /^(?:il faut|force (?:est|nous est) de|je suis obligé|(?:je|tu|nous|vous|ils?|elles?|on) (?:dois|doit|devons|devez|doivent) )/,
    /^(i|we|you|they) (?:must|have to) /,
    '$1 must ',
  ],
  [/^(?:il faut que|il faut qu'|(?:il|elle) doit )/, /^(he|she) (?:must|has to) /, '$1 must '],
]
const openingsFR = [
  [/^(?:in my (?:opinion|view)|as i see it) /, /^(?:selon moi|à mon avis|à mon sens) /, 'à mon avis '],
  [/^(?:although|even though) /, /^(?:bien que |quoique )(?=je |tu |nous |vous |j')/, 'bien que '],
  [
    /^(?:however|yet|nevertheless|nonetheless) /,
    /^(?:pourtant|néanmoins|cependant|toutefois) /,
    'cependant ',
  ],
  [/^(?:on the other hand|by contrast) /, /^(?:en revanche|par contre) /, 'en revanche '],
  [
    /^(?:in plain terms|in other words|put simply) /,
    /^(?:en clair|autrement dit|en d'autres termes) /,
    'autrement dit ',
  ],
  [/^(?:i would like|i'd like) /, /^j(?:e voudrais|'aimerais) /, 'je voudrais '],
  [/^(?:we would like|we'd like) /, /^nous (?:aimerions|voudrions) /, 'nous voudrions '],
]
function grammarKey(x, q) {
  x = referenceSubject(x, q)
  if (translationKind(q) === 'idiom') return x
  x = coursePattern(x, q)
  if (translationKind(q) !== 'sentence') return x
  const source = norm((q.m === 2 ? q.prompt : q.fr) || '')
  if (q.everyday) x = q.m === 2 ? everydayFrenchForms(x, source, q) : everydayEnglishForms(x, source, q)
  const rules = q.m === 2 ? openingsFR : openingsEN
  for (const [guard, pattern, replacement] of rules)
    if (guard.test(source)) x = x.replace(pattern, replacement)
  if (q.everyday) x = everydayQuantity(clockReading(x, q.m === 2), q.m === 2)
  x = measurements(x, q.m === 2)
  x = q.m === 2 ? frenchPredicates(x, source, q) : englishPredicates(x, source)
  if (q.m === 2 && q.fr?.includes('?')) x = questionFrames(x, source)
  if (q.m === 2) x = genderOpen(timeAdjunct(x, true), q)
  if (q.m === 2) x = obligation(frenchClauses(x, q, source), q)
  else if (
    /^(?:je viens|tu viens|il vient|elle vient|ils viennent|elles viennent|nous venons|vous venez) (?:de |d')/.test(
      source,
    )
  ) {
    x = x.replace(
      /^(i|you|we|they|he|she|it) (?:(have|has) )?just ([a-z]+)( |$)/,
      (all, who, aux, word, end) => {
        const expected = /^(he|she|it)$/.test(who) ? 'has' : 'have'
        if (aux && aux !== expected) return all
        const readings = morphologyIndex()
          .en.get(word)
          ?.filter((a) => a.tense === (aux ? 'participle' : 'past'))
        return readings?.length === 1
          ? who +
              ' just ' +
              (englishParts[readings[0].lemma]?.[0] || regularPast(readings[0].lemma)) +
              end
          : all
      },
    )
  }

  if (q.m === 2 && /^à mon avis /.test(norm(q.fr || '')))
    x = x.replace(/^(?:selon moi|à mon avis|à mon sens) /, 'à mon avis ')
  if (q.m === 0) x = englishClauses(x, source)
  x = durationOrder(possessionAndRequests(x, q, source), q)
  x = q.m === 2 ? frenchConstructions(x, source, q) : englishConstructions(x, source)
  if (q.everyday) x = senseKey(x, source, q.m === 2 ? 1 : 0, true)
  const comparable = senseKey(
    q.m === 2 ? frenchSyntax(x, source) : englishSyntax(x, source),
    source,
    q.m === 2 ? 1 : 0,
  )
  if (!q.everyday) return comparable
  const sequence = everydayOrder(comparable, q.m === 2)
  return q.m === 2
    ? spokenOrder(conversationalFrench(sequence, source, q), source, q)
    : everydayRequests(conversationalEnglish(sequence, source, q), source, q)
}

// Productive lexical alternations are restricted by the source lemma.
// Keep inflections in separate columns so a synonym never changes tense.
// These pairs also support isolated verb cards, where no sentence
// context is available. Generate their inflections with the grammar index.
const verbSenses = new Map([
  ['acheter', ['buy', 'purchase']],
  ['réserver', ['book', 'reserve']],
  ['commencer', ['start', 'begin']],
  ['choisir', ['choose', 'select']],
  ['réparer', ['repair', 'fix']],
  ['fabriquer', ['manufacture', 'make']],
  ['permettre', ['allow', 'permit']],
  ['habiter', ['live', 'reside']],
  ['vérifier', ['verify', 'check']],
])
function lexicalFamily(lemma) {
  return verbSenses.get(lemma)?.map((word) => {
    const [past, participle = past] = englishParts[word] || [regularPast(word)]
    const stem = /^(begin|permit)$/.test(word) ? word + word.at(-1) : word.replace(/e$/, '')
    return [word, thirdPerson(word), stem + 'ing', past, participle]
  })
}
function senseEnglish(x, q) {
  if (q.form || q.target || q.choices || q.context || q.m !== 0) return x
  const card = cards[q.k]
  if (card?.type === 'verb') {
    const family = lexicalFamily(card.fr)
    if (family?.some((row) => card.en.includes(row[0])) && family.some((row) => row[0] === x))
      return family[0][0]
  }
  if (!freeTranslation(q) || translationKind(q) !== 'sentence') return x
  const src = norm(q.fr || '').replace(/^j'/, 'je ')
  const start = src.match(/^(je|tu|il|elle|nous|vous|ils|elles|on) (\p{L}+)(?: (\p{L}+))?/u)
  if (!start) return x
  const index = frSubjects.indexOf(start[1].replace(/^elle/, 'il').replace(/^on$/, 'il'))
  const perfect = start[2] === verbs.avoir?.present?.[index]
  const modal =
    ['vouloir', 'devoir', 'pouvoir', 'aller', 'aimer'].some((v) =>
      ['present', 'conditionnel présent'].some((t) => verbs[v]?.[t]?.[index] === start[2]),
    ) && verbSenses.has(start[3])
  const lemma = perfect || modal ? start[3] : start[2]
  if (!lemma) return x

  const readings = modal
    ? [{ lemma }]
    : morphologyIndex()
        .fr.get(lemma)
        ?.filter((t) =>
          perfect
            ? t.tense === 'participle' &&
              verbs[t.lemma]['passé composé']?.[index] === start[2] + ' ' + lemma
            : t.index === index && t.tense !== 'subjonctif présent',
        )
  if (!readings?.length || new Set(readings.map((t) => t.lemma)).size !== 1) return x
  const forms = lexicalFamily(readings[0].lemma)
  if (!forms) return x
  const head = x.match(
    /^(?:i|you|he|she|it|we|they) (?:(?:would like to|want to|wants to|have to|has to|must|can|could|am going to|are going to|is going to|will|would|have|has|had|am|is|are|was|were|did not|do not|does not) )?/,
  )
  if (!head) return x
  const tail = x.slice(head[0].length)
  const col = / (?:has|have|had) $/.test(head[0])
    ? 4
    : / (?:am|are|is|was|were) $/.test(head[0])
      ? 2
      : perfect
        ? 3
        : /^(?:he|she|it) $/.test(head[0])
          ? 1
          : 0
  for (const row of forms) {
    const verb = row[col]
    if (tail === verb || tail.startsWith(verb + ' ')) {
      const rest = tail.slice(verb.length)
      if (!/^ (?:a|an|the|my|your|our|this|that|their|his|her|some|in|at|near|since|on|\d+) /.test(rest))
        return x
      return head[0] + forms[0][col] + rest
    }
  }
  return x
}

const agreement = new Map()
for (const pair of [
  'français française',
  'anglais anglaise',
  'espagnol espagnole',
  'allemand allemande',
  'canadien canadienne',
  'italien italienne',
  'américain américaine',
  'étudiant étudiante',
  'enseignant enseignante',
  'végétarien végétarienne',
  'sûr sûre',
  'certain certaine',
  'heureux heureuse',
  'fier fière',
  'prêt prête',
  'déçu déçue',
  'content contente',
  'surpris surprise',
  'désolé désolée',
  'fatigué fatiguée',
  'ravi ravie',
  'occupé occupée',
  'inquiet inquiète',
  'seul seule',
  'malheureux malheureuse',
  'enchanté enchantée',
  'perdu perdue',
  'convaincu convaincue',
  'intéressé intéressée',
  'pressé pressée',
  'né née',
]) {
  const [m, f] = pair.split(' ')
  agreement.set(f, m)
}
// Derive the regular feminine participle only for an attested être form.
let participleAgreementLoaded = false
function addParticipleAgreement() {
  if (participleAgreementLoaded) return
  participleAgreementLoaded = true
  for (const row of Object.values(verbs)) {
    const m = row['passé composé']?.[0]?.match(/^suis ([\p{L}]+[éiíu])$/u)?.[1]
    if (m) agreement.set(m + 'e', m)
  }
}
function genderOpen(x, q) {
  if (
    !freeTranslation(q) ||
    q.context ||
    translationKind(q) !== 'sentence' ||
    /\b(?:man|boy|woman|girl|male|female|father|mother|daughter|son|husband|wife|brother|sister|sir|madam|mr|mrs|miss|ms)\b/i.test(
      q.prompt,
    )
  )
    return x
  addParticipleAgreement()
  return x.replace(
    /^((?:je suis|tu es) (?:(?:vraiment|très|tellement|assez|déjà|un peu|sincèrement) )?)(\p{L}+)(?=$| (?:de |d'|à |en |pour |que |qu'|ce |hier|ici|chez |au |aux |dans |par |mais ))/u,
    (_, head, word) => head + (agreement.get(word) || word),
  )
}

// Parse a narrow set of clause shapes. Keep unsupported material verbatim.
// Comparing the ordered remainder preserves adjectives, objects and names.
function clause(text, fr) {
  const value = fr ? text.replace(/^j'/, 'je ') : text
  const words = value.split(' ')
  const subject = words[0]
  const personal = fr ? /^(je|tu|il|elle|on|nous|vous|ils|elles)$/ : /^(i|you|he|she|it|we|they)$/
  const negation = words
    .filter((w) =>
      (fr
        ? /^(pas|jamais|aucun|aucune|personne|rien|ni)$/
        : /^(no|not|never|nobody|nothing|neither|cannot|without)$/
      ).test(w),
    )
    .map((w) => (w === 'cannot' ? 'not' : w))
    .join(' ')
  const quantities = value.match(/−?\d+(?:[.,]\d+)?/g)?.join('|') || ''
  const time = words
    .filter((w) => /^(tomorrow|yesterday|today|tonight|hier|demain|maintenant|aujourd'hui)$/.test(w))
    .join(' ')
  if (!personal.test(subject)) return { words, negation, quantities, time }
  const offset = fr && words[1] === 'ne' ? 2 : 1
  const verb = words[offset] || ''
  const modal = !fr && /^(?:will|would|should|may|might|can|could|must|shall)$/.test(verb) ? verb : null
  return { words, subject, verb, modal, negation, quantities, time }
}
function clauseFeedback(ref, x, q) {
  if (!freeTranslation(q) || !x) return ''
  const fr = q.m === 2
  const a = clause(ref, fr),
    b = clause(x, fr)
  if (a.quantities !== b.quantities) return 'Check the number or quantity'
  if (a.negation !== b.negation) return 'Check the negation'
  if (a.time !== b.time) return 'Check when it happens'
  if (a.subject && b.subject && a.subject !== b.subject) {
    if (
      fr &&
      [
        ['tu', 'vous'],
        ['nous', 'on'],
      ].some((pair) => pair.includes(a.subject) && pair.includes(b.subject))
    )
      return 'Check the verb and pronoun together'
    return 'Check who is doing the action'
  }
  if (a.modal && b.modal && a.modal !== b.modal) return 'Check the modal verb'
  if (a.words.length !== b.words.length) return ''
  const differences = a.words.flatMap((w, i) => (w === b.words[i] ? [] : [i]))
  if (
    differences.length === 2 &&
    differences.every((i, j) => a.words[i] === b.words[differences[1 - j]])
  )
    return 'Check the word order'
  if (differences.length !== 1) return ''
  const i = differences[0],
    good = a.words[i],
    given = b.words[i]
  if (isNumberMismatch(good, given, fr)) return 'Check singular and plural'
  const table = morphologyIndex()[fr ? 'fr' : 'en']
  const forms = table.get(good) || [],
    guesses = table.get(given) || []
  const related = forms.flatMap((f) => guesses.filter((g) => f.lemma === g.lemma).map((g) => [f, g]))
  if (related.length) {
    if (related.every(([f, g]) => f.tense !== g.tense)) return 'Check the verb tense or mood'
    return 'Check the verb ending'
  }
  if (
    /^(me|te|lui|leur|les|la|le|him|her|us|them|it|you|nous|vous)$/.test(good) &&
    /^(me|te|lui|leur|les|la|le|him|her|us|them|it|you|nous|vous)$/.test(given)
  )
    return 'Check the object pronoun'
  if (/^(more|less|fewer|older|younger|smaller|larger|bigger|taller|shorter|plus|moins)$/.test(good))
    return 'Check the comparison'
  return ''
}

// Preserve who owns what and the complete noun phrase. Only an explicit
// ownership predicate licenses rephrasing an English possessive.
function ownership(text, source) {
  if (!/(?:appartien(?:t|nent) à|possède(?:nt)? |est à |sont à )/.test(source)) return text
  const a = text.match(/^((?:the|this|that) [a-z]+(?: [a-z]+)?) belongs to ([a-z]+)$/)
  const b = text.match(/^([a-z]+) owns ((?:the|this|that) [a-z]+(?: [a-z]+)?)$/)
  const c = text.match(/^((?:the|this|that) [a-z]+(?: [a-z]+)?) is ([a-z]+)'s$/)
  const owner = b?.[1] || a?.[2] || c?.[2],
    object = b?.[2] || a?.[1] || c?.[1]
  if (
    !owner ||
    /^(i|me|my|you|your|he|she|it|her|him|we|our|us|they|their|them|ours|mine|yours|his|hers)$/.test(
      owner,
    )
  )
    return text
  return object + ' belongs to ' + owner
}

function possessionAndRequests(x, q, source) {
  if (q.m === 2) {
    if (/^we\b/.test(source) && !/\b(?:nous|notre|nos|qui|mais|que)\b/.test(x.replace(/^nous /, '')))
      x = x.replace(/^nous avons /, 'on a ')
    return x
  }
  x = ownership(x, source)
  if (
    /^(?:je peux|puis je|est ce que je peux|pourrais je) /.test(source) &&
    q.fr.includes('?') &&
    !/\b(?:capable|sais)\b/.test(source)
  )
    x = x.replace(
      /^(?:can|may|could) i (?=have |get |use |take |ask |borrow |see |pay |order )/,
      'may i ',
    )
  if (
    /^(?:donne|ferme|ouvre|passe|attends|pourriez|pourrais|pouvez|peux)/.test(source) &&
    source.includes("s'il")
  )
    x = x.replace(/^(?:can|could|would) you (.+) please$/, 'could you $1 please')
  if (/^(?:il y a|il reste) /.test(source)) {
    x = x.replace(/^there are not any /, 'there are no ').replace(/^there is not any /, 'there is no ')
  }
  if (/\b(?:avoir|ai|as|a|avons|avez|ont) (?:pas |de |des |un |une )/.test(source)) {
    x = x
      .replace(/^(i|you|we|they) have not got /, '$1 do not have ')
      .replace(/^(he|she|it) has not got /, '$1 does not have ')
  }
  return x
}

// For an untimed passé composé, the English simple past and present
// perfect can describe the same completed event. Require the same lemma,
// object and subject. Avoid narratives, time anchors and ambiguous forms.
function completedEvent(x, source) {
  const start = source
    .replace(/^j'/, 'je ')
    .match(/^(je|tu|il|elle|on|nous|vous|ils|elles) (ai|as|a|avons|avez|ont) (\p{L}+)(?: |$)/u)
  if (
    /\b(?:hier|depuis|quand|avant|après|puis|alors|enfin|ensuite|déjà|dernier|dernière|matin|soir|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|pendant|fois)\b|\d/.test(
      source,
    )
  )
    return x
  if (!start) {
    // A completed passive question or a reflexive injury, without a date.
    if (/^(?:qu'est ce qui|qui|quoi) a été /.test(source))
      return x.replace(/^(what|who) has been (\w+)$/, '$1 was $2')
    if (
      !/^(?:je me suis|tu t'es|il s'est|elle s'est|nous nous sommes|vous vous êtes|ils se sont|elles se sont) /.test(
        source,
      )
    )
      return x
    return x.replace(
      /^(i|you|we|they|he|she) (have|has) (\w+) ((?:my|your|our|their|his|her) \w+)$/,
      (all, who, aux, pp, object) => {
        if ((aux === 'has') !== /^(he|she)$/.test(who)) return all
        const past =
          Object.values(englishParts).find((forms) => forms.at(-1) === pp)?.[0] ||
          (pp.endsWith('ed') ? pp : null)
        return past ? who + ' ' + past + ' ' + object : all
      },
    )
  }
  const match = x.match(
    /^(i|we|they|you|he|she) (has |have )?([a-z]+)( (?:the|a|an|my|our|your|her|his|this|their|these|that) [a-z]+(?: [a-z]+)?)$/,
  )
  if (
    !match ||
    /\b(?:ago|last|yesterday|then|week|morning|night|time|before|today|year|month)\b/.test(x)
  )
    return x
  const [, subject, aux, word, rest] = match
  if (aux && aux !== (/^(he|she)$/.test(subject) ? 'has ' : 'have ')) return x
  const { fr, en } = morphologyIndex()
  const readings = en.get(word)?.filter((t) => t.tense === (aux ? 'participle' : 'past'))
  if (!readings || readings.length !== 1) return x
  const lemma = readings[0].lemma
  if (
    !fr
      .get(start[3])
      ?.some((t) => t.tense === 'participle' && morphology.translations.get(t.lemma)?.has(lemma))
  )
    return x
  return subject + ' ' + (englishParts[lemma]?.[0] || regularPast(lemma)) + rest
}

function englishClauses(x, source) {
  x = x
    .replace(/\b(i|we|you|he|she|they|it) never (should|could|would|might) have /g, '$1 $2 never have ')
    .replace(/\bwill need to /g, 'will have to ')
    .replace(/^how long (will|did|does|would) (.+) last$/, 'how long $1 $2 take')
    .replace(/^in the absence of (an? |the )/, 'without $1')
    .replace(/\b(a little|a bit) too /g, 'a little too ')
    .replace(/\b(i|we|you|they|he|she|it) ought to /g, '$1 should ')

    .replace(/^how is (this|that|it) (?:spelled|spelt)$/, 'how do you spell $1')
    .replace(/\b(should|could|would) have never /g, '$1 never have ')
  if (/\bil faut\b/.test(source))
    x = x.replace(/\b(i|you|we|they) (?:need to|have to|must) /g, '$1 must ')
  if (/^(?:vous recommandez|vous (?:nous|me) recommandez|recommandez vous) /.test(source))
    x = x.replace(/^(?:would|do) you recommend /, 'do you recommend ')
  if (source.startsWith('je propose de '))
    x = x.replace(/^i suggest (?:we have|having) /, 'i suggest having ')
  return completedEvent(englishVariants(x, source), source)
}

// One common French noun form may have several genders (livre, tour).
// Only infer agreement where the course is unambiguous.
let nounGenders
function genderOf(word) {
  if (!nounGenders) {
    nounGenders = new Map()
    for (const c of Object.values(cards)) {
      if (c.type !== 'noun' || !c.gender || c.plural) continue
      const key = norm(c.fr)
      nounGenders.set(key, nounGenders.has(key) && nounGenders.get(key) !== c.gender ? null : c.gender)
    }
  }
  return nounGenders.get(word)
}
function activeAsPassive(text) {
  const m = text.match(/^((?:le |la |l')\p{L}+) a (\p{L}+) ((le |la |l')(\p{L}+))$/u)
  if (!m) return text
  const [, agent, part, object, article, noun] = m
  const gender = genderOf(noun)
  if (!gender || (article === 'le ' && gender !== 'm') || (article === 'la ' && gender !== 'f'))
    return text
  if (
    !morphologyIndex()
      .fr.get(part)
      ?.some((f) => f.tense === 'participle' && verbs[f.lemma]['passé composé']?.[2] === 'a ' + part)
  )
    return text
  if (!/[éiuûts]$/.test(part) || part === 'été') return text
  const agreed = gender === 'f' ? part.replace(/û$/, 'u') + 'e' : part
  return object + ' a été ' + agreed + ' par ' + agent
}
function personalPossessive(x, source) {
  if (
    !/\byour\b/.test(source) ||
    /\b(yourself|yourselves|plural|formal|informal|both|all)\b/.test(source)
  )
    return x
  // Convert a complete tu clause to vous only if the possessive agrees.
  const m = x.match(/^tu (\p{L}+) ((?:\p{L}+ )?)(ta|ton) (\p{L}+)( .*)?$/u)
  if (!m) return x
  const [, verb, mid, det, noun, tail = ''] = m
  if (
    (mid && !Object.hasOwn(verbs, mid.trim())) ||
    /\b(?:toi|ton|ta|tu|nous|te|tes|vous|votre)\b/.test(tail)
  )
    return x
  const gender = genderOf(noun),
    formal = registerIndex().get('1 ' + verb)
  if (!formal || !gender || noun.startsWith('h')) return x
  if ((gender === 'f' && !/^[aeiouyéèàê]/.test(noun) ? 'ta' : 'ton') !== det) return x
  return 'vous ' + formal + ' ' + mid + 'votre ' + noun + tail
}
function frenchClauses(x, q, source) {
  if (/\bwe\b/.test(source)) {
    x = x.replace(/^(?:nous sommes|on est) (?=à |en |dans |chez |au |aux |sur )/, 'on est ')
    x = x.replace(/ — nous (\p{L}+)( .*)?$/u, (all, v, tail = '') => {
      const form = registerIndex().get('3 ' + v)
      return form && !/(?:nous|notre|nos|que|et|mais)\b/.test(tail) ? ' — on ' + form + tail : all
    })
  }
  if (/\b(?:intend|plan) to\b/.test(source))
    x = x.replace(/^(?:je compte |j'ai l'intention (?:de |d'(?=[aeiouyéèê])))/, 'je compte ')
  if (
    /^(?:i|you) (?:would like|want)|^(?:i'd|you'd) like/.test(source) &&
    !/\b(female|male|woman|man)\b/.test(source)
  )
    x = x.replace(/^(je voudrais|tu voudrais) être (\p{L}+é)e?$/u, (all, who, pp) =>
      morphologyIndex()
        .fr.get(pp)
        ?.some((f) => f.tense === 'participle')
        ? who + ' être ' + pp
        : all,
    )
  if (/^(?:this is|it is|it's) the first time /.test(source))
    x = x.replace(/^((?:il|elle|on) .+) pour la première fois$/, "c'est la première fois qu'$1")
  if (/^(?:as if|it was as if|it looked as if) /.test(source))
    x = x.replace(/^c'était comme si /, 'on aurait dit que ')
  if (/^i (?:couldn't|could not) say /.test(source))
    x = x.replace(/^je ne pourrais pas dire si /, 'je ne saurais dire si ')
  if (source.includes('from the outset')) x = x.replace(/^dès le départ /, "d'emblée ")
  if (/\bnow\b/.test(source)) x = x.replace(/(^| )à présent(?= |$)/g, '$1maintenant')
  if (/^(?:anything|something) else/.test(source)) x = x.replace(/ avec ceci$/, ' avec ça')
  if (source.includes('at least'))
    x = x
      .replace(/^telle est du moins la /, "c'est du moins la ")
      .replace(/^tel est du moins le /, "c'est du moins le ")
  x = personalPossessive(x, source)
  return activeAsPassive(frenchVariants(x, source))
}

// Number variants are feedback only. A singular reference must not
// license a plural response, even for an irregular form.
function isNumberMismatch(a, b, fr) {
  const irregular = fr
    ? { oeil: 'yeux', monsieur: 'messieurs', madame: 'mesdames', travail: 'travaux' }
    : {
        man: 'men',
        woman: 'women',
        child: 'children',
        person: 'people',
        tooth: 'teeth',
        foot: 'feet',
        mouse: 'mice',
        life: 'lives',
        wife: 'wives',
      }
  function pluralOf(word) {
    if (Object.hasOwn(irregular, word)) return irregular[word]
    if (fr) {
      if (/al$/.test(word) && !/^(?:bal|carnaval|festival|récital)$/.test(word))
        return word.slice(0, -2) + 'aux'
      if (/(?:eau|au|eu)$/.test(word)) return word + 'x'
    } else {
      if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + 'ies'
      if (/(s|sh|ch|x|z)$/.test(word)) return word + 'es'
    }
    return word + 's'
  }
  if (
    (fr && (genderOf(a) || genderOf(b))) ||
    (!fr && !morphologyIndex().en.has(a) && !morphologyIndex().en.has(b))
  )
    return pluralOf(a) === b || pluralOf(b) === a
  return false
}

// Only alternate double-object constructions licensed by the verb.
// Requiring an intact noun phrase keeps the recipient attached to the
// same action, without swapping arguments across clause boundaries.
function objectOrder(text) {
  if (text.endsWith(' please') && !text.endsWith(' please please'))
    return objectOrder(text.slice(0, -7)) + ' please'
  return text.replace(
    /\b(give|gives|gave|given|giving|send|sends|sent|sending|show|shows|showed|shown|showing|lend|lends|lent|lending|offer|offers|offered|offering|bring|brings|brought|bringing|hand|hands|handed|handing|pass|passes|passed|passing) (me|you|him|her|us|them) ((?:a|an|the|this|that|these|those|my|your|our|their) (?:[\p{L}]+ ){0,2}[\p{L}]+)$/u,
    (all, verb, to, object) =>
      /\b(?:and|but|or|because|who|that|if|for|to|in|from|with|on|at|of|when|by|he|she|they|yesterday|tomorrow|today|now)\b/.test(
        object.slice(object.indexOf(' ') + 1),
      )
        ? all
        : verb + ' ' + object + ' to ' + to,
  )
}
function englishVariants(text, source) {
  let x = objectOrder(text)
  if (/^(?:ce|cette|ces|les|mes|tes|ses|nos|vos|leurs) /.test(source))
    x = x.replace(
      /^(this|that) pair of (shoes|socks|gloves|trousers|pants|boots|jeans|glasses|scissors) (is|was) /,
      (_, det, noun, be) =>
        (det === 'this' ? 'these' : 'those') + ' ' + noun + (be === 'is' ? ' are ' : ' were '),
    )
  if (/\b(?:gare|garer|garé) (?:ma|ta|sa|notre|votre) voiture\b/.test(source))
    x = x.replace(
      /\b(i|we|you|she|he) (park|parks|parked) (my|our|your|her|his) car(?= |$)/g,
      (all, who, v, det) =>
        ({ i: 'my', we: 'our', you: 'your', she: 'her', he: 'his' })[who] === det ? who + ' ' + v : all,
    )
  if (/\b(?:refaire|recommencer|recommencerais)\b/.test(source))
    x = x.replace(/\bdo (it|that|this) all over again\b/g, 'do $1 again')
  if (source.includes('mérite'))
    x = x.replace(
      /\bis worth (a|an|another) (?=closer look|second look|visit|mention|read)/,
      'deserves $1 ',
    )
  if (source.includes('confiance'))
    x = x.replace(/\b(trust|confidence) (.+?) (have|has|had) placed in /, '$1 $2 $3 put in ')
  if (source.includes('il ne manque plus que'))
    x = x.replace(/^all (?:that is|that's) missing is /, 'all we need now is ')
  if (source.includes('avoir besoin') || source.includes('besoin de'))
    x = x.replace(/^i am in need of /, 'i need ')
  if (/^(?:je|nous|tu|vous|ils?|elles?) (?:ai|avons|as|avez|a|ont) envie de /.test(source))
    x = x.replace(
      /^(i|we|you|they) feel like (going|having|taking|eating|drinking|seeing|doing|playing|visiting|watching|reading|buying|leaving|staying|walking|writing)( |$)/,
      (_, s, v, end) => {
        const root = v.slice(0, -3)
        return s + ' want to ' + root + (['hav', 'tak', 'leav', 'writ'].includes(root) ? 'e' : '') + end
      },
    )
  return x
}
function frenchVariants(x, source) {
  if (/\b(?:expression|phrase|wording)\b/.test(source))
    x = x.replace(/^la formule (française|anglaise|italienne|allemande|espagnole) /, "l'expression $1 ")
  if (/\b(?:wrote|written|sent) to each other\b/.test(source))
    x = x.replace(/^((?:les|ces) lettres qu'(?:ils|elles) se sont) adressées /, '$1 écrites ')
  if (/\bwhy\b/.test(source)) x = x.replace(/^pour quelle raison /, 'pourquoi ')
  if (/(?:\b(?:am|is|are)|'(?:m|s|re)) [a-z]+ing\b/.test(source)) {
    // French progressive and simple present with the same conjugated verb.
    x = x.replace(
      /^(je suis|tu es|il est|elle est|nous sommes|vous êtes|ils sont|elles sont) en train (de |d')(\p{L}+)( .*)?$/u,
      (all, head, prep, verb, rest = '') => {
        const person = head.split(' ')[0]
        const index = frSubjects.indexOf(person.replace(/^elle/, 'il'))
        const form = verbs[verb]?.present?.[index]
        if (
          !form ||
          !/^\p{L}+$/u.test(form) ||
          verb.startsWith('h') ||
          /^[aeiouéèê]/.test(verb) !== (prep === "d'")
        )
          return all
        return frenchSubject(person, form) + rest
      },
    )
  }
  return x
}
