// A free translation can have several full answers. Do not infer that two
// words are interchangeable just because one of their glosses overlaps.
const splitGloss = (text) => text.split(/\s+\/\s+/).filter(Boolean)
const translationKind = (q) => q.item?.kind ?? cards[q.phraseKey]?.type ?? 'sentence'
const freeTranslation = (q) => q.phrase && !q.form && !q.target && !q.choices && (q.m === 0 || q.m === 2)
let parallelCourse
function parallelAnswers(q) {
  if (!q.prompt || q.context || translationKind(q) !== 'sentence') return []
  if (!parallelCourse) {
    parallelCourse = new Map()
    for (const card of Object.values(cards)) {
      if (card.type !== 'sentence' || card.context) continue
      for (const text of card.en) {
        const key = promptKey(text)
        if (!parallelCourse.has(key)) parallelCourse.set(key, new Set())
        parallelCourse.get(key).add(card.fr)
      }
    }
  }
  const group = parallelCourse.get(promptKey(q.prompt))
  // Only join a card to a group containing the actual reference. A changed
  // prompt, contextual hint or reviewed answer must not create a new link.
  return group?.size > 1 && group.has(q.fr) ? [...group] : []
}
function promptKey(text) {
  return text.normalize('NFC').trim().replace(/’/g, "'").replace(/\s+/g, ' ')
}
function translationRefs(q, refs) {
  if (!freeTranslation(q)) return refs
  if (q.m === 0) return [...new Set(refs.flatMap((r) => [r, ...splitGloss(r)]))]
  return [...new Set([...refs, ...parallelAnswers(q)])]
}

// Build pairs by lemma AND tense. An ambiguous surface form is usable only
// when every reading gives the same replacement. No stem guessing.
let registerPairs
function registerIndex() {
  if (registerPairs) return registerPairs
  registerPairs = new Map()
  for (const row of Object.values(verbs)) {
    for (const tense of ['present', 'imparfait', 'futur simple', 'conditionnel présent']) {
      const forms = row[tense]
      if (!Array.isArray(forms)) continue
      for (const [from, to] of [
        [1, 4],
        [4, 1],
        [2, 3],
        [3, 2],
      ]) {
        if (!forms[from] || !forms[to]) continue
        const a = norm(forms[from]),
          b = norm(forms[to])
        if (!/^\p{L}+$/u.test(a) || !/^\p{L}+$/u.test(b)) continue
        const key = from + ' ' + a
        if (!registerPairs.has(key)) registerPairs.set(key, b)
        else if (registerPairs.get(key) !== b) registerPairs.set(key, null)
      }
    }
  }
  return registerPairs
}
function alternateSubject(text, q) {
  if (translationKind(q) !== 'sentence' || q.context || !q.prompt) return
  const source = norm(q.prompt)
  if (
    /\b(?:formal|informal|plural|singular|sir|madam|everyone|all|both|guys|yourself|yourselves)\b/.test(
      source,
    )
  )
    return
  const match = text.match(
    /^((?:(?:où|quand|comment|pourquoi|à quelle heure) )?)(tu|vous|on|nous) (\p{L}+)( .+)?$/u,
  )
  if (!match) return
  const [, prefix, subject, verb, tail = ''] = match
  const you = subject === 'tu' || subject === 'vous'
  if (!(you ? /\byou\b/ : /\bwe\b/).test(source)) return
  // Do not blindly change agreement, possessives or a second clause.
  if (
    /(?:^| )(?:tu|vous|toi|ton|ta|tes|votre|vos|nous|on|et|ou|mais|que|qui|si|quand|parce|madame|monsieur)(?: |$)/.test(
      tail,
    )
  )
    return
  const [i, other] = { tu: [1, 'vous'], vous: [4, 'tu'], on: [2, 'nous'], nous: [3, 'on'] }[subject]
  if (Object.values(verbs['être'] || {}).some((forms) => Array.isArray(forms) && forms[i] === verb))
    return
  const replacement = registerIndex().get(i + ' ' + verb)
  if (replacement) return prefix + other + ' ' + replacement + tail
}

