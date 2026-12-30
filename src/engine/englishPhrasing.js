function spokenEnglish(x, cue, q) {
  x = expandAuxiliaries(x)
    .replace(/\bi'm /g, 'i am ')
    .replace(/\b(we|you|they)'re /g, '$1 are ')
    .replace(/\b(i|you|he|she|we|they|it)'d not /g, '$1 would not ')
    .replace(/\b(i|you|he|she|we|they|it)'d (like|rather|prefer|love|say|be|have to) /g, '$1 would $2 ')
    .replace(/\b(i|you|he|she|we|they|it)'ll /g, '$1 will ')
    .replace(/\b(i|you|we|they)'ve /g, '$1 have ')
    .replace(/\b(it|that|there|what|where|who|how|she|he)'s (?!been |got |just )/g, '$1 is ')
    .replace(/\b(he|she|it)'s just /g, '$1 has just ')
    .replace(
      /\b(he|she|it) has just (?=[a-z]+ed\b|bought\b|read\b|left\b|made\b|had\b|sent\b)/g,
      '$1 just ',
    )
    .replace(/\b(am|is|are|was|were|be|been) in a position to /g, '$1 able to ')
    .replace(/\b(be|are|is|was|were) situated in /g, '$1 in ')
    .replace(/\b(close by|close to|near to) (?=the |a |my |our |this |your )/g, 'near ')
    .replace(/\b(in order to|so as to) /g, 'to ')
    .replace(/\b(due to the fact that|owing to the fact that) /g, 'because ')
    .replace(/\b(despite the fact that|in spite of the fact that) /g, 'although ')
    .replace(/\b(in spite of) /g, 'despite ')
    .replace(/\b(as a consequence of) /g, 'as a result of ')
    .replace(/\b(at the present time|at this moment in time|right now|at the moment)\b/g, 'currently')
    .replace(
      /\b(think|thought|say|says|said|knew|know|hope|hoped|imagine|understand|feel|felt|tell me|told me|found|mean|means|prove|proves|showed|suggested|convinced|clear|possible|likely|certain|obvious|important|essential|necessary|surprised|glad|happy|sorry|fact|idea|problem|point|reason) that (?=(?:i|he|she|we|you|it|they|the|my|our|their|his|her|there|this)\b)/g,
      '$1 ',
    )
    .replace(
      /\b(organis|realis|recognis|criticis|emphasis|apologis|analys)(e|ed|es|ing)\b/g,
      (_, v, e) => v.slice(0, -1) + 'z' + e,
    )
    .replace(/\b(col|fav|lab|hon|harb|neighb|behavi)our(s|hood|ite|ites)?\b/g, '$1or$2')
  if (q.fr?.includes('?')) {
    x = x
      .replace(
        /^(?:please )?((?:could|can|would|may|will) (?:i|we|you)) (?:please )?(.+?)(?: please)?$/,
        '$1 $2',
      )
      .replace(/^(?:may|can|could) (i|we) (?!not |have (?:been|had|done|seen)\b)/, 'can $1 ')
      .replace(/^(do|would) you mind if /, 'do you mind if ')
      .replace(/^(?:would you care for|would you like to have) /, 'would you like ')
      .replace(/^(?:what|how) about (you|him|her|them|us)$/, 'what about $1')
    if (
      /^(?:est ce que )?(?:pourriez|pouvez|peux|pourrais|voudriez|veux|voulez|aimeriez|souhaitez|désirez|vous|tu|serait)/.test(
        cue,
      )
    )
      x = x.replace(
        /^(what |when |where |how )?(?:would you like|do you want|would you want|do you wish) /,
        '$1would you like ',
      )
    if (
      /\b(?:veux|veut|aimerais|préférerais|voudrais|voudriez|pouvez|pourriez|peux|peut|possible|permettez|accepteriez|conseille|recommandez)\b/.test(
        cue,
      )
    )
      x = x.replace(
        /^(could|can|would) you (?!like|want|mind|rather|prefer|have |not |be )/,
        'could you ',
      )
  }
  if (/\b(?:nom|appelle|appelles|appelez)\b/.test(cue)) {
    x = x
      .replace(
        /^(my|his|her) name(?:'s| is) /,
        (_, p) => ({ my: 'i am ', his: 'he is ', her: 'she is ' })[p],
      )
      .replace(/^(i am|he is|she is) called /, '$1 ')
  }
  if (
    /\b(?:temps|heure|soir|matin|demain|samedi|dimanche|lundi|mardi|mercredi|jeudi|vendredi)\b/.test(cue)
  )
    x = x.replace(
      /\b(tomorrow|yesterday|last|saturday|sunday|monday|tuesday|wednesday|thursday|friday) night\b/g,
      '$1 evening',
    )
  x = positionAdjunct(
    x,
    /^((?:today|tonight|now|yesterday|tomorrow|this|next|last)(?: (?:morning|evening|afternoon|week|month|year|weekend))?|on (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?) ((?:i|we|they|he|she|it|you|there|can|do|did|will|are|is) .+)$/,
  )
  x = writtenEnglish(englishClauseForms(informalEnglish(x, cue, q), cue, q), cue)
  x = englishTime(commonEnglishPhrasing(x, cue, q.fr?.includes('?')), cue)
  x = conversationalEnglishSyntax(personalOrigin(x, cue, false), cue, q.fr?.includes('?'))
  x = englishFocus(x, cue, q.fr?.includes('?'))
  x = serviceEnglish(x, cue, q.fr?.includes('?'))
  x = englishRegister(x, cue, q.fr?.includes('?'))
  return englishStructure(q.fr?.includes('?') ? englishQuestion(politeEnglish(x, cue), cue) : x, cue, q)
}

// Alternate questions preserve tense and subject. Accept a progressive
// reading of a French present only with evidence for the source verb.
function englishQuestion(text, cue) {
  const progressive = text.match(
    /^(why|what|where|when|how|what time) (are|is|am) (we|they|you|i|she|he|it) ([a-z]+ing)(.*)$/,
  )
  if (
    progressive &&
    !/\b(?:often|usually|always|now|every|never|still|currently|normally|en train de|depuis|toujours|souvent|chaque|maintenant)\b/.test(
      text + ' ' + cue,
    )
  ) {
    const [, wh, aux, who, action, rest] = progressive
    const person = { i: 0, you: 1, he: 2, she: 2, it: 2, we: 3, they: 5 }[who]
    if (aux === (person === 0 ? 'am' : person === 2 ? 'is' : 'are')) {
      const { fr, translations } = morphologyIndex()
      for (const word of cue.replace(/\bj'/g, '').split(' ')) {
        for (const { lemma, index, tense } of fr.get(word) || []) {
          if (
            tense !== 'present' ||
            !(index === person || (person === 1 && index === 4) || (person === 3 && index === 2))
          )
            continue
          for (const verb of translations.get(lemma) || []) {
            if (/^(be|have|know|love|believe|want|need|think|see|smell|go)$/.test(verb)) continue
            if (gerundBase(action) === verb)
              return wh + (person === 2 ? ' does ' : ' do ') + who + ' ' + verb + rest
          }
        }
      }
    }
  }
  return text
    .replace(/^what is the name of (.+)$/, 'what is $1 called')
    .replace(/^how (?:do you spell|is) (this|it|that)(?: spelled)?$/, (m) =>
      m.includes('spell') ? 'how do you spell it' : m,
    )
    .replace(/^what (?:would you like|do you want) to (drink|eat)$/, 'what will you have to $1')
    .replace(/^(?:what time|when) (?:shall|should) we /, (m) => m.replace('shall', 'should'))
    .replace(
      /^(?:may|can|could) (we|i) (?:get|have) (?=a |an |some |the |your |two |three |one |it )/,
      'can $1 have ',
    )
    .replace(/^could (we|i) possibly /, 'can $1 ')
    .replace(/^would you care to /, 'would you like to ')
    .replace(/^(how|what) about (?:you|yourself)$/, 'how about you')
    .replace(/^have you got (.+)$/, 'do you have $1')
    .replace(/^(?:have you|do you have) any /, 'do you have ')
    .replace(/^(?:where is|where can i find) (the .+)$/, 'where is $1')
}

// A preference for an action can use an infinitive or a gerund.
// Retrieve the base from attested lemmas, avoiding blind suffix stripping.
let gerundLemmas
function gerundBase(ing) {
  if (!gerundLemmas) {
    gerundLemmas = new Map()
    for (const base of morphologyIndex().base) {
      const stem = base
        .replace(/ie$/, 'y')
        .replace(/(?<![ey])e$/, '')
        .replace(
          /^(run|swim|sit|get|stop|put|shop|begin|plan|prefer|cut|forget|win|jog|chat|admit|regret|fit|let|set|drop|wrap|hit)$/,
          '$1' + base.at(-1),
        )
      const key = stem + 'ing'
      gerundLemmas.set(key, gerundLemmas.has(key) ? null : base)
    }
  }
  return gerundLemmas.get(ing)
}

function politeEnglish(x, cue) {
  const preference =
    /(?:^| )(?:envie|dit|aimerais|aimeriez|voudrais|voudriez|veux|veut|voulez|souhaitez|plairait|tente|désirez|préférez|préfères|prendrez)(?: |$)/.test(
      cue,
    )
  if (preference) {
    x = x
      .replace(
        /^(?:(what|when|where|how) )?(?:would you care to|would you like to|do you wish to|do you want to) /,
        (_, w) => (w ? w + ' ' : '') + 'would you like to ',
      )
      .replace(/^(?:do you (?:fancy|feel like)|how about|what about) ([a-z]+ing)(?= |$)/, (m, ing) =>
        gerundBase(ing) ? 'would you like to ' + gerundBase(ing) : m,
      )
      .replace(
        /^(?:do you fancy|would you care for|do you want|would you like) (?!(?:to|not|me|us|him|them|her|you|it|that|this)\b)/,
        'would you like ',
      )
  }
  x = x.replace(/\b(?:come with|join) (us|me|them)(?= |$)/g, (m, p) =>
    /\b(?:venir|viens|venez|rejoindre|accompagner)\b/.test(cue) ? 'join ' + p : m,
  )
  if (
    /(?:^| )(?:pouvez|pourriez|voudriez|peux|pourrais|possible|dérange|dérangerait|veux|voulez|accepteriez|permettez|plaît|peut)(?: |$)/.test(
      cue,
    )
  ) {
    x = x
      .replace(/^(?:would|do) you mind ([a-z]+ing)(?= |$)/, (m, ing) =>
        gerundBase(ing) ? 'could you ' + gerundBase(ing) : m,
      )
      .replace(
        /\b(?:would it be possible for you to|could you possibly|can you please|could you please) /g,
        'could you ',
      )
      .replace(
        /\b(?:could|can|would) you (?=(?:give|lend|bring|send|help|take|let|come|repeat|explain|show|tell|pass|say|call|wait|hold|check|find|open|close|recommend|speak|write|read|sign|move|put|leave|turn|meet|make|ask|confirm|keep|print|change|pay|pick|stop|book|reserve|cancel|arrange|deliver|forward|fill|provide)\b)/g,
        'could you ',
      )
  }
  if (/\b(?:avez|auriez|aurais|as)\b/.test(cue)) {
    x = x.replace(
      /^(?:would you happen to have|do you happen to have|do you have|have you got) (.+?)(?: by any chance)?$/,
      'do you have $1',
    )
  }
  return x
}

// Normalise information structure without dropping the complement.
// In particular, keep recipients paired with their objects.
function conversationalEnglishSyntax(x, cue, isQuestion) {
  x = x
    .replace(
      /\b(send|sent|give|gave|show|showed|lend|lent|offer|offered|bring|brought|hand|handed|write|wrote|read|sell|sold|promise|promised|tell|told) (me|us|them|him|her|you) ((?:a|an|the|this|that|these|those|my|our|your|his|her|their) [a-z]+)(?=$| (?:today|tomorrow|yesterday|now|by|before|after|when|at|in|on|please)\b)/g,
      '$1 $3 to $2',
    )
    .replace(
      /\bemail (me|us|them|him|her|you) ((?:a|an|the|this|that|these|those|my|our|your) [a-z]+)\b/g,
      'send $2 to $1 by email',
    )
    .replace(
      /\b((?:would|could|should|might|will)(?: first| also| still| probably| just| really)?) (?:have|need) to /g,
      '$1 need to ',
    )
    .replace(/\b(?:would sooner|would rather|would prefer to) /g, 'would rather ')

    .replace(/\b((?:is|was|are|were) )both ((?:a|an|the) [a-z]+ and (?:a|an|the) )/g, '$1$2')

    .replace(/\bnot only (.+?) but also /, 'both $1 and ')
    .replace(
      /\b(?:as a result|as a consequence|for that reason|therefore|consequently) (?=(?:the|i|we|he|she|they|you|it|nothing|there)\b)/g,
      'therefore ',
    )
    .replace(/\b(?:no matter what|whatever) (happens|you|we|they|i|she|he|the)\b/g, 'whatever $1')
    .replace(/\b(?:no matter how|however) (much|many|hard|difficult|long|often|well)\b/g, 'however $1')
    .replace(/\b(?:no matter where|wherever) (you|we|they|i|she|he)\b/g, 'wherever $1')
    .replace(/\b(?:no matter who|whoever) (you|we|they|i|she|he)\b/g, 'whoever $1')

    .replace(
      /\bthere is no need for (me|us|you|them|her|him) to /g,
      (_, p) =>
        ({ me: 'i do', us: 'we do', you: 'you do', them: 'they do', her: 'she does', him: 'he does' })[
          p
        ] + ' not need to ',
    )
    .replace(/\b(do|does) not have to /g, '$1 not need to ')
    .replace(/\b(i|we|you|they) must not forget to /g, '$1 have to remember to ')
    .replace(/\b(i|we|you|they) must remember to /g, '$1 have to remember to ')
    .replace(/\bwhat (emerges|comes out) from /g, 'what emerges from ')
    .replace(/\bwhat comes out of /g, 'what emerges from ')
    .replace(/\b(let me know|tell me) (if|when|whether|how|where|what|why)\b/g, 'tell me $2')
    .replace(/\bdisappointed (?:at|by|with|in) (?:the way|how) /g, 'disappointed with how ')
    .replace(
      /\b(?:in the light of|in light of|given|considering) (these|those|this|the) (findings|facts|circumstances|results|situation)\b/g,
      'given $1 $2',
    )
    .replace(/\b(?:aims|sets out|seeks) to /g, 'aims to ')
    .replace(/\b(?:focuses|concentrates|centres|centers) on /g, 'focuses on ')
    .replace(
      /\b(?:build|builds|building|built|based|rely|relying|depends|depend|depending) upon /g,
      (m) => m.replace('upon', 'on'),
    )
    .replace(/\b(?:make|reach|come to) a decision\b/g, 'make a decision')

    .replace(/\b(?:it is|it's) (?:important|essential|vital|crucial) to /g, (m) =>
      /\b(?:essentiel|indispensable|capital|crucial)\b/.test(cue) ? 'it is essential to ' : m,
    )
  if (/\b(?:parle|parlez|parlent|parler)\b/.test(cue))
    x = x
      .replace(
        /\bwho can speak (?=english|french|german|spanish|italian|portuguese|chinese|arabic)/g,
        'who speaks ',
      )
      .replace(
        /\b(i|we|you|they) (?:can't|cannot|can not|don't|do not) speak (?=english|french|german|spanish|italian|portuguese|chinese|arabic)/g,
        '$1 do not speak ',
      )
  if (isQuestion) {
    x = x
      .replace(/\b(?:what|which) ([a-z]+s) (do|are|can|will|go|have)\b/g, 'which $1 $2')
      .replace(
        /\b(?:can|may|could) (i|we) (buy|offer|order|bring|take|borrow|use|ask|pay|sit|leave|park|speak|try|book|choose|pick|get|have|help|see)\b/g,
        'can $1 $2',
      )
      .replace(
        /\b(?:could|would|can) you (?:please )?(?:say (that|it) again|repeat (that|it))\b/g,
        (_, a, b) => 'could you repeat ' + (a || b),
      )
      .replace(/\b(?:shall|should) we (?:go|leave|meet|start|begin|stop|eat|come|call)\b/g, (m) =>
        m.replace('shall', 'should'),
      )
      .replace(
        /\b(?:do (we|you|they|i) (?:need|have) to|must (we|you|they|i)) /g,
        (_, a, b) => 'do ' + (a || b) + ' need to ',
      )
      .replace(
        /\b(would|could|can) you (?:possibly )?be able to (?=send|bring|take|help|show|book|tell|pass|find|check|come|please|give|call|meet|open|make|reserve)/g,
        'could you ',
      )
      .replace(/\b(?:what time .*?)(?:until|till)$/, (m) => m.replace(/until$/, 'till'))
    if (/(?:non|pas vrai|n'est ce pas|c'est ça|hein)$/.test(cue)) {
      x = x
        .replace(/ (?:isn't it|is it not|is that right|correct|isn't that right|right)$/, ' right')
        .replace(/^(you are .+) (?:aren't you|are you not)$/, '$1 right')
        .replace(/^(you have .+) (?:haven't you|have you not)$/, '$1 right')
    }
  }
  return x
}

function informalEnglish(x, cue, q) {
  x = x
    .replace(/\b(am|is|are|was|were) gonna (?=[a-z]+)/g, '$1 going to ')
    .replace(/\b(i|we|you|they) wanna /g, '$1 want to ')
  if (/\b(?:peux|pouvez|peuvent|pouvons|peut|sais|sait|savez|savons|arrive|capable)\b/.test(cue)) {
    x = x
      .replace(
        /\b(i am|(?:you|we|they) are|(?:he|she|it) is) (not )?able to(?= |$)/g,
        (_, p, n) => p.split(' ')[0] + (n ? ' cannot' : ' can'),
      )
      .replace(/\b(?:can't|can not)\b/g, 'cannot')
  }
  if (/\b(?:sais|sait|savez|savons|savent|savoir)\b/.test(cue)) {
    x = x
      .replace(/\b(i|we|they|you) (?:do not |don't )know how to /g, '$1 cannot ')
      .replace(/\b(i|we|they|you) know how to /g, '$1 can ')
      .replace(/\bdo (you|we|they) know how to /g, 'can $1 ')
  }
  if (/\b(?:essayer|essaie|essayez|essaye|essaient)\b/.test(cue) && q.fr?.includes('?'))
    x = x.replace(/\btry (it|them|this|these|those|that) on$/, 'try $1')
  if (/\b(?:reste|restent|restait|restaient|resté)\b/.test(cue)) x = x.replace(/\bleft over$/, 'left')
  return x
}

// Preserve calendar values while allowing word order and regional notation.
const weekdays = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday'
const months = 'january|february|march|april|may|june|july|august|september|october|november|december'
const calendarDay = new RegExp(
  '^(today|tomorrow|yesterday)(?: is| was| will be|\\x27s) (' + weekdays + ')$',
)
const calendarIt = new RegExp(
  '^it (?:is|will be|was) (' + weekdays + ')(?: (today|tomorrow|yesterday))?$',
)
const onDay = new RegExp('(?:^| )(?:on )?(' + weekdays + ')(?:s| each week| every week)(?= |$)', 'g')

function englishTime(x, cue) {
  if (
    !/\b(?:aujourd'hui|demain|hier|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|soir|ans|jour|jours|semaine|semaines|mois|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/.test(
      cue,
    )
  )
    return x
  const day = x.match(calendarDay),
    it = x.match(calendarIt)
  if (
    day &&
    (!x.includes(' was ') || day[1] === 'yesterday') &&
    (!x.includes(' will be ') || day[1] === 'tomorrow')
  )
    return day[1] + ' ' + day[2]
  if (
    it &&
    (!x.includes(' was ') || it[2] === 'yesterday') &&
    (!x.includes(' will be ') || it[2] === 'tomorrow')
  )
    return (it[2] || 'today') + ' ' + it[1]
  if (/\bans\b/.test(cue)) x = x.replace(/ (years? old|years? of age)$/, '')
  if (/\b(?:le|les|chaque) (?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)s?\b/.test(cue))
    x = x
      .replace(onDay, ' every $1')
      .replace(new RegExp(' on a (' + weekdays + ')\\b', 'g'), ' every $1')
      .trim()
  x = x
    .replace(new RegExp(' on (' + weekdays + ')( morning| evening| night)?$'), ' $1$2')
    .replace(/\bevery second (day|week|month|year)\b/g, 'every other $1')
    .replace(/\bin (\w+) (day|week|month|year)s' time\b/g, 'in $1 $2s')
    .replace(/\b(?:tomorrow|today)'s (?=the |[0-9])/g, (m) => m.slice(0, -3) + ' is ')

  if (
    /\b(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/.test(
      cue,
    )
  ) {
    x = x
      .replace(
        /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\b/g,
        (w) =>
          'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'
            .split(' ')
            .indexOf(w) + 1,
      )
      .replace(
        new RegExp('\\b(?:on )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)? (?:of )?(' + months + ')\\b', 'g'),
        '$2 $1',
      )
      .replace(
        new RegExp('\\b(?:on )?(' + months + ') (?:the )?(\\d{1,2})(?:st|nd|rd|th)?\\b', 'g'),
        '$1 $2',
      )
  }
  return x
}

function commonEnglishPhrasing(x, cue, isQuestion) {
  if (isQuestion) {
    x = x
      .replace(/^(?:are you|will you be) (free|available) (tomorrow|next |this )/, 'are you $1 $2')
      .replace(/^where (?:can|could) i (?:get|find|buy) /, 'where can i find ')
      .replace(
        /^(?:what is the price of|how much (?:are|is)) (the |these |those |this |that )/,
        'what is the price of $1',
      )
      .replace(/^do you (?:carry|stock|sell) /, 'do you sell ')
      .replace(/^(?:are you|do you) (?:feel |feeling )?(sick|ill|unwell|dizzy|tired)$/, 'do you feel $1')
      .replace(
        /^what (?:do you|will you|are you going to|would you like to) have (?:as|for) /,
        'what will you have for ',
      )
      .replace(
        /^(what|which) (bus|train|tram|line|instrument|colour|color|size|kind|sort|language|floor|stop|way|road|day|date|number|station|platform|film|movie)s?\b/g,
        (m) => m.replace('which', 'what'),
      )
      .replace(/^how (?:are you|are you doing|are you keeping|is it going)$/, 'how are you')
    if (
      /\b(?:veux|voulez|désirez|voudrais|voudriez|aimeriez|prenez|prendrez|boire|boisson|offrir|sers|servir)\b/.test(
        cue,
      )
    ) {
      x = x
        .replace(
          /^(?:do you want|would you like|would you care for|can i get you|can i offer you|will you have|are you having|would you prefer) (?!to |me |him |us |her |them )/,
          'would you like ',
        )
        .replace(
          /^what (?:are you having|will you have|would you like|are you going to have|can i get you)\b/,
          'what would you like',
        )
    }
    if (
      /(?:\b(?:faites|vendez|avez|auriez|vend|vendre)\b)/.test(cue) &&
      /\b(?:modèle|taille|couleur|en vert|en bleu|en rouge|en noir|en blanc|pointure)\b/.test(cue)
    )
      x = x.replace(/^do you (?:do|have|sell|stock|carry) /, 'do you sell ')
    if (/\b(?:appareil|allô|téléphone|chez|numéro)\b/.test(cue))
      x = x.replace(/^(?:have i reached|am i through to|is this) /, 'is this ')
    if (/\b(?:là|disponible|chez)\b/.test(cue))
      x = x.replace(/^is ([a-z]+) (?:there|in|available|at home|home)( please)?$/, 'is $1 there$2')
    if (/\b(?:prénom|nom|numéro|adresse)\b/.test(cue))
      x = x.replace(
        /^(?:what is|could you tell me|may i have|could i have|can i have) (your (?:first name|last name|name|surname|phone number|telephone number|number|address|email address))\b/,
        'what is $1',
      )
  }
  if (cue.includes('appelle')) x = x.replace(/\b([a-z]+)'s name(?:'s| is) /g, '$1 is called ')
  if (/\b(?:préfère|préfères|préférez)\b/.test(cue))
    x = x.replace(/^(i|you|we|they) like (.+) (?:best|better)$/, '$1 prefer $2')
  if (/\b(?:ménage|maison|chez|parents|famille)\b/.test(cue))
    x = x.replace(/^at home /, 'in my household ')
  if (/\b(?:sport|pratique|joue|joues|jouez|du sport)\b/.test(cue))
    x = x
      .replace(/ (?:as a sport|for sport)$/, '')
      .replace(/\bplay the (guitar|piano|violin)\b/g, 'play $1')
  if (/\b(?:aime|aimes|aimez|adore|adorent)\b/.test(cue))
    x = x
      .replace(/\b(i|you|we|they) (?:enjoy|like) (?=[a-z]+ing\b)/g, '$1 like ')
      .replace(/\b(he|she) (?:loves|really enjoys) /g, '$1 loves ')
      .replace(/\bi (?:love|am a big fan of) (?=the |[a-z]+ing\b)/g, 'i love ')
  if (/\b(?:déteste|détestent|horreur)\b/.test(cue))
    x = x.replace(/\b(she|he) (?:hates|cannot stand|can't stand|detests) /g, '$1 hates ')
  if (/\b(?:travaille|travaillez|travailles)\b/.test(cue))
    x = x.replace(/^do you work /, 'are you working ').replace(/^(i|you) have a job /, '$1 work ')
  if (/\b(?:vis|vit|habite|habites|habitent|habitons)\b/.test(cue))
    x = x.replace(/\b(he|she) is living in /g, '$1 lives in ')
  if (/\b(?:dort|dors|reste|loge|loges|logez)\b/.test(cue))
    x = x.replace(/\b(?:staying|lodging|putting up) (at|in|with) /g, 'staying $1 ')
  if (/\b(?:étudie|apprends|apprend|étudiez|apprenez)\b/.test(cue))
    x = x.replace(/\b(?:studying|learning) (french|english|spanish|italian|german)\b/, 'learning $1')
  if (/\b(?:vient|allez|allons|vais|va|pars|partons)\b/.test(cue))
    x = x.replace(/\b(am|are|is) going to go (to|out|for|on) /g, '$1 going $2 ')
  if (/\b(?:peut être|peut-être)\b/.test(cue))
    x = x
      .replace(/^(?:perhaps|maybe) (i|we|you|they|he|she) will /, '$1 might ')
      .replace(/^(i|we|you|they|he|she) may /, '$1 might ')
  if (/\b(?:très|vraiment|tout près|beaucoup|bien)\b/.test(cue))
    x = x.replace(
      /\b(?:very|really) (?=(?:nice|good|pretty|beautiful|happy|close|near|big|small|long|short|hot|cold|sorry|interesting|expensive|important|difficult|hard|far|well|quickly|slowly|busy|tired|late)\b)/g,
      'very ',
    )
  if (/\b(?:mal|douleur|souffre)\b/.test(cue))
    x = x
      .replace(/\baches\b/g, 'hurts')
      .replace(
        /^where (?:does it hurt|is the pain|do you feel pain|are you in pain)$/,
        'where does it hurt',
      )
  if (/\b(?:il pleut|il fait)\b/.test(cue)) x = x.replace(/\b(lovely|nice) out\b/g, 'nice out')
  if (/\b(?:chaud|froid)\b/.test(cue) && cue.includes('il fait trop'))
    x = x
      .replace(/^it is (?:boiling|scorching)(?: hot)?(?= |$)/, 'it is too hot')
      .replace(/^it is freezing(?: cold)?(?= |$)/, 'it is too cold')
  return x
}

function englishClauseForms(x, cue, q) {
  if (q.fr?.includes('!')) {
    x = x.replace(/^what (?:a|an) ([a-z]+) ([a-z]+)$/, 'this $2 is so $1')
  }
  x = x
    .replace(/\b(?:it|this|that) (?:is|was) (?:just|only) (?=a |an |the )/g, (m) =>
      m.replace('only', 'just'),
    )
    .replace(/\b(?:goes|went) (well|smoothly)$/g, (m) => m.replace('smoothly', 'well'))
    .replace(/\b(?:had|have) (?:a great time|a wonderful time)\b/g, (m) =>
      m.replace('wonderful', 'great'),
    )
    .replace(
      /\b(we|they|you|i|he|she) really enjoyed (ourselves|themselves|yourselves|yourself|myself|himself|herself)\b/g,
      (m, p, r) =>
        ({
          we: 'ourselves',
          they: 'themselves',
          you: 'yourself',
          i: 'myself',
          he: 'himself',
          she: 'herself',
        })[p] === r
          ? p + ' had a great time'
          : m,
    )
    .replace(
      /\b(?:they|we|you|i|he|she) (remembered|understood|forgot|lost|took|saw|heard) it all\b/g,
      (m) => m.replace('it all', 'everything'),
    )
    .replace(/\b(?:in the event of|in case of) /g, 'in case of ')
    .replace(
      /\b(?:he|she|it|who|that) is going to (?=pay|start|come|go|happen|do|be|take|make|see|win|leave)/g,
      (m) => m.replace('is going to', 'will'),
    )
    .replace(
      /\b(?:we|they|you) are going to (?=pay|start|come|go|happen|do|be|take|make|see|win|leave)/g,
      (m) => m.replace('are going to', 'will'),
    )
    .replace(/\b(it|that|this|he|she|we|they|you|i) (?:needs|need) ([a-z]+ing)\b/g, (m, who, ing) => {
      const base = gerundBase(ing)
      if (
        !base ||
        ![
          'repair',
          'clean',
          'change',
          'clarify',
          'check',
          'replace',
          'update',
          'correct',
          'fix',
          'explain',
          'review',
          'wash',
        ].includes(base)
      )
        return m
      return m.slice(0, -ing.length) + 'to be ' + (englishParts[base]?.at(-1) || regularPast(base))
    })
    .replace(
      /\b(?:to|will|can|could|must|should|would|may) (?:collect|pick up) (?:my|the|your|our|their) (?:results|tickets|parcels?|packages?|mail|keys|children|kids|luggage)\b/g,
      (m) => m.replace('pick up', 'collect'),
    )
    .replace(/\b(?:got|was|were) turned down\b/g, (m) =>
      m.replace('turned down', 'rejected').replace('got', 'was'),
    )
    .replace(
      /\b(?:support|back up) (his|her|our|your|their|my|the|this|these) (claims?|arguments?|case|theory|evidence|position|point|account)\b/g,
      'support $1 $2',
    )
    .replace(
      /\b(?:a|an) (rugby|football|basketball|tennis|baseball|hockey) (?:game|match)(?: on)? (?=this |tomorrow|today|tonight|next )/g,
      'a $1 match ',
    )

    .replace(/^where (?:shall|should) we /, 'where should we ')

  if (/\b(?:aime|aimes|aiment)\b/.test(cue) && !cue.includes('adore'))
    x = x.replace(/\b(i|you|we|they) (?:love|like) (?=[a-z]+ing\b)/, '$1 like ')
  if (/(?:^| )(?:déteste|détestent|horreur)(?: |$)/.test(cue))
    x = x.replace(/\b(?:detest|hate) /g, 'hate ')
  if (
    /\b(?:peuvent|peut|autorisé|permis|pourrais|pouvons)\b/.test(cue) &&
    q.fr?.includes('?') &&
    !/\b(?:sait|capable|hier|quand|si)\b/.test(cue)
  )
    x = x.replace(/^(?:can|may) (the |we |i |they )/, 'can $1')
  if (/\b(?:arriver|arrives|arrivez|arriveras|arriverez|là)\b/.test(cue))
    x = x.replace(/^when (?:will you be here|will you arrive|are you arriving)$/, 'when will you arrive')
  return x
}

function writtenEnglish(x, cue) {
  x = x
    .replace(/\b(?:get|make|book|schedule) an appointment\b/g, 'book an appointment')
    .replace(
      /\b(a|the) street map of (the city|the town|the neighbourhood|the neighborhood)\b/g,
      '$1 map of $2',
    )
    .replace(
      /\b(should|must|will|would) be (?:recorded|included) in the minutes\b/g,
      '$1 be recorded in the minutes',
    )
    .replace(
      /\b(we|you|i) could always (?=ask|try|offer|consider|suggest|go|take|check|see)/g,
      '$1 could ',
    )
    .replace(
      /\b(?:collect|pick up) (the|my|your|our|their) (tickets|results|keys|luggage|children|bags|parcels?|packages?|mail)\b/g,
      'collect $1 $2',
    )

    .replace(
      /\b(a word|a few words|a talk|a lecture|an article|a report|a book|a debate|an essay|a discussion) (?:on|about) /g,
      '$1 about ',
    )
    .replace(
      /\b(?:a rugby|a football|a tennis|a hockey|a basketball) (game|match) on (?=this |today|tomorrow|tonight)/g,
      (m) => m.slice(0, -3),
    )
    .replace(/\b(?:kidding|joking with) (me|us|him|her|them)\b/g, 'kidding $1')
    .replace(/\b(?:at the very beginning|at the outset|at the start)\b/g, 'at the beginning')
    .replace(
      /\b(?:need|needs|needed) (clarifying|reviewing|repairing|updating|checking|changing|revising|correcting|cleaning|replacing|explaining|washing|fixing)\b/g,
      (m, ing) => {
        const base =
          ing.endsWith('ging') || ing.endsWith('cing') || ing.endsWith('sing')
            ? ing.slice(0, -3) + 'e'
            : ing.slice(0, -3)
        return m.split(' ')[0] + ' to be ' + regularPast(base)
      },
    )
    .replace(/\b(?:will|shall) (automatically )?(?:expire|end)(?= |$)/g, (m, mod) =>
      /\b(?:contrat|délai|abonnement|garantie|bail|accord|validité)\b/.test(cue)
        ? 'will ' + (mod || '') + 'expire'
        : m,
    )

    .replace(
      /^(?:still|nevertheless|even so|the fact remains that) (?=(?:the|this|that|it|we|he|she|there)\b)/,
      'nevertheless ',
    )
    .replace(/\b(?:without this|without that) /g, (m) =>
      /\bsans (?:ce|cet|cette) /.test(cue) ? 'without that ' : m,
    )

    .replace(/\b(?:reportedly|apparently) /g, (m) =>
      /\b(?:selon|radio|presse|paraît|apparemment|aurait|serait)\b/.test(cue) ? 'reportedly ' : m,
    )

    .replace(/\b(?:make|get|book) an appointment (?:with|to see)(?= |$)/g, 'book an appointment with')
    .replace(/\b(?:match|game) on (this afternoon|this evening|today|tomorrow|tonight)\b/g, 'game $1')
    .replace(/\b(?:even including|including) (those|the ones|the people) /g, 'including $1 ')

    .replace(
      /\b(?:created|caused) (unease|confusion|trouble|a problem|problems|concern|difficulties)\b/g,
      'caused $1',
    )

    .replace(/\b(?:catch|pick up on) (the|that|this) (reference|allusion|hint|joke)\b/g, 'catch $1 $2')
  if (/\b(?:volontaire|seul|aucun|aucune)\b/.test(cue)) x = x.replace(/\bnot a single /g, 'no ')
  return x
}

// Distinguish plans (to + infinitive) from destinations (to + noun).
function plannedInfinitive(w, source, q) {
  return (
    !/^(?:a|an|the|his|her|our|their|my|your|this|that|some|any)$/.test(w) &&
    (morphologyIndex().base.has(w) ||
      verbAlternatives()[0]
        .get(w)
        ?.some((v) => v.slot === 0) ||
      (/\b(?:va|vas|vais|allons|allez|vont) (?!aller )\p{L}+(?:er|ir|re)\b/u.test(source) &&
        q.answers.some((a) => (norm(a) + ' ').includes(' going to ' + w + ' '))))
  )
}
function englishFocus(x, source, question) {
  if (question) {
    // Recover do-support from the inflection, including irregular past forms.
    x = x.replace(
      /^(what|where|when|why|how|who) (?:is|was) it that (i|we|you|they|he|she|it) ([a-z]+)(?= |$)/,
      (all, wh, p, w) => {
        const third = /^(he|she|it)$/.test(p)
        const forms = (morphologyIndex().en.get(w) || []).filter(
          (t) => t.tense === 'past' || (t.tense === 'present' && (t.index === 2) === third),
        )
        if (forms.length !== 1 || ['be', 'do'].includes(forms[0].lemma)) return all
        const { lemma, tense } = forms[0]
        return [wh, tense === 'past' ? 'did' : third ? 'does' : 'do', p, lemma].join(' ')
      },
    )
    if (/\b(?:plu|plaît|plaisait|plait)\b/.test(source))
      x = x
        .replace(
          /^(did|does) (it|that|this) please (you|them|us|him|her|me)(.*)$/,
          (_, aux, obj, p, tail) => {
            const who = { you: 'you', them: 'they', us: 'we', him: 'he', her: 'she', me: 'i' }[p]
            return (
              (aux === 'did' ? 'did' : /^(he|she)$/.test(who) ? 'does' : 'do') +
              ' ' +
              who +
              ' like ' +
              obj +
              tail
            )
          },
        )
        .replace(/\b(?:enjoy|like) (it|that|this)\b/, 'like $1')
    if (/\b(?:vas|allez|allons|vont) aller\b/.test(source))
      x = x.replace(
        /^(?:do (you|we|they) (?:plan|intend) to|are (you|we|they) (?:going|planning) to) go (to|on|out|for) /,
        (_, p, p2, prep) => 'are ' + (p || p2) + ' going ' + prep + ' ',
      )
  }
  // The imperfect permits an ongoing reading for past residence/work.
  // Habitual adverbs and explicit end points constrain that reading.
  if (!/\b(?:souvent|toujours|chaque|depuis|encore|d'habitude|tous les)\b/.test(source)) {
    x = x.replace(
      /^(i|he|she|they|we|you) (used to live|used to work|was living|were living|was working|were working|lived|worked)(?= |$)/,
      (m, p, form) => {
        const plural = /^(we|they|you)$/.test(p)
        if ((form.startsWith('was ') && plural) || (form.startsWith('were ') && !plural)) return m
        const base = form.includes('work') ? 'travailler' : 'habiter'
        if (
          !verbs[base]?.imparfait?.some((w) =>
            (' ' + source.replace(/^j'/, 'je ') + ' ').includes(' ' + w + ' '),
          )
        )
          return m
        return p + (base === 'travailler' ? ' worked' : ' lived')
      },
    )
  }
  if (/\b(?:beau|mauvais|temps|chaud|froid)\b/.test(source)) {
    x = x
      .replace(
        /\bit (was|is) (lovely|good|nice|bad|fine|beautiful|awful|terrible) weather\b/g,
        'the weather $1 $2',
      )
      .replace(
        /^(the day (?:we|you|he|she|they|i) [a-z]+|yesterday|today|that morning|that day|this morning|last week|last night) (the weather (?:was|is) [a-z]+)(?= |$)/,
        '$2 $1',
      )
  }
  if (/\b(?:deuxième|seconde|autre) (?:part|portion)|resservir/.test(source))
    x = x.replace(/\b(?:a second (?:helping|portion|serving)|seconds)\b/g, 'a second helping')
  if (/\b(?:peur|frayeur|trouille)\b/.test(source))
    x = x.replace(/\b(a|the|another) scare\b/g, '$1 fright')
  return x
}

// Group by speech act rather than mapping modal verbs everywhere.
// An explicit request in the French licenses omission of “please” or
// movement between the imperative and a polite question.
function serviceEnglish(x, source, question) {
  const polite = /\bs'il (?:te|vous) plaît\b|^veuillez |^merci de /.test(source)
  const action =
    /^(?:sign|wait|follow|repeat|come|turn|take|give|tell|write|show|check|call|speak|open|close|send|bring|pass|leave|put|sit|stop|keep|read|spell|help|hold|pay|fill|find|print|confirm|listen|explain|move|point|choose|try)\b/
  if (polite) {
    const bare = x
      .replace(/^(?:please )?(?:(?:can|could|would|will) you (?:please )?)?/, '')
      .replace(/ please$/, '')
    if (!question && action.test(bare)) return 'please ' + bare
  }
  if (question) {
    if (
      /^(?:qu'est ce que |est ce que )?(?:vous |tu )?(?:voulez|veux|souhaitez|aimeriez|voudriez|désirez|voudrais|aimerais)|envie de|ça (?:te|vous) dit/.test(
        source,
      )
    )
      x = x
        .replace(
          /^(?:would you care to|would you like to|do you want to|do you wish to|would you want to) /,
          'would you like to ',
        )
        .replace(
          /^(?:do you want|would you care for|would you like|do you fancy) (?=(?:some|a|an|the|another|any|more|this|that|these|those)\b)/,
          'would you like ',
        )
    if (
      /\b(?:faites|vendez|avez|auriez)\b/.test(source) &&
      /\b(?:modèle|taille|couleur|vêtements|chaussures|pointure|rayon|chemises|pantalons|articles|produits)\b/.test(
        source,
      )
    )
      x = x.replace(/^(?:do you (?:do|sell|stock|carry|have)) /, 'do you sell ')
    if (/\b(?:coûte|coûtent|prix|combien)\b/.test(source))
      x = x
        .replace(/^how much (?:does|do) (.+?) cost(?= |$)/, 'what is the price of $1')
        .replace(/^how much (?:is|are) /, 'what is the price of ')
        .replace(
          / (?:a|per) (kilo|kilogram|metre|meter|litre|liter|pound|night|day|week|person|hour)$/,
          ' per $1',
        )
    if (/\b(?:possible|pourriez|pouvez|peux|serait|voulez)\b/.test(source)) {
      x = x
        .replace(/^(?:please )?(?:can|could|would) you (?:please )?(.+?)(?: please)?$/, (m, v) =>
          action.test(v) ? 'could you ' + v : m,
        )
        .replace(/^would you mind ([a-z]+ing)(.*?)(?: please)?$/, (m, g, tail) =>
          gerundBase(g) ? 'could you ' + gerundBase(g) + tail : m,
        )
    }
  }
  if (
    /\b(?:prends|prendre|commande|voudrais|aimerais|vais prendre|boire|manger|boisson|repas|entrée|dessert)\b/.test(
      source,
    )
  )
    x = x
      .replace(
        /^(i|we) (?:will have|would like|will take|would like to have|will order) (?=an? |some |the |two |three |one |another )/,
        '$1 would like ',
      )
      .replace(
        /\b(?:have|order|choose) (for (?:a |the )?(?:starter|dessert|main course|lunch|dinner))\b/,
        'order $1',
      )
      .replace(/\bwhat to (?:have|order|choose)$/, 'what to order')
  if (/\b(?:payer|coûte|vaut|carte|prix|cher|facture|reçu)\b/.test(source))
    x = x.replace(
      /\b(?:make a payment|pay) (?:with a|by|using a) (credit |debit )?card\b/,
      'pay by $1card',
    )
  return x
}

// Past perfect contractions should not turn into conditionals in front
// of irregular participles. Preserve polarity and the auxiliary.
function englishAuxiliaryPhrases(x, source) {
  x = x
    .replace(
      /\b(who|what|where|how|why|when)'d (?:have )?(?=thought\b|guessed\b|expected\b|believed\b|imagined\b)/g,
      (m) => (m.includes('have') ? m.split("'")[0] + ' would have ' : m),
    )
    .replace(
      /\b(i|you|we|they|he|she|it) (had|have|has) (?:barely|hardly|only just) (?=\w+)/g,
      '$1 $2 barely ',
    )
    .replace(/\b(would|could|should|might) (?:not |n't )/g, '$1 not ')
    .replace(
      /\b(can't|couldn't|won't|wouldn't|shouldn't|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|hasn't|haven't|hadn't)\b/g,
      (m) => (m === "can't" ? 'cannot' : m === "won't" ? 'will not' : m.slice(0, -3) + ' not'),
    )
    .replace(/\bcan not\b/g, 'cannot')
  if (/\b(?:a|as|ai|ont|avons|avez)\b/.test(source))
    x = x
      .replace(
        /\b(i|we|you|they) have got (?=a |an |any |some |the |my |your |his |her |their |our |two |three )/g,
        '$1 have ',
      )
      .replace(
        /\b(he|she|it) has got (?=a |an |any |some |the |my |your |his |her |their |our |two |three )/g,
        '$1 has ',
      )
  if (/\b(?:aussi|également)\b/.test(source) && !/\b(?:but|because|although|when|if|and|or)\b/.test(x))
    x = x.replace(/^(i|we|he|she|you|they) also (.+)$/, '$1 $2 too').replace(/ as well$/, ' too')
  return x
}

// Two clauses can trade places if the connective moves with its clause.
// Use the comma to locate the boundary. Do not sort subordinate clauses.
function conditionOrder(text) {
  const front = text.match(
    /^\s*(if|unless|provided(?: that)?|even if|à condition que|même si|si)\s+([^,;!?]+),\s*([^,;!?]+)[.!?]*\s*$/iu,
  )
  if (!front) return norm(text)
  if (/\b(if|unless|provided|si|que|because|when|or|ou)\b/i.test(front[2] + ' ' + front[3]))
    return norm(text)
  return norm(front[3] + ' ' + front[1] + ' ' + front[2])
}

// An English activity may be expressed as a preference, a suggestion,
// or a request for permission. Never apply one pattern across these roles.
function englishRegister(x, source, question) {
  if (question) {
    x = x
      .replace(/^(how many|how much|what) would you care for$/, '$1 would you like')
      .replace(
        /^(?:would you care to|do you want to|would you like to) (?!have been )/,
        'would you like to ',
      )
      .replace(/^would you prefer it if /, 'would you rather ')

      .replace(/\b(?:repeat (it|that)|say (it|that) again)$/, (m, p, r) => 'repeat ' + (p || r))
      .replace(/\b(?:tell me the time|tell me what time it is)( please)?$/, 'tell me the time$1')
    if (/\b(?:acheter|achète|achètes|achetez)\b/.test(source))
      x = x.replace(/^(what|where) (?:can|may|could) (i|we) (?:buy|purchase) /, '$1 can $2 buy ')
  }
  x = x
    .replace(
      /\b(provided|providing) (?:that )?(?=i |we |you |they |it |she |he |there |the )/g,
      'provided ',
    )
    .replace(/\b(i|we|you|they) (already |still |also )?(?:have|need) to /g, '$1 $2need to ')
    .replace(/\b(he|she|it) (already |still |also )?(?:has|needs) to /g, '$1 $2needs to ')
    .replace(
      /\bthe (day|week|year|hours|moment|time|reason|way|person|people|things|words|book|film|place) that (?=(?:i|we|you|they|she|he|the|it) )/g,
      (m) => m.slice(0, -5),
    )
    .replace(
      /\b(play|plays|playing) (?:the )?(guitar|piano|violin|flute|saxophone|cello|drums)\b/g,
      '$1 $2',
    )
  if (/\b(?:parle|parlez|parles|parlent|parlons)\b/.test(source))
    x = x.replace(
      /\b(i|you|we|they) can speak (?=(?:a little |some )?(?:french|english|german|spanish|italian|chinese|arabic|portuguese)\b)/g,
      '$1 speak ',
    )
  // Restrict the irregular past to an explicit subject and a start cue.
  if (/(?:commenc|début|travaux|douleur|mis à|mise à)/.test(source))
    x = x.replace(/\b(i|you|she|he|we|they|it|the [a-z]+|my [a-z]+) began(?= |$)/g, '$1 started')
  return x
}
