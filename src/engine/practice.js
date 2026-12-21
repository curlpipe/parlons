const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
let renderer, deckBack, libraryBack
function remember(fn, url) {
  renderer = fn
  if (url) Parlons.visit(url)
}
function origin() {
  const render = renderer,
    y = window.scrollY,
    opened = [...document.querySelectorAll('main details')].map((d) => d.open)
  return () => {
    render()
    document.querySelectorAll('main details').forEach((d, i) => {
      if (i < opened.length) d.open = opened[i]
    })
    window.scrollTo(0, y)
  }
}
const limit = () => db.size || 50
function sessionControl() {
  return `<label class="sessionSize">Cards per session <select aria-label="Cards per session" onchange="db.size=Number(this.value);save();renderer()">${[5, 10, 15, 20, 30, 50].map((n) => '<option ' + (n === limit() ? 'selected' : '') + '>' + n + '</option>').join('')}</select></label>`
}
const cardId = (k, m) => k + '|' + m
function weight(id) {
  const h = db.history[id]
  if (!h) return 1
  const days = Math.max(0, Date.now() - h.last) / 86400000
  const miss = (h.wrong + 1) / (h.total + 3)
  return (
    0.12 + 2 * miss + Math.min(2, Math.log1p(days) / 2) + (db.reviews[id]?.due <= Date.now() ? 0.45 : 0)
  )
}
// Sample without replacement, allowing some new material even with a long history.
function priority(items, key) {
  return items
    .map((item) => ({ item, rank: -Math.log(1 - Math.random()) / weight(key(item)) }))
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.item)
}
function track(id, ok, now) {
  if (!id) return
  Parlons.changed('history', id)
  const h = (db.history[id] ??= { total: 0, wrong: 0 })
  h.total++
  h.wrong += Number(!ok)
  h.last = now
}
function migrate() {
  if (db.history) return
  db.history = {}
  for (const e of db.log) {
    const m = modes.indexOf(e.area)
    if (e.k && m >= 0) track(cardId(e.k, m), e.ok, e.day * 86400000)
  }
}
function numberLinks() {
  return row(
    'Listening & numbers',
    'Phone numbers, letter streams and random ranges',
    'Headphones',
    1,
    'drills()',
  )
}

const reviewDay = 86400000
function scheduleReview(k, m, ok, now) {
  const id = cardId(k, m),
    box = ok ? Math.min(7, (db.reviews[id]?.box || 0) + 1) : 0
  // Spread each interval over a window, then avoid stacking two skills for a word.
  const days = [0.25, 1, 3, 7, 15, 32, 65, 125][box]
  let due = now + reviewDay * days * (1 + Math.random() * 0.3)
  const others = modes
    .map((_, j) => (j === m ? null : review(k, j)?.box === box ? review(k, j).due : null))
    .filter(Boolean)
    .sort((a, b) => a - b)
  for (const date of others)
    if (Math.abs(date - due) < reviewDay * (box ? 0.65 : 0.1))
      due = date + reviewDay * (box ? 0.8 : 0.12)
  Parlons.changed('reviews', id)
  db.reviews[id] = { box, due }
  if (db.reviewBudget?.day !== day()) db.reviewBudget = { day: day(), used: [] }
  if (!db.reviewBudget.used.includes(k) && queue[pos].reviewing) db.reviewBudget.used.push(k)
}
function due(scope) {
  const budget = db.reviewBudget?.day === day() ? db.reviewBudget.used : []
  const max = Math.min(limit(), 15 - budget.length)
  if (max <= 0) return []
  const now = Date.now(),
    items = []
  for (const k of globalKeys()) {
    if (budget.includes(k) || (scope && !scope.has(k))) continue
    const candidates = modes
      .map((_, m) => ({ k, m, d: review(k, m)?.due, reviewing: true }))
      .filter((x) => x.d <= now)
    if (candidates.length) items.push(candidates.sort((a, b) => a.d - b.d)[0])
  }
  return items
    .sort((a, b) => weight(cardId(b.k, b.m)) - weight(cardId(a.k, a.m)) || a.d - b.d)
    .slice(0, max)
}
