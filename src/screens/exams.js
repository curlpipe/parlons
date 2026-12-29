function examHome(l) {
  if (!examReady(l)) return
  remember(() => examHome(l), '/exams/' + levels[l].toLowerCase())
  const best = db.exams?.[l]
  view(
    previous('go(0)') +
      head(levels[l] + ' final exam', '20 questions · 16 correct to pass') +
      '<article><h3>Check your readiness</h3><p>Translate words, transcribe audio, translate sentences and conjugate verbs. Revealing an answer scores zero. Finish all 20 questions to record a result.</p>' +
      (best != null
        ? '<p>Best score ' +
          best +
          '/20 · ' +
          (examPassed(l) ? 'Passed' : 'Below the pass mark.') +
          '</p>'
        : '') +
      button('Start exam', 'startExam(' + l + ')') +
      '</article>',
  )
}
function examItems(l) {
  const band = bands()[l]
  const words = shuffle([...new Set(band.flatMap(studyKeys))])
  const tasks = [
    ...shuffle(band.flatMap(verbTasks)).slice(0, 5),
    ...shuffle([...new Set(band.flatMap(phraseKeys))])
      .slice(0, 9)
      .map((k, j) => phraseTask(k, j % 3)),
  ]
  return [...tasks, ...words.slice(0, 20 - tasks.length).map((k, j) => ({ k, m: j % 3 }))].map((q) => ({
    ...q,
    exam: l,
  }))
}
function startExam(l) {
  if (!examReady(l)) return
  run(examItems(l), levels[l] + ' final exam', home, () => {
    db.exams ??= {}
    db.exams[l] = Math.max(db.exams[l] || 0, score)
    level = activeLevel()
    if (score < 16)
      return 'You need 16 correct answers. Review your lesson results in Statistics.'
    return (
      levels[l] +
      ' passed! ' +
      (levels[l + 1] ? levels[l + 1] + ' is open.' : 'You’ve passed the final C2 exam.')
    )
  })
}
function lessonResults() {
  const summary = new Map()
  for (const e of db.log) {
    const raw = e.lesson ?? wordLesson.get(e.k),
      i = modules[raw]?.alias ?? raw
    if (i == null || !path.includes(i) || !available(i)) continue
    const item = summary.get(i) || { i, right: 0, total: 0 }
    item.right += Number(e.ok)
    item.total++
    summary.set(i, item)
  }
  return [...summary.values()]
    .map((x) => ({ ...x, p: Math.round((100 * x.right) / x.total) }))
    .sort((a, b) => a.p - b.p || b.total - a.total)
}
