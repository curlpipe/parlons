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
const sessionSizes = [5, 10, 15, 20, 30, 50]
const limit = () => db.size || 30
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
const confidenceLabels = { unknown: 'Unknown', weak: 'Weak', known: 'Known', strong: 'Strong' }
const confidenceMinimum = 3
const confidenceWindow = 10
function confidenceLevel(rate) {
  if (rate == null) return 'unknown'
  const percent = Math.round(100 * rate)
  return percent > 70 ? 'strong' : percent >= 40 ? 'known' : 'weak'
}
function confidenceScore(right = 0, total = 0) {
  const rate = total >= confidenceMinimum ? right / total : null
  return { right, total, rate, level: confidenceLevel(rate) }
}
function keepConfidenceAnswer(window, answer) {
  if (window.length >= confidenceWindow) window.shift()
  window.push(answer)
}
function confidenceFromHistory(records) {
  let total = 0,
    right = 0
  const recent = []
  for (const record of records) {
    if (!record) continue
    total += record.total
    right += record.total - record.wrong
    if (record.recent) recent.push(...record.recent)
  }
  // A short lifetime history is already the complete window. Longer legacy
  // totals cannot tell us which of those answers came last.
  if (total <= confidenceWindow) return confidenceScore(right, total)
  const window = recent.sort((a, b) => b[0] - a[0]).slice(0, confidenceWindow)
  return confidenceScore(
    window.reduce((sum, [, ok]) => sum + Number(ok), 0),
    window.length,
  )
}
let confidenceClock = 0
function track(id, ok, now) {
  if (!id) return
  Parlons.changed('history', id)
  const h = (db.history[id] ??= { total: 0, wrong: 0 })
  h.total++
  h.wrong += Number(!ok)
  h.last = now
  confidenceClock = Math.max(now, confidenceClock + 0.01)
  keepConfidenceAnswer((h.recent ??= []), [confidenceClock, !!ok])
}
function migrate() {
  if (db.history) return
  db.history = {}
  for (const e of db.log) {
    const m = modes.indexOf(e.area)
    if (e.k && m >= 0) track(cardId(e.k, m), e.ok, e.day * 86400000)
  }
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
}
function due(scope) {
  const max = limit()
  if (max <= 0) return []
  const now = Date.now(),
    items = []
  for (const k of globalKeys()) {
    if (scope && !scope.has(k)) continue
    const candidates = availableModes(cardItem(k))
      .map((m) => ({ k, m, d: review(k, m)?.due, reviewing: true }))
      .filter((x) => x.d <= now)
    if (candidates.length) items.push(candidates.sort((a, b) => a.d - b.d)[0])
  }
  return items
    .sort((a, b) => weight(cardId(b.k, b.m)) - weight(cardId(a.k, a.m)) || a.d - b.d)
    .slice(0, max)
}
