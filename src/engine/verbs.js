const subjects = ['je', 'tu', 'il', 'nous', 'vous', 'elles']
const reflexive = ['me', 'te', 'se', 'nous', 'vous', 'se']
const tenses = {
  Présent: 0,
  'Futur proche': 6,
  'Passé composé': 11,
  Imparfait: 13,
  'Futur simple': 14,
  'Conditionnel présent': 15,
  'Plus-que-parfait': 16,
  'Conditionnel passé': 17,
  'Subjonctif présent': 18,
  'Futur antérieur': 19,
  'Subjonctif passé': 20,
}
function join(a, b) {
  return /[aeiouéèê]$/i.test(a) && /^[aeiouéèêâîôh]/i.test(b) && ['je', 'me', 'te', 'se'].includes(a)
    ? a[0] + '’' + b
    : a + ' ' + b
}
function form(v, t, p) {
  const data = verbs[v],
    r = v !== data.base
  if (t === 'Futur proche') return verbs.aller.present[p] + ' ' + (r ? join(reflexive[p], data.base) : v)
  const compound = {
    'Passé composé': 'present',
    'Plus-que-parfait': 'imperfect',
    'Conditionnel passé': 'conditional',
    'Futur antérieur': 'future',
    'Subjonctif passé': 'subjunctive',
  }[t]
  let f
  if (compound) {
    const ending = data.aux === 'être' && !data.invariable ? ['', '', '', 's', 's', 'es'][p] : ''
    f = verbs[data.aux][compound][p] + ' ' + data.pp + ending
  } else
    f =
      data[
        {
          Présent: 'present',
          Imparfait: 'imperfect',
          'Futur simple': 'future',
          'Conditionnel présent': 'conditional',
          'Subjonctif présent': 'subjunctive',
        }[t]
      ][p]
  return r ? join(reflexive[p], f) : f
}
function withSubject(s, f, t) {
  const phrase = join(s, f)
  return t.startsWith('Subjonctif') ? (/^[ie]/.test(phrase) ? 'qu’' : 'que ') + phrase : phrase
}
function forms(v, t = 'Présent') {
  return (
    '<p>' + verbs[v].persons.map((p) => withSubject(subjects[p], form(v, t, p), t)).join(' · ') + '</p>'
  )
}
function known(i) {
  const through = path.indexOf(i) < 0 ? unitOf(i).core.at(-1) : i
  return [...new Set(path.slice(0, path.indexOf(through) + 1).flatMap((j) => modules[j].verbs))]
}
function verbQuiz(i, t, n = limit(), list = known(i)) {
  const available = Object.keys(tenses).filter((k) => (t ? k === t : tenses[k] <= modules[i].stage))
  const options = list.flatMap((v) =>
    verbs[v].persons.flatMap((p) => available.map((tense) => ({ v, p, tense }))),
  )
  return priority(options, (x) => 'verb:' + x.v + ':' + x.p + ':' + x.tense)
    .slice(0, n)
    .map(({ v, p, tense }) => {
      const s = subjects[p],
        answer = form(v, tense, p)
      const answers = [answer, join(s, answer), withSubject(s, answer, tense)]
      if (['payer', 'essayer'].includes(v) && /ay(e|er)/.test(answer))
        answers.push(...answers.map((a) => a.replace('ay', 'ai')))
      if (v === 'pouvoir' && p === 0 && tense === 'Présent') answers.push('puis', 'je puis')
      return {
        lesson: verbLesson.get(v) ?? i,
        id: 'verb:' + v + ':' + p + ':' + tense,
        prompt: s + ' + ' + v,
        hint:
          tense +
          ' · ' +
          verbs[v].meaning +
          ' · Verb only' +
          (p === 4 ? ' · plural' : '') +
          ([0, 1, 3, 4].includes(p) && verbs[v].aux === 'être' ? ' · masculine' : ''),
        answers,
        fr: withSubject(s, answer, tense),
        area: tense,
      }
    })
}
function pastQuiz(i) {
  return priority(i < 0 ? Object.keys(verbs) : known(i), (v) => 'past:' + v)
    .slice(0, limit())
    .map((v, j) => {
      const { pp, aux } = verbs[v]
      if (j % 3 === 0)
        return {
          id: 'past:' + v,
          prompt: v,
          hint: 'Choose the auxiliary',
          choices: ['être', 'avoir'],
          answers: [aux],
          area: 'Auxiliary',
        }
      if (j % 3 === 1)
        return {
          id: 'past:' + v,
          prompt: v,
          hint: 'Base past participle',
          answers: [pp],
          area: 'Participle',
        }
      const verb = pick(
          (i < 0 ? Object.keys(verbs) : known(i)).filter(
            (w) => verbs[w].aux === 'être' && verbs[w].base === w,
          ),
        ),
        idx = pick([0, 1, 2]),
        answer = verbs[verb].pp + ['e', 's', 'es'][idx]
      return {
        id: 'past:' + verb,
        prompt: ['Elle est', 'Ils sont', 'Elles sont'][idx] + ' ___',
        hint: verb + ' · Agree the participle',
        answers: [answer],
        area: 'Agreement',
      }
    })
}
function past(i) {
  run(pastQuiz(i), 'Passé composé', () => go(page))
}
function lessonItems(i) {
  const m = modules[i]
  if (m.type === 'scene') return scenario(i)
  const quiz =
    m.type === 'grammar'
      ? sentenceQuestions(i, Math.min(6, limit() - 1), 'choice')
      : m.type === 'verb'
        ? verbQuiz(i, focusedTense(i), 4, m.verbs)
        : isDrill(i) || m.type === 'extension'
          ? []
          : [11, 12].includes(i)
            ? pastQuiz(i).slice(0, 3)
            : m.verbs.length
              ? verbQuiz(i, focusedTense(i), 2, m.verbs)
              : sentenceQuestions(i, 2, 'choice')
  if (
    m.verbs.length &&
    !m.sample &&
    !isDrill(i) &&
    m.type !== 'grammar' &&
    m.type !== 'verb' &&
    quiz.length < limit() - 1
  )
    quiz.push(...sentenceQuestions(i, 1, 'choice'))
  if (m.sample) {
    const example = cards[m.sample]
    quiz[1] = {
      prompt: m.sentence,
      hint: example.en[0] + ' · Fill the gap',
      answers: [m.gap],
      area: 'Grammar',
      fr: example.fr,
      english: example.en[0],
    }
  }
  const all = priority(
    deck(i),
    (k) => modes.map((_, j) => cardId(k, j)).sort((a, b) => weight(b) - weight(a))[0],
  )
  const chosen = []
  if (chosen.length < limit() - quiz.length && m.sample && !chosen.some((q) => q.k === m.sample))
    chosen.push({ k: m.sample, m: 1 })
  for (const k of all) {
    if (chosen.length >= limit() - quiz.length) break
    if (!chosen.some((q) => q.k === k)) chosen.push({ k, m: [0, 1, 2, 0, 3][chosen.length % 5] })
  }
  for (let n = 0; chosen.length < limit() - quiz.length && n < all.length * 4; n++) {
    const k = all[n % all.length],
      mode = [2, 1, 0, 3].find((m) => !chosen.some((q) => q.k === k && q.m === m))
    if (mode !== undefined) chosen.push({ k, m: mode })
  }
  return [...chosen.map((q) => (isPhrase(q.k) ? phraseTask(q.k, q.m) : q)), ...quiz]
}
function moduleRun(i) {
  startActivity(i, 'core')
}
