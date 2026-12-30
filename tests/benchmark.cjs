// Paired development checks, never imported by the app. Levels on course prompts come
// from the JSON. Transfer exercises have approximate, author-assigned levels.
const { data, evaluateAnswer } = require('./answer-runtime.cjs')
const ids = new Map(
  Object.entries(data.cards)
    .filter(([, c]) => c.kind === 'phrase')
    .map(([key, c]) => [c.fr, key]),
)
const results = new Map(),
  seen = new Set()
let bad = 0
function pair(level, group, fr, en, mode, yes, no, kind = 'sentence') {
  const q = {
    fr,
    phraseKey: ids.get(fr),
    m: mode,
    phrase: true,
    item: { kind },
    prompt: mode === 0 ? fr : en,
    answers: [mode === 0 ? en : fr],
  }
  const signature = JSON.stringify([fr, en, mode, yes, no])
  if (seen.has(signature) || yes === q.answers[0] || yes === no) return
  seen.add(signature)
  const id = group + ' ' + level
  if (!results.has(id)) results.set(id, { pairs: 0, FR: 0, FA: 0 })
  const r = results.get(id)
  r.pairs++
  const rejected = !evaluateAnswer(q, yes).ok,
    accepted = evaluateAnswer(q, no).ok
  r.FR += Number(rejected)
  r.FA += Number(accepted)
  if (accepted || (rejected && process.argv.includes('--misses'))) {
    if (bad++ < 35) console.log(accepted ? 'FALSE PASS' : 'MISS', fr, '|', en, '=>', accepted ? no : yes)
  }
}
// Independent expansions from natural course sentences, with a minimal
// grammatical or meaning error in the negative member of each pair.
for (const c of Object.values(data.cards)) {
  if (c.type !== 'sentence') continue
  const en = c.en[0].replaceAll('’', "'"),
    fr = c.fr
  const contractions = [
    [/\bI['‘]m\b/i, 'I am', 'I was'],
    [/\b(you|we|they)'re\b/i, '$1 are', '$1 were'],
    [/\b(i|you|we|they)'ve\b/i, '$1 have', '$1 had'],
    [/\b(i|you|he|she|they|we|it)'ll\b/i, '$1 will', '$1 will not'],
    [
      /\b(i|you|he|she|they|we|it)'d (?=have |like |rather |prefer |be |go )/i,
      '$1 would ',
      '$1 would not ',
    ],
    [
      /\b(i|you|he|she|they|we|it)'d (?=been |already left |just got |never seen |seen |known |done |forgotten |met |gone |said |taken |made )/i,
      '$1 had ',
      '$1 had not ',
    ],
    [
      /\b(he|she|it|there|that|what|where|when|who|how)'s (?=a |an |the |in |on |at |not |very |too |your |my |going |really |just a )/i,
      '$1 is ',
      '$1 was ',
    ],
    [/\b(is|are|do|does|did|has|have|had|was|were|would|could|should|must)n't\b/i, '$1 not', '$1'],
    [/\bcan't\b/i, 'cannot', 'can'],
    [/\bwon't\b/i, 'will not', 'will'],
    [/\b(I|we|they|you|he|she|it) will (?=[a-z])/i, "$1'll ", '$1 will not '],
    [/\b(I|we|they|you|he|she|it) would (?=[a-z])/i, "$1'd ", '$1 would not '],
    [/\b(we|they|you) are (?=[a-z])/i, "$1're ", '$1 were '],
    [/\b(he|she|it|that|there|what|who|where|how) is (?=[a-z])/i, "$1's ", '$1 was '],
    [/\b(is|are|do|does|did|has|have|had|was|were|would|could|should|must) not\b/i, "$1n't", '$1'],
  ]
  for (const [re, yes, no] of contractions)
    if (re.test(en)) {
      const good = en.replace(re, yes),
        wrong = en.replace(re, no)
      if (!/\b(this's|not not|had not never|have not never|would not not)\b/i.test(good + ' ' + wrong))
        pair(c.level, 'course EN', fr, en, 0, good, wrong)
    }
  if (
    /^(Tu|Vous|Nous) [^?!.,;:]+ ?\?$/u.test(fr) &&
    !/ (quoi|quand|où|comment|quel|quelle|combien)\b/i.test(fr)
  ) {
    const body = fr[0].toLowerCase() + fr.slice(1)
    pair(
      c.level,
      'course FR',
      fr,
      en,
      2,
      'Est-ce que ' + body,
      'Est-ce que ' + body.replace(/^\w+ /, 'ils '),
    )
  }
  if (/^Est-ce que (tu|nous|vous|je) [^?!.,;:]+ ?\?$/i.test(fr)) {
    const body = fr.slice(11)
    pair(c.level, 'course FR', fr, en, 2, body, body.replace(/^\w+ /, 'ils '))
  }

  // Clause-level alternatives with the same complement and a changed modal,
  // time, polarity or participant in the foil. Exclude fixed expressions.
  const clauses = [
    [
      /\b(I|we|they|you) (think|know|hope|believe|suppose|say|said|thought|knew|realised|noticed|understand|heard|feel) (?:that )?(?=(?:I|you|he|she|we|they|it|the) )/i,
      (all, p, v) => p + ' ' + v + (all.endsWith('that ') ? ' ' : ' that '),
      '$1 never $2 ',
    ],
    [/^(we|they|you|I) have to /i, '$1 must ', '$1 might '],
    [/\b(I|we|they|you|he|she) would like to /i, "$1'd like to ", '$1 used to '],
    [
      /\b(I|you|we|they|he|she|it) (would|should|could|might|must) have (?=[a-z])/i,
      "$1 $2've ",
      '$1 $2 not have ',
    ],
    [
      /\b(he|she|it) has (already |just |never )?(?=been |done |gone |made |taken |decided |left |seen |started |finished )/i,
      "$1's $2",
      '$1 had $2',
    ],
    [
      /\b(I|you|we|they) (?:have|had) been (?=[a-z])/i,
      (a, p) => p + (a.includes('had') ? "'d been " : "'ve been "),
      '$1 will be ',
    ],
    [/\bI am (?=[a-z])/i, "I'm ", 'I was '],
    [/\bI['’]d (?=be |have |prefer |like )/i, 'I would ', 'I might '],
    [/\b(it|she|he|we|they|I|you) cannot /i, "$1 can't ", '$1 can '],
    [
      /\b(I|you|he|she|they|we) (had|have|has) just (?=[a-z])/i,
      (s, p, a) => p + { had: "'d", have: "'ve", has: "'s" }[a.toLowerCase()] + ' just ',
      '$1 will just ',
    ],
    [
      /\b(we|they|you|I) (have|had) (already |never )(?=[a-z])/i,
      (s, p, a, t) => p + (a === 'had' ? "'d " : "'ve ") + t,
      '$1 will $3',
    ],
  ]
  for (const [re, y, n] of clauses)
    if (re.test(en)) pair(c.level, 'clause EN', fr, en, 0, en.replace(re, y), en.replace(re, n))
  if (!fr.includes('?') && !fr.includes('—')) {
    for (const [from, to, wrong] of [
      ['Je voudrais ', 'J’aimerais ', 'Je devrais '],
      ['À mon avis, ', 'Selon moi, ', 'Selon toi, '],
      ['Nous avons ', 'On a ', 'On avait '],
      ['En revanche, ', 'Par contre, ', 'Par conséquent, '],
    ]) {
      if (
        fr.startsWith(from) &&
        (from !== 'Nous avons ' ||
          (!/\b(nous|notre|nos|monsieur|madame|vous)\b/i.test(fr.slice(from.length)) &&
            /^We\b/i.test(en)))
      )
        pair(c.level, 'clause FR', fr, en, 2, to + fr.slice(from.length), wrong + fr.slice(from.length))
    }
  }
}
// Draw finite forms from real course verbs. Keep the lemma but switch
// person or mood in the distractor. Exclude homographs.
for (const c of Object.values(data.cards)) {
  if (c.type !== 'verb' || !/^\p{L}+$/u.test(c.fr) || !c.en[0]) continue
  const row = data.verbs[c.fr]
  if (!row) continue
  const subj = row['subjonctif présent']
  if (!Array.isArray(subj) || !subj[0] || !subj[3] || subj[0] === subj[3] || !/^\p{L}+$/u.test(subj[0]))
    continue
  if (
    /^(falloir|pleuvoir|avoir|être|devoir|pouvoir|vouloir|savoir|valoir|suffire|sembler|paraître|convenir|agir|advenir)$/.test(
      c.fr,
    )
  )
    continue
  const i = [...c.fr].reduce((n, t) => n + t.codePointAt(0), 0) % 6
  if (!subj[i] || !/^\p{L}+$/u.test(subj[i])) continue
  const person = ['je', 'tu', 'il', 'nous', 'vous', 'ils'][i]
  const dependent = (word) => (i === 0 && /^[aeiouyéèêàîô]/i.test(word) ? "j'" : person + ' ') + word
  const wrong = subj.find((word) => word !== subj[i] && /^\p{L}+$/u.test(word))
  if (!wrong) continue
  if (/^h/i.test(subj[0])) continue
  const dep = [2, 5].includes(i) ? "Il faut qu'" : 'Il faut que '
  const fr = ['Je dois', 'Tu dois', 'Il doit', 'Nous devons', 'Vous devez', 'Ils doivent'][i]
  const en = ['I have', 'You have', 'He has', 'We have', 'You have', 'They have'][i]
  pair(
    c.level,
    'morphology FR',
    fr + ' ' + c.fr + '.',
    en + ' to ' + c.en[0] + '.',
    2,
    dep + dependent(subj[i]) + '.',
    dep + dependent(wrong) + '.',
  )
}
// Separate construction probes: each is paired with a plausible wrong answer.
// Slots exercise unseen combinations without using the engine to label them.
const frames = [
  [
    'A1',
    0,
    'Je voudrais visiter @.',
    'I would like to visit @.',
    "I'd like to visit @.",
    'I liked visiting @.',
  ],
  [
    'A1',
    2,
    'Je voudrais visiter @.',
    'I would like to visit @.',
    'J’aimerais visiter @.',
    'Je devrais visiter @.',
  ],
  ['A1', 0, 'Je suis de @.', 'I am from @.', 'I come from @.', 'I am in @.'],
  ['A1', 2, 'Tu habites à @ ?', 'Do you live in @?', 'Habitez-vous à @ ?', 'Habitez-vous près de @ ?'],
  ['A2', 0, 'Je viens de quitter @.', "I've just left @.", 'I just left @.', 'I will just leave @.'],
  [
    'A2',
    0,
    'Il faut que je retourne à @.',
    'I have to return to @.',
    'I must return to @.',
    'I might return to @.',
  ],
  [
    'A2',
    2,
    'Je dois aller à @.',
    'I have to go to @.',
    'Il faut que j’aille à @.',
    'Il faut que tu ailles à @.',
  ],
  [
    'A2',
    2,
    'Elle travaille à @ depuis deux ans.',
    'She has been working in @ for two years.',
    'Depuis deux ans, elle travaille à @.',
    'Il y a deux ans, elle travaillait à @.',
  ],
  [
    'B1',
    0,
    'À ta place, je partirais pour @.',
    'If I were you, I would leave for @.',
    "In your shoes, I'd leave for @.",
    "In my shoes, I'd leave for @.",
  ],
  [
    'B1',
    0,
    'Ils avaient déjà quitté @.',
    "They'd already left @.",
    'They had already left @.',
    'They have already left @.',
  ],
  [
    'B1',
    2,
    'Nous avons décidé de partir pour @.',
    'We have decided to leave for @.',
    'On a décidé de partir pour @.',
    'On avait décidé de partir pour @.',
  ],
  [
    'B1',
    0,
    'Il vit à @ depuis trois ans.',
    'He has lived in @ for three years.',
    "He's been living in @ for 3 years.",
    'He lived in @ for three years.',
  ],
  [
    'B2',
    0,
    'Si j’avais su, je serais resté à @.',
    'If I had known, I would have stayed in @.',
    "If I'd known, I'd have stayed in @.",
    "If I'd known, I could have stayed in @.",
  ],
  [
    'B2',
    2,
    'Bien que je vive à @, je voyage souvent.',
    'Although I live in @, I travel often.',
    'Quoique je vive à @, je voyage souvent.',
    'Quoique je vis à @, je voyage souvent.',
  ],
  [
    'B2',
    0,
    'Cependant, le train s’arrête à @.',
    'However, the train stops in @.',
    'Nevertheless, the train stops in @.',
    'Therefore, the train stops in @.',
  ],
  [
    'B2',
    2,
    'À mon avis, le siège restera à @.',
    'In my opinion, the headquarters will remain in @.',
    'Selon moi, le siège restera à @.',
    'Selon lui, le siège restera à @.',
  ],
  [
    'C1',
    0,
    'Je ne saurais dire si le siège restera à @.',
    'I couldn’t say whether the headquarters will stay in @.',
    'I could not say if the headquarters will stay in @.',
    'I could say if the headquarters will stay in @.',
  ],
  [
    'C1',
    2,
    'En revanche, la demande augmente à @.',
    'On the other hand, demand is rising in @.',
    'Par contre, la demande augmente à @.',
    'Par conséquent, la demande augmente à @.',
  ],
  [
    'C1',
    0,
    'En théorie, le siège reste à @.',
    'In theory, the headquarters remain in @.',
    'Theoretically, the headquarters remain in @.',
    'In practice, the headquarters remain in @.',
  ],
  [
    'C1',
    2,
    'Pourtant, rien ne change à @.',
    'Yet nothing changes in @.',
    'Cependant, rien ne change à @.',
    'Cependant, tout change à @.',
  ],
  [
    'C2',
    0,
    'Faute de mieux, le congrès se tiendra à @.',
    'For want of a better alternative, the conference will be held in @.',
    'For lack of a better option, the conference will be held in @.',
    'Given a better option, the conference will be held in @.',
  ],
  [
    'C2',
    0,
    'À y regarder de plus près, la tendance s’inverse à @.',
    'On closer inspection, the trend reverses in @.',
    'On closer examination, the trend reverses in @.',
    'At first glance, the trend reverses in @.',
  ],
  [
    'C2',
    2,
    'En clair, les fonds resteront à @.',
    'In plain terms, the funds will remain in @.',
    'Autrement dit, les fonds resteront à @.',
    'Autrement dit, les fonds resteraient à @.',
  ],
  [
    'C2',
    0,
    'Toujours est-il que le musée restera à @.',
    'Be that as it may, the museum will remain in @.',
    'The fact remains that the museum will remain in @.',
    'The fact remains that the museum may remain in @.',
  ],
]
for (const [level, m, ...texts] of frames)
  for (const city of [
    'Paris',
    'Lyon',
    'Bordeaux',
    'Dijon',
    'Brest',
    'Nantes',
    'Bruxelles',
    'Toulouse',
    'Tours',
    'Lille',
    'Nice',
    'Marseille',
  ]) {
    const [fr, en, yes, no] = texts.map((x) => x.replace('@', city))
    pair(level, 'transfer ' + (m ? 'FR' : 'EN'), fr, en, m, yes, no)
  }
for (const [fr, yes, no] of require('./paraphrases.cjs')) {
  const c = data.cards[ids.get(fr)]
  if (c) pair(c.level, 'natural EN', fr, c.en[0], 0, yes, no, c.type)
}
for (const [fr, yes, no] of require('./writing.cjs')) {
  const c = data.cards[ids.get(fr)]
  if (c) pair(c.level, 'natural FR', fr, c.en[0], 2, yes, no, c.type)
}
const overall = { pairs: 0, FR: 0, FA: 0 }
const byLevel = {},
  byGroup = {}
for (const [key, r] of results) {
  const [group, lang, level] = key.split(' ')
  for (const bucket of [
    overall,
    (byLevel[level] ??= { pairs: 0, FR: 0, FA: 0 }),
    (byGroup[group + ' ' + lang] ??= { pairs: 0, FR: 0, FA: 0 }),
  ]) {
    for (const field of ['pairs', 'FR', 'FA']) bucket[field] += r[field]
  }
}
function report(name, { pairs, FR, FA }) {
  const rate = (n) => n + ' (' + ((100 * n) / pairs).toFixed(2) + '%)'
  console.log(name.padEnd(15), pairs, 'pairs | valid rejected', rate(FR), '| wrong accepted', rate(FA))
}
module.exports = { total: overall.pairs, missed: overall.FR, wrong: overall.FA }
if (require.main === module)
  for (const section of [byGroup, byLevel])
    for (const name of Object.keys(section).sort()) report(name, section[name])
if (require.main === module) report('Overall', overall)
// Generated morphology checks measure agreement, not conversation quality.
// The natural examples are a small development set, not an accuracy estimate.
if (
  overall.FA ||
  !byGroup['course EN'] ||
  !byGroup['course FR'] ||
  !byGroup['natural EN'] ||
  !byGroup['natural FR'] ||
  Object.entries(byGroup).some(([name, r]) => r.FR / r.pairs > (name.startsWith('natural') ? 0.2 : 0.01))
)
  process.exitCode = 1
