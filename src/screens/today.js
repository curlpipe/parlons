// Store IDs independently of vocabulary ordering, additions to the global deck and progress.
function dailyPicks(date = day()) {
  const key = 'parlons-picks-' + date
  let saved = db.picks
  if (!saved)
    try {
      saved = JSON.parse(localStorage.getItem(key))
    } catch {}
  if (saved?.day === date && cards[saved.k]?.gender && idioms[saved.id]) return saved
  const band = activeLevel()
  const unitsAtLevel = units.filter((u) => u.level === band + 1)
  const nouns = (ids) => [...new Set(ids.flatMap(studyKeys))].filter((k) => cards[k].gender)
  let options = nouns(unitsAtLevel.flatMap((u) => u.core))
  if (options.length < 30) options = nouns(unitsAtLevel.flatMap((u) => [...u.core, ...u.extra]))
  if (!options.length) options = nouns([16, 17])
  const pool = course.idiomBands.flatMap((l, id) => (l === band ? [id] : []))
  const picks = { day: date, k: options[date % options.length], id: pool[date % pool.length] }
  db.picks = picks
  save()
  return picks
}
let lastCalendarDay = day()
function checkDate() {
  const today = day()
  if (lastCalendarDay !== today) {
    lastCalendarDay = today
    if (renderer === home && !$('.session') && !$('.quiz')) home()
  }
}
window.addEventListener('focus', checkDate)
document.addEventListener('visibilitychange', checkDate)
setInterval(checkDate, 30000)

