function examHome(l) {
  if (!examReady(l)) return
  remember(() => examHome(l), '/exams/' + levels[l].toLowerCase())
  stopSound()
  Parlons.showExam(l)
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
  if (!practiceContentReady()) return withPracticeContent(() => startExam(l))
  run(examItems(l), levels[l] + ' final exam', home, () => {
    db.exams ??= {}
    db.exams[l] = Math.max(db.exams[l] || 0, score)
    level = activeLevel()
    if (score < 16) return 'You need 16 correct answers. Review your lesson results in Statistics.'
    return (
      levels[l] +
      ' passed! ' +
      (levels[l + 1] ? levels[l + 1] + ' is open.' : 'You’ve passed the final C2 exam.')
    )
  })
}