// Canonicalise intact cardinal numbers, including hyphenated spellings.
// Leave French un/une as articles. Never combine arbitrary adjacent digits.
const numberWords = {
  en: 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
    ' ',
  ),
  fr: 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'
    .split(' ')
    .concat(['dix sept', 'dix huit', 'dix neuf']),
}
function cardinal(n, lang) {
  const small = numberWords[lang]
  if (n < 20) return small[n]
  const units = n % 10
  if (lang === 'en')
    return (
      ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'][
        Math.floor(n / 10)
      ] + (units ? ' ' + small[units] : '')
    )
  if (n >= 80) return n === 80 ? 'quatre vingts' : 'quatre vingt ' + small[n - 80]
  const rest = n >= 60 ? n - 60 : units
  return (
    ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante'][Math.floor(n / 10)] +
    (rest ? (rest === 1 || rest === 11 ? ' et ' : ' ') + small[rest] : '')
  )
}
const cardinalPatterns = {}
function numericText(x, lang) {
  if (!cardinalPatterns[lang]) {
    const words = new Map()
    for (let n = 99; n >= 0; n--) if (lang === 'en' || n !== 1) words.set(cardinal(n, lang), String(n))
    const pattern = new RegExp(
      "(?<![\\p{L}\\d'])(" + [...words.keys()].join('|') + ")(?![\\p{L}\\d'])",
      'gu',
    )
    cardinalPatterns[lang] = { words, pattern }
  }
  const { words, pattern } = cardinalPatterns[lang]
  return x.replace(pattern, (word) => words.get(word))
}

