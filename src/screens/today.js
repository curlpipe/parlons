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
  const nouns = (ids) => [...new Set(ids.flatMap(deck))].filter((k) => cards[k].gender)
  let options = nouns(unitsAtLevel.flatMap((u) => u.core))
  if (options.length < 30) options = nouns(unitsAtLevel.flatMap((u) => [...u.core, ...u.extra]))
  if (!options.length) options = nouns([16, 17])
  const picks = { day: date, k: options[date % options.length], id: date % idioms.length }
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

function idiomItems(id, l = activeLevel()) {
  const [phrase, meaning] = idioms[id]
  const [fr, en, context, translation] = course.idiomExamples[id]
  const lower = (s = '') => s.charAt(0).toLowerCase() + s.slice(1)
  const eng = (s = '') => (/^I( |’)/.test(s) ? s : lower(s))
  const examples = [
    ['Aujourd’hui, ' + lower(fr), 'Today, ' + eng(en)],
    [context + '. ' + fr, translation + '. ' + en],
    [context + ' et ' + lower(fr), translation + ' and ' + eng(en)],
    [
      'Comme tu le vois, ' + lower(fr) + ' — ' + lower(context),
      'As you can see, ' + eng(en) + ' — ' + eng(translation),
    ],
    [
      'Pour être tout à fait honnête, ' + lower(fr) + '. ' + context,
      'To be perfectly honest, ' + eng(en) + '. ' + translation,
    ],
    [
      'À vrai dire, ' + lower(fr) + '. ' + context + ', voilà tout',
      'To tell the truth, ' + eng(en) + '. ' + translation + ', that’s all',
    ],
  ]
  // Standalone turns of speech are quoted verbatim, including questions and proverbs.
  const frames = [
    ['Léa dit', 'Léa says'],
    ['À la fin, Léa dit', 'At the end, Léa says'],
    ['Quand je lui demande son avis, Léa répond', 'When I ask her opinion, Léa replies'],
    ['Après avoir réfléchi un moment, Léa ajoute', 'After thinking for a moment, Léa adds'],
    ['Avant de nous quitter, Léa se contente de dire', 'Before leaving us, Léa simply says'],
    [
      'En guise de conclusion, Léa glisse ces quelques mots',
      'By way of conclusion, Léa slips in these few words',
    ],
  ]
  const [f, e] = frames[l]
  const [target, source] = context ? examples[l] : [f + ' « ' + fr + ' »', e + ' “' + en + '”']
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
        ...shuffle(course.idiomExamples.filter((r) => r[1] !== en))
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

    item(
      source,
      target,
      (context ? 'Translate using “' + phrase + '”' : 'Translate the quotation and its introduction') +
        ' · ' +
        levels[l],
      { translation: true, english: source },
    ),
  ]
}
function idiom(id) {
  const [phrase, meaning] = idioms[id]
  const [fr, en] = course.idiomExamples[id]
  remember(() => idiom(id), '/idioms/' + id)
  view(
    previous('home()') +
      head(phrase, 'Idiom of the day · ' + levels[activeLevel()]) +
      `<article><h3>${meaning}</h3><p>Listen to the expression, then try using it in context.</p>
 <div class="example">${button(icon('Volume2') + '<span class="sr">Listen</span>', "speak($('#idiomSample').textContent)", 'sound')}<div><b id="idiomSample" lang="fr">${fr}</b><small>${en}</small></div></div>
 <p>Recall the expression, then type what you would say in three different situations. Finish with a translation. Compare your own wording with the model.</p>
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
