const legacyTotals = levels.map(() => 10)
const totals = levels.map(() => 10)
let assessment,
  testItems = []
// Every form samples the full word list for the band. Fixed skill counts keep
// results comparable even when the actual prompts vary between attempts.
function placementRound(l) {
  const lessons = bands()[l].filter((i) => !isDrill(i))
  const words = shuffle(libraryKeys.filter((k) => wordBand(k) === l))
  const meaning = (k) => cards[k].en[0]
  const vocab = words.slice(0, 2).map((k) => {
    const pool = words.filter((x) => cards[x].fr !== cards[k].fr && !cards[k].en.includes(meaning(x)))
    return {
      task: 'Choose the meaning',
      prompt: nounLabel(cards[k]),
      fr: cards[k].fr,
      choices: [
        meaning(k),
        ...Array.from(new Set(pool.map(meaning)))
          .filter((x) => x !== meaning(k))
          .slice(0, 3),
      ],
    }
  })
  const examples = shuffle([...new Set(lessons.flatMap((i) => modules[i].phrases))]).map((k) => cards[k])
  const listening = examples.slice(0, 2).map((c) => ({
    m: 1,
    phrase: true,
    fr: c.fr,
    listen: true,
    prompt: c.fr,
    answers: [c.fr],
    task: 'Write what you hear',
  }))
  const grammar = examples.slice(2, 4).map((c) => ({
    m: 2,
    phrase: true,
    fr: c.fr,
    prompt: c.en[0],
    answers: [c.fr],
    task: 'Translate into French',
  }))
  const gaps = examples.slice(4, 6).map((c) => ({
    m: 0,
    phrase: true,
    prompt: c.fr,
    answers: c.en,
    fr: c.fr,
    task: 'Translate into English',
  }))
  const conjugations = shuffle(lessons.flatMap(verbTasks))
    .slice(0, 2)
    .map((q) => ({ ...q, task: 'Write the French verb form' }))
  const block = [...vocab, ...grammar, ...listening, ...conjugations, ...gaps]
  for (const k of words.slice(2, 12))
    if (block.length < 10)
      block.push({ prompt: cards[k].fr, answers: cards[k].en, task: 'Translate into English' })
  return block.map((q) => ({ ...q, l }))
}
function recommendation(
  scores,
  counts = scores === db.testScores && db.testLength !== 60 ? legacyTotals : totals,
) {
  const gap = scores.findIndex((v, l) => v / counts[l] < 0.75)
  if (gap < 0) return path.at(-1)
  const band = units.filter((u) => u.level === gap + 1)
  // Partial scores advance within the band while leaving room to practise.
  const ratio = scores[gap] / counts[gap]
  return band[ratio < 0.375 ? 0 : Math.floor(ratio * band.length)].core[0]
}
if (db.placement && !db.testScores && db.placedAt === undefined) {
  const gap = db.placement.findIndex(([v, g]) => v + g < 3)
  db.placedAt = units.find((u) => u.level === (gap < 0 ? 6 : gap + 1)).core[0]
  level = activeLevel()
  save()
}
function testHome() {
  remember(testHome, '/placement')
  view(
    previous('go(page)') +
      head('Find your starting level', '60 questions · 10 per level from A1 to C2') +
      '<article><h3>Vocabulary, listening, grammar, conjugation and sentences</h3><p>Start easy and work up to advanced French. Use headphones for dictation and include accents when typing.</p><p><b>Please don’t guess.</b> Choose “Not sure” whenever you need to. Guessing can put you in lessons that are too difficult.</p><p>This estimate unlocks lessons through your suggested starting point. Your completed lessons and previous access are safe.</p>' +
      button('Begin level test', 'beginTest()') +
      '</article>' +
      (db.testScores ? placementResult() : ''),
  )
}
function beginTest() {
  testItems = levels.flatMap((_, l) => placementRound(l))
  assessment = { index: 0, scores: levels.map(() => 0) }
  testQuestion()
}
function testQuestion() {
  const n = assessment.index,
    q = testItems[n]
  if (!q) {
    db.testLength = 60
    db.testScores = assessment.scores
    const id = recommendation(db.testScores)
    if (pendingExam() < 0 && path.indexOf(id) > path.indexOf(db.placedAt)) db.placedAt = id
    level = activeLevel()
    save()
    remember(testHome, '/placement')
    view(previous('go(page)') + placementResult())
    return
  }
  const input = q.choices
    ? shuffle(q.choices.map((_, i) => i))
        .map((i, nth) => choiceButton(q.choices[i], nth, 'testAnswer(' + n + ',' + i + ')'))
        .join('')
    : `<form onsubmit="testTyped(${n});return false"><input id="answer" aria-label="Your answer" autocomplete="off" spellcheck="false" required>${accentKeys()}<button class="btn">Submit</button></form>`
  view(`<div class="session"><div class="between">${previous('testHome()')}<b>Level test · ${levels[q.l]}</b><small>${n + 1} / ${testItems.length}</small></div>${meter((n * 100) / testItems.length)}
 <article class="quiz dialogue"><strong>${escapeText(q.task)}</strong><h1>${q.listen ? button('Play audio', 'speak(testItems[assessment.index].prompt)', 'outline') : escapeText(q.prompt)}</h1><small id="audioNote"></small>
 ${formCue(q)}${input}<p>Unsure? Please don’t guess.</p>${button('Not sure', 'testAnswer(' + n + ',-1)', 'outline')}</article></div>`)
  $('#answer,.answerChoice')?.focus()
}
function testTyped(n) {
  const value = $('#answer').value.trim()
  if (value) testAnswer(n, evaluateAnswer(testItems[n], value).ok ? 0 : 1)
}
function testAnswer(n, i) {
  if (n !== assessment.index) return
  if (i === 0) assessment.scores[testItems[n].l]++
  assessment.index++
  testQuestion()
}
function placementResult() {
  const totals = db.testLength === 60 ? levels.map(() => 10) : legacyTotals
  const i = recommendation(db.testScores),
    l = pathLevel(i)
  return `<article><h3>Suggested starting point · ${levels[l]}</h3><h2>${escapeText(modules[i].title)}</h2>
 <p>75% advances you to the next band. Partial scores help choose a unit within the first band below 75%.</p>
 ${db.testScores.map((v, j) => `<div class="between"><b>${levels[j]}</b><small>${v} / ${totals[j]}</small></div>${meter((100 * v) / totals[j])}`).join('')}
 ${!available(i) ? '<p>Pass your current final exam before advancing.</p>' + button('Go to exam', 'examHome(' + pendingExam() + ')') : '<p>Lessons through this point are unlocked. Only completed lessons count toward progress.</p>' + button('Start here ' + icon('ArrowRight'), 'page=0;level=' + l + ';lesson(' + i + ')')}</article>`
}
