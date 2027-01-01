const norm = (x) =>
  x
    .toLowerCase()
    .normalize('NFC')
    .replace(/[’‘]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(/(?<!\d)[.,]|[.,](?!\d)|[!?…«»“”"]/g, '')
    .replace(/\s+/gu, ' ')
    .replace(/(^| )-(?=\d)/g, '$1−')
    .replace(/[- ]+/g, ' ')
    .trim()
// English cues constrain the expected rendering when several tenses could fit.
const englishParts = Object.fromEntries(
  `be was been
bear bore borne
begin began begun
bite bit bitten
break broke broken
bring brought
buy bought
catch caught
choose chose chosen
come came come
cost cost
cut cut
do did done
draw drew drawn
drink drank drunk
drive drove driven
eat ate eaten
fall fell fallen
feel felt
find found
flee fled
forbid forbade forbidden
forget forgot forgotten
get got
give gave given
go went gone
grow grew grown
hang hung
have had
hurt hurt
hide hid hidden
keep kept
know knew known
lead led
leave left
lend lent
let let
lie lay lain
lose lost
make made
meet met
pay paid
put put
rise rose risen
ring rang rung
read read
rebuild rebuilt
redo redid redone
reread reread
run ran run
say said
see saw seen
seek sought
sell sold
send sent
show showed shown
sleep slept
sow sowed sown
speak spoke spoken
spend spent
take took taken
teach taught
tell told
think thought
understand understood
upset upset
wake woke woken
wear wore worn
win won
write wrote written`
    .split('\n')
    .map((line) => {
      const [k, ...forms] = line.split(' ')
      return [k, forms]
    }),
)
function englishForm(f) {
  const { person, tense } = f
  const index = persons.indexOf(person)
  const subjects = ['I', 'you', 'he', 'we', 'you', 'they']
  const third = index === 2
  const singular = third || index === 0
  const imp = tense === 'impératif'
  const label = {
    présent: 'simple present',
    imparfait: 'used to + verb',
    'passé composé': 'simple past',
    'passé simple': 'simple past',
    impératif: person === 'nous' ? 'let’s + verb' : 'command',
    'conditionnel de politesse': 'would + verb',
    'conditionnel présent': 'would + verb',
    'conditionnel passé': 'would have + participle',
    'subjonctif présent': 'that + subject + base verb',
    'subjonctif imparfait': 'that + subject + base verb',
    'subjonctif passé': 'that + subject + have + participle',
    'subjonctif plus-que-parfait': 'that + subject + have + participle',
    'futur proche': 'going to + verb',
    'futur simple': 'will + verb',
    'futur antérieur': 'will have + participle',
    'plus-que-parfait': 'past perfect',
    'infinitif passé': 'to have + participle',
    'infinitif présent': 'to + verb',
    'participe présent': '-ing form',
    'past participle': 'past participle',
    'passé antérieur': 'past perfect',
  }[tense]
  const answers = cards[f.key].en.flatMap((gloss) =>
    (third ? ['he', 'she'] : [subjects[index] || '']).map((subject) => {
      const modal = gloss === 'can'
      const [v, ...rest] = (modal ? 'be able to' : gloss).split(' ')
      const be = third ? 'is' : index === 0 ? 'am' : 'are'
      const stem = /^(admit|commit|infer|log|occur|omit|plan|prefer|refer|regret|submit|travel)$/.test(v)
        ? v + v.at(-1)
        : v
      const [past, pp = past] = englishParts[v] || [regularPast(v)]
      const present =
        v === 'be'
          ? be
          : !third
            ? v
            : v === 'have'
              ? 'has'
              : /[^aeiou]y$/.test(v)
                ? v.slice(0, -1) + 'ies'
                : v + (/(ss|sh|ch|x|o|z)$/.test(v) ? 'es' : 's')
      const ing =
        v === 'lie' || v === 'die'
          ? v[0] + 'ying'
          : /^(get|put|run|sit|win|cut|let|forget|upset)$/.test(v)
            ? v + v.at(-1) + 'ing'
            : stem.replace(/([^e])e$/, '$1') + 'ing'
      const part = {
        présent: present,
        imparfait: 'used to ' + v,
        'passé composé': v === 'be' && !singular ? 'were' : past,
        'passé simple': v === 'be' && !singular ? 'were' : past,
        impératif: (person === 'nous' ? 'let’s ' : '') + v,
        'conditionnel de politesse': 'would ' + v,
        'conditionnel présent': 'would ' + v,
        'conditionnel passé': 'would have ' + pp,
        'subjonctif présent': v,
        'subjonctif imparfait': v,
        'subjonctif passé': 'have ' + pp,
        'subjonctif plus-que-parfait': 'have ' + pp,
        'futur proche': be + ' going to ' + v,
        'futur simple': 'will ' + v,
        'futur antérieur': 'will have ' + pp,
        'plus-que-parfait': 'had ' + pp,
        'infinitif passé': 'to have ' + pp,
        'infinitif présent': 'to ' + v,
        'participe présent': ing,
        'past participle': pp,
        'passé antérieur': 'had ' + pp,
      }[tense]
      const reflexive = [
        'myself',
        'yourself',
        subject === 'she' ? 'herself' : 'himself',
        'ourselves',
        'yourselves',
        'themselves',
      ][index]
      return [tense.startsWith('subjonctif') ? 'that' : '', imp ? '' : subject, part, ...rest]
        .filter(Boolean)
        .join(' ')
        .replace(/oneself/g, reflexive || 'oneself')
        .replace(
          /one['’]s /g,
          (['my', 'your', subject === 'she' ? 'her' : 'his', 'our', 'your', 'their'][index] || 'one’s') +
            ' ',
        )
    }),
  )
  if (cards[f.key].en.includes('can') && tense === 'présent') answers.unshift(subjects[index] + ' can')
  if (third && cards[f.key].en.includes('can') && tense === 'présent') answers.push('she can')
  if (person === 'vous')
    for (const a of [...answers])
      if (a.includes('yourselves')) answers.push(a.replace('yourselves', 'yourself'))
  if (f.verb === 'pleuvoir' || f.verb === 'falloir')
    return { label, answers: answers.map((a) => a.replace(/\b(he|she)\b/, 'it')) }
  return { label, answers }
}
// Bounded, local decisions. Reference edits invalidate the cache without mutating a card.
const decisions = new Map()
// Apply paraphrases only to free translations. Keep the rest of each
// sentence (names, objects, numbers and negation) in the comparison.
// Only move subjects when the learner actually used inversion. Without
// the hyphen, "Paul vous appelle" contains an object, not an inverted subject.
function questionOrder(x, raw, allowFreeInversion = false) {
  const wh = /^(?:où|quand|comment|pourquoi|combien|à quelle heure|d'où|quels? \p{L}+|quelles? \p{L}+) /u
  const prefix = x.match(wh)?.[0] || ''
  let clause = x
    .slice(prefix.length)
    .replace(/^est ce que /, '')
    .replace(/^est ce qu'(?=il|elle|on)/, '')
  if (allowFreeInversion && raw && /-(?:il|elle)\b/i.test(raw)) {
    clause = clause.replace(
      /^(le |la |l')(\p{L}+) est (il|elle) (.+)$/u,
      (all, det, noun, pronoun, tail) => {
        const gender = det === 'le ' ? 'm' : det === 'la ' ? 'f' : genderOf(noun)
        return gender === (pronoun === 'il' ? 'm' : 'f') && raw.toLowerCase().includes('est-' + pronoun)
          ? det + noun + ' est ' + tail
          : all
      },
    )
  }
  if (
    allowFreeInversion &&
    raw &&
    /(?:^| )(?:puis|dois|devrais|pourrais|vais|suis|ai|serais|aurais)-je\b/i.test(raw)
  )
    clause = clause.replace(
      /^(puis|dois|devrais|pourrais|vais|suis|ai|serais|aurais) je( |$)/,
      (_, v, end) => (({ puis: 'je peux', ai: "j'ai", aurais: "j'aurais" })[v] || 'je ' + v) + end,
    )
  if (raw?.match(/-(?:t-)?(?:tu|vous|nous|ils?|elles?|on)\b/i)) {
    const inversion =
      /^((?:(?:ne|me|te|se|nous|vous|le|la|les|lui|leur|y|en) |(?:n|m|t|s|l)')*)(\p{L}+) (?:t )?(tu|vous|nous|ils?|elles?|on)( |$)/u
    clause = clause.replace(inversion, (all, objects, verb, person, end) => {
      const liaison = /^(?:il|elle|on)$/.test(person) && /[ae]$/.test(verb)
      const expected = verb + (liaison ? '-t-' : '-') + person
      if (!raw.toLowerCase().includes(expected)) return all
      return person + ' ' + objects + verb + end
    })
  }
  // Keep the entire complement in place when moving the question word.
  if (!prefix && /^(?:tu|vous|il|elle|on|nous|ils|elles) /.test(clause))
    clause = clause.replace(/^(.+) (où|quand|comment|à quelle heure|d'où)$/, '$2 $1')
  return prefix + clause
}
const checkIn =
  /^(?:(?:salut|bonjour|coucou) )?(?:(?:comment )?ça va(?: bien)?|comment (?:tu vas|vous allez)|(?:tu vas|vous allez) bien)$/
function conversational(x, q) {
  const source = norm(q.fr || '')
  const introduction =
    /^(?:(?:Salut|Bonjour),? )?(?:Moi,? )?(?:[Cc][’']est|[Jj]e m[’']appelle|[Jj]e suis) [A-ZÀ-ÖØ-Þ][\p{L}-]+[.!]?$/u.test(
      q.fr || '',
    )
  const greeting = q.fr?.includes('?') && checkIn.test(questionOrder(source, q.fr))
  if (q.m === 0) {
    x = x
      .replace(/^(?:hey|hello)\b/, 'hi')
      .replace(/\bma'am\b/g, 'madam')
      .replace(/^good (?:morning|afternoon|day) (?=madam$|sir$)/, 'hi ')
      .replace(/\bthank you\b/g, 'thanks')
      .replace(/\bthanks (?:very much|a lot)\b/g, 'many thanks')
      .replace(/\bgoodbye\b/g, 'bye')
      .replace(/\balright\b/g, 'all right')
      .replace(/\bokay\b/g, 'ok')
      .replace(/\b(?:what|how) about you$/, 'and you')
      .replace(/^i am (?:doing (?:fine|well)|good|well|fine)(?= thanks|$)/, 'i am fine')
      .replace(
        /^(today|tomorrow|yesterday|tonight|this morning|this evening|last night) ((?:i|you|we|they|she|he) .+)$/,
        '$2 $1',
      )
      .replace(/^please (.+)$/, '$1 please')
      .replace(/^(can|could|would) you please (.+)$/, '$1 you $2 please')
      .replace(/^where's /, 'where is ')
      .replace(/^when's /, 'when is ')
      .replace(/^how's /, 'how is ')
      .replace(/^what's /, 'what is ')
      .replace(/^(?:would you like to|do you want to) /, 'do you want to ')
    if (
      q.fr?.includes('?') &&
      /(?:please|s['’]il (?:te|vous) plaît|pourri(?:ez|ais)|peux|pouvez)/i.test(q.fr)
    )
      x = x.replace(/^(?:could|can) you /, 'can you ')
    if (greeting)
      x = x.replace(
        /^(?:hi )?(?:how are you(?: doing| feeling)?|how is it going|are you (?:doing |feeling )?(?:well|fine|ok|all right|good)|you ok|is everything (?:ok|all right))$/,
        'how are you',
      )
    if (introduction) x = x.replace(/^(?:hi )?(?:my name(?: is|'s)|i am|this is) /, 'i am ')
  } else if (q.m === 2) {
    if (greeting && checkIn.test(x)) x = 'ça va'
    if (introduction)
      x = x.replace(/^(?:(?:salut|bonjour) )?(?:moi )?(?:c'est|je m'appelle|je suis) /, 'je suis ')
    x = x
      .replace(/(^| )cela /g, '$1ça ')
      .replace(
        /^(demain|hier|aujourd'hui|ce soir|ce matin) ((?:je |j'|tu |on |nous |vous |ils? |elles? ).+)$/,
        '$2 $1',
      )
      .replace(/^(s'il (?:te|vous) plaît) (.+)$/, '$2 $1')
      .replace(/^je te remercie$/, 'merci')
      .replace(/^je vous remercie$/, 'merci')
  }
  return x
}
function equivalent(value, q) {
  let x = norm(value)
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, ' ')
  if (q.choices || q.m === 6) return x
  // Dictation accepts alternate spellings of the same word and preserves number.
  if (q.m === 1)
    return x.replace(
      /(?<![\p{L}\p{N}])(?:tee|t)[ \u2010\u2011]shirt(s?)(?![\p{L}\p{N}])/gu,
      'tee shirt$1',
    )
  if (freeTranslation(q) && !q.context && translationKind(q) === 'sentence')
    x = frontedClause(questionSpan(value, q), q)
  if (q.m === 0 || (q.m === 4 && !q.reverse)) {
    if (freeTranslation(q) && !q.context) x = expandAuxiliaries(x)
    x = x
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\b(we|you|they)'re\b/g, '$1 are')
      .replace(/\b(he|she|it)'s got /g, '$1 has got ')
      .replace(/\b(he|she|it)'s\b/g, '$1 is')
      .replace(/\b(i|we|you|they)'ve\b/g, '$1 have')
      .replace(/\b(i|we|you|they|he|she|it)'ll\b/g, '$1 will')
      .replace(/\b(?:can't|can not)\b/g, 'cannot')

      .replace(/\b(let's)\b/g, 'let us')
      .replace(
        /\b(i|you|they|we|he|she|it)'d (?=like|rather|prefer|love|go|be|have|do|take|say|make|want|need|see|work)\b/g,
        '$1 would ',
      )
      .replace(/\b(theatre|metre|litre)\b/g, (s) => s.slice(0, -2) + 'er')
      .replace(/\bgrey\b/g, 'gray')
      .replace(/\bdefence\b/g, 'defense')
      .replace(/\bneighbour/g, 'neighbor')
      .replace(/\bcancelled\b/g, 'canceled')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/n't\b/g, ' not')
      .replace(/\b(col|fav|flav|hon|lab)our/g, '$1or')
      .replace(/\bcentre\b/g, 'center')
      .replace(/\btravell(ed|ing)\b/g, 'travel$1')
      .replace(
        /\b(organ|real|apolog|summar|critic|pedestrian|emphas|recogn|special|minim|maxim|modern|author|priorit)is(e|ed|ing)\b/g,
        '$1iz$2',
      )
    if (cards[q.k]?.gender) x = x.replace(/^(the|an|a) /, '')
    if (cards[q.k]?.type === 'verb') x = x.replace(/^to /, '')
    if (cards[q.k]?.type === 'verb') x = senseEnglish(x, q)
    if (!q.form && !q.target && (q.phrase || cards[q.k]?.type === 'noun')) x = regionalEnglish(x, q)
  }
  if (q.m === 2 && !q.form && q.phrase) {
    if (q.fr?.includes('?') && !(freeTranslation(q) && !q.context && translationKind(q) === 'sentence'))
      x = questionOrder(x, value)
    x = genderOpen(x, q)
  }
  if (!freeTranslation(q) || q.context) return x
  x = numericText(x, q.m === 0 ? 'en' : 'fr')
  if (q.m === 0) x = senseEnglish(englishGrammar(x, q), q)
  return grammarKey(conversational(x, q), q)
}
function closeSpelling(a, b) {
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false
  if (a.length > b.length) return closeSpelling(b, a)
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (
    a.length === b.length &&
    a[i] === b[i + 1] &&
    a[i + 1] === b[i] &&
    a.slice(i + 2) === b.slice(i + 2)
  )
    return true
  return a.slice(i + Number(a.length === b.length)) === b.slice(i + 1)
}
function evaluateAnswer(q, value) {
  const c = cards[q.k],
    refs = translationRefs(q, [...q.answers, ...(q.reviewed || [])])
  if (freeTranslation(q) && !q.context && translationKind(q) === 'sentence') {
    const feedback = quickreject(value, refs, q.m)
    if (feedback)
      return {
        ok: false,
        verdict: 'incorrect',
        quickRejected: true,
        feedback,
        risk: fixedRejection(feedback),
      }
  }
  if (q.m === 1 && c?.gender && q.fr === c.fr) refs.push(withArticle(c))
  if (q.m === 2 && c?.gender) {
    refs.push(withArticle(c), (c.plural ? 'des ' : c.gender === 'f' ? 'une ' : 'un ') + c.fr)
    if (c.originalFr) refs.push(c.originalFr)
  }
  const key = JSON.stringify([
    4,
    translationKind(q),
    q.context,
    !!q.form,
    q.item?.id || q.k || q.id,
    q.phraseKey,
    q.m,
    q.reverse,
    q.form?.answer,
    /[?,—-]/.test(value) ? value.toLowerCase() : null,
    q.prompt,
    q.fr,
    q.hint,
    q.phrase,
    q.choices != null,
    c?.context,
    q.target,
    refs,
    norm(value),
    value.includes('?'),
    /[.!]$/.test(value.trim()),
  ])
  if (decisions.has(key)) return decisions.get(key)
  const sentence = freeTranslation(q) && !q.context && translationKind(q) === 'sentence'
  const x = equivalent(value, q)
  const normalized = refs.map((a) => equivalent(a, q))
  let match =
    x &&
    refs.find((a, i) => {
      const expected = normalized[i]
      if (expected === x) return true
      if (!freeTranslation(q)) return false
      if (alignedActions(expected, x, q)) return true
      return (q.m === 2 ? alternateSubject(expected, q) : presentAlternative(expected, q)) === x
    })
  // A separate pass keeps colloquial forms from masking a stricter grammar match.
  if (!match && x && sentence) {
    const conversationalQuestion = { ...q, everyday: true }
    const alt = equivalent(value, conversationalQuestion)
    if (alt)
      match = refs.find((a) => {
        const ref = equivalent(a, conversationalQuestion)
        return (
          ref === alt || alignedActions(ref, alt, q) || (q.m === 2 && alternateSubject(ref, q) === alt)
        )
      })
  }
  if (!match && x && sentence) {
    const candidate = comparisonForm(value, q)
    match = refs.find((a) => {
      const reference = comparisonForm(a, q)
      return (
        !!reference &&
        (reference === candidate ||
          lexicalMatch(q, reference, candidate) ||
          alignedActions(reference, candidate, q) ||
          parallelSpans(q, reference, candidate) ||
          parallelSpans(q, norm(a), norm(value)) ||
          phrasingMatch(q, a, value) ||
          bilingualPhraseMatch(q, a, value) ||
          discoursePhraseMatch(q, a, value) ||
          contextPhraseMatch(q, a, value) ||
          constructionMatch(q, a, value) ||
          sentenceFrameMatch(q, a, value) ||
          requestSyntax(q, a, value) ||
          composedSpan(q, a, value) ||
          coursePhraseMatch(q, a, value))
      )
    })
  }
  let verdict = 'incorrect',
    reason = ''
  if (match) {
    verdict = norm(value) === norm(q.answers[0]) ? 'correct' : 'valid alternative'
    if (
      q.phrase &&
      [0, 2].includes(q.m) &&
      ((!match.includes('?') &&
        value.includes('?') &&
        !(sentence && requestSyntax(q, match, value)) &&
        !(
          q.m === 0 &&
          /^(je voudrais|j'aimerais|je souhaiterais) /.test(norm(q.fr || '')) &&
          /^(can|could|may) i (get|have) /.test(norm(value))
        )) ||
        (match.includes('?') && /[.!]$/.test(value.trim()) && !value.includes('?')))
    )
      verdict = 'incorrect'
    else if (
      q.target &&
      q.target === 'inversion' &&
      !/-\s*(?:tu|vous|nous|ils?|elles?|on)\b/i.test(value)
    )
      verdict = 'missed target'
  } else if (!q.choices && q.m !== 6) {
    const ref = normalized[0]
    reason = clauseFeedback(ref, x, q)
    if (q.form && [1, 2].includes(q.m) && x === norm(q.form.answer)) verdict = 'missed target'
    else if (reason || ['a', 'à', 'ou', 'où', 'la', 'là', 'sur', 'sûr', 'du', 'dû'].includes(x))
      verdict = 'incorrect'
    else if (normalized.some((a) => closeSpelling(x, a))) verdict = 'minor spelling error'
  }
  const ok = ['correct', 'valid alternative'].includes(verdict)
  const decision = {
    spelling:
      verdict === 'minor spelling error'
        ? refs[normalized.findIndex((a) => closeSpelling(x, a))]
        : undefined,
    verdict,
    ok,
    feedback:
      {
        'minor spelling error': 'Check the spelling',
        'missed target':
          q.target === 'inversion'
            ? 'Use inversion. Put the verb before the subject pronoun.'
            : 'Include the subject and the full verb form.',
        'valid alternative': 'Valid alternative',
      }[verdict] || reason,
  }
  if (sentence && verdict === 'incorrect') {
    const conflict = quickConflict(value, refs, q.m)
    if (conflict) {
      decision.quickRejected = true
      decision.risk = fixedRejection(conflict)
      decision.afterGrading = true
      decision.feedback ||= conflict
    } else {
      const words = courseWordCoverage(value, q.m, q.prompt)
      const reason = words && courseWordLimit(words)
      if (reason) {
        decision.quickRejected = true
        decision.coverage = { ...words, reason }
        decision.risk = fixedRejection(reason)
        decision.feedback ||= 'Check your wording and spelling.'
      } else if (q.prompt && (!course.parts || practiceContentReady())) {
        for (const ref of refs) {
          const risk = translationRisk(q, value, ref, words)
          if (!decision.risk || risk.score < decision.risk.score) decision.risk = risk
          if (!risk.score) break
        }
        if (decision.risk && decision.risk.score >= decision.risk.threshold) {
          decision.quickRejected = true
          decision.afterGrading = true
          decision.feedback ||= decision.risk.reasons.join(' ')
        }
      }
    }
  }
  if (decisions.size >= 1000) decisions.delete(decisions.keys().next().value)
  decisions.set(key, decision)
  return decision
}
