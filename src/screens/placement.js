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
  stopSound()
  Parlons.showPlacement()
}
function beginTest() {
  if (!practiceContentReady()) return withPracticeContent(beginTest)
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
    stopSound()
    Parlons.showPlacement(true)
    return
  }
  stopSound()
  const choices = q.choices ? shuffle(q.choices.map((_, i) => i)) : null
  Parlons.showPlacementQuestion(q, n, choices)
  $('#answer,.answerChoice')?.focus()
}
function testAnswer(n, i) {
  if (n !== assessment.index) return
  if (i === 0) assessment.scores[testItems[n].l]++
  assessment.index++
  testQuestion()
}
