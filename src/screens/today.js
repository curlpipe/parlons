function dailyPicks(date = day()) {
  const band = activeLevel()
  function select(pool) {
    const seed = Math.imul(date + 1, 2654435761) >>> 0
    return pool[Math.floor((seed / 4294967296) * pool.length)]
  }
  return {
    day: date,
    k: select(libraryKeys.filter((k) => wordBand(k) >= 0 && wordBand(k) <= band)),
    id: select(course.idiomBands.flatMap((l, j) => (l >= 0 && l <= band ? [j] : []))),
  }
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

function idiom(id) {
  const key = course.idiomKeys[id]
  if (!key) return home()
  practicePhrase(key, 'Idiom of the day')
}
// Reserve two places in three for reviews. Spend unused places on the latest lesson.
function dailyItems(dueOnly = true) {
  const reviews = globalQuestions(globalPlan(dueOnly))
  const i = path.findLast(available)
  const groups = activities(i)
  const pending = groups.filter((a) => !result(i, a).passed)
  const ids = (q) => (q.rows ? q.rows.map((r) => cardId(r.id, q.m)) : [q.id])
  const excluded = reviews.flatMap(ids)
  const target = dailySize() - reviews.length
  const focus = buildSession(pending.length ? pending : groups, null, target, excluded)
  if (focus.length < target && pending.length)
    focus.push(
      ...buildSession(groups, null, target - focus.length, [...excluded, ...focus.flatMap(ids)]),
    )
  const total = focus.length + reviews.length
  const mixed = []
  for (let j = 0; j < total; j++) {
    if (reviews.length && (!focus.length || j % 3 !== 2)) mixed.push(reviews.shift())
    else mixed.push(focus.shift())
  }
  return mixed
}
function dailyRun(dueOnly = true) {
  const items = dailyItems(dueOnly)
  if (!items.length) return lesson(currentLesson())
  run(items, 'Daily practice', origin(), () => {
    db.daily[day()] = (db.daily[day()] || 0) + 1
    return 'Daily practice complete. Your progress is saved.'
  })
}
