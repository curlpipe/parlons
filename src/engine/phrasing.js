// Preserve turn boundaries so that question and register rules can run
// independently in each half of a dialogue. Never reorder speakers.
function phrasingMatch(q, ref, value) {
  const split = (s) => s.split(/\s+[—–-]\s+/)
  const left = split(ref),
    right = split(
      left.length === 1
        ? value
        : value.replace(
            /([?!])\s+(?=(?:yes|no|oui|non|of course|bien sûr|sure|certainly|absolutely|thanks|merci)\b)/gi,
            '$1 — ',
          ),
    ),
    src = split(q.prompt || q.fr || '')
  if (left.length !== right.length || left.length > 8 || ref.length > 1500 || value.length > 1500)
    return false
  return left.every((text, i) => {
    const a = norm(text),
      b = norm(right[i])
    if (!a || !b) return false
    // A rewrite such as « on lui a donné » can hide the gender of a
    // subject. Preserve distinctions that are explicit on both sides.
    const personal = q.m === 2 ? /^(il|elle|ils|elles) / : /^(he|she|they) /
    const who = a.match(personal)?.[1],
      other = b.match(personal)?.[1]
    if (who && other && who !== other) return false
    if (q.m === 2 && /(?:^| )de (?:de |du |des |d')/.test(b)) return false
    if (a === b || conditionOrder(text) === conditionOrder(right[i])) return true
    if (q.m === 2 && /^(?:je|ne|le|la|de|que) [aeiouéàè]/.test(b)) return false
    let local = src.length === left.length ? { ...q, prompt: src[i], fr: q.m === 2 ? text : src[i] } : q
    if (q.m === 2 && a.includes('à la recherche ') !== b.includes('à la recherche '))
      local = { ...local, searchFrame: true }
    const cue = norm(local.prompt || '')
    if (q.m === 2 && text.includes('?') && (frenchQuestionVariant(a, b) || frenchInterrogative(a, b)))
      return true
    if (
      q.m === 0 &&
      englishConstruction(a, cue, text.includes('?')) === englishConstruction(b, cue, text.includes('?'))
    )
      return true
    if (frontedPhrase(text, b, q.m === 2) || frontedPhrase(right[i], a, q.m === 2)) return true
    if (phraseFrameKey(a, q.m === 2, cue) === phraseFrameKey(b, q.m === 2, cue)) return true
    const form = q.m === 2 ? spokenFrench : spokenEnglish
    const x = form(a, cue, local, text),
      y = form(b, cue, local, right[i])
    if (!x || !y) return false

    if (x === y) return true
    if (q.m === 2) {
      const alt = (v, raw) => {
        const question = local.fr?.includes('?') ? frenchQuestions(v, raw, cue) : v
        return spokenFrench(
          frenchPresentReading(frenchRegisterFrames(question, cue), cue),
          cue,
          local,
          raw,
        )
      }
      if (alt(a, text) === alt(b, right[i])) return true
    }
    if (!q.m) {
      const l = englishAuxiliaryPhrases(x, cue),
        r = englishAuxiliaryPhrases(y, cue)
      if (l === r || conversationKey(l, false) === conversationKey(r, false)) return true
    }
    if (q.m === 2 && (predicateMatch(a, b, cue) || predicateMatch(x, y, cue))) return true

    const u = conversationKey(x, q.m === 2),
      v = conversationKey(y, q.m === 2)
    if (u === v) return true
    if (left.length === 1 && a === x && b === y && u === x && v === y) return false
    if (parallelSpans(local, x, y)) return true
    if ((x !== u || y !== v) && parallelSpans(local, u, v)) return true
    const end = local.fr?.includes('?') ? '?' : ''

    const l = comparisonForm(x + end, local),
      r = comparisonForm(y + end, local)
    return (
      !!l &&
      (l === r || parallelSpans(local, l, r) || lexicalMatch(local, l, r) || alignedActions(l, r, local))
    )
  })
}

// Only move adjuncts at the edges of a single clause.
function positionAdjunct(s, pattern) {
  if (/\b(?:if|that|because|when|but|then|si|que|parce|mais|puis)\b/.test(s)) return s
  return s.replace(pattern, '$2 $1')
}

// Prefer the longest direct match at each position.
const conversationIndex = conversationalSpans.map((groups) => {
  const table = new Map()
  for (const row of groups) {
    const terms = row.replaceAll('’', "'").split('|')
    for (const term of terms) {
      const key = term.split(' ')[0]
      if (!table.has(key)) table.set(key, [])
      table.get(key).push([term.split(' '), terms[0]])
    }
  }
  for (const rows of table.values()) rows.sort(([a], [b]) => b.length - a.length)
  return table
})

function conversationKey(text, fr) {
  const words = text.split(' '),
    result = []
  const table = conversationIndex[Number(fr)]
  for (let i = 0; i < words.length;) {
    const entry = table.get(words[i])?.find(([part]) => part.every((w, j) => words[i + j] === w))
    if (entry) {
      result.push(entry[1])
      i += entry[0].length
    } else result.push(words[i++])
  }
  return result.join(' ')
}

// Only compare nationalities when French explicitly uses a demonym.
// "She comes from Italy" by itself does not establish citizenship.
const nationalities = [
  ['anglais', 'english', 'england', 'angleterre', 'f'],
  ['britannique', 'british', 'britain', 'grande bretagne', 'f'],
  ['français', 'french', 'france', 'france', 'f'],
  ['canadien', 'canadian', 'canada', 'canada', 'm'],
  ['américain', 'american', 'the united states', 'états unis', 'p'],
  ['allemand', 'german', 'germany', 'allemagne', 'f'],
  ['espagnol', 'spanish', 'spain', 'espagne', 'f'],
  ['italien', 'italian', 'italy', 'italie', 'f'],
  ['irlandais', 'irish', 'ireland', 'irlande', 'f'],
  ['écossais', 'scottish', 'scotland', 'écosse', 'f'],
  ['suisse', 'swiss', 'switzerland', 'suisse', 'f'],
  ['belge', 'belgian', 'belgium', 'belgique', 'f'],
  ['australien', 'australian', 'australia', 'australie', 'f'],
  ['portugais', 'portuguese', 'portugal', 'portugal', 'm'],
  ['japonais', 'japanese', 'japan', 'japon', 'm'],
  ['chinois', 'chinese', 'china', 'chine', 'f'],
]

function personalOrigin(x, cue, fr) {
  if (
    !/^(?:i am |i come |you are |you come |he is |she is |he comes |she comes |je suis |je viens |tu es |tu viens |vous êtes |vous venez |il est |elle est |il vient |elle vient )/.test(
      x,
    )
  )
    return x
  for (const [masc, adj, country, pays, g] of nationalities) {
    const fem = masc.endsWith('e') ? masc : masc.replace(/ien$/, 'ienn') + 'e'
    if (fr) {
      if (!cue.endsWith(' ' + adj)) continue
      const from = g === 'p' ? 'des ' : g === 'm' ? 'du ' : /^[aeioué]/.test(pays) ? "d'" : 'de '
      return x
        .replace(
          new RegExp('^(je|tu|il|elle|vous) (viens|vient|venez) ' + from + pays + '$'),
          (m, p, v) => {
            const [expected, be] = {
              je: ['viens', 'suis'],
              tu: ['viens', 'es'],
              vous: ['venez', 'êtes'],
              il: ['vient', 'est'],
              elle: ['vient', 'est'],
            }[p]
            return v === expected ? p + ' ' + be + ' ' + (p === 'elle' ? fem : masc) : m
          },
        )
        .replace('de nationalité ' + fem, x.startsWith('elle ') ? fem : masc)
    }
    if (!cue.endsWith(' ' + masc) && !cue.endsWith(' ' + fem)) continue
    return x
      .replace(new RegExp('^(i am|you are|she is|he is) from ' + country + '$'), '$1 ' + adj)
      .replace(
        new RegExp('^(i|you) come from ' + country + '$'),
        (_, p) => p + (p === 'i' ? ' am ' : ' are ') + adj,
      )
      .replace(new RegExp('^(he|she) comes from ' + country + '$'), '$1 is ' + adj)
  }
  return x
}