// Only inflect reviewed constructions. Proverbs and fixed replies stay intact.
const idiomSituations = {
  1: ['The riddle has beaten you. Give up.', 'The children can’t solve the riddle. Say they give up.'],
  5: [
    'You woke up full of energy. Tell a friend how you feel.',
    'Your teammates are bursting with energy. Describe them.',
  ],
  18: ['You miss home tonight. Say how you feel.', 'Your friends miss home tonight. Say how they feel.'],
  145: [
    'You skipped lunch and are starving. Say so informally.',
    'The players skipped lunch and are starving. Describe them informally.',
  ],
  152: [
    'You stand up too quickly. Say you feel dizzy.',
    'Your friends feel dizzy after the ride. Describe how they feel.',
  ],
  229: [
    'Fog covers the road. Say you can’t see a thing.',
    'The drivers can’t see a thing in the fog. Describe their situation.',
  ],
  307: [
    'A neighbour needs help moving. Say you’re lending a hand.',
    'Two neighbours are helping with the move. Say they’re lending a hand.',
  ],
  354: [
    'You’re waiting in line for tickets. Say what you’re doing.',
    'Your friends are waiting in line for tickets. Say what they’re doing.',
  ],
}
function idiomVariation(id, l) {
  const [phrase, english] = idioms[id]
  const [v, ...rest] = phrase.toLowerCase().split(' ')
  if (
    id !== 229 &&
    (!verbs[v] ||
      !english.startsWith('To ') ||
      [6, 29, 36, 175, 183, 184, 194, 202, 208, 212, 310].includes(id))
  )
    return
  const scene = idiomSituations[id]
  const p = scene ? pick([0, 5]) : pick([0, 1, 2, 3, 4, 5])
  const tense = pick(scene || l < 2 ? ['Présent'] : ['Présent', 'Imparfait', 'Futur simple'])
  const subject = p === 2 ? pick(['il', 'elle']) : subjects[p]
  const possessives = {
    son: ['mon', 'ton', 'son', 'notre', 'votre', 'leur'],
    sa: ['ma', 'ta', 'sa', 'notre', 'votre', 'leur'],
    ses: ['mes', 'tes', 'ses', 'nos', 'vos', 'leurs'],
  }
  const tail = rest.map((w) => possessives[w]?.[p] || w).join(' ')
  const body = id === 229 ? 'n’y ' + form('voir', tense, p) + ' rien' : form(v, tense, p) + ' ' + tail
  return {
    prompt: (scene ? scene[Number(p === 5)] : phrase) + ' · ' + subject + ' · ' + tense,
    answer: withSubject(subject, body, tense),
  }
}
function idiomItems(id) {
  const l = course.idiomBands[id]
  const [phrase, meaning] = idioms[id]
  const [fr, en, context, translation] = course.idiomExamples[id]
  const variation = idiomVariation(id, l)
  const last = fr
    .replace(/[ !?]+$/, '')
    .split(' ')
    .at(-1)
  const item = (prompt, answer, hint, more = {}) => ({
    prompt,
    fr: answer,
    answers: [answer],
    hint,
    area: 'Idioms',
    ...more,
  })
  return [
    item(meaning, phrase, 'Recall the expression', { english: meaning }),
    item(fr.slice(0, fr.lastIndexOf(last)) + '___', last, en, { fr, english: en }),
    item(fr, en, 'Choose the meaning in context', {
      fr,
      choices: shuffle([
        en,
        ...shuffle(course.idiomExamples.filter((r, j) => r[1] !== en && course.idiomBands[j] === l))
          .slice(0, 3)
          .map((r) => r[1]),
      ]),
    }),
    ...course.scenarios[id].map((scene, index) =>
      item(
        scene,
        fr,
        'Situation ' + (index + 1) + ' of 3 · Respond in French using today’s expression',
        { translation: true, english: en, scenario: true },
      ),
    ),

    variation
      ? item(variation.prompt, variation.answer, 'Rewrite with this subject and tense · ' + levels[l])
      : item(context ? translation + ' — ' + en : en, fr, 'Give the French reply · ' + levels[l], {
          translation: true,
          english: en,
        }),
  ]
}
function idiom(id) {
  const [phrase, meaning] = idioms[id]
  const [fr, en] = course.idiomExamples[id]
  remember(() => idiom(id), '/idioms/' + id)
  view(
    previous('home()') +
      head(phrase, 'Idiom of the day · ' + levels[course.idiomBands[id]]) +
      `<article><h3>${meaning}</h3><p>Listen to the expression, then try using it in context.</p>
 <div class="example">${button(icon('Volume2') + '<span class="sr">Listen</span>', "speak($('#idiomSample').textContent)", 'sound')}<div><b id="idiomSample" lang="fr">${fr}</b><small>${en}</small></div></div>
 <p>Recall the expression, then type what you would say in three different situations. Finish with a translation or a change of subject and tense. Compare your own wording with the model.</p>
 ${button('Start idiom practice', `run(idiomItems(${id}),'Idiom of the day',home)`)}</article>`,
  )
}
function dailyItems(i) {
  const allowed = path.slice(0, frontier() + 1)
  const global = globalKeys()
  const review = due()
  const weak = lessonResults()
    .filter((r) => r.p < 80 && allowed.includes(r.i) && finished(r.i))
    .slice(0, 4)
  for (const r of weak) review.push(...sentenceQuestions(r.i, 3, 'choice'))
  const seen = new Set(review.map((q) => q.k))
  for (const k of priority(
    global.filter((k) => !seen.has(k)),
    (k) => cardId(k, 0),
  ).slice(0, 50 - review.length)) {
    const m = [0, 1, 2, 3].sort((a, b) => weight(cardId(k, b)) - weight(cardId(k, a)))[0]
    review.push({ k, m })
  }
  const studied = [...new Set(allowed.filter(finished).flatMap((j) => lessonVerbs(j)))]
  const verbsRound = studied.length ? verbQuiz(i, '', 30, shuffle(studied).slice(0, 40)) : []
  const focus = activities(i).filter((a) => !activityPassed(i, a.id))
  const work = []
  for (const a of focus) {
    const remaining = a.total - result(i, a).attempted
    const n = Math.min(
      200 - review.length - verbsRound.length - work.length,
      remaining || a.total - result(i, a).right,
    )
    if (n > 0) work.push(...a.items(n))
  }
  const rounds = [review, verbsRound, work]
  return rounds.flatMap((r, j) =>
    r.map((q) => ({
      ...q,
      round: ['Global review', 'Conjugation review', 'Learning path · ' + modules[i].title][j],
    })),
  )
}
function extendDaily() {
  if (queue.length >= 200 || pendingExam() >= 0) return
  const i = currentLesson()
  if (finished(i) || queue.some((q) => q.owner === i)) return
  const more = dailyItems(i)
    .filter((q) => q.owner === i)
    .slice(0, 200 - queue.length)
  queue.push(...more)
}
function dailyRun() {
  const items = dailyItems(currentLesson())
  if (!items.length) return examHome(activeLevel())
  run(items, 'Daily practice', home, () => {
    db.daily[day()] = (db.daily[day()] || 0) + 1
    return 'Daily practice complete. Your lesson progress is saved.'
  })
}
