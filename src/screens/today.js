// Daily content rolls over worldwide at midnight UTC. Activity and streaks
// continue to use the learner's local calendar.
const utcDay = () => Math.floor(Date.now() / 86400000)
function dailyPicks(date = utcDay()) {
  const band = activeLevel()
  function pickId(ids) {
    // Stable numeric IDs keep the rotation independent of JSON row order.
    ids.sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    return ids.length ? ids[((date % ids.length) + ids.length) % ids.length] : undefined
  }
  const k = pickId([
    ...new Set(
      bands()
        .slice(0, band + 1)
        .flatMap((lessons) => lessons.flatMap(studyKeys)),
    ),
  ])
  const key = pickId(
    course.idiomKeys.filter((_, j) => course.idiomBands[j] >= 0 && course.idiomBands[j] <= band),
  )
  return { day: date, k, id: key == null ? undefined : course.idiomKeys.indexOf(key) }
}
let lastCalendarDay = day(),
  lastPickDay = utcDay()
function checkDate() {
  if (lastCalendarDay !== day() || lastPickDay !== utcDay()) {
    lastCalendarDay = day()
    lastPickDay = utcDay()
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
  const groups = requiredActivities(i)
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
  if (!practiceContentReady()) return withPracticeContent(() => dailyRun(dueOnly))
  const items = dailyItems(dueOnly)
  if (!items.length) return lesson(currentLesson())
  run(
    items,
    'Daily practice',
    origin(),
    () => {
      db.daily[day()] = (db.daily[day()] || 0) + 1
      nextSession = () => dailyRun(dueOnly)
      return 'Daily practice complete. Your progress is saved.'
    },
    undefined,
    undefined,
    { daily: true },
  )
}