function englishGrammar(x, q) {
  // Restrict possession to noun phrases, not "have got to" or past events.
  x = x.replace(/^(why )?cannot (i|we|you|they|he|she|it) /, '$1can $2 not ')
  x = x.replace(
    /^(have|has) (\w+) got (?=a |an |the |any |your |my |some )/,
    (_, aux, who) => (aux === 'has' ? 'does' : 'do') + ' ' + who + ' have ',
  )
  x = x
    .replace(
      /\b(have|has) got (?=a |an |the |my |your |his |her |their |our |some |any |no |[0-9])/g,
      '$1 ',
    )
    .replace(/^there's /, 'there is ')
    .replace(/^here's /, 'here is ')
    .replace(/^(my|your|his|her|our|their) ([a-z]+)'s (?=a |an |the |from |in |at |on )/, '$1 $2 is ')
    .replace(/^((?:i am|you are|we are|they are|he is|she is) \d+) years old$/, '$1')
    .replace(/\b(?:what time|at what time) (do|does|did|will|can|is|are) /g, 'what time $1 ')
    .replace(
      /^((?:what|where|when|why|how|who) )?(do|does|did|can|will|would|should|could|is|are|was|were|has|have) not (i|we|you|they|he|she|it)( |$)/,
      '$1$2 $3 not$4',
    )
  if (translationKind(q) !== 'sentence' && /^(?:se |s'|[a-zéèêà]+(?:er|ir|re)\b)/.test(norm(q.fr || '')))
    x = x.replace(/^to /, '')
  return x
}

// French uses the same present for a general activity and one in progress.
// Verify the French subject and finite form, then change ONLY the matching
// English verb. A second sense of porter, for example, cannot change wear to carry.
let presentIndex
function presentForms() {
  if (presentIndex) return presentIndex
  presentIndex = new Map()
  for (const [key, c] of Object.entries(cards)) {
    if (c.type !== 'verb') continue
    const forms = verbs[c.fr]?.present
    if (!Array.isArray(forms)) continue
    forms.forEach((form, index) => {
      if (!form || !/^\p{L}+$/u.test(form)) return
      const id = persons[index] + ' ' + norm(form)
      if (!presentIndex.has(id)) presentIndex.set(id, [])
      presentIndex.get(id).push(key)
    })
  }
  return presentIndex
}
function presentAlternative(expected, q) {
  if (!q.fr || translationKind(q) !== 'sentence' || q.context || q.fr.includes('?')) return
  const fr = norm(q.fr)
    .replace(/^j'/, 'je ')
    .match(/^(je|tu|il|elle|nous|vous|ils|elles) (\p{L}+)(?: |$)/u)
  if (
    !fr ||
    /\b(?:on (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)s|every|each|always|often|usually|sometimes|never|rarely|now|currently|today|tomorrow|tonight|next|since|still|already|daily|weekly|normally|at the moment|these days|this (?:week|morning|afternoon|evening|year))\b/.test(
      expected,
    )
  )
    return
  const person = fr[1].replace(/^elle/, 'il')
  const keys = presentForms().get(person + ' ' + fr[2])
  if (!keys) return
  const subject = {
    je: 'i',
    tu: 'you',
    il: 'he',
    elle: 'she',
    nous: 'we',
    vous: 'you',
    ils: 'they',
    elles: 'they',
  }[fr[1]]
  const be = subject === 'i' ? 'am' : person === 'il' ? 'is' : 'are'
  for (const key of keys) {
    if (cards[key].en.includes('can')) continue
    const base = { key, verb: cards[key].fr }
    const ing = englishForm({ ...base, person: '', tense: 'participe présent' }).answers
    const simple = englishForm({ ...base, person, tense: 'présent' }).answers
    for (const [i, gloss] of cards[key].en.entries()) {
      if (/^(?:be|have|go|come|leave|think|feel|see|hear|look|taste|smell|fit|weigh)(?: |$)/.test(gloss))
        continue
      const plain = norm(simple[person === 'il' ? 2 * i + Number(subject === 'she') : i] || '')
      const progressive = subject + ' ' + be + ' ' + norm(ing[i])
      if (!plain.startsWith(subject + ' ')) continue
      if (expected.startsWith(progressive + ' ')) return plain + expected.slice(progressive.length)
      // For the reverse direction require evidence of progressive usage in
      // the course, so stative verbs don't automatically gain an -ing form.
      if (expected.startsWith(plain + ' ') && (gloss === 'work' || progressiveEvidence(ing[i])))
        return progressive + expected.slice(plain.length)
    }
  }
}
let observedProgressives
function progressiveEvidence(verb) {
  if (!observedProgressives) {
    observedProgressives = new Set()
    for (const c of Object.values(cards)) {
      if (c.type !== 'sentence') continue
      for (const en of c.en) {
        const match = norm(en).match(
          /^(?:i(?: am|'m)|(?:he|she)(?: is|'s)|(?:we|you|they)(?: are|'re)) ([a-z]+ing)\b/,
        )
        if (match) observedProgressives.add(match[1])
      }
    }
  }
  return observedProgressives.has(verb.split(' ')[0])
}

// Regional terms are anchored on BOTH sides of a translation. Generate
// singular, plural and article variants once, never a global thesaurus.
// An English "lift" can become "elevator" only with French ascenseur.
const regionalNouns = [
  ['devis', 'estimate', 'quote'],
  ['colocation', 'flat', 'apartment'],
  ['prospectus', 'brochure', 'leaflet'],
  ['appartement', 'flat', 'apartment'],
  ['ascenseur', 'lift', 'elevator'],
  ['magasin', 'shop', 'store'],
  ['film', 'film', 'movie'],
  ['vélo', 'bicycle', 'bike'],
  ['téléphone portable', 'mobile phone', 'cell phone', 'cellphone'],
  ['portable', 'mobile phone', 'cell phone', 'cellphone'],
  ['courriel', 'email', 'e mail'],
  ['métro', 'metro', 'subway', 'underground'],
  ['maman', 'mum', 'mom'],
  ['collègue', 'colleague', 'coworker', 'co worker'],
  ['réservation', 'reservation', 'booking'],
  ['addition', 'bill', 'check'],
  ['poubelle', 'bin', 'trash can', 'garbage can'],
  ['pantalon', 'trousers', 'pants'],
  ['taxi', 'taxi', 'cab'],
  ['pharmacie', 'pharmacy', 'drugstore'],
  ['vacances', 'holiday', 'vacation'],
  ['essence', 'petrol', 'gasoline'],
  ['football', 'football', 'soccer'],
  ['foot', 'football', 'soccer'],
  ['trottoir', 'pavement', 'sidewalk'],
  ['camion', 'lorry', 'truck'],
  ['code postal', 'postcode', 'zip code'],
  ['billet', 'banknote', 'bank note'],
  ['médecin', 'doctor', 'physician'],
  ['toilettes', 'toilets', 'restrooms'],
  ['portable', 'laptop', 'laptop computer'],
  ['cinéma', 'cinema', 'movie theater'],
]
const nounPatterns = new Map()
for (const [fr, ...terms] of regionalNouns) {
  for (const plural of [false, true]) {
    if (plural && /^(?:vacances|toilettes|pantalon|foot|football|essence|code postal)$/.test(fr))
      continue
    const french = plural
      ? fr
          .split(' ')
          .map((w) => w + 's')
          .join(' ')
      : fr
    const forms = terms.map((term) =>
      plural ? term + (/(?:ch|sh|s|x)$/.test(term) ? 'es' : 's') : term,
    )
    const article = (word) => (/^(?:[aeio]|underground)/.test(word) ? 'an ' : 'a ') + word
    const variants = plural ? [forms] : [forms, forms.map(article)]
    for (const list of variants) {
      const pattern = new RegExp(
        '(?<!a |an )\\b(?:' + [...list].sort((a, b) => b.length - a.length).join('|') + ')\\b',
        'g',
      )
      if (!nounPatterns.has(french)) nounPatterns.set(french, [])
      nounPatterns.get(french).unshift({ pattern, to: list[0] })
    }
  }
}
function regionalEnglish(x, q) {
  const source = norm(q.fr || cards[q.k]?.fr || '')
    .replace(/\b[ld]'/g, '')
    .split(' ')
  for (let i = 0; i < source.length; i++) {
    for (const fr of [source[i], source[i] + ' ' + source[i + 1]]) {
      for (const { pattern, to } of nounPatterns.get(fr) || []) x = x.replace(pattern, to)
    }
  }
  return x
}
