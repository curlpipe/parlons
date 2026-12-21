const testItems = placementBank.flatMap((bank, l) => [
  ...bank.map(([prompt, ...choices], j) => ({
    l,
    prompt,
    choices,
    task: j < 2 ? 'Choose the meaning' : 'Grammar in context',
  })),
  ...production[l].map((row, j) => {
    const [prompt, ...answers] = row.split('|')
    return {
      l,
      prompt,
      answers: j ? answers : [prompt],
      listen: j === 0,
      task: [
        'Write what you hear',
        'Translate into French',
        'Conjugate the verb',
        'Complete the sentence',
        'Complete the sentence',
      ][j],
    }
  }),
])
const totals = levels.map((_, l) => testItems.filter((q) => q.l === l).length)
let assessment
function recommendation(scores, counts = totals) {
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
      head('Find your starting level', '50 questions · A1 to C2') +
      '<article><h3>Vocabulary, listening and grammar</h3><p>Start easy and work up to advanced French. Use headphones for dictation and include accents when typing.</p><p><b>Please don’t guess.</b> Choose “Not sure” whenever you need to. Guessing can put you in lessons that are too difficult.</p><p>This estimate unlocks lessons through your suggested starting point. Your completed lessons and previous access are safe.</p>' +
      button('Begin level test', 'beginTest()') +
      '</article>' +
      (db.testScores ? placementResult() : ''),
  )
}
function beginTest() {
  assessment = { index: 0, misses: [], scores: levels.map(() => 0) }
  testQuestion()
}
function testQuestion() {
  const n = assessment.index,
    q = testItems[n]
  if (!q) {
    db.testScores = assessment.scores
    const id = recommendation(db.testScores)
    if (pendingExam() < 0 && path.indexOf(id) > path.indexOf(db.placedAt)) db.placedAt = id
    level = activeLevel()
    save()
    remember(testHome, '/placement')
    view(
      previous('go(page)') +
        placementResult() +
        (assessment.misses.length
          ? button('Review mistakes (' + assessment.misses.length + ')', 'reviewPlacement()')
          : '') +
        button('Try again', 'beginTest()', 'outline'),
    )
    return
  }
  const input = q.choices
    ? shuffle(
        q.choices.map((label, i) => button(label, 'testAnswer(' + n + ',' + i + ')', 'outline')),
      ).join('')
    : `<form onsubmit="testTyped(${n});return false"><input id="answer" aria-label="Your answer" autocomplete="off" spellcheck="false" required><div class="accents">${[...'àâçéèêëîïôœùûü'].map((c) => `<button type="button" onclick="accent('${c}')">${c}</button>`).join('')}</div><button class="btn">Submit</button></form>`
  view(`<div class="session"><div class="between">${previous('testHome()')}<b>Level test · ${levels[q.l]}</b><small>${n + 1} / 50</small></div>${meter(n * 2)}
 <article class="quiz dialogue"><strong>${q.task}</strong><h1>${q.listen ? button('Play audio', 'speak(testItems[assessment.index].prompt)', 'outline') : q.prompt}</h1><small id="audioNote"></small>
 ${input}<p>Unsure? Please don’t guess.</p>${button('Not sure', 'testAnswer(' + n + ',-1)', 'outline')}</article></div>`)
  $('#answer')?.focus()
}
function testTyped(n) {
  const value = $('#answer').value.trim()
  if (value) testAnswer(n, testItems[n].answers.some((a) => norm(a) === norm(value)) ? 0 : 1)
}
function placementAudio(q) {
  const answer = q.answers?.[0] || q.choices?.[0]
  if (q.listen || q.task === 'Choose the meaning') return q.prompt
  return q.prompt.includes('___') ? q.prompt.split(' (')[0].replace('___', answer) : answer
}
function testAnswer(n, i) {
  if (n !== assessment.index) return
  if (i === 0) assessment.scores[testItems[n].l]++
  else assessment.misses.push(testItems[n])
  assessment.index++
  testQuestion()
}
function reviewPlacement() {
  const questions = assessment.misses.map((q) => ({
    placement: true,
    area: levels[q.l] + ' · Placement review',
    hint: q.task,
    prompt: q.listen ? '' : q.prompt,
    m: q.listen ? 1 : undefined,
    fr: placementAudio(q),
    choices: q.choices ? shuffle(q.choices) : undefined,
    answers: q.answers || [q.choices[0]],
  }))
  run(questions, 'Placement review', testHome)
}
function placementResult() {
  const i = recommendation(db.testScores),
    l = pathLevel(i)
  return `<article><h3>Suggested starting point · ${levels[l]}</h3><h2>${modules[i].title}</h2>
 <p>75% advances you to the next band. Partial scores help choose a unit within the first band below 75%.</p>
 ${db.testScores.map((v, j) => `<div class="between"><b>${levels[j]}</b><small>${v} / ${totals[j]}</small></div>${meter((100 * v) / totals[j])}`).join('')}
 ${!available(i) ? '<p>Pass your current final exam before advancing.</p>' + button('Go to exam', 'examHome(' + pendingExam() + ')') : '<p>Lessons through this point are unlocked. Only completed lessons count toward progress.</p>' + button('Start here ' + icon('ArrowRight'), 'page=0;level=' + l + ';lesson(' + i + ')')}</article>`
}
