// Review stable item IDs across lessons. Keep only encountered persons in a table.
let reviewCatalog
function catalogItems() {
  if (reviewCatalog) return reviewCatalog
  reviewCatalog = new Map()
  for (const i of path)
    for (const group of activities(i))
      for (const item of group.items) {
        if (!reviewCatalog.has(item.id)) reviewCatalog.set(item.id, { item, i })
      }
  return reviewCatalog
}
function globalItems() {
  const ids = new Set(Object.keys(db.seen).filter((k) => db.seen[k]))
  for (const key of Object.keys(db.reviews)) ids.add(key.split('|')[0])
  for (const group of Object.values(db.mastery || {}))
    for (const key of Object.keys(group)) {
      if (key.startsWith('seen:')) ids.add(key.slice(5))
    }
  const catalog = catalogItems(),
    items = []
  for (const id of ids) {
    let entry = catalog.get(id)
    if (!entry && Object.hasOwn(cards, id)) entry = { item: cardItem(id), i: cards[id].module }
    if (!entry) continue
    items.push(entry)
  }
  return items
}
const dailySizes = [5, 10, 15, 20, 30, 40, 50, 60, 75, 90, 120, 150, 180]
const dailySize = () => db.dailySize || 50
const dailyPracticeMinutes = (n) => Math.max(1, Math.round(n / 6))
const dailyDuration = (n) => 'About ' + dailyPracticeMinutes(n) + ' min'
const reviewTarget = () => Math.round((dailySize() * 2) / 3)
const globalLimit = () => db.globalLimit || reviewTarget()
const usedReviews = () => (db.reviewBudget?.day === day() ? db.reviewBudget.used : [])
function globalPlan(dueOnly = false, count = reviewTarget()) {
  const entries = globalItems(),
    used = new Set(usedReviews())
  const remaining = Math.max(0, globalLimit() - used.size)
  const size = Math.min(remaining, count)
  if (size <= 0) return { entries, remaining, chosen: [] }
  const now = Date.now()
  const preferred = [],
    alternatives = []
  const seen = new Set(entries.map(({ item }) => item.id))
  const byPriority = (a, b) => b.priority - a.priority || a.order - b.order
  let order = 0
  for (const { item, i } of entries) {
    if (used.has(item.id)) continue
    const options = availableModes(item)
    const reviews = options.map((m) => review(item.id, m))
    const fresh = !reviews.some(Boolean)
    let best
    options.forEach((m, index) => {
      const rows = m === 5 ? item.rows.filter((r) => seen.has(r.id)) : null
      if (rows && rows[0]?.id !== item.id) return
      const key = cardId(item.id, m)
      if (used.has(key)) return
      const current = reviews[index]
      let due = current?.due <= now
      let urgency = current ? reviewUrgency(current, now) : -Infinity
      if (rows)
        for (const row of rows) {
          if (row.id === item.id) continue
          const record = review(row.id, m)
          if (!record) continue
          due ||= record.due <= now
          urgency = Math.max(urgency, reviewUrgency(record, now))
        }
      if (dueOnly && !due && !fresh) return
      const priority =
        (due ? 100 + urgency : fresh ? 40 : urgency === -Infinity ? 10 : 0) + Math.random()
      const candidate = { item, i, m, rows, key, priority, due: due || fresh, order: order++ }
      if (!best || priority > best.priority) {
        if (best && preferred.length < size) alternatives.push(best)
        best = candidate
      } else if (preferred.length < size) alternatives.push(candidate)
    })
    if (best) {
      preferred.push(best)
      if (preferred.length === size) alternatives.length = 0
    }
  }
  const chosen = preferred.sort(byPriority).slice(0, size)
  // Only consider a second mode once every eligible item has a place.
  if (chosen.length < size)
    for (const c of alternatives.sort(byPriority)) {
      if (chosen.length >= size) break
      if (!dueOnly || review(c.item.id, c.m)?.due <= now) chosen.push(c)
    }
  return { entries, remaining, chosen }
}
function reviewUrgency(record, now) {
  return (now - record.due) / reviewDay + (record.box === 0 ? 3 : 0)
}
function globalQuestions(plan) {
  return plan.chosen.map(({ item, i, m, rows, key }) => {
    const q = makeQuestion(i, item, m)
    q.sourceLesson = i
    if (rows) q.rows = rows
    return { ...q, globalKey: key, round: 'Global deck' }
  })
}
function globalSummary(plan = globalPlan(true)) {
  return (
    plan.entries.length + ' items · ' + plan.chosen.length + ' ready · ' + plan.remaining + ' left today'
  )
}
function startGlobal() {
  dailyRun(false)
}
function globalDeck() {
  if (!coursePartReady('phrases')) return withCoursePart('phrases', globalDeck)
  const plan = globalPlan(true)
  if (renderer !== globalDeck) deckBack = origin()
  remember(globalDeck, '/library/global')
  stopSound()
  Parlons.showGlobalDeck(plan)
}
