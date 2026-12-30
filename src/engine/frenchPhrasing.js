function spokenFrench(x, cue, q, raw) {
  const question = q.fr?.includes('?')
  x = frenchFocus(x, cue, raw)
  if (/,\s*moi[.!? ]*$/i.test(raw)) x = x.replace(/^(je |j')(.+) moi$/, '$1$2')
  x = x
    .replace(/^(?:moi |moi même )?(je |j')/, '$1')
    .replace(/^(?:toi tu|lui il|elle elle|eux ils|elles elles) /, (m) => m.split(' ')[1] + ' ')
    .replace(
      /\b(je|tu|il|elle|on|vous|nous|ils|elles) ne ([\p{L}]+) (pas|jamais|rien)(?= |$)/gu,
      '$1 $2 $3',
    )
    .replace(
      /\b(tu|il|elle|on|nous|vous|ils|elles) n'([aeioué]\p{L}*) (pas|jamais|rien)(?= |$)/gu,
      '$1 $2 $3',
    )
    .replace(/\bau mois (de |d')/g, 'en ')

  x = positionAdjunct(
    x,
    /^((?:demain|hier|ce)(?: matin| soir)?|ce week end|aujourd'hui|maintenant) ((?:je |j'|il |elle |nous |on |vous |tu |ils |elles |est ce |avez |allez |as |vas ).+)$/,
  )
  if (question) {
    x = x
      .replace(
        /(^| )(?:est ce que |est ce qu')(?=(?:je|tu|vous|nous|il|elle|on|ils|elles|ça|le|la|les|cette|ce|ces|ton|tes|votre|vos)\b)/g,
        '$1',
      )
      .replace(
        /^((?:où |quand |comment |pourquoi |à quelle heure |jusqu'à quelle heure |quel âge |combien )?)(\p{L}+) (?:t )?(il|elle|on|ils|elles|tu|vous|nous)(?= |$)/u,
        (m, w, v, p) =>
          raw.toLowerCase().includes(v + '-' + p) &&
          registerIndex().has({ tu: 1, vous: 4, nous: 3, on: 2, il: 2, elle: 2 }[p] + ' ' + v)
            ? w + p + ' ' + v
            : m,
      )
      .replace(
        /^((?:tu|vous|nous|on|ça|il|elle) .+) (comment|quand|où|à quelle heure|quel âge|combien|jusqu'à quelle heure)$/,
        '$2 $1',
      )
      .replace(
        /^((?:tu|vous|il|elle|on|ils|elles) (?:as|avez|a|ont|avais|aviez|avait|avaient)) quel âge (.+)$/,
        'quel âge $1 $2',
      )
      .replace(
        /^(combien|comment|quand|où|pourquoi) (en|y|me|le|la|les|lui|leur) (\p{L}+) (vous|tu|nous|on)(?= |$)/u,
        (m, w, c, v, p) => (raw.toLowerCase().includes(v + '-' + p) ? [w, p, c, v].join(' ') : m),
      )
      .replace(/^où (?:est ce que )?(?:se trouve|est) /, 'où est ')
      .replace(/^où (?:est ce que )?(?:se trouvent|sont) /, 'où sont ')
  }
  if (
    !/\b(?:formal|informal|plural|singular|sir|madam|everyone|all|both|guys|yourself|yourselves)\b/.test(
      cue,
    )
  ) {
    if (/\byou\b/.test(cue) && !/\b(?:ton|ta|tes|toi|te|votre|vos|madame|monsieur)\b/.test(x))
      x = x.replace(
        /(^| )tu ((?:(?:me|en|y|le|la|les|lui|leur) )?)(\p{L}+)(?= |$)/gu,
        (m, p, clitic, v) => {
          const f = registerIndex().get('1 ' + v)
          return f ? p + 'vous ' + clitic + f : m
        },
      )
    if (/\bwe\b/.test(cue) && !/\b(?:nous nous|on se|on s')/.test(x))
      x = x.replace(
        /(^|(?:que|et|mais|quand|si|pourquoi|comment|où) )nous (\p{L}+)(?= |$)/gu,
        (m, p, v) => {
          const f = v !== 'sommes' && registerIndex().get('3 ' + v)
          return f ? p + 'on ' + f : m
        },
      )
  }
  x = paraphraseFrenchSyntax(x, cue, raw)
  x = frenchTime(writtenFrench(frenchClauseForms(x, cue, q, raw), cue, q), cue)
  if (q.searchFrame) x = frenchSearchForm(x, cue)
  if (/\b(?:one can|you can|we can|it is possible to)\b/.test(cue))
    x = x.replace(/^(en théorie |en principe |normalement )?il est possible (?:de |d')/, '$1on peut ')
  return frenchStructure(
    scheduledFrench(
      everydayFrench(personalOrigin(emphasisFrench(x, cue, question), cue, true), cue, question),
      cue,
    ),
    cue,
  )
}

function emphasisFrench(x, cue, question) {
  // Fronted noun + matching weak subject. Requiring the expected gender
  // prevents “la gare, il est…” from passing.
  const noun =
    '((?:le|la|les|mon|ma|mes|ton|ta|tes|son|sa|ses|cette|ces|ce|notre|votre|nos|vos) (\\p{L}+))'
  function agrees(group, head, pronoun) {
    const plural = /^(?:les|mes|tes|ses|ces|nos|vos) /.test(group)
    if (plural !== pronoun.endsWith('s')) return false
    const gender = /^(?:la|ma|ta|sa|cette) /.test(group)
      ? 'f'
      : /^(?:le|ce) /.test(group)
        ? 'm'
        : genderOf(head)
    return gender === (pronoun.startsWith('elle') ? 'f' : 'm')
  }
  x = x
    .replace(new RegExp('^' + noun + ' (il|elle|ils|elles) (.+)$', 'u'), (m, g, h, p, v) =>
      agrees(g, h, p) ? g + ' ' + v : m,
    )
    .replace(
      new RegExp('^(il|elle|ils|elles) ((?:est|sont|a|ont) .+) ' + noun + '$', 'u'),
      (m, p, v, g, h) => (agrees(g, h, p) ? g + ' ' + v : m),
    )
    .replace(
      /^(?:c'est moi qui |c'est toi qui |c'est lui qui |c'est elle qui |c'est nous qui |c'est vous qui )/,
      (m) =>
        ({ moi: 'je ', toi: 'tu ', lui: 'il ', elle: 'elle ', nous: 'nous ', vous: 'vous ' })[
          m.split(' ')[1]
        ],
    )

    .replace(/^je ([aeioué])/, "j'$1")
    .replace(/^((?:je|tu|il|elle|nous|vous|ils|elles|on) .+) (tous les deux|toutes les deux)$/, '$2 $1')
  if (question)
    x = x.replace(/^(.+) (?:n'est ce pas|c'est ça|non|pas vrai|hein|c'est bien ça)$/, '$1 non')
  if (/\b(?:from|come from)\b/.test(cue)) {
    x = x
      .replace(/^(?:je suis(?: originaire)?|je viens) (de |d')/, 'je viens $1')
      .replace(
        /^(?:d'où (?:venez vous|viens tu|tu viens|vous venez|êtes vous|es tu)|(?:tu es|vous êtes|vous venez|tu viens) d'où)$/,
        "d'où vous venez",
      )
  }
  if (/\b(?:where|located|situated|on the|in the|next to|opposite)\b/.test(cue)) {
    x = x
      .replace(
        / (?:se trouve|est située?) (?=au |à |en |dans |sur |devant |derrière |près |chez |entre |en face )/g,
        ' est ',
      )
      .replace(
        / (?:se trouvent|sont situées?) (?=au |à |en |dans |sur |devant |derrière |près |chez |entre |en face )/g,
        ' sont ',
      )
  }
  if (/\b(?:i am|i'm|i was)\b/.test(cue) && !/\b(?:woman|man|girl|boy|female|male)\b/.test(cue))
    x = x.replace(
      /^(je suis |je ne suis pas |j'étais |je suis pas )(prêt|fatigué|désolé|sûr|content|arrivé|allé|rentré|né|occupé|surpris|intéressé|perdu|enchanté|seul|déçu|convaincu)e?(?= |$)/,
      '$1$2',
    )
  return x
}

// With a stated future time, use the conjugation data to recognise a
// planned action. Do not infer the person or verb from a suffix alone.
function scheduledFrench(x, cue) {
  if (!/\b(?:tonight|tomorrow|next week|next month|next year|this evening|this afternoon)\b/.test(cue))
    return x
  return x.replace(
    /^(je |j'|tu |nous |vous |il |elle |ils |elles |on )(\p{L}+)(?= |$)/u,
    (m, who, v) => {
      const [i, aux] = {
        'je ': [0, 'vais'],
        "j'": [0, 'vais'],
        'tu ': [1, 'vas'],
        'il ': [2, 'va'],
        'elle ': [2, 'va'],
        'on ': [2, 'va'],
        'nous ': [3, 'allons'],
        'vous ': [4, 'allez'],
        'ils ': [5, 'vont'],
        'elles ': [5, 'vont'],
      }[who]
      const forms = (morphologyIndex().fr.get(v) || []).filter(
        (t) => t.index === i && (t.tense === 'futur simple' || t.tense === 'present'),
      )
      const lemmas = new Set(forms.map((t) => t.lemma))
      if (lemmas.size !== 1) return m
      const [verb] = lemmas
      if (/^(?:aller|être|avoir|devoir|pouvoir|vouloir|savoir|falloir)$/.test(verb)) return m
      return (i === 0 ? 'je ' : who) + aux + ' ' + verb
    },
  )
}

function everydayFrench(x, cue, question) {
  if (question) {
    x = x
      .replace(
        /^(?:que (fais tu|faites vous)|qu'est ce que (tu fais|vous faites)|(?:tu fais|vous faites) quoi)(?= |$)/,
        (m) => (m.includes('tu') ? 'tu fais quoi' : 'vous faites quoi'),
      )
      .replace(
        /^((?:le|la|les|un|une|mon|ma|mes|ton|ta|tes|notre|votre|vos) [\p{L}]+) (est|sont) où$/u,
        'où $2 $1',
      )
      .replace(
        /^(?:ça te dit de |ça vous dit de |tu veux |vous voulez )(?=\p{L}+(?:er|ir|re)\b)/u,
        'vous voulez ',
      )

      .replace(/^(?:est ce qu'on peut|pourrait on|on pourrait|on peut) /, 'on peut ')
      .replace(
        /^(?:qu'est ce que tu dis|que penses tu|qu'est ce que tu penses) de /,
        'tu penses quoi de ',
      )
    if (/\b(?:shall we|let's|why don't we|how about|should we)\b/.test(cue))
      x = x.replace(/^et si on (\p{L}+)(?= |$)/u, (m, v) => {
        const t = morphologyIndex()
          .fr.get(v)
          ?.find((t) => t.tense === 'imparfait' && t.index === 2)
        const p = verbs[t?.lemma]?.present?.[2]
        return p ? 'on ' + p : m
      })
    if (/\b(?:do you have|have you got|is there|are there)\b/.test(cue))
      x = x.replace(/^(?:auriez vous|aurais tu|vous avez|tu as) /, 'vous avez ')
  }
  if (/\b(?:we|we're)\b/.test(cue))
    x = x.replace(/^nous sommes (?=à |en |au |aux |dans |sur |chez |de |ici|là|les |le |la )/, 'on est ')
  if (
    /\b(?:i am|i'm|i have|i need)\b/.test(cue) &&
    !/\b(?:male|female|woman|man|girl|boy)\b/.test(cue)
  ) {
    x = x
      .replace(/^(?:je suis étudiant|je suis étudiante|je fais des études)$/, 'je fais des études')
      .replace(/^je (?:suis célibataire|ne suis pas mariée?|suis pas mariée?)$/, 'je suis célibataire')
      .replace(/^il me faut des /, "j'ai besoin de ")
  }
  if (/\b(?:have to|need to|must)\b/.test(cue)) {
    if (/\byou\b/.test(cue))
      x = x.replace(/^(?:tu dois|vous devez|il faut|il est nécessaire de) /, 'il faut ')
    if (/\bi\b/.test(cue) && question) x = x.replace(/^(?:je dois|faut il) /, 'je dois ')
  }
  if (
    /\b(?:free|available|vacant|where|located|situated|room|hotel|floor|office|near|beside|next to|opposite|station|toilet|bathroom|centre|center)\b/.test(
      cue,
    )
  )
    x = x.replace(/(^| )se trouve(nt)?(?= |$)/g, (_, p, n) => p + (n ? 'sont' : 'est'))
  if (/\b(?:would like|would love|want|fancy|feel like)\b/.test(cue))
    x = x
      .replace(/^je voudrais avoir (?=un |une |des |du |de la )/, 'je voudrais ')
      .replace(/^(?:je veux |j'ai envie de |j'ai envie d')/, 'je veux ')
  if (/\b(?:hate|hates|cannot stand|can't stand)\b/.test(cue))
    x = x.replace(
      /\b(?:déteste|a horreur de|ne supporte pas de|supporte pas de) (?=\p{L}+(?:er|ir|re)\b)/gu,
      'déteste ',
    )
  if (/\b(?:how much|cost|costs)\b/.test(cue))
    x = x.replace(/\b(?:coûte|vaut|fait) (?=\d|un |deux |trois |quatre |cinq |dix |cent )/, 'coûte ')
  if (/\b(?:name|called)\b/.test(cue))
    x = x
      .replace(/^il (?:s'appelle|se nomme) /, 'il se nomme ')
      .replace(/^son prénom est /, 'il se nomme ')
      .replace(/^(?:je m'appelle|moi c'est|mon prénom est) /, "je m'appelle ")
  if (/\b(?:introduce|meet|this is|here is|here's)\b/.test(cue))
    x = x.replace(/^(?:je te présente|je vous présente|voici) /, 'voici ')
  if (
    /\b(?:turn|continue|take|go|walk|follow|cross|ask|give|look|stop|keep|watch|pay|fill|call|wait|come|try)\b/.test(
      cue,
    ) &&
    !/\b(?:please|sir|madam|formal|informal|everyone)\b/.test(cue)
  )
    x = x.replace(/^(\p{L}+)(?= |$)/u, (m, v) => {
      const forms = (morphologyIndex().fr.get(v) || []).filter(
        (t) => t.tense === 'present' && t.index === 4,
      )
      if (forms.length !== 1) return m
      const [t] = forms
      const tu = verbs[t.lemma]?.present?.[1]
      return tu ? (t.lemma === 'aller' || t.lemma.endsWith('er') ? tu.replace(/s$/, '') : tu) : m
    })
  return x
}

// Whole verb phrases, keyed by the meaning of the source. Each entry
// inflects only the head. Keep particles and complements in their slots.
const predicateFamilies = [
  ['finish|finished|complete|completed', 'finir|terminer|achever'],
  ['start|started|began|begin', 'commencer|débuter'],
  ['end|ends|ended|expire|expires|expired', 'prendre fin|expirer'],
  ['seem|appear|seemed|seems|appears', 'paraître|sembler'],
  ['grasp|understand|understood|catch|caught', 'saisir|comprendre'],
  ['compensate for|offset|make up for', 'pallier|compenser'],
  ['hurt|harm|harmed', 'nuire|faire du tort'],
  ['urge|urges|invite|invites|encourage', 'inviter|engager|encourager'],

  ['realise|realize|notice|realized|realised', 's’apercevoir|se rendre compte'],
  ['leave|left|go away|went away', 'partir|s’en aller'],

  ['use|used', 'employer|utiliser'],

  ['give up|gave up|abandon|abandoned', 'renoncer à|abandonner'],

  ['hurry|hurry up|rush', 'se dépêcher|se hâter'],

  ['consider|considering|thinking of|plan to', 'envisager de|penser à'],
  ['believe|suppose|imagine', 'supposer|imaginer'],
  ['stay|staying|live|living', 'loger|habiter|résider'],

  ['get|buy|buying|bought', 'acheter|prendre'],

  ['cost|costs|worth', 'coûter|valoir'],
  ['fill|complete|fill in', 'remplir|compléter'],
  ['try|taste|sample', 'essayer|goûter'],

  ['love|loves', 'adorer|aimer beaucoup|aimer énormément'],

  ['walk|walking', 'marcher|aller à pied'],

  ['stand|put up with|tolerate', 'supporter|tolérer'],
  ['go to bed|going to bed', 'se coucher|aller au lit'],
  ['meet|meeting', 'se retrouver|se donner rendez vous'],

  ['want|feel like|wants', 'vouloir|avoir envie de'],
  ['hate|detest|hate to', 'détester|avoir horreur de'],

  ['called|name', 's’appeler|se nommer'],

  ['happen|happened|occur|occurred|take place|held', 'avoir lieu|se tenir|se dérouler'],
  ['think of|think about', 'penser à|songer à'],
  ['happen|happens', 'arriver|se produire'],
  ['apologize|apologise', 's’excuser|demander pardon'],

  ['reported|report|reports', 'faire état de|signaler'],
  ['seems|looks like|resembles', 'ressembler à|avoir tout de'],
  ['comes down to|lies|rests', 'résider dans|tenir à'],
  ['in charge|responsibility|up to', 'incomber|revenir'],

  ['put on|putting on', 'mettre|enfiler'],
]

let predicateIndex
function predicateForms() {
  if (predicateIndex) return predicateIndex
  predicateIndex = new Map()
  for (const [gloss, list] of predicateFamilies) {
    const family = list
      .replaceAll('’', "'")
      .split('|')
      .map((chunk) => {
        const parts = chunk.split(' ')
        let n = parts.length
        while (n > 1 && !verbs[parts.slice(0, n).join(' ')]) n--
        const lemma = parts.slice(0, n).join(' ')
        return { row: verbs[lemma], lemma, tail: parts.slice(n).join(' ') }
      })
    const index = family.map(({ row, lemma, tail }) => {
      const out = new Map()
      const add = (slot, v) => {
        if (typeof v !== 'string' || !v) return
        const form = norm(v + (tail ? ' ' + tail : ''))
        out.set(slot, form)
      }
      add('inf', lemma)
      if (row) {
        for (const tense of [
          'present',
          'imparfait',
          'futur simple',
          'conditionnel présent',
          'passé simple',
          'subjonctif présent',
        ]) {
          const forms = row[tense]
          if (Array.isArray(forms)) forms.forEach((v, i) => add(tense + i, v))
        }
        if (typeof row['past participle'] === 'string')
          for (const suffix of ['', 'e', 's', 'es']) add('pp' + suffix, row['past participle'] + suffix)
      }
      return out
    })
    for (const cue of gloss.split('|')) {
      const key = cue.split(' ')[0]
      if (!predicateIndex.has(key)) predicateIndex.set(key, [])
      predicateIndex.get(key).push({ cue, index })
    }
  }
  return predicateIndex
}

function predicateMatch(a, b, cue) {
  if (!a || !b || a === b || !cue) return false
  // Only compare one predicate at a time, with identical surroundings.
  const tokens = (s) => s.replace(/\b(j|n|l|d|qu|m|s|t)'/g, '$1e ').split(' ')
  const l = tokens(a),
    r = tokens(b)
  if (Math.abs(l.length - r.length) > 5) return false
  let i = 0
  while (i < l.length && l[i] === r[i]) i++
  const padded = ' ' + cue + ' '
  for (const word of new Set(cue.split(' '))) {
    for (const { cue: source, index } of predicateForms().get(word) || []) {
      if (!padded.includes(' ' + source + ' ')) continue
      for (const left of index)
        for (const [slot, form] of left) {
          if (!a.includes(form)) continue
          const part = tokens(form)
          for (let start = Math.max(0, i - part.length); start <= i; start++) {
            if (!part.every((w, j) => l[start + j] === w)) continue
            for (const right of index) {
              const other = right.get(slot)
              if (!other || form === other) continue
              if (
                slot.startsWith('pp') &&
                [form, other].some((v) => /^(?:parti|été|allé|eu|tenu|déroulé|arrivé|produit)/.test(v))
              )
                continue
              const next = tokens(other)
              if (!next.every((w, j) => r[start + j] === w)) continue
              if (l.slice(start + part.length).join(' ') === r.slice(start + next.length).join(' '))
                return true
            }
          }
        }
    }
  }
  return false
}

function frenchTime(x, cue) {
  x = x
    .replace(/\b(?:tous les (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)s)\b/g, 'le $1')
    .replace(/\b(?:dans|pendant|pour) (?:deux semaines|quinze jours)\b/g, (m) =>
      /\bfortnight\b|two weeks/.test(cue) ? m.split(' ')[0] + ' deux semaines' : m,
    )
    .replace(
      /\b(?:premier|1er|première|1re|deuxième|2e|troisième|3e|quatrième|4e|cinquième|5e|sixième|6e|septième|7e|huitième|8e|neuvième|9e|dixième|10e)\b/gu,
      (w) =>
        ({
          premier: '1er',
          première: '1re',
          deuxième: '2e',
          troisième: '3e',
          quatrième: '4e',
          cinquième: '5e',
          sixième: '6e',
          septième: '7e',
          huitième: '8e',
          neuvième: '9e',
          dixième: '10e',
        })[w] || w,
    )
  if (/\bhow long\b/.test(cue))
    x = x.replace(
      /^(?:on met combien de temps|il faut combien de temps|combien de temps faut il|combien de temps on met) pour /,
      'il faut combien de temps pour ',
    )
  if (/\bwhat time\b/.test(cue))
    x = x
      .replace(
        /^(?:à quelle heure (?:a lieu|est)|c'est à quelle heure) (la |le |les |l')/,
        'à quelle heure est $1',
      )
      .replace(/^(le matin|le soir|demain|ce soir) (.+) à quelle heure$/, 'à quelle heure $2 $1')
  return x
}

// Exclamatives, partitive questions and impersonal advice keep their
// arguments in the comparison form. Derive finite forms from the course.
function frenchClauseForms(x, cue, q, raw) {
  x = x.replace(
    /\b(?:elle|il) s'est vu (refuser|accorder|proposer|imposer|retirer|attribuer) /g,
    (_, v) => 'on lui a ' + v.slice(0, -2) + 'é ',
  )
  if (/[!]/.test(q.fr) || /^what (?:an? |a )/.test(cue)) {
    x = x.replace(/^qu'est ce que c'est (\p{L}+) comme (\p{L}+)$/u, (_, adj, noun) => {
      const g = genderOf(noun)
      if (!g) return _
      return (
        'comme ' + (g === 'f' ? 'cette ' : /^[aeiou]/.test(noun) ? 'cet ' : 'ce ') + noun + ' est ' + adj
      )
    })
  }
  if (q.fr?.includes('?')) {
    x = x.replace(
      /^(combien de [\p{L}]+) (\p{L}+) (?:t )?(il|elle|on|nous|tu|vous)(.*)$/u,
      (m, obj, v, p, rest) => {
        if (!raw.toLowerCase().includes('-' + p)) return m
        const person = { il: 2, elle: 2, on: 2, nous: 3, tu: 1, vous: 4 }[p]
        return morphologyIndex()
          .fr.get(v)
          ?.some((t) => t.index === person)
          ? p + ' ' + v + ' ' + obj + rest
          : m
      },
    )
  }
  if (/\b(?:need|have to|must|should|ought to)\b/.test(cue)) {
    x = x
      .replace(
        /^(?:est ce qu')?(?:il faut que |il faudrait que )(je |j'|tu |il |elle |nous |vous |ils |elles |on )((?:me |m'|te |t'|se |s'|nous |vous )?)(\p{L}+)(?= |$)/u,
        (m, subject, refl, verb) => {
          const i = {
            'je ': 0,
            "j'": 0,
            'tu ': 1,
            'il ': 2,
            'elle ': 2,
            'on ': 2,
            'nous ': 3,
            'vous ': 4,
            'ils ': 5,
            'elles ': 5,
          }[subject]
          const slot = m.includes('faudrait') ? 'conditionnel présent' : 'present'
          const f = verbs.devoir?.[slot]?.[i]
          if (!f) return m
          const forms = (morphologyIndex().fr.get(verb) || []).filter(
            (t) => t.tense === 'subjonctif présent' && t.index === i,
          )
          if (forms.length !== 1) return m
          const inf = forms[0].lemma
          const prefix = ['me', 'te', 'se', 'nous', 'vous', 'se'][i]
          if (refl && refl.replace(/[' ]$/, '') !== prefix.replace(/e$/, '') && refl.trim() !== prefix)
            return m
          const r = refl
            ? /^[aeioué]/.test(inf) && prefix.endsWith('e')
              ? prefix[0] + "'"
              : prefix + ' '
            : ''
          return (i === 0 ? 'je ' : subject) + f + ' ' + r + inf
        },
      )
      .replace(/^(dois|devrais) je /, (m, v) =>
        raw.toLowerCase().includes(v + '-je') ? 'je ' + v + ' ' : m,
      )
      .replace(/^j'ai besoin (?:de |d')(?=\p{L}+(?:er|ir|re)(?: |$))/u, 'je dois ')
  }
  // Use a simple verbal paraphrase for light verbs and their objects.

  x = x
    .replace(/\b(?:ne|n') (\p{L}+) point /gu, 'ne $1 pas ')
    .replace(/^sans (.{1,50}) point (de |d')/, 'sans $1 pas $2')
    .replace(/^c'est aussi /, "en plus c'est ")
    .replace(/^(?:tout le monde|chacun) (?=a |doit |sait |peut |veut )/, 'tout le monde ')
    .replace(/^bonjour à vous (?=madame|monsieur|mademoiselle)/, 'bonjour ')

    .replace(
      /\b(?:ils|elles) se sont vu (refuser|accorder|proposer|imposer|retirer|attribuer) /g,
      (_, v) => 'on leur a ' + v.slice(0, -2) + 'é ',
    )
    .replace(/\b(?:est|sont) (?:en péril|en danger)\b/g, (m) => m.replace('en péril', 'en danger'))

  if (
    /\b(?:both|and)\b/.test(cue) &&
    !/\b(?:before|then|respectively|after|first|followed|between)\b/.test(cue)
  ) {
    x = x.replace(
      /^((?:on a|nous avons|j'ai|il a|elle a|ils ont|elles ont|tu as|vous avez) )((?:un|une|deux|trois|quatre|cinq) \p{L}+) et ((?:un|une|deux|trois|quatre|cinq) \p{L}+)$/u,
      (_, p, a, b) => p + [a, b].sort().join(' et '),
    )
  }
  if (/\b(?:report|mention|indicate|reports|state|reported|stated)\b/.test(cue))
    x = x.replace(
      /\b(?:font état|signalent|mentionnent) (?:de |d')?(?=un |une |plusieurs )/g,
      'signalent ',
    )
  if (/\b(?:lies|rests|consists)\b/.test(cue))
    x = x
      .replace(/\b(?:réside dans le|tient au) /, 'réside dans le ')
      .replace(/\b(?:consiste à |réside dans le fait de )/, 'consiste à ')
  if (/\b(?:responsibility|up to|duty|falls|task)\b/.test(cue))
    x = x.replace(/\b(?:incombe|revient) (à |au |aux )/, 'revient $1')
  return x
}

function writtenFrench(x, cue, q) {
  x = x
    .replace(
      /\b(un|une|1) (euro|dollar|livre|franc|centime|heure|minute|seconde|jour|semaine|mois|an|kilomètre|mètre|litre|kilo)\b/g,
      (m, n, u) => {
        const feminine = /^(livre|heure|minute|seconde|semaine)$/.test(u)
        return n === '1' || n === (feminine ? 'une' : 'un') ? '1 ' + u : m
      },
    )
    .replace(/\b(?:dès le premier jour|dès le début)\b/g, 'dès le début')
    .replace(
      /\b(les seuls|les seules|les premiers|les premières|les derniers|les dernières) (\p{L}+) qui (?:aient|ont) /gu,
      '$1 $2 à avoir ',
    )
    .replace(
      /\b(l[ae] seul(?:e)?|le premier|la première|le dernier|la dernière) (\p{L}+) qui (?:ait|a) /gu,
      '$1 $2 à avoir ',
    )
    .replace(/\b(?:en plus c'est|c'est aussi) /g, "c'est également ")
    .replace(/\b(?:à quoi sert il|ça sert à quoi|à quoi ça sert)\b/g, 'ça sert à quoi')
    .replace(/\b(?:il paraît|il semble) que /g, 'il semble que ')
    .replace(/\b(me|te|lui|leur|nous|vous) paraît /g, '$1 semble ')
    .replace(/\b(?:toutefois|mais) (il|elle|nous|ils|elles|on|vous|tu|je) /g, 'mais $1 ')
    .replace(/\b(?:je ne saurais pas|je ne saurais) (quoi|comment|où) /g, 'je ne saurais $1 ')
    .replace(
      /\b(?:bien parler|parler très bien) (français|anglais|espagnol|allemand|italien)/g,
      'bien parler $1',
    )
    .replace(
      /\b(?:un peu|quelque peu) (?=difficile|compliqué|surpris|inquiet|déçu|fatigué|étrange)/g,
      'un peu ',
    )
    .replace(/\b(?:il faut que|il est nécessaire que) /g, 'il faut que ')

    .replace(/\b(?:se dépêche|se hâte) de /g, 'se dépêche de ')
    .replace(/\b(?:c'est|voilà) (le plus|la plus|les plus|le moins|la moins|les moins) /g, "c'est $1 ")
    .replace(/\b(?:j'ai envie de |j'aimerais )(?=\p{L}+(?:er|ir|re)\b)/gu, (m) =>
      /\b(?:feel like|would like|i'd like)\b/.test(cue) ? "j'aimerais " : m,
    )
    .replace(/\b(?:a tout d'un|ressemble fort à un) /g, "a tout d'un ")
  if (/\b(?:one|we|us|you)\b/.test(cue) && !/\b(?:our|ourselves|ours)\b/.test(cue))
    x = x.replace(/^(en \p{L}ant(?: \p{L}+)?) nous (\p{L}+)(?= |$)/u, (m, intro, v) => {
      const alt = registerIndex().get('3 ' + v)
      return alt ? intro + ' on ' + alt : m
    })
  if (q.fr?.includes('?')) {
    x = x.replace(
      /^((?:où |comment |quand |pourquoi )?)(?:est ce qu')?il faut que (je |j')(m'|me )?(\p{L}+)(?= |$)/u,
      (m, w, subject, refl, v) => {
        const inf = (morphologyIndex().fr.get(v) || []).find(
          (t) => t.tense === 'subjonctif présent' && t.index === 0,
        )?.lemma
        if (!inf) return m
        return w + 'je dois ' + (refl || '') + inf
      },
    )
  }
  if (/\b(?:without|if it were not for)\b/.test(cue)) {
    x = x.replace(/^n'était /, 'sans ')
  }
  if (/\b(?:end up|ended up|eventually|finally|in the end)\b/.test(cue))
    x = x.replace(/\bfini par (\p{L}+)(?= |$)/gu, (m, v) => {
      const part = verbs[v]?.['past participle']
      return typeof part === 'string' ? 'finalement ' + part : m
    })
  if (/\b(?:free|admission|entrance)\b/.test(cue)) x = x.replace(/\b(gratuit|gratuite) d'accès\b/g, '$1')
  return x
}

// French changes in focus and register. Keep pronouns, tense, and the
// complement of a role or obligation intact.
function paraphraseFrenchSyntax(x, cue, raw) {
  x = x
    .replace(
      /\b(suis|es|est|sommes|êtes|sont|était|étaient|soit|soient|serait|seraient) (?:menacée?s?|en danger) de /g,
      '$1 en danger de ',
    )
    .replace(/\b(pas|même pas) (un|une) seul(?:e)? /g, '$1 $2 ')
    .replace(/\b(à qui|à quelle \p{L}+) (?:incombe|revient) /gu, '$1 revient ')

    .replace(/\b(?:dépêche|hâte) toi\b/g, 'dépêche toi')
    .replace(/\b(?:dépêchez|hâtez) vous\b/g, 'dépêchez vous')
    .replace(
      /\b(sans|pour|avant de) (me |te |se |nous |vous )en (?:apercevoir|rendre compte)\b/g,
      '$1 $2en rendre compte',
    )
    .replace(/\b(?:s'en apercevoir|s'en rendre compte)\b/g, "s'en rendre compte")
    .replace(
      /\b(?:ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient) dit en réponse (?:que |qu')/g,
      (m) => m.replace('dit en réponse', 'répondu'),
    )
    .replace(/\b(?:jusqu'au|même le) (?=\p{L}+$)/u, (m) => (/\beven\b/.test(cue) ? 'même le ' : m))
    .replace(/\b(?:sondage d'opinion|sondage) (?=que |sur |auprès )/g, 'sondage ')
    .replace(
      /^(?:je fais de l'|je souffre d')(?=hypertension|asthme|eczéma|arthrite|anémie)/,
      "je souffre d'",
    )

  if (/\b(?:broke|broken|fractured)\b/.test(cue)) {
    x = x.replace(
      /^(il|elle) s'est (cassé|fracturé) (le|la) (bras|poignet|pied|nez|doigt|coude|genou|jambe|main|cheville|hanche|clavicule)(?= |$)/,
      (_, p, v, d, n) =>
        p + ' a ' + (d === 'la' ? 'une ' : 'un ') + n + ' ' + v + (d === 'la' ? 'e' : ''),
    )
  }
  if (raw.includes('?')) {
    // Complex inversion repeats the noun's pronoun. Verify it before removal.
    x = x.replace(
      /\b(les|la|le) (\p{L}+(?: \p{L}+)?) (se |s'|)(est|sont|a|ont|va|vont|peut|peuvent|doit|doivent) (?:t )?(ils?|elles?)\b/gu,
      (m, d, n, clitic, v, p) => {
        const plural = d === 'les'
        if (!raw.toLowerCase().includes('-' + p) || plural !== p.endsWith('s')) return m
        const g = plural ? genderOf(n.split(' ')[0].replace(/s$/, '')) : d === 'le' ? 'm' : 'f'
        if (!g || g !== (p.startsWith('elle') ? 'f' : 'm')) return m
        return d + ' ' + n + ' ' + clitic + v
      },
    )
  }
  return x
}

// In a search, the indefinite partitive disappears after "recherche de".
// Preserve the determiner of a specific object (du dossier, de la gare).
function frenchSearchForm(x, cue) {
  if (!/\b(?:looking for|searching for|trying to find|look for)\b/.test(cue)) return x
  return x.replace(
    /^(je cherche|je recherche|tu cherches|tu recherches|il cherche|elle cherche|nous cherchons|vous cherchez|ils cherchent|elles cherchent) (.+)$/,
    (_, verb, obj) => {
      const person = verb.split(' ')[0]
      const aux = {
        je: 'suis',
        tu: 'es',
        il: 'est',
        elle: 'est',
        nous: 'sommes',
        vous: 'êtes',
        ils: 'sont',
        elles: 'sont',
      }[person]
      const part = obj.replace(/^(du |des |de la |de l')/, '')
      if (!part) return _
      const noun = part.replace(/^le /, 'du ').replace(/^les /, 'des ')
      const complement = noun !== part ? noun : (/^[aeiouéèêà]/.test(noun) ? "d'" : 'de ') + noun
      return person + ' ' + aux + ' à la recherche ' + complement
    },
  )
}

// Derive emphatic predicates and short imperatives from the same forms
// as normal clauses, preserving the experiencer and body part.
function frenchFocus(x, cue, raw) {
  if (/\b(?:hurt|hurts|ache|aches|headache|stomachache|toothache|pain|sore)\b/.test(cue)) {
    x = x
      .replace(
        /^c'est (ici|là|au \p{L}+|à la \p{L}+|à l'\p{L}+|aux \p{L}+) (?:que |qu')(.+ mal)$/u,
        '$2 $1',
      )
      .replace(/ (?:une douleur|des douleurs) (au |aux |à la |à l')/, ' mal $1')
      .replace(
        /^(le |la |les |l')(\p{L}+) (me|te|lui|nous|vous|leur) (fait|font) mal$/u,
        (m, d, n, p, v) => {
          if ((d === 'les ') !== (v === 'font')) return m
          return p + ' mal ' + { 'le ': 'au ', 'la ': 'à la ', 'les ': 'aux ', "l'": "à l'" }[d] + n
        },
      )
      .replace(/^ça (me|te|lui|nous|vous|leur) fait mal (ici|là)$/, '$1 mal $2')
      .replace(
        /^(j'ai|tu as|elle a|il a|nous avons|vous avez|ils ont|elles ont) mal /,
        (_, p) =>
          ({
            "j'ai": 'me',
            'tu as': 'te',
            'elle a': 'lui',
            'il a': 'lui',
            'nous avons': 'nous',
            'vous avez': 'vous',
            'ils ont': 'leur',
            'elles ont': 'leur',
          })[p] + ' mal ',
      )
  }
  if (/\b(?:what matters|what counts|important|essential)\b/.test(cue))
    x = x.replace(
      /^(?:ce qui compte|ce qui importe|l'essentiel) (?:à mes yeux|pour moi) /,
      'ce qui compte pour moi ',
    )
  if (/\b(?:to myself|for myself|of my own)\b/.test(cue)) x = x.replace(/ pour moi même$/, ' pour moi')
  if (/\b(?:tight|loose|small|large|short|long|big)\b/.test(cue))
    x = x
      .replace(/c'est (un peu |trop |très )?(?:juste|serré) pour moi$/, (m, d) =>
        cue.includes('tight') ? 'ça me serre ' + (d || '').trim() : m,
      )
      .trim()
  // Question inversion with an intervening object pronoun.
  if (raw.includes('?')) {
    x = x.replace(
      /^((?:pourquoi |comment |quand |où |à quelle heure |combien )?)((?:(?:le|la|les|lui|leur|me|nous|vous|en|y) )?)(\p{L}+) (?:t )?(tu|il|elle|on|nous|vous|ils|elles)(?= |$)/u,
      (m, wh, obj, v, p) => {
        const i = { tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }[p]
        const link = i === 2 && !/[dt]$/.test(v) ? '-t-' : '-'
        if (
          !raw.toLowerCase().includes(v + link + p) ||
          !morphologyIndex()
            .fr.get(v)
            ?.some((f) => f.index === i)
        )
          return m
        return wh + p + ' ' + obj + v
      },
    )
  }
  return x
}

// Move the interrogative group as one unit. Never strip a preposition,
// and leave ambiguous or unhyphenated inversions to the normal grader.
function frenchQuestions(x, raw, cue) {
  const prefix =
    x.match(/^(au fait|excusez moi|pardon|dites moi|alors|et toi|et vous|bonjour|allô) /)?.[0] || ''
  x = x.slice(prefix.length)
  const wh =
    '(?:(?:dans |de |à |avec |sur |pour )?quel(?:le)?s? [\\p{L}]+|à quelle heure|combien(?: de [\\p{L}]+)?|quand|où|pourquoi|comment)'
  x = x
    .replace(
      new RegExp(
        '^(' +
          wh +
          ' )?(?:est ce que |est ce qu\\x27)(?=tu |vous |nous |je |on |il |elle |ils |elles |[\\\\p{L}]+ (?:est|a|va|vient|travaille) )',
        'u',
      ),
      '$1',
    )
    .replace(
      new RegExp(
        '^(' +
          wh +
          ' )?((?:(?:vous|nous|me|te|en|lui|leur|le|la|les) )?)([\\\\p{L}]+) (tu|vous|nous|je)(?= |$)',
        'u',
      ),
      (m, w = '', cl, v, p) => {
        const index = { je: 0, tu: 1, vous: 4, nous: 3 }[p]
        if (
          !raw.toLowerCase().includes(v + '-' + p) ||
          !morphologyIndex()
            .fr.get(v)
            ?.some((t) => t.index === index)
        )
          return m
        return w + p + ' ' + cl + v
      },
    )
    .replace(
      new RegExp(
        '^((?:je|tu|il|elle|vous|nous|on|ils|elles) (?:(?:vous|nous|me|te|en|lui|leur|le|la|les) )?[\\\\p{L}]+) (' +
          wh +
          ')$',
        'u',
      ),
      '$2 $1',
    )
    .replace(
      /^qu'est ce que ((?:je|tu|elle|il|vous|nous|on) (?:vous |te |me |nous |lui |leur )?\p{L}+)$/u,
      '$1 quoi',
    )
    .replace(
      /^(?:est ce que )?(?:vous avez|tu as) (quelle heure|quel âge|quelle taille)$/,
      '$1 vous avez',
    )
  if (/\b(?:do you have|have you got|do you need|have you)\b/.test(cue))
    x = x.replace(/^(?:vous auriez|tu aurais) /, 'vous avez ')
  if (/\b(?:shall we|how about|why not|let's|should we)\b/.test(cue)) {
    x = x.replace(/^et si on (se |s')(\p{L}+)(?= |$)/u, (m, cl, v) => {
      const f = morphologyIndex()
        .fr.get(v)
        ?.find((t) => t.tense === 'imparfait' && t.index === 2)
      const present = verbs[f?.lemma]?.present?.[2]
      return present ? 'on ' + cl + present : m
    })
  }
  return prefix + x
}

// Validate the clitic against the subject before moving between registers.
// Do not infer plural agreement from "you".
function frenchRegisterFrames(x, cue) {
  if (
    /\b(?:formal|informal|singular|plural|everyone|madam|sir|both|guys|yourselves|yourself)\b/.test(cue)
  )
    return x
  if (/\bwe\b/.test(cue)) {
    x = x.replace(/(^| )nous nous (\p{L}+)(?= |$)/gu, (m, p, v) => {
      const alt = registerIndex().get('3 ' + v)
      return alt ? p + 'on ' + (/^[aeioué]/.test(alt) ? "s'" : 'se ') + alt : m
    })
  }
  if (/\byou\b/.test(cue) && !/\b(?:ton|ta|tes|votre|vos|toi|madame|monsieur)\b/.test(x)) {
    x = x
      .replace(/(^| )tu (te |t')(\p{L}+)(?= |$)/gu, (m, p, c, v) => {
        const alt = registerIndex().get('1 ' + v)
        return alt ? p + 'vous vous ' + alt : m
      })
      .replace(
        /(^| )tu (veux|vas|peux|dois|voudrais|aimerais|pourrais) (?:te |t')(\p{L}+(?:er|ir|re))(?= |$)/gu,
        (m, p, v, inf) => {
          const alt = registerIndex().get('1 ' + v)
          return alt ? p + 'vous ' + alt + ' vous ' + inf : m
        },
      )
  }
  return x
}

function frenchPresentReading(x, cue) {
  if (
    !/\b(?:am|is|are|i'm|we're|they're|you're|he's|she's) [a-z]+ing\b/.test(cue) ||
    /\b(?:always|every|never|often|normally|usually|tomorrow|tonight|next)\b/.test(cue)
  )
    return x
  return x.replace(
    /^(je|tu|il|elle|on|nous|vous|ils|elles) (\p{L}+) en train (de |d')(\p{L}+)(?= |$)/u,
    (m, p, aux, de, inf) => {
      const i = { je: 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }[p]
      const v = verbs[inf]?.present?.[i]
      if (
        !v ||
        verbs['être'].present[i] !== aux ||
        de !== (/^[aeioué]/.test(inf) ? "d'" : 'de ') ||
        /\s/.test(v)
      )
        return m
      return (p === 'je' && /^[aeioué]/.test(v) ? "j'" : p + ' ') + v
    },
  )
}
