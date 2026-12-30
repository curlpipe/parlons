// Free translations only. Keep punctuation until the boundary of each
// question is known, so an inversion cannot move across a second clause.
function questionSpan(value, q) {
  value = reverseFronting(value, q)
  const text = norm(value)
  if (q.m === 0)
    return text
      .replace(
        /\b(he|she|it)'s (\w+) (?=his |her |my |your |our |their |the |a |an )/g,
        (all, who, v) =>
          morphologyIndex().participles.has(v) ||
          Object.values(englishParts).some((row) => row.at(-1) === v)
            ? who + ' has ' + v + ' '
            : all,
      )
      .replace(/\b([a-z]+)'s been /g, '$1 has been ')
      .replace(/\b([a-z]+)'s (right|wrong|ready|here|there)(?= |$)/g, '$1 is $2')
      .replace(/\b(he|she|it)'s (left|arrived|gone|come|returned)(?= |$)/g, '$1 has $2')
      .replace(/^(excuse me |sorry )?have (you|we|they) got /, '$1do $2 have ')
  if (!q.fr?.includes('?')) return text
  const parts = value.split(/([?—])/)
  return norm(
    parts
      .map((part, i) => {
        if (parts.length > 1 && parts[i + 1] !== '?') return part
        const prefix =
          part.match(
            /^\s*((?:bon|excusez[- ]moi|pardon|bonjour|s'il vous plaît|sans [^,?]+),\s*)/i,
          )?.[0] || ''
        const raw = part.slice(prefix.length)
        let body = norm(raw).replace(/^qu'est ce (que |qu')/, 'que ')
        const head =
          body.match(
            /^(en quelle langue |dans quelle mesure |sur quoi |à quelle heure |que |combien de (?:temps|jours|personnes|nuits) |quell?e? \p{L}+ (?:de |d')\p{L}+ )/u,
          )?.[0] || ''
        body = questionOrder(body.slice(head.length), raw, true)
        body = body.replace(
          /^(ce |ces |cette |le |les |la |l')(\p{L}+(?: (?:de |d')\p{L}+)?) (?:vous |nous )?(\p{L}+) (?:t )?(ils?|elles?)( |$)/u,
          (all, det, noun, v, pro, end) => {
            const plural = det === 'les ' || det === 'ces '
            const gender = genderOf(noun.split(' ')[0].replace(plural ? /s$/ : /$/, ''))
            const expected = plural
              ? gender === 'f'
                ? 'elles'
                : 'ils'
              : det === 'la ' || det === 'cette ' || gender === 'f'
                ? 'elle'
                : 'il'
            const liaison = !plural && /[ae]$/.test(v) ? '-t-' : '-'
            if (pro !== expected || !raw.toLowerCase().includes(v + liaison + pro)) return all
            return all.slice(0, all.lastIndexOf(v + ' ') + v.length) + end
          },
        )
        return prefix + head + body
      })
      .join(' '),
  )
}

// Normalise units only inside a complete time, percentage or date.
function measurements(x, fr) {
  x = unitForms(x, fr)
  x = x
    .replace(/\b(?:1 hundred|(?<!pour )cent)(?= |$)/g, (w) =>
      w === (fr ? 'cent' : '1 hundred') ? '100' : w,
    )
    .replace(
      /(\d+)(?: (point|virgule) (\d)|[.,](\d+))? *(%|pour cent|per cent|percent)(?= |$)/g,
      (all, n, sep, d, fraction, unit) => {
        if (
          (sep && sep !== (fr ? 'virgule' : 'point')) ||
          (unit !== '%' && (unit === 'pour cent') !== fr)
        )
          return all
        return n + (fraction || d ? '.' + (fraction || d) : '') + '%'
      },
    )
  if (fr)
    return x
      .replace(/\bhuitante\b/g, '80')
      .replace(/\b(\d+|une) heures? (?:de l'après midi|du soir|du matin)\b/g, (all, h) => {
        if (!all.startsWith(h + (h === 'une' || h === '1' ? ' heure ' : ' heures '))) return all
        const n = h === 'une' ? 1 : +h
        return n >= 1 && n <= 12 ? (n % 12) + (all.endsWith('matin') ? 0 : 12) + ' heures' : all
      })
      .replace(/^il est (une heure|\d+ heures) moins (\d+)$/, (all, h, m) => {
        const hour = h === 'une heure' ? 1 : parseInt(h)
        if (hour < 1 || hour > 12 || +m < 1 || +m > 30) return all
        const previous = hour === 1 ? 12 : hour - 1
        return 'il est ' + (previous === 1 ? 'une heure' : previous + ' heures') + ' ' + (60 - m)
      })
  x = x.replace(/\ba hundred(?= |$)/g, '100')
  const month = 'january|february|march|april|may|june|july|august|september|october|november|december'
  return x
    .replace(new RegExp('\\b(' + month + ') (\\d{1,2}(?:st|nd|rd|th)?)\\b', 'g'), '$2 $1')
    .replace(/^it is (\d+) (to|past) (\d+)$/, (all, m, side, h) => {
      if (+m < 1 || +m > 30 || +h > 12 || +h < 1) return all
      return (
        'it is ' +
        (side === 'to' ? h - 1 || 12 : h) +
        ':' +
        String(side === 'to' ? 60 - m : m).padStart(2, '0')
      )
    })
}
function questionFrames(x, source) {
  return x
    .replace(/^est ce possible /, "c'est possible ")
    .replace(
      /^((?:ça|cela|on|il|elle|tu|vous|nous) \p{L}+) combien de temps( |$)/u,
      'combien de temps $1$2',
    )
    .replace(/^((?:tu|vous|ils|elles|nous|on) \p{L}+) (quell?e? \p{L}+ (?:de |d')\p{L}+)$/u, '$2 $1')
    .replace(/^((?:un|une|le|la|ce|cette) \p{L}+) coûte combien( |$)/u, 'combien coûte $1$2')
    .replace(/^pour combien de /, 'combien de ')
    .replace(/^c'est combien pour /, 'cela coûte combien pour ')
    .replace(
      /^à quelle heure (ferme|ouvre|commence|finit|arrive|part) ((?:le |la |l').+)$/,
      'à quelle heure $2 $1',
    )
    .replace(
      /^(où |quand |comment )?(vous souhaitez|tu souhaites) (?=(?:vous |te )?\p{L}+(?:er|ir|re)\b)/u,
      (all, p, s) =>
        /\bwould you like\b/.test(source)
          ? (p || '') + (s.startsWith('tu') ? 'tu veux ' : 'vous voulez ')
          : all,
    )
}

// A fronted modifier or conditional may occur at either end. Require
// exact clause boundaries, including the comma in the fronted version.
function reverseFronting(value, q) {
  const ref = norm(q.m === 2 ? q.fr : q.answers[0])
  if (!value.includes(',') || /[;:?!—]|\.\s/.test(value)) return value
  const parts = value.split(/,\s+/).map(norm)
  if (
    parts.length === 2 &&
    parts.every((s) => s.includes(' ')) &&
    /^(?:si |quand |après avoir |avant de |lorsque |if |when |after |before |although |even if |unless )/.test(
      parts[0],
    ) &&
    ref === parts[1] + ' ' + parts[0]
  )
    return ref
  return value
}

// Reconstruct the passive only for a verified finite transitive verb.
// Both noun phrases must survive in their original semantic roles.
function simplePassive(x, fr, source) {
  if (fr) {
    return x.replace(
      /^((le |la |les |l')\p{L}+) (\p{L}+) ((le |la |les |l')(\p{L}+))$/u,
      (all, agent, det, v, obj, article, noun) => {
        const readings = morphologyIndex()
          .fr.get(v)
          ?.filter((r) => r.tense === 'present' && r.index === (det === 'les ' ? 5 : 2))
        if (readings?.length !== 1) return all
        const verb = verbs[readings[0].lemma],
          pp = verb['past participle']
        if (!pp || verb['passé composé']?.[2] !== 'a ' + pp || !/[éiuûts]$/.test(pp)) return all
        const plural = article === 'les ',
          gender = (plural && genderOf(noun.replace(/s$/, ''))) || genderOf(noun)
        if (!gender || (article === 'la ' && gender !== 'f') || (article === 'le ' && gender !== 'm'))
          return all
        const agreed = gender === 'f' ? pp.replace(/û$/, 'u') + 'e' : pp
        return (
          obj +
          (plural ? ' sont ' : ' est ') +
          agreed +
          (plural && !/[sx]$/.test(agreed) ? 's' : '') +
          ' par ' +
          agent
        )
      },
    )
  }
  if (!/ (?:est|sont) \p{L}+ par /u.test(source)) return x
  return x.replace(/^((?:the )?[a-z]+) ([a-z]+) (the ([a-z]+))$/, (all, agent, v, obj, noun) => {
    const third = !agent.endsWith('s')
    const forms = morphologyIndex()
      .en.get(v)
      ?.filter((f) => f.tense === 'present' && (f.index === 2) === third)
    if (forms?.length !== 1) return all
    const lemma = forms[0].lemma
    const pp = englishParts[lemma]?.[1] || englishParts[lemma]?.[0] || regularPast(lemma)
    return obj + (noun.endsWith('s') ? ' are ' : ' is ') + pp + ' by ' + agent
  })
}

function frenchPredicates(x, source, q) {
  x = nominalVariant(compoundPredicate(x, source), source)
  x = familiarFrench(frenchComplements(simplePassive(x, true, source), source), source, q)
  // Rebuild each reflexive using its own paradigm, including elision.
  if (/\b(?:must|have to|need to|should|ought to)\b/.test(source)) {
    x = x.replace(
      /^(je|tu|il|elle|on|nous|vous|ils|elles) (\p{L}+) ((?:me |te |se |nous |vous |[mst]')(\p{L}+))(?= |$)/u,
      (all, p, modal, inf, stem) => {
        const i = frSubjects.indexOf(p.replace(/^elle/, 'il').replace(/^on$/, 'il'))
        const row = verbs[(/^[aeioué]/.test(stem) ? "s'" : 'se ') + stem]
        if (!row) return all
        const advice = /\b(?:should|ought to)\b/.test(source)
        if (verbs.devoir[advice ? 'conditionnel présent' : 'present'][i] !== modal) return all
        const f = row['subjonctif présent']?.[i]
        const clitic = f?.match(/^(?:me |te |se |nous |vous |[mst]')/)?.[0]
        if (!clitic || inf !== clitic + stem) return all
        return (
          (advice ? 'il faudrait ' : 'il faut ') +
          (/^(il|elle|on)/.test(p) ? "qu'" : 'que ') +
          p +
          ' ' +
          f
        )
      },
    )
  }
  if (/\bwe\b/.test(source)) {
    x = x
      .replace(/^nous nous sommes (?=\p{L}+(?:és|ées|is|ies|us|ues)(?: |$))/u, "on s'est ")
      .replace(
        /^nous (pourrions|pouvons|devons|devrions|allons|voulons) nous (?=\p{L}+(?:er|ir|re)(?: |$))/u,
        (all, v) => {
          const f = registerIndex().get('3 ' + v)
          return f ? 'on ' + f + ' se ' : all
        },
      )
      .replace(/(^| )dont nous avons besoin/g, '$1dont on a besoin')
  }
  if (/\b(?:everyone|everybody)\b/.test(source))
    x = x.replace(
      /(^| )tout le monde (soit|ait)(?= |$)/g,
      (_, p, aux) => p + 'tous ' + (aux === 'soit' ? 'soient' : 'aient'),
    )
  if (/\bnever\b/.test(source))
    x = x.replace(
      /^jamais ((?:il|elle|on|ils|elles|nous|vous|tu|je) n'(?:avait|avions|avaient|avais|avez|a|ont)) /,
      '$1 jamais ',
    )
  if (/\b(?:need|needs)\b/.test(source))
    x = x.replace(
      /^(j'ai|tu as|il a|elle a|nous avons|on a|vous avez|ils ont|elles ont) besoin d'(un|une) /,
      (_, p, d) =>
        'il ' +
        {
          "j'ai": 'me',
          'tu as': 'te',
          'il a': 'lui',
          'elle a': 'lui',
          'nous avons': 'nous',
          'on a': /^we /.test(source) ? 'nous' : 'on',
          'vous avez': 'vous',
          'ils ont': 'leur',
          'elles ont': 'leur',
        }[p] +
        ' faut ' +
        d +
        ' ',
    )
  if (/\b(?:like|likes)\b/.test(source))
    x = x.replace(
      /^((?:ces|les|mes|tes|ses|nos|vos|leurs) \p{L}+) me plaisent( beaucoup)?$/u,
      (_, obj, adv = '') => "j'aime" + adv + ' ' + obj,
    )
  if (/\b(?:she|he|they)\b/.test(source) && !q.fr?.includes("s'en"))
    x = x.replace(/^(elle|il|ils|elles) (\p{L}+)(?= |$)/u, (all, p, v) => {
      const i = p.endsWith('s') ? 5 : 2
      const readings = morphologyIndex().fr.get(v) || []
      if (readings.some((r) => r.tense !== 'passé simple' && r.index === i)) return all
      const matches = readings.filter((r) => r.tense === 'passé simple' && r.index === i)
      if (matches?.length !== 1 || matches[0].lemma === 'être') return all
      const compound = verbs[matches[0].lemma]['passé composé']?.[i]
      if (!compound || !verbs[matches[0].lemma]['past participle']) return all
      return (
        p +
        ' ' +
        compound.replace(
          /^(est|sont) (\p{L}+?)s?$/u,
          (_, aux, pp) => aux + ' ' + pp + (p.startsWith('elle') ? 'e' : '') + (i === 5 ? 's' : ''),
        )
      )
    })
  return x
}
function englishPredicates(x, source) {
  x = everydayEnglish(x, source)
  x = englishComplements(simplePassive(x, false, source), source)
  // Split separable particles only around a complete direct object.
  x = x
    .replace(
      /\b(try|tries|tried|trying|put|puts|putting|take|takes|took|taken|taking|turn|turns|turned|turning|pick|picks|picked|picking|switch|switches|switched|switching) ((?:a|an|these|those|the|my|your|his|her|our|their|that|this) (?:[a-z]+ ){0,2}[a-z]+) (on|off|up)$/,
      (all, v, obj, part) => {
        if (/\b(?:to|in|of|on|and|or|at|from|for|before|after)\b/.test(obj)) return all
        if (part === 'up' ? !v.startsWith('pick') : v.startsWith('pick')) return all
        return v + ' ' + part + ' ' + obj
      },
    )
    .replace(
      /\b(briefly|carefully|quickly|slowly|politely|clearly|easily) ([a-z]+(?: myself| yourself| yourselves| himself| herself| themselves)?)$/,
      '$2 $1',
    )
    .replace(/^(i|we|they|you) like (.+) (?:very much|a lot)$/, '$1 really like $2')
    .replace(
      /^(what (?:i|you|they|we) (?:want|need)) is (.+)$/,
      (_, subject, obj) => subject.slice(5) + ' ' + obj,
    )
    .replace(/^(i|you|they|we) (?:have to|need to|must) /, '$1 must ')
    .replace(/^what if (we|you|i|they) /, 'how about $1 ')
    .replace(/^how much does (it|(?:a|an|the|this|that|your) [a-z' ]+) cost( |$)/, 'how much is $1$2')
    .replace(/^for how many /, 'how many ')
    .replace(/^at what time /, 'what time ')
    .replace(/^(how|when|why|what) (do|does) (i|you|he|she|it|they|we) have to /, '$1 $2 $3 need to ')
    .replace(/\b(?:what|how) (?:type|kind) of /g, (t) => t.replace('type', 'kind'))
    .replace(/^what do (you|they|we) think about /, 'what do $1 think of ')
    .replace(
      /\b(wonder|wondered|wondering|know|asked) whether (?=anyone|someone|everyone|anybody|somebody|everybody)/g,
      '$1 if ',
    )
    .replace(/\b(?:would|should|might|may|must|could) have to /g, (v) => v.replace('have to', 'need to'))
    .replace(/^it is (likely|unlikely|possible|clear|obvious|probable|true) that /, 'it is $1 ')
    .replace(/^(i|we|they|you) (think|hope|believe|know|thought|knew) that /, '$1 $2 ')
    .replace(/\b(a lot of) ([a-z]+s|people|children)(?= |$)/g, 'many $2')
    .replace(/^the 2 ([a-z]+s) /, 'both $1 ')
    .replace(/^(?:in my view|in my opinion|to my mind) /, 'in my opinion ')
    .replace(/\b(?:in order to|so as to) (?=[a-z])/g, 'to ')
  if (source.includes('si ') && source.includes('mieux'))
    x = x.replace(
      /^is it better for (me|you|us|them) to /,
      (_, p) => 'is it better if ' + { me: 'i', you: 'you', us: 'we', them: 'they' }[p] + ' ',
    )
  if (/\b(?:assis|asseoir|assieds)\b/.test(source)) x = x.replace(/\bsit down\b/g, 'sit')
  if (
    /\b(?:avoir|auriez|avez)\b/.test(source) &&
    /^(?:could|would|do|may|can) (?:i|you|we) have /.test(x)
  )
    x = x.replace(/ have (?:some|any) (?=[a-z]+s\b)/, ' have ')
  return x
}

// Use lexical aspect only with the matching construction. In particular,
// a bare gerund is not freely interchangeable with an infinitive.
function englishComplements(x, source) {
  if (/\b(?:aime|aimons|aimes|aiment|aimez|préfère|préfèrent|préférons|adore|déteste)\b/.test(source)) {
    x = x.replace(
      /\b(like|likes|love|loves|prefer|prefers|hate|hates) ([a-z]+)ing(?= |$)/g,
      (all, head, stem) => {
        const roots = [stem, stem + 'e', stem.replace(/([bglmnprst])\1$/, '$1')].filter((r) =>
          morphologyIndex().base.has(r),
        )
        const unique = new Set(roots)
        return unique.size === 1 ? head + ' to ' + roots[0] : all
      },
    )
  }
  x = x
    .replace(/^(?:having ([a-z]+)|after ([a-z]+)ing) /, (all, part, stem) => {
      if (!/^ayant /.test(source)) return all
      if (part) return all
      const lemmas = new Set(
        [stem, stem + 'e', stem.replace(/([bglmnprst])\1$/, '$1')].filter((r) =>
          morphologyIndex().base.has(r),
        ),
      )
      if (lemmas.size !== 1) return all
      const lemma = [...lemmas][0]
      return 'having ' + (englishParts[lemma]?.at(-1) || regularPast(lemma)) + ' '
    })
    .replace(
      /^(?:however ([a-z]+) (he|she|it|they|we|you|i) may be|no matter how ([a-z]+) (he|she|it|they|we|you|i) (am|is|are)) /,
      (all, a, p, b, s, be) => {
        if (be && be !== (s === 'i' ? 'am' : /^(?:he|she|it)$/.test(s) ? 'is' : 'are')) return all
        return 'however ' + (a || b) + ' ' + (p || s) + ' may be '
      },
    )
    .replace(
      /^is it (better|easier|possible|necessary|safer) for (me|you|us|them) to /,
      (_, adj, p) => 'is it ' + adj + ' if ' + { me: 'i', you: 'you', us: 'we', them: 'they' }[p] + ' ',
    )
    .replace(/\b(?:the )?choice of words\b/g, 'word choice')
    .replace(/\b(both|the 2) ([a-z]+s) /g, 'both $2 ')
    .replace(/\b(do|doing|done|did) so$/, '$1 it')
    .replace(/\b(i|we|they|you) (?:plan|intend) to /g, '$1 intend to ')
    .replace(/\b(she|he|it) (?:plans|intends) to /g, '$1 intends to ')
    .replace(/\b(was|were|is|are) meant to be /g, '$1 intended to be ')
    .replace(/\b(at least) (in theory|in practice|on paper|on the surface)(?= |$)/g, '$2 $1')
    .replace(/\b(in|as) my capacity as /g, 'as ')
    .replace(/\b(the|a|an) (?:ensuing|subsequent) /g, (all, d) =>
      d === 'the' ? 'the subsequent ' : all,
    )
    .replace(/\b(over and over|again and) again\b/g, 'again and again')
    .replace(
      /\b(took|take|takes|taking) (a|my|his|her|your|their|our) (shower|bath)\b/g,
      (_, v, d, n) =>
        ({ take: 'have', takes: 'has', took: 'had', taking: 'having' })[v] + ' ' + d + ' ' + n,
    )
    .replace(/\b(am|is|are) in agreement with /g, (_, be) =>
      be === 'is' ? 'agrees with ' : 'agree with ',
    )
    .replace(
      /\b(waited|wait|waiting) (an hour|a minute|\d+ (?:hours|minutes|days|weeks)) for (the [a-z]+)$/,
      '$1 for $3 for $2',
    )
  if (/(?:^| )il y a /.test(source))
    x = x.replace(/\b(?:match|game) (?:on )?(?=this |today|tonight|tomorrow)/g, 'game ')
  if (/\b(?:devrait|pourrait|pourraient)\b/.test(source) && /^pour peu que /.test(source))
    x = x.replace(/\bmight\b/g, 'could')
  if (/^quand /.test(source) && /^once (?:the|i|she|he|they|we|you) .+ had /.test(x))
    x = x.replace(/^once /, 'when ')
  if (/^ça |^cela /.test(source)) x = x.replace(/^this /, 'that ')
  if (/\b(?:hâter|dépêch)/.test(source)) x = x.replace(/\b(hurry|hurries|hurried|hurrying) up$/, '$1')
  if (source.includes('entrera en vigueur') || source.includes('entrée en vigueur'))
    x = x.replace(/\bcome into (?:force|effect)\b/g, 'take effect')
  if (/\b(?:me|lui|nous|leur) passer (?:le |la |les |l')/.test(source))
    x = x.replace(/\bgive (me|us|him|her|them) the /g, 'pass $1 the ')
  if (source.includes('disput')) x = x.replace(/\bhad an argument\b/g, 'argued')
  if (source.includes('augmentation')) x = x.replace(/\bpay (?:rise|increase)\b/g, 'raise')
  if (source.includes('sans') || source.includes('ni '))
    x = x.replace(
      /\bnot (yesterday|today|now|here) or (tomorrow|today|later|there) but /,
      'neither $1 nor $2 but ',
    )
  if (/\b(?:match|ticket|places)\b/.test(source))
    x = x.replace(/^(do you have) any ([a-z ]+s) left$/, '$1 $2 left')
  return x
}
function frenchComplements(x, source) {
  x = x
    .replace(/(^| )que l'on /g, "$1qu'on ")
    .replace(/(^| )t'as /g, '$1tu as ')
    .replace(/(^| )t'es /g, '$1tu es ')
    .replace(/(^| )ayant (\p{L}+)(?= |$)/gu, (all, p, v) =>
      morphologyIndex()
        .fr.get(v)
        ?.some((r) => r.tense === 'participle')
        ? p + 'après avoir ' + v
        : all,
    )
    .replace(/(^| )quelque (\p{L}+) qu'(il|elle) soit /gu, '$1si $2 soit $3 ')
    .replace(/(^| )à (mon|ton|son|notre|votre|leur) sens /g, '$1à $2 avis ')
    .replace(/(^| )tout en (\p{L}+ant) /gu, (all, p, part) =>
      source.includes('still') ? p + 'en ' + part + ' ' : all,
    )
    .replace(/(^| )un petit peu (de |d')/g, '$1un peu $2')
    .replace(
      /(^| )de (?:façon|manière) à (?=\p{L}+(?:ir|er|re)(?: |$))/gu,
      (_, p, offset, str) =>
        p + 'afin ' + (/^[aeioué]/.test(str.slice(offset + _.length)) ? "d'" : 'de '),
    )
    .replace(/(^| )bien des (?=\p{L}+s(?: |$))/gu, '$1nombre de ')
    .replace(/(^| )deuxième (\p{L}+)(?= |$)/gu, (all, p, n) => {
      const gender = genderOf(n)
      return gender ? p + (gender === 'f' ? 'seconde ' : 'second ') + n : all
    })
    .replace(/(^| )point n'est besoin (de |d')/g, "$1il n'est pas nécessaire $2")
    .replace(/(^| )peu probable (que |qu')/g, '$1improbable $2')
    .replace(/(^| )il n'est pas exclu (que |qu')/g, '$1il est possible $2')
    .replace(/(^| )d'après /g, '$1selon ')
    .replace(/(^| )dixit /g, '$1selon ')
    .replace(/^en (?:ma|sa|ta|notre|votre|leur) qualité de /, (all) =>
      /^in my capacity as /.test(source) && all.startsWith('en ma ') ? 'en tant que ' : all,
    )
    .replace(/(^| )sous couvert (de |d')/g, '$1sous prétexte $2')
    .replace(/(^| )ce soit /g, '$1cela soit ')
    .replace(/(^| )à en croire /g, "$1si l'on en croit ")
    .replace(/^le mieux pour (moi|toi|nous|vous|lui|elle) /, 'pour $1 le mieux ')
    .replace(/(^| )au départ /g, (a, p) => (source.startsWith('at first ') ? p + 'au début ' : a))
    .replace(/(^| )ne dit mot(?= |$)/g, '$1ne dit rien')
    .replace(
      /(^| )(?:demandent à|doivent encore) être (?=\p{L}+(?:és|ées|is|ies|us|ues)(?: |$))/gu,
      '$1doivent encore être ',
    )

  if (/\b(?:winter|summer|spring|autumn|fall)\b/.test(source))
    x = x.replace(/^((?:l'hiver|l'été|l'automne|le printemps) (?:dernier|prochain)) (.+)$/, '$2 $1')
  if (/\b(?:day|yesterday|tomorrow|today)\b/.test(source))
    x = x.replace(/^(hier|demain|aujourd'hui) (c'était|ce sera|c'est) le (\d+ \p{L}+)$/u, '$2 le $3 $1')
  if (/\balways\b/.test(source)) x = x.replace(/\btout le temps\b/g, 'toujours')
  if (/\b(?:hour|hours|minute|minutes|days)\b/.test(source))
    x = x.replace(/ pendant ((?:une|\d+) (?:heures?|minutes?|jours?))$/, ' $1')
  if (/\b(?:on|with) you$/.test(source)) x = x.replace(/ avec toi$/, ' avec vous')
  return x
}

// Compound-tense alternations must carry the auxiliary with the verb.
// Check person and participle agreement before substituting the lemma.
function compoundPredicate(x, source) {
  if (!/\b(?:managed|succeeded|able to)\b/.test(source)) return x
  return x.replace(
    /^(je |j'|tu |il |elle |nous |vous |ils |elles )(\p{L}+ \p{L}+) à (?=\p{L}+(?:er|ir|re)(?: |$))/u,
    (all, head, phrase) => {
      const person = head === "j'" ? 'je' : head.trim()
      const index = frSubjects.indexOf(person.replace(/^elle/, 'il'))
      for (const tense of [
        'passé composé',
        'plus-que-parfait',
        'conditionnel passé',
        'futur antérieur',
      ]) {
        const src = verbs.parvenir?.[tense]?.[index],
          dest = verbs.réussir?.[tense]?.[index]
        if (!src || !dest) continue
        const aux = src.split(' ')[0]
        const suffix =
          (person.startsWith('elle') ? 'e' : '') + (['nous', 'ils', 'elles'].includes(person) ? 's' : '')
        const expected = aux + ' ' + verbs.parvenir['past participle'] + suffix
        if (phrase === expected && frenchSubject(person, phrase) === head + phrase)
          return frenchSubject(person, dest) + ' à '
      }
      return all
    },
  )
}

// A French noun can change its article with the onset of the new word.
// Canonicalise only grammatical determiner+noun units of the same gender.
function nominalVariant(x, source) {
  if (!/\bcar\b/.test(source)) return x
  return x.replace(/(^| )(?:(mon|ton|son) auto|l'auto|cette auto|une auto)(?= |$)/g, (unit, p, poss) => {
    const det = poss
      ? { mon: 'ma', ton: 'ta', son: 'sa' }[poss]
      : unit.trim().startsWith("l'")
        ? 'la'
        : unit.trim().split(' ')[0]
    return p + det + ' voiture'
  })
}

// French ce carries no near/far distinction on its own. Only vary the
// corresponding subject, never a complement, a person or a relative clause.
function referenceSubject(x, q) {
  const source = norm(q.fr || '')
  if (
    !source ||
    /(?:^| )(?:ici même|là bas|celui ci|celle ci|celui là|celle là|ceci|cela et|ci|là(?! tout ))(?: |$)/.test(
      source,
    )
  )
    return x
  const question = q.fr.includes('?')
  if (q.m === 2) {
    if (/^c'est |^est ce (?:que c'est |[^q])/.test(source)) {
      if (question) x = x.replace(/^est ce (?!que |qu')/, "c'est ")
      x = x.replace(/^(?:ça|cela) c'est /, "c'est ")
    }
    if (
      /^(?:voici|voilà) /.test(source) &&
      !/^(?:here|there) (?:is|are) (?:near|far) /.test(norm(q.prompt || ''))
    )
      x = x.replace(/^voilà /, 'voici ')
    return x
  }
  const lead =
    /^(?:(?:oui|non|bonjour|salut|allô|bonsoir) (?:\p{L}+ )?)?(?:est ce que )?(?:c'est |ce n'est |c'était |ce sera |ce serait |est ce |ça |cela )/u.test(
      source,
    )
  if (lead) {
    if (/^ça |^cela /.test(source))
      x = x.replace(/^(?:that|this|it) (could|can|should|might|may) /, 'it $1 ')
    x = x.replace(
      /^(?:(hi|hello|yes|no|good evening) )?(?:(?!it |this |that )(\p{L}+) )?(?:it|this|that) (is|was|will be|would be)(?= |$)/u,
      (all, greet, name, verb) => {
        if (name && (!greet || !source.startsWith('salut ' + name + ' '))) return all
        return (greet ? greet + ' ' : '') + (name ? name + ' ' : '') + 'it ' + verb
      },
    )
    if (question) x = x.replace(/^(is|was|would|will) (?:this|that|it) (?=.+)/, '$1 it ')
    if (/^salut \p{L}+ c'est /u.test(source))
      x = x.replace(/^hi (\p{L}+) (\p{L}+) here$/u, 'hi $1 it is $2')
  }
  if (/^(?:voici|voilà) /.test(source))
    x = x
      .replace(/^(?:here|this|that) is /, 'here is ')
      .replace(/^(?:here are|these are|those are) /, 'here are ')
  if (/^(?:ce|cette|cet|ces) /.test(source))
    x = x.replace(/^that /, 'this ').replace(/^those /, 'these ')

  return x
}

// Apply scalar conversions before other number rules. Only convert complete
// units and dates, so an ordinal or a fraction never changes a bare number.
const ordinalDays =
  'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(
    ' ',
  )
function unitForms(x, fr) {
  if (fr)
    return x
      .replace(
        /\b(heure|heures) et (quart|demie)\b/g,
        (_, unit, n) => unit + (n === 'quart' ? ' 15' : ' 30'),
      )
      .replace(/\b(heure|heures) moins le quart\b/g, '$1 moins 15')
      .replace(/\b(un|une) (jour|nuit|semaine|mois|année|heure) sur 2\b/g, (all, a, n) => {
        const female = /^(nuit|semaine|année|heure)$/.test(n)
        if (female !== (a === 'une')) return all
        return (female ? 'toutes' : 'tous') + ' les 2 ' + n + (n === 'mois' ? '' : 's')
      })
  return x
    .replace(/^it is (?:a )?quarter (to|past) /, 'it is 15 $1 ')
    .replace(/^it is half past /, 'it is 30 past ')
    .replace(
      /\b(at|before|after|until) ([1-9]|1[0-2])(?: o'clock)? in the (morning|afternoon|evening)\b/g,
      (_, p, h, t) => p + ' ' + h + (t === 'morning' ? ' am' : ' pm'),
    )
    .replace(
      /\b(?:the )?([a-z]+|\d+(?:st|nd|rd|th)) of (january|february|march|april|may|june|july|august|september|october|november|december)\b/g,
      (all, d, m) => {
        const n = ordinalDays.indexOf(d) + 1
        if (!n) return /^\d/.test(d) ? d + ' ' + m : all
        return n + (['th', 'st', 'nd', 'rd'][n] || 'th') + ' ' + m
      },
    )
    .replace(/\bevery other (day|night|week|month|year|hour)\b/g, 'every 2 $1s')
    .replace(/\b(?:half a|half 1|0\.5) (?:kilo|kilogram|kg)\b/g, '500 grams')
    .replace(/\b(\d+) (?:kg|kilograms?)\b/g, '$1 kilo')
    .replace(/\b(\d+) (euros?|pounds?|dollars?) (?:per person|a person|each)\b/g, '$1 $2 each')
    .replace(/\bthe whole (weekend|week|day|night|month|year)\b/g, 'all $1')
    .replace(/\banother (\d+) of (these|those|them)\b/g, '$1 more of $2')
}

function everydayEnglish(x, source) {
  if (/\b(?:vélo|bicyclette)\b/.test(source))
    x = x.replace(
      /^(i|we|you|they) ((?:really )?(?:like|love|enjoy)) riding (my|our|your|their) (bicycle|bicycles)$/,
      (all, p, v, d, n) =>
        ({ i: 'my', we: 'our', you: 'your', they: 'their' })[p] === d ? p + ' ' + v + ' cycling' : all,
    )
  if (source.includes('se voir'))
    x = x.replace(/\bmeet (another time|again|tomorrow|today|next \w+)$/, 'see each other $1')
  if (source.includes('amener') && source.includes(' au '))
    x = x.replace(/\bbring (the [a-z]+) to /, 'take $1 to ')
  if (!/\bsi\b/.test(source))
    x = x.replace(/^(i|she|he|we|they) would (play|go|eat|read|take|do|walk) /, (all, p, v) => {
      const start = source.replace(/^j'/, 'je ').split(' ')
      if (
        !morphologyIndex()
          .fr.get(start[1])
          ?.some((r) => r.tense === 'imparfait')
      )
        return all
      return p + ' used to ' + v + ' '
    })
  x = x
    .replace(
      /^(did|do|will|can) (you|we|they|i) (take|buy|want|need|have|see) any ([a-z]+s)(?= —|$)/,
      '$1 $2 $3 $4',
    )
    .replace(/\b(get|make) an appointment (with|for) /g, 'make an appointment $2 ')

  x = formalEnglish(x, source)
  x = x
    .replace(/\b(?:spelt|learnt|dreamt|burnt|smelt|leapt|spilt)\b/g, (w) =>
      w === 'spelt'
        ? 'spelled'
        : w === 'smelt'
          ? 'smelled'
          : w === 'spilt'
            ? 'spilled'
            : w.slice(0, -1) + 'ed',
    )
    .replace(/\bsay hi to /g, 'say hello to ')
    .replace(/\bget on (well|badly) with /g, 'get along $1 with ')
    .replace(/\bget on (well|badly)$/, 'get along $1')
    .replace(/^talk to (me|us|them|him|her) about /, 'tell $1 about ')
    .replace(/^ought (we|you|they|i|he|she) to /, 'should $1 ')
    .replace(/^would you be able to /, 'can you ')
    .replace(/^are there any (?=[a-z ]*s\b)/, 'are there ')

    .replace(/^(how long|how often|what time) are (we|you|they) going to /, '$1 will $2 ')
    .replace(/\b(he|she|it) has got (?=[a-z]+ [a-z]+s\b)/g, '$1 has ')
    .replace(/\b(however|no matter how) much /g, 'however much ')
    .replace(/\bwhat language /g, 'which language ')

  if (source.includes('possible de') && source.includes("c'est"))
    x = x.replace(/^is it possible to /, 'can i ')
  if (/\b(?:prix|tarifs|nuit|chambre)\b/.test(source)) x = x.replace(/ for 1 night$/, ' per night')
  if (source.includes('yeux') || source.includes('cheveux')) x = x.replace(/\b(has|have) got /, '$1 ')
  if (
    /^(je vis|j'habite|elle vit|il vit|nous vivons|ils vivent|elles vivent|tu vis|vous vivez) /.test(
      source,
    )
  )
    x = x.replace(
      /^(i|he|she|they|we|you) (live|lives) on (my|his|her|their|our|your) own\b/,
      (all, p, v, d) =>
        ({ i: 'my', he: 'his', she: 'her', they: 'their', we: 'our', you: 'your' })[p] === d
          ? p + ' ' + v + ' alone'
          : all,
    )
  if (source.includes('fois') || source.includes('film') || source.includes('cinéma'))
    x = x.replace(/\bto the movies\b/g, 'to the cinema')
  if (source.includes('par ') && /\b(?:aller|passer|passe|passons|va|vais)\b/.test(source))
    x = x.replace(/\b(going|go|went) through /, '$1 via ')
  if (/\b(?:quand|dès que)\b/.test(source))
    x = x.replace(/\bthe moment (?=(?:the|i|he|they|we|you|she|it) )/, 'as soon as ')
  if (source.includes('tellement') || source.includes('tant'))
    x = x.replace(/\bso (much|many) that /g, 'so $1 ')
  if (/^je me sens /.test(source)) x = x.replace(/^i am feeling /, 'i feel ')
  if (/^bon /.test(source)) x = x.replace(/^well /, 'right ')
  if (/^si je vous suis /.test(source) || source.includes('si je vous suis '))
    x = x.replace(/\bif i follow you\b/g, 'if i understand you')
  if (source.includes('sujet') || source.includes('accord') || source.includes('quoi'))
    x = x.replace(/\bagree about$/, 'agree on')
  if (source.includes('possib') || source.includes('supposer')) x = x.replace(/^supposing /, 'assuming ')
  if (source.includes('aucun')) x = x.replace(/^as ([a-z]+ as (?:it|he|she) may seem) /, '$1 ')
  if (source.includes('sans mal')) x = x.replace(/\bnot without difficulty\b/g, 'with some difficulty')
  return x
}

// Build only unambiguous substitutions. A surface form with two readings
// that disagree on the other person's form stays untouched.
let speechForms
function speechIndex() {
  if (speechForms) return speechForms
  const table = new Map()
  function note(type, from, to) {
    if (!from || !to) return
    const key = type + norm(from)
    table.set(key, table.has(key) && table.get(key) !== norm(to) ? null : norm(to))
  }
  for (const [lemma, row] of Object.entries(verbs)) {
    const imp = row['impératif']
    if (imp?.length === 3) note('command ', imp[0], imp[2])
    const subj = row['subjonctif présent']
    if (Array.isArray(subj)) note('subj ', subj[2], subj[3])
    if (!/^\p{L}+$/u.test(lemma)) continue
    const past = row['passé composé']
    if (past?.[2]?.startsWith('est ')) note('past ', past[2], past[3])
    const imperfect = row.imparfait
    if (imperfect?.[0]) note('habit ', lemma, imperfect[0])
  }
  return (speechForms = table)
}
function sameSpeaker(x, source) {
  if (/\b(?:we|our|us)\b/.test(source)) {
    x = x
      .replace(
        /^(il (?:faut|faudrait|vaut mieux|est (?:possible|important|nécessaire))) qu'on (\p{L}+)(?= |$)/u,
        (all, lead, verb) => {
          const form = speechIndex().get('subj ' + verb)
          return form ? lead + ' que nous ' + form : all
        },
      )
      .replace(/^on (est \p{L}+)(?= |$)/u, (all, aux) => {
        const form = speechIndex().get('past ' + aux)
        return form ? 'nous ' + form : all
      })
      .replace(
        /^nous nous sommes (bien|mal|vite|déjà|enfin) (?=\p{L}+(?:és|ées|is|ies|us|ues)(?: |$))/u,
        "on s'est $1 ",
      )
      .replace(/(^|mais |sinon |comme si )on (s'|se )?(\p{L}+)(?= |$)/gu, (all, start, refl, verb) => {
        if ((!start && !/^we\b/.test(source)) || (!refl && /^(?:est|a)$/.test(verb))) return all
        const equivalent = registerIndex().get('2 ' + verb)
        if (!equivalent || (refl && /^[aeioué]/.test(verb) !== (refl === "s'"))) return all
        if (!start && !refl && /^(?:nous|vous|lui|leur|les|le|la|y|en)$/.test(verb)) return all
        return start + 'nous ' + (refl ? 'nous ' : '') + equivalent
      })
  }
  if (
    /\byour\b/.test(source) &&
    !/\b(?:formal|informal|sir|madam|all|both|plural|singular)\b/.test(source) &&
    !/(?:^| )(?:tu|toi|vous|te|ou|et|mais|si|que)(?: |$)/.test(x)
  ) {
    const matches = [...x.matchAll(/(?:^| )(ta|ton|tes|votre|vos) (\p{L}+)/gu)]
    if (matches.length === 1) {
      const [, det, noun] = matches[0]
      if (!/^t/.test(det)) return x
      const plural = det === 'tes'
      const gender = genderOf(plural ? noun.replace(/s$/, '') : noun)
      const vowel = /^[aeiouyéèà]/.test(noun)
      if (
        !plural &&
        ((!gender && !/^(nouveau|petit|grand|bon|ancien)$/.test(noun)) ||
          noun.startsWith('h') ||
          det !== (gender === 'f' && !vowel ? 'ta' : 'ton'))
      )
        return x
      if (plural && !/[sx]$/.test(noun)) return x
      const first = x.split(' ')[0],
        formal = speechIndex().get('command ' + first)
      if (!formal && /ez$/.test(first)) return x
      if (formal && /^\p{L}+$/u.test(formal)) x = formal + x.slice(first.length)
      x = x.replace(new RegExp('(^| )' + det + ' '), '$1' + (plural ? 'vos ' : 'votre '))
    }
  }
  return x
}
function familiarFrench(x, source, q) {
  x = formalFrench(x, source)
  x = sameSpeaker(x, source)
  if (/^i used to /.test(source))
    x = x.replace(/^j'avais l'habitude (de |d')(\p{L}+)(?= |$)/u, (all, prep, lemma) => {
      const v = speechIndex().get('habit ' + lemma)
      return v && /^[aeioué]/.test(lemma) === (prep === "d'") ? frenchSubject('je', v) : all
    })
  if (q.fr?.includes('?'))
    x = x
      .replace(/^c'est quoi (le |la |les |l')(\p{L}+)/u, (all, det, noun) => {
        const gender = genderOf(noun.replace(det === 'les ' ? /s$/ : /$/, ''))
        return gender
          ? 'quel' + (gender === 'f' ? 'le' : '') + (det === 'les ' ? 's sont ' : ' est ') + det + noun
          : all
      })
      .replace(/^c'est combien (un |une |le |la )/, 'combien coûte $1')
      .replace(/^(vous|tu|on|nous) (.+) pendant combien de temps$/, 'combien de temps $1 $2')
  if (/^(?:hi|hello|hey)\b/.test(source)) x = x.replace(/^(?:bonjour|salut|allô) /, 'bonjour ')
  if (/\b(?:cycling|skiing|swimming|hiking|tennis|football|rugby)\b/.test(source))
    x = x.replace(
      /^(j'aime|j'adore|je préfère) (beaucoup )?faire (du|de la) (vélo|ski|tennis|football|rugby|natation|randonnée)$/,
      (all, p, adv, det, n) => p + ' ' + (adv || '') + (det === 'du' ? 'le ' : 'la ') + n,
    )
  if (/\b(?:eyes|hair)\b/.test(source))
    x = x.replace(
      /^(je|tu|il|elle|nous|vous|ils|elles) (ai|as|a|avons|avez|ont) les (yeux|cheveux) /,
      (all, p, aux, noun) => {
        const index = frSubjects.indexOf(p.replace(/^elle/, 'il'))
        if (
          verbs.avoir.present[index] !== aux ||
          (/^(elle|il|ils|elles)$/.test(p) &&
            !source.startsWith({ il: 'he', elle: 'she', ils: 'they', elles: 'they' }[p] + ' '))
        )
          return all
        return ['mes', 'tes', 'ses', 'nos', 'vos', 'leurs'][index] + ' ' + noun + ' sont '
      },
    )
  if (/^(?:what i need|i need)\b/.test(source))
    x = x
      .replace(/^ce qu'il me faut c'est /, 'il me faut ')
      .replace(/^ce dont j'ai besoin c'est d'(un|une) /, 'il me faut $1 ')
      .replace(/^j'aurais besoin d'(un|une) /, 'il me faudrait $1 ')
  if (/\b(?:thanks|thank you)\b/.test(source))
    x = x.replace(/^je (?:te|vous) remercie (de |d')/, 'merci $1')
  if (/\b(?:every|whole|all)\b/.test(source))
    x = x.replace(/(^| )le (week end|mois|jour) entier(?= |$)/g, '$1tout le $2')
  return x
    .replace(/(^| )en lettres (minuscules|majuscules)(?= |$)/g, '$1en $2')
    .replace(/(^| )à part (?=le |la |l'|les )/g, '$1sauf ')
    .replace(/(^| )absolument pas d'accord/g, "$1pas du tout d'accord")
    .replace(/(^| )en dépit (?:de |d')/g, '$1malgré ')
    .replace(/^j'adore /, "j'aime énormément ")
    .replace(/(^| )dans l'espoir de (?=\p{L}+(?:er|ir|re)\b)/gu, '$1en espérant ')
    .replace(/(^| )à supposer que /g, '$1en supposant que ')
    .replace(/(^| )pour ma part /g, '$1personnellement ')
    .replace(/(^| )un petit peu /g, '$1un peu ')
    .replace(/(^| )aussitôt que /g, '$1dès que ')
    .replace(/(^| )(ça|cela) ne va pas(?= |$)/g, '$1$2 va pas')
}

// Higher-register predicates with a fixed complement. Keep the subject,
// tense, negation and possessive attached to that complement.
function formalFrench(x, source) {
  x = x
    .replace(
      /(^| )il y va (de (?:ma|ta|sa|notre|votre|leur|la) |du |des )(\p{L}+)(?= |$)/gu,
      (all, b, det, noun) => {
        if (!/\bat stake\b|\bon the line\b/.test(source)) return all
        return (
          b +
          det.replace(/^de /, '').replace(/^du /, 'le ').replace(/^des /, 'les ') +
          noun +
          (det === 'des ' ? ' sont' : ' est') +
          ' en jeu'
        )
      },
    )
    .replace(/(^| )il reste à (?=\p{L}+(?:er|ir|re)(?: |$))/gu, '$1reste à ')
    .replace(/(^| )on dirait (que |qu')/g, (a, p, b) =>
      /you(?:'d| would) think/.test(source) ? p + 'il semble ' + b : a,
    )
    .replace(/(^| )on aurait dit (un |une |des )/g, '$1cela ressemblait à $2')
    .replace(/(^| )certains (?=\p{L}+(?:aient|ent)(?: |$))/gu, '$1certaines personnes ')
    .replace(/(^| )se dit (?=\p{L}+(?:ant|ent|é|if|eux)(?: |$))/gu, '$1prétend être ')
    .replace(
      /(^| )en faveur (?:de (la |ce |cette |ces )|du |des |d'(un |une ))/g,
      (a, p, det, art) => p + 'pour ' + (det || art || (a.endsWith('du ') ? 'le ' : 'les ')),
    )
    .replace(/(^| )faute de mieux /g, '$1à défaut de mieux ')
  if (/\b(?:we|i|they|you|she|he) (?:had|have|has)\b/.test(source)) {
    x = x.replace(
      /(^| )(je|tu|nous|vous|ils|elles|il|elle) (disposons|disposez|dispose|disposes|disposent|disposais|disposait|disposions|disposiez|disposaient) (?:de (peu de |beaucoup de |plus de |moins de )?|d'(un |une ))/g,
      (all, b, p, form, qty, article) => {
        const i = frSubjects.indexOf(p.replace(/^elle/, 'il'))
        for (const tense of ['present', 'imparfait']) {
          if (verbs.disposer?.[tense]?.[i] !== form) continue
          const verb = verbs.avoir[tense][i]
          if (!qty && !article && !/\bdata\b/.test(source)) return all
          return b + frenchSubject(p, verb) + ' ' + (qty || article || 'des ')
        }
        return all
      },
    )
  }
  if (/\b(?:in order to|to) /.test(source)) {
    x = x.replace(/(^| )afin (de |d')(\p{L}+)(?= |$)/gu, (all, b, prep, v) =>
      verbs[v] && /^[aeioué]/.test(v) === (prep === "d'") ? b + 'pour ' + v : all,
    )
  }
  if (/\b(?:want|wants)\b/.test(source))
    x = x.replace(
      /^(je|tu|il|elle|nous|vous|ils|elles) (désire|désires|désirons|désirez|désirent) (?=\p{L}+(?:er|ir|re)\b)/u,
      (a, p, v) => {
        const i = frSubjects.indexOf(p.replace(/^elle/, 'il'))
        return ['désire', 'désires', 'désire', 'désirons', 'désirez', 'désirent'][i] === v
          ? p + ' ' + verbs.vouloir.present[i] + ' '
          : a
      },
    )
  return x
}

function formalEnglish(x, source) {
  x = x
    .replace(/\b(is|are|was|were) reported to have /g, '$1 said to have ')
    .replace(/\b(at risk|in danger) of /g, 'at risk of ')
    .replace(/\b(to what) degree /g, '$1 extent ')
    .replace(/\b(not much|little) (time|money|room|space|information|progress)\b/g, 'little $2')
    .replace(/\bno 1 (?=[a-z]+(?:ed|s) |spoke |came |went )/g, 'nobody ')
    .replace(/\b(not only .+?) (?:but )?(it|she|he) is also ([a-z]+)$/, '$1 $2 is $3 too')
    .replace(/\b(would|will) suit (me|you|him|her|us|them) best\b/g, '$1 be best for $2')
    .replace(
      /\b(we|i|you|they|he|she) had better /g,
      (_, who) =>
        'it would be better for ' +
        { we: 'us', i: 'me', you: 'you', they: 'them', he: 'him', she: 'her' }[who] +
        ' to ',
    )
    .replace(/\b(still|also) (?:have|need) to /g, '$1 need to ')
    .replace(
      /\b(hand|hands|handed|handing) ((?:my|his|her|our|the|a|your|their) [a-z]+) in(?= (?:late|early|today|tomorrow)|$)/g,
      '$1 in $2',
    )
  if (source.startsWith('à en croire ')) x = x.replace(/^if we believe /, 'according to ')
  if (/(?:^| )dès (?:le |la |l'|les )/.test(source))
    x = x.replace(/ the moment (?=(?:the|i|you|they|we|he|she|it) )/g, ' as soon as ')
  if (/(?:^| )(?:finiront|finira|finit) /.test(source)) x = x.replace(/\bin the end\b/g, 'eventually')
  if (source.includes('avoir le choix') || source.includes('avions le choix'))
    x = x.replace(/\bhad any choice\b/g, 'had a choice')
  if (/\bcertains /.test(source)) x = x.replace(/^some people /, 'some ')
  if (source.includes('loin') || source.includes('éloign')) x = x.replace(/\bfarther\b/g, 'further')
  if (source.includes('contraire')) x = x.replace(/\bthink the opposite\b/g, 'think otherwise')
  if (/(?:^| )(?:enjeu|crédibilité|en jeu)(?: |$)/.test(source))
    x = x.replace(/\b(?:is|are) on the line\b/g, (a) => a.replace('on the line', 'at stake'))
  if (source.includes('devrait') || source.includes('faudrait'))
    x = x.replace(/\bcome and visit /g, 'visit ')
  if (source.includes('dépêche')) x = x.replace(/\bhurry up(?= —|$)/g, 'hurry')
  return x
}

// Structural variants for free translations only. Keep names, complements,
// tense and argument order intact unless the prompt licenses a change.
function englishConstructions(x, source) {
  const compass = { north: 'northern', south: 'southern', west: 'western', east: 'eastern' }
  if (/(?:nord|sud|ouest|est) (?:de|du|des) /.test(source))
    x = x.replace(/\bthe (north|south|east|west) of (?=[a-z])/, (_, d) => compass[d] + ' ')
  if (/\b(?:adresse|nom|prix|numéro|titre|couleur|taille|forme) (?:du|de la|de l')/.test(source))
    x = x.replace(
      /\bthe (address|name|price|number|title|color|size|shape) of the ([a-z]+)(?= |$)/g,
      "the $2's $1",
    )
  if (
    /\b(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/.test(
      source,
    )
  )
    x = x.replace(
      /\b(\d{1,2})(st|nd|rd|th)(?= (?:january|february|march|april|may|june|july|august|september|october|november|december)\b)/g,
      (all, n, suffix) => {
        const expected = +n >= 11 && +n <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'
        return expected === suffix ? n : all
      },
    )
  if (/\b(?:ce|cet) (?:été|automne|hiver|printemps)/.test(source) && /\bdid\b/.test(x))
    x = x.replace(/\bthis past (summer|autumn|fall|winter|spring)\b/, 'this $1')
  if (source.includes("n'en") || source.includes("n'y en"))
    x = x.replace(/\bthere (is|are|was|were) not any\b/g, 'there $1 none')
  if (source.includes('il faut'))
    x = x.replace(/^(where|when|why|how) do (i|you|we|they) must /, '$1 must $2 ')
  if (/\b(?:euro|dollar|livre)s?\b/.test(source))
    x = x.replace(/\b(euros?|dollars?|pounds?) a (minute|day|week|month|year)\b/, '$1 per $2')
  if (source.includes('camping') || source.includes('ski'))
    x = x.replace(/\bgoing to go (camping|skiing)\b/, 'going $1')
  if (source.includes('manque')) x = x.replace(/\bi am missing (a |an |the )/, 'i lack $1')
  if (source.includes('sur moi')) x = x.replace(/\bcarry (?=.+ on me\b)/, 'have ')
  if (source.includes('chacun')) x = x.replace(/\bevery 1 of\b/, 'each of')
  if (source.includes('demi mot'))
    x = x.replace(/\b(hinted|suggested|asked|said) discreetly\b/, 'discreetly $1')
  if (source.includes('importe')) x = x.replace(/\bcare (little|less) if\b/, 'care $1 whether')
  if (/\bpas (?:un|une) /.test(source)) x = x.replace(/\bnot a single /, 'not a ')
  if (source.includes('une lettre') || source.includes('un seul')) x = x.replace(/\ba single /, '1 ')
  if (source.includes('cette ') && !source.includes('là')) x = x.replace(/\bkeep that /, 'keep this ')
  return x
}

function frenchConstructions(x, source, q) {
  if (/^i\b/.test(source)) x = x.replace(/^moi (je |j')/, '$1')
  if (/\bwe\b/.test(source)) {
    x = x.replace(/\bon n'a pas /g, "nous n'avons pas ").replace(/qu'on (\p{L}+)(?= |$)/gu, (all, v) => {
      const form = registerIndex().get('2 ' + v)
      return form && /^il n'empêche /.test(x) ? 'que nous ' + form : all
    })
  }
  if (/\b(?:would like|i'd like|feel like)\b/.test(source))
    x = x.replace(
      /^(j'ai|tu as|il a|elle a|nous avons|vous avez|ils ont|elles ont) bien envie /,
      '$1 envie ',
    )
  if (/\b(?:work|school)\b/.test(source))
    x = x.replace(
      / (en (?:métro|bus|train|voiture)|à vélo|à pied) (au travail|à l'école)(?= |$)/,
      ' $2 $1',
    )
  if (/\b(?:platform|room|bus|line|flight|train|number)\b/.test(source))
    x = x.replace(/ (quai|chambre|bus|ligne|vol|train) numéro (?=\d)/g, ' $1 ')
  if (/\bpolice station\b/.test(source)) x = x.replace(/\bcommissariat de police\b/, 'commissariat')
  if (/\b(?:today|tomorrow|yesterday)\b/.test(source))
    x = x.replace(/^on est le (?=\d)/, 'nous sommes le ')
  if (/\b(?:past|to)\b|\d:\d/.test(source))
    x = x.replace(/\b(\d+) h 0?(\d+)(?= |$)/g, (_, h, m) => h + (h === '1' ? ' heure ' : ' heures ') + m)
  if (/\bneed\b/.test(source))
    x = x
      .replace(/^il me faut (?=l'|le |la |les )/, "j'ai besoin de ")
      .replace(/^j'ai besoin de le /, "j'ai besoin du ")
      .replace(/^j'ai besoin de les /, "j'ai besoin des ")
  if (/\b(?:any|none) left\b/.test(source)) x = x.replace(/\bil n'y en a plus\b/, "il n'en reste plus")
  if (/\b(?:not|n't|cannot|couldn't|can't)\b/.test(source)) {
    x = x
      .replace(/^je ne saurais pas (?=(?:quoi )?\p{L}*(?:er|ir|re)(?: |$))/u, 'je ne saurais ')
      .replace(/^je ne pourrais pas /, 'je ne saurais ')
      .replace(/^nous ne pouvons pas /, 'nous ne saurions ')
      .replace(/^c'est pas /, "ce n'est pas ")
  }
  if (/\b(?:afraid|fear|worry|worried)\b/.test(source) && !/\b(?:not|never|no)\b/.test(source))
    x = x.replace(
      /^(.*(?:crains|craint|craignons|peur) que .{1,45}) ne (soit|soient|fasse|fassez|puisse|puissent|vienne|viennent)(?! (?:pas|plus|jamais|rien)\b)/u,
      '$1 $2',
    )
  if (/\b(?:for|since)\b/.test(source))
    x = x.replace(
      /^(?:cela fait|ça fait|voilà|voici) (?=\d+ (?:ans?|mois|jours?|semaines?|heures?|minutes?) qu)/,
      'voilà ',
    )
  if (/(?:^| )it(?: is|'s) (?:a|an) /.test(source)) x = x.replace(/^il s'agit d'(une? )/, "c'est $1")
  if (/\b(?:have|had) to\b/.test(source))
    x = x.replace(
      /^il (me|te|lui|nous|vous|leur) fallait /,
      (_, p) =>
        ({
          me: 'je devais',
          te: 'tu devais',
          lui: source.startsWith('he ') ? 'il devait' : 'il lui fallait',
          nous: 'nous devions',
          vous: 'vous deviez',
          leur: 'il leur fallait',
        })[p] + ' ',
    )
  if (/\bon (?:mon|tues|wednes|thurs|fri|satur|sun)days\b/.test(source))
    x = x.replace(/\ble (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/, 'chaque $1')
  if (/\bwho knows\b/.test(source)) x = x.replace(/(quelqu'un|une? \p{L}+) sachant /u, '$1 qui sait ')
  if (/\bonly\b/.test(source))
    x = x.replace(/\bne (soit|sont|soient|suis|serait|sera) qu'en /, '$1 seulement en ')
  if (/\b(?:even|also)\b/.test(source))
    x = x.replace(/^il n'est pas jusqu'aux (.+?) qui ne /, 'même les $1 ')

  if (/\b(?:we|us)\b/.test(source)) {
    x = x.replace(/^(en .+?ant |il n'empêche qu')on (\p{L}+)(?= |$)/u, (all, lead, v) => {
      const form = registerIndex().get('2 ' + v)
      return form ? lead.replace(/qu'$/, 'que ') + 'nous ' + form : all
    })
  }
  if (/\b(?:a|one) euro\b/.test(source)) x = x.replace(/\bun euro\b/, '1 euro')
  if (/\b(?:cockroaches|roaches)\b/.test(source)) x = x.replace(/\bblattes\b/g, 'cafards')
  if (source.includes('no problem')) x = x.replace(/^y a pas de /, 'pas de ')
  if (/\b(?:what|which) way\b/.test(source))
    x = x.replace(/^quelle direction il faut prendre /, "c'est quelle direction ")
  if (/\bfrom the\b/.test(source) && /\bsee\b/.test(source))
    x = x.replace(/ depuis (la |le |les |l')/, ' de $1')
  if (/\b(?:school|work|office)\b/.test(source)) x = x.replace(/\bse rendait (?=à |au )/, 'allait ')
  if (/\b(?:i am|i'm) going to buy\b/.test(source))
    x = x.replace(/^je vais m'acheter /, 'je vais acheter ')
  if (/\bnot a (?:second|minute|hour)\b/.test(source))
    x = x.replace(/\bpas une seule (seconde|minute|heure)\b/, 'pas une $1')
  if (source.includes('overcharged')) x = x.replace(/\btrop fait payer\b/, 'fait payer trop cher')
  if (source.includes('fancy')) x = x.replace(/^(?:ça|cela) te dirait (de |d')/, 'tu as envie $1')
  if (q.fr?.includes('?')) {
    x = x
      .replace(/^c'est quand /, 'quand est ')
      .replace(/^qu'(as|avez|avons|ont) (tu|vous|nous|ils|elles) /, 'que $2 $1 ')
      .replace(
        /(^| )est ce que (je|tu|nous|vous) (devrais|devrions|devriez|pourrais|pourrions|pourriez)(?= |$)/,
        '$1$3 $2',
      )
    if (
      /\b(?:are you|you are)\b/.test(source) &&
      !/\b(?:all|both|your|formal|plural|sir|madam)\b/.test(source)
    )
      x = x.replace(/(^| )vous êtes (de |du |des )/, '$1tu es $2')
    if (/\bwhat is wrong\b|what's wrong/.test(source))
      x = x.replace(/^que il y a(?= |$)/, "qu'est ce qui ne va pas")
  }
  return x
}
