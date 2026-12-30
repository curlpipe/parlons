// An edge needs a word in the source AND its rendering in this reference.
// Never merge synonym sets or use a substituted word as fresh evidence.
let lexicon
function lexicalMatch(q, reference, answer) {
  if (!lexicon) lexicon = new Set(lexicalEdges)
  const fr = q.m === 2
  const source = new Set(
    norm(q.prompt || (!fr && q.fr) || '')
      .replace(/\b[ld]'/g, '')
      .split(' '),
  )
  // Reuse the same dialect mapping in reverse (bike / bicycle, flat / apartment).
  if (fr && q.prompt) for (const word of regionalEnglish(norm(q.prompt), q).split(' ')) source.add(word)
  const forms = morphologyIndex()
  const origin = fr ? forms.en : forms.fr
  const target = fr ? forms.fr : forms.en
  const anchors = new Set(source)
  for (const word of source) for (const form of origin.get(word) || []) anchors.add(form.lemma)
  const tokens = (x) => (fr ? x.replace(/\bl'/g, "l' ") : x).split(' ')
  const a = tokens(reference),
    b = tokens(answer)
  if (a.length !== b.length || source.size > 80) return false
  let changes = 0
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue
    if (++changes > 2) return false
    if (!fr && i + 1 < a.length && /^(a|an)$/.test(a[i]) && /^(a|an)$/.test(b[i])) {
      const article = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a')
      if (
        a[i] === article(a[i + 1]) &&
        b[i] === article(b[i + 1]) &&
        [...source].some((w) => lexicon.has([0, 'n', w, a[i + 1], b[i + 1]].join(' ')))
      ) {
        i++
        continue
      }
    }
    if (fr && i + 1 < a.length) {
      const article = (gender, n) => (/^[aeiouéèêâîôû]/.test(n) ? "l'" : gender === 'm' ? 'le' : 'la')
      let pair = false
      for (const genders of ['mm', 'mf', 'fm', 'ff']) {
        const [g, h] = genders
        if (!(
          (a[i] === article(g, a[i + 1]) && b[i] === article(h, b[i + 1])) ||
          (a[i] === (g === 'm' ? 'un' : 'une') && b[i] === (h === 'm' ? 'un' : 'une'))
        ))
          continue
        pair = [...source].some((word) => lexicon.has([2, genders, word, a[i + 1], b[i + 1]].join(' ')))
        if (pair) break
      }
      if (pair) {
        i++
        continue
      }
    }
    const prev = a[i - 1],
      noun = fr
        ? /^(l'|le|la|un|une|mon|ma|son|sa|ce|cette|votre|notre)$/
        : /^(a|an|the|my|your|our|their|his|her|this|that)$/
    const verb = fr
      ? /^(vais|va|allons|devez|doit|devons|faut|devrait|devrions|peux|peut|pouvez|voudrais|pourrait)$/
      : /^(to|must|should|will|could|can|would)$/
    const adjective = fr ? /^(est|suis|très|trop|assez|semble)$/ : /^(is|am|very|too|quite|seems)$/
    const pos = noun.test(prev)
      ? 'n'
      : verb.test(prev) || (!fr && i === 2 && /^(can|could|would|will|should)$/.test(a[0]))
        ? 'v'
        : adjective.test(prev)
          ? 'a'
          : null
    // Compare conjugated verbs only in the same tense and person.
    if (
      !pos &&
      /^(je|tu|il|elle|on|nous|vous|ils|elles|i|you|he|she|it|we|they|has|have|had|just|ai|a|avons|avez|ont)$/.test(
        prev,
      )
    ) {
      const auxiliary = prev === 'just' ? a[i - 2] : prev
      const perfect = fr
        ? /^(ai|as|a|avons|avez|ont)$/.test(auxiliary)
        : /^(has|have|had)$/.test(auxiliary)
      const same = (target.get(a[i]) || []).some((left) =>
        (target.get(b[i]) || []).some(
          (right) =>
            (left.tense === 'participle') === perfect &&
            (!fr ||
              perfect ||
              left.index === frSubjects.indexOf(prev.replace(/^elle/, 'il').replace(/^on$/, 'il'))) &&
            left.index === right.index &&
            left.tense === right.tense &&
            [...anchors].some((w) => lexicon.has([q.m, 'v', w, left.lemma, right.lemma].join(' '))),
        ),
      )
      if (same) continue
    }
    if (!pos || (!fr && /^(a|an)$/.test(prev) && /^[aeiou]/.test(a[i]) !== /^[aeiou]/.test(b[i])))
      return false
    if (
      ![...(pos === 'v' ? anchors : source)].some((word) =>
        lexicon.has([q.m, pos, word, a[i], b[i]].join(' ')),
      )
    )
      return false
  }
  return changes > 0
}

// French often uses a simple present where English uses "can" with a
// perception verb. Require the original finite verb, not an explicit modal.
function perceptionForm(text, french) {
  const source = norm(french || '')
    .replace(/^j'/, 'je ')
    .replace(/ n'/, ' ne ')
  const start = source.match(/^(je|tu|il|elle|on|nous|vous|ils|elles) (ne )?(\p{L}+)( pas)?(?= |$)/u)
  if (!start) return text
  const person = frSubjects.indexOf(start[1].replace(/^elle/, 'il').replace(/^on$/, 'il'))
  const lemma = ['comprendre', 'entendre', 'voir'].find((v) => verbs[v]?.present?.[person] === start[3])
  if (!lemma) return text
  const base = { comprendre: 'understand', entendre: 'hear', voir: 'see' }[lemma]
  return text.replace(
    /^(i|you|we|they|he|she|it) (can not|can|cannot|can't|do not|does not|don't|doesn't) ([a-z]+)(?= |$)/,
    (original, subject, aux, word) => {
      const third = /^(he|she|it)$/.test(subject)
      if (/^do/.test(aux) && aux.startsWith('does') !== third) return original
      if (word !== base && !(base === 'understand' && word === 'get' && aux !== 'can')) return original
      if (aux === 'can') return subject + ' ' + (third ? thirdPerson(base) : base)
      return subject + (third ? ' does not ' : ' do not ') + base
    },
  )
}

// Only compare a phrase in the sense supplied by the opposite language.
// Work on whole spans, retaining any object, qualifier or negation outside it.
function englishSpans(x, source) {
  if (source.includes(' — ')) x = x.replace(/ [—–] /g, ' ')
  if (source.includes('arobase')) x = x.replace(/\bemail address\b/g, 'address')
  if (source.includes('chez ') && !/\b(?:and|when|but|that|if)\b/.test(x))
    x = x.replace(/^at home (.+)$/, '$1 at home')
  if (source.includes(' de ') || source.includes(" d'"))
    x = x.replace(
      /\bthe (mother|father|sister|brother|son|daughter|friend|wife|husband|name|address|owner|birthday|office|house) of (my|your|his|her|our|their) ([a-z]+)\b/g,
      "$2 $3's $1",
    )
  if (/\bbrune\b/.test(source))
    x = x.replace(/\b(she is (?:[a-z]+ and )?)a brunette\b/, (_, head) =>
      head === 'she is ' ? 'she has brown hair' : head + 'has brown hair',
    )
  if (source.includes('un peu')) x = x.replace(/\ba small amount of\b/g, 'a little')
  if (/\b(?:as|avez|ont|avons) (?:des|du|de la) /.test(source))
    x = x
      .replace(/^have (you|they|we) (?:any )?/, 'do $1 have ')
      .replace(/^do (you|they|we) have any /, 'do $1 have ')
  if (source.includes('par carte')) x = x.replace(/\bpay with (?:a )?card\b/g, 'pay by card')
  if (source.includes('aussi'))
    x = x.replace(/\byou are (?:also )?from (.+?) (?:too|as well)$/, 'are you from $1 too')
  if (source.includes('alors raconte')) x = x.replace(/^so tell me /, 'go on tell me ')
  if (source.includes('quartier'))
    x = x.replace(/\b(old|new) (?:neighbou?rhood|district)\b/g, '$1 part of town')
  if (source.includes('invit') && !/\bchez\b/.test(source))
    x = x.replace(/\binvited (me|you|us|them|him|her) over$/, 'invited $1')
  if (source.includes('frigo') || source.includes('réfrigérateur'))
    x = x.replace(/\bfridge\b/g, 'refrigerator')
  if (source.includes('télévis')) x = x.replace(/\btv\b/g, 'television')
  if (source.includes('couloir')) x = x.replace(/\bhallway\b/g, 'corridor')
  if (source.includes('emploi')) x = x.replace(/\b(looking|searching) for work$/, '$1 for a job')
  if (source.includes('payer')) x = x.replace(/\bto make a payment$/, 'to pay')
  if (source.includes('témoigner')) x = x.replace(/\bgive evidence\b/g, 'testify')
  if (source.includes('louer'))
    x = x.replace(/\bhire (a|the|my|your) (car|van|bike|bicycle)\b/g, 'rent $1 $2')
  if (source.includes('partir')) x = x.replace(/\bready to go$/, 'ready to leave')
  return x
}

function frenchSpans(x, source) {
  if (/\bhelp\b/.test(source)) x = x.replace(/\bdemander un coup de main\b/g, "demander de l'aide")
  if (/\b(?:return|come back)\b/.test(source)) x = x.replace(/\bêtre de retour\b/g, 'revenir')
  if (/\b(?:try again|retry)\b/.test(source))
    x = x.replace(/\bessayer (?:de nouveau|à nouveau|encore une fois)\b/g, 'réessayer')
  if (/\b(?:postpone|put off)\b/.test(source))
    x = x.replace(/\bremettre ((?:le|la|les|un|une) \p{L}+) à plus tard\b/gu, 'reporter $1')
  if (/\b(?:discuss|talk about)\b/.test(source)) x = x.replace(/\ben parler\b/g, 'en discuter')
  if (/\b(?:must|have to|need to)\b/.test(source) && /\bwe\b/.test(source))
    x = x.replace(/^(je pense que |maintenant )?il faut /, '$1on doit ')
  if (/\bimpossible\b/.test(source)) x = x.replace(/ce n'est pas possible/g, "c'est impossible")
  if (/\b(?:bus|autobus)\b/.test(source)) x = x.replace(/arrêt d'autobus/g, 'arrêt de bus')
  if (/\breceipt\b/.test(source)) x = x.replace(/\bticket de caisse\b/g, 'reçu')
  if (/\bphoto(?:graph)?\b/.test(source)) x = x.replace(/\bphotographie\b/g, 'photo')
  if (/\bbook\b/.test(source)) x = x.replace(/\bcet ouvrage\b/g, 'ce livre')
  if (/\b(?:refuse|decline)\b/.test(source))
    x = x.replace(/\bdécliné (?:la |l')/g, (m) => m.replace('décliné', 'refusé'))
  return x
}

// Interpret a polite request as a speech act only if the source supports
// that reading. In particular, ability, past hypotheticals and predictions
// are not interchangeable. Retain the complete action and its arguments.
function requestForm(text, source) {
  const ask =
    /\b(?:pouvez|pourriez|peux|pourrais|voudriez|voudrais|veux|voulez|serait il possible|possible de|plaît|plait)\b/.test(
      source,
    )
  if (!ask || /\b(?:si|quand|autrefois|hier|enfant|capable|savait|savais|sauriez)\b/.test(source))
    return text
  const please = text.replace(/^please /, '').replace(/ please$/, '')
  const offer =
    /^(?:(where|when|how|what|how many|which) )?(?:do you (?:want|wish)|would you (?:like|prefer)) (.+)$/
  const invitation = please.match(offer)
  if (invitation && /\b(?:veux|voulez|désirez|voudriez|souhaitez|préfères|préférez)\b/.test(source))
    return (invitation[1] ? invitation[1] + ' ' : '') + 'do you want ' + invitation[2]
  const request = please.match(
    /^(?:can you|could you|would you be able to|would you|are you able to|would it be possible for you to|is it possible for you to) (?:possibly )?(.+)$/,
  )
  if (
    request &&
    !/^(?:have been|have had|like|prefer|want|not|mind|rather|ever|still|already|happen)\b/.test(
      request[1],
    )
  )
    return 'could you ' + request[1]
  const mind = please.match(/^would you mind ([a-z]+ing)( .*)?$/)
  if (mind) {
    const root = mind[1].slice(0, -3)
    const bases = [root, root + 'e', root.replace(/([bglmnprst])\1$/, '$1')]
    const base = bases.find((w) => morphologyIndex().base.has(w))
    if (base) return 'could you ' + base + (mind[2] || '')
  }
  return please
}

function englishStructure(x, source, q) {
  if (q.fr?.includes('?')) {
    x = requestForm(x, source)
    if (/\b(?:avez|as|ont|avons)\b/.test(source))
      x = x.replace(
        /^have (you|they|we) (?:got )?(?=an? |any(?:thing)?\b|some |the |this |that |your |our |my )/,
        'do $1 have ',
      )
  }
  // A first-person order for an item can also be a polite question.
  if (/^(?:je voudrais|j'aimerais|je souhaiterais) /.test(source)) {
    x = x.replace(
      /^(?:i would like|i'd like|may i have|can i have|could i have|could i get|i will have|i'll have) (?=(?:a |an |some |the |one |two |three |four |five |six |seven |eight |nine |ten |\d))/,
      'i would like ',
    )
  }
  if (/\b(?:pense|crois|estime|avis|selon|sens|semble|trouve)\b/.test(source)) {
    x = x
      .replace(
        /^(?:as i see it|to my mind|in my (?:opinion|view)|i (?:reckon|think|believe|feel)(?: that)?)(?= |$)/,
        'i think',
      )
      .replace(/\bi (?:reckon|believe)(?= (?:you|he|she|they|we|it|that|this|the|i)\b)/g, 'i think')
  }
  return x
    .replace(/\b(i|you|we|they)(?:'ve| have) got to /g, '$1 have to ')
    .replace(
      /\bthere(?:'s| is) no (?!(?:one|longer|more|less|way|doubt|need|point|such|other|reason)\b)/g,
      'there is not any ',
    )
    .replace(/\bthere (?:isn't|is not) any /g, 'there is not any ')
    .replace(/\bthere (?:aren't|are not) any /g, 'there are no ')
    .replace(
      /\b(think|believe|hope|suppose|admit|suspect|reckon|say|said|know|knew|realise|realize|notice|feel|felt|suggest|argue|show|shows|suggests|explain|explains|seems|appears|afraid|sure|aware|confident) that (?=(?:i|we|you|he|she|it|they|there|this|these|those|the|our|my|your|their|her|his)\b)/g,
      '$1 ',
    )
}

function frenchStructure(x, source) {
  if (/\b(?:would like|like to|want|wish|i'd like)\b/.test(source))
    x = x.replace(/^(?:je souhaiterais|je voudrais|j'aimerais) (?!mieux )/, 'je voudrais ')
  if (/\b(?:think|believe|reckon|opinion|view)\b/.test(source))
    x = x.replace(/^(?:je pense|je crois|j'estime) (?:que |qu')/, 'je pense que ')
  return x
}

// Compare sentence structure before reducing the remaining lexical differences.
// Keep optional discourse markers and time modifiers, but allow them to move.
function comparisonForm(value, q) {
  let x = norm(value)
  const fr = q.m === 2
  if (fr) {
    x = x
      .replace(/^(?:à mon avis|selon moi|à mon sens|pour moi) /, 'je pense que ')
      .replace(/^je crois qu(e |')/, 'je pense qu$1')
      .replace(/qu'(on|ils?|elles?) /g, 'que $1 ')
      .replace(
        /\bnous (devrions|devons|allons) /g,
        (_, v) => 'on ' + { devrions: 'devrait', devons: 'doit', allons: 'va' }[v] + ' ',
      )
      .replace(/^(?:je voudrais|j'aimerais) /, 'je voudrais ')
      .replace(/s'il te plaît/g, "s'il vous plaît")
      .replace(/si c'est possible/g, 'si possible')
      .replace(
        /(^| )(hier|demain) dans la (matinée|soirée)(?= |$)/g,
        (_, space, day, part) => space + day + (part === 'matinée' ? ' matin' : ' soir'),
      )
    if (/^we (?:must|have to|need to) /.test(norm(q.prompt || '')))
      x = x.replace(/^(maintenant )?il faut /, '$1on doit ')
    if (q.fr?.includes('?')) {
      if (/-(?:tu|vous)\b/i.test(value))
        x = x.replace(
          /^(quand |comment |pourquoi |où |à quelle heure )?(\p{L}+) (tu|vous)(?= |$)/u,
          (raw, prefix = '', verb, who) =>
            registerIndex().has((who === 'tu' ? '1 ' : '4 ') + verb) ? prefix + who + ' ' + verb : raw,
        )
      x = x
        .replace(/^où (?:est ce que )?se trouve /, 'où est ')

        .replace(/^c'est où /, 'où est ')
        .replace(/^(.+) (?:c'est où|où est ce que c'est)$/, 'où est $1')
        .replace(
          /^(pourquoi |quand |comment |où )?(?:est ce que )?(?:avez vous|as tu|vous avez|tu as) /,
          (_, w) => (w || '') + 'vous avez ',
        )
        .replace(
          /^(pourquoi |quand |comment |où )?(?:est ce que )?(?:pouvez vous|peux tu|vous pouvez|tu peux) /,
          (_, w) => (w || '') + 'vous pouvez ',
        )
    }
  } else {
    x = perceptionForm(expandAuxiliaries(x), q.fr)
      .replace(/\b(we|they|you|i)'ve /g, '$1 have ')
      .replace(/\b(we|they|you)'re /g, '$1 are ')
      .replace(/\baren't /g, 'are not ')
      .replace(/\bit's /g, 'it is ')
      .replace(/\b(we|they|i|you|he|she)'ll /g, '$1 will ')
      .replace(/^(.+) even if (it is [a-z]+)$/, 'even if $2 $1')
      .replace(/\b(he|she|it)'s just (?=\w+(?:ed|en)\b|bought\b|got\b|gone\b|seen\b)/g, '$1 has just ')
      .replace(
        /\b(he|she|it) (?:has )?just (?=\w+(?:ed|en)\b|bought\b|got\b|gone\b|seen\b)/g,
        '$1 just ',
      )

      .replace(/\b(have |has |had )?made the decision to /g, '$1decided to ')
      .replace(/^(i|you|we|they) have decided to /, '$1 decided to ')
      .replace(/^(in my view|in my opinion) /, 'i think ')
      .replace(/^(can you|could you|are you able to) /, 'can you ')
      .replace(/\bnot ready to (.+) yet$/, 'not yet ready to $1')
      .replace(/if (?:it is |it's )possible/g, 'if possible')
    if (/^il faut /.test(norm(q.fr || '')))
      x = x.replace(
        /^(?:we (?:must |need to |have to |have got to )|it is necessary to |it's necessary to )/,
        'we must ',
      )
  }
  // A time expression cannot float across a second clause.
  const movable = /\b(?:and|but|that|because|mais|et|que|when|quand)\b/.test(x)
    ? []
    : fr
      ? [
          "s'il vous plaît",
          'si possible',
          'demain matin',
          'hier matin',
          'demain soir',
          'hier soir',
          'maintenant',
          "aujourd'hui",
          'demain',
          'hier',
        ]
      : ['if possible', 'today', 'tomorrow', 'yesterday', 'now']
  for (const part of movable) if (x.endsWith(' ' + part)) x = part + ' ' + x.slice(0, -part.length - 1)
  const source = norm((fr ? q.prompt : q.fr) || '')
  x = fr
    ? frenchSpans(frenchStructure(x, source), source)
    : englishSpans(englishStructure(x, source, q), source)
  if (fr && q.fr?.includes('?') && /^(?:quand |pourquoi |où |à quelle heure |comment )?tu /.test(x))
    x = alternateSubject(x, q) || x
  return equivalent(x + (value.includes('?') ? '?' : ''), q)
}

// Match alternatives directly against shared bilingual evidence. Comparing
// spans avoids choosing one canonical term when several entries have the
// same cue. A successful substitution never becomes a cue for another.
function parallelSpans(q, reference, candidate) {
  if (!reference || !candidate || reference === candidate) return false
  const lang = q.m === 2 ? 1 : 0
  const source = norm(q.prompt || (!lang && q.fr) || '')
  const simple = source.replace(/\b[ldj]'|\bqu'/g, '')
  const anchors = new Set([...source.split(' '), ...simple.split(' ')])
  const left = reference.split(' '),
    right = candidate.split(' ')
  if (anchors.size > 90 || left.length > 90 || right.length > 90) return false
  // Source-side inflections may license a meaning, never an inflection
  // of the answer. Only add unambiguous lemmas as isolated cues.
  let src = ' ' + source + ' — ' + simple + ' '
  const forms = lang ? morphologyIndex().en : morphologyIndex().fr
  for (const word of simple.split(' ')) {
    if (word.length < 4) continue
    const readings = forms.get(word)
    if (!readings?.length || readings.some((f) => f.lemma !== readings[0].lemma)) continue
    const lemma = readings[0].lemma
    if (!anchors.has(lemma)) {
      anchors.add(lemma)
      src += '— ' + lemma + ' '
    }
  }
  const byStart = new Map()
  for (const word of anchors) {
    for (const table of [senseIndex()[lang], senseIndex(true)[lang], senseIndex(false, true)[lang]]) {
      for (const { cue, terms } of table.get(word) || []) {
        if (!src.includes(' ' + cue + ' ')) continue
        for (const a of terms) {
          if (!reference.includes(a)) continue
          const key = a.split(' ')[0]
          if (!byStart.has(key)) byStart.set(key, [])
          byStart.get(key).push([a.split(' '), terms])
        }
      }
    }
  }
  const matches = (words, i, part) => part.every((w, n) => words[i + n] === w)
  const memo = new Map()
  function step(i, j, changes) {
    if (i === left.length || j === right.length) return i === left.length && j === right.length
    const key = i + ':' + j + ':' + changes
    if (memo.has(key)) return memo.get(key)
    if (left[i] === right[j] && step(i + 1, j + 1, changes)) return true
    if (changes < 2) {
      for (const [a, terms] of byStart.get(left[i]) || []) {
        if (!matches(left, i, a)) continue
        for (const t of terms) {
          const b = t.split(' ')
          if (!matches(right, j, b) || t === a.join(' ')) continue
          if (
            lang &&
            /^(un|une|le|la|mon|ma|ton|ta|son|sa|ce|cet|cette)$/.test(left[i - 1]) &&
            genderOf(a[0]) !== genderOf(b[0])
          )
            continue
          if (!lang && /^(a|an)$/.test(left[i - 1]) && /^[aeiou]/.test(a[0]) !== /^[aeiou]/.test(b[0]))
            continue
          if (step(i + a.length, j + b.length, changes + 1)) return true
          // One licensed phrase change can coexist with a verb inflection.
          if (
            !changes &&
            !lang &&
            alignedActions(
              reference,
              [...right.slice(0, j), ...a, ...right.slice(j + b.length)].join(' '),
              q,
            )
          )
            return true
        }
      }
    }
    memo.set(key, false)
    return false
  }
  if (step(0, 0, 0)) return true
  // When the verb comes first, compare the licensed phrase at the end.
  if (!lang)
    for (let j = Math.max(1, right.length - 8); j < right.length; j++) {
      for (const pairs of byStart.values())
        for (const [a, terms] of pairs) {
          if (!reference.endsWith(' ' + a.join(' '))) continue
          const t = right.slice(j).join(' ')
          if (
            t !== a.join(' ') &&
            terms.includes(t) &&
            !['a', 'an'].includes(right[j - 1]) &&
            alignedActions(reference, [...right.slice(0, j), ...a].join(' '), q)
          )
            return true
        }
    }
  return false
}
