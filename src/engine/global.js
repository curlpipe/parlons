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
const dailySizes = [30, 40, 50, 60, 90, 120]
const dailySize = () => db.dailySize || 50
const dailyDuration = (n) => 'About ' + Math.round(n / 6) + ' min'
const reviewTarget = () => Math.round((dailySize() * 2) / 3)
const globalLimit = () => db.globalLimit || reviewTarget()
const usedReviews = () => (db.reviewBudget?.day === day() ? db.reviewBudget.used : [])
function globalPlan(dueOnly = false, count = reviewTarget()) {
  const entries = globalItems(),
    used = new Set(usedReviews())
  const remaining = Math.max(0, globalLimit() - used.size)
  if (!remaining) return { entries, remaining, chosen: [] }
  const now = Date.now(),
    candidates = [],
    seen = new Set(entries.map((e) => e.item.id))
  for (const { item, i } of entries) {
    if (used.has(item.id)) continue
    const options = availableModes(item)
    const fresh = !options.some((m) => review(item.id, m))
    for (const m of options) {
      const rows = m === 5 ? item.rows.filter((r) => seen.has(r.id)) : null
      if (rows && rows[0]?.id !== item.id) continue
      const key = cardId(item.id, m)
      if (used.has(key)) continue
      const ids = rows ? rows.map((r) => r.id) : [item.id]
      const records = ids.map((id) => review(id, m)).filter(Boolean)
      const due = records.some((r) => r.due <= now)
      if (dueOnly && !due && !fresh) continue
      const priority = due
        ? 100 + Math.max(...records.map((r) => (now - r.due) / reviewDay + (r.box === 0 ? 3 : 0)))
        : fresh
          ? 40
          : !records.length
            ? 10
            : 0
      candidates.push({ item, i, m, rows, key, priority: priority + Math.random(), due: due || fresh })
    }
  }
  candidates.sort((a, b) => b.priority - a.priority)
  const chosen = [],
    later = [],
    covered = new Set()
  const size = Math.min(remaining, count)
  for (const c of candidates) {
    if (chosen.length >= size) break
    if (covered.has(c.item.id)) {
      later.push(c)
      continue
    }
    chosen.push(c)
    covered.add(c.item.id)
  }
  // Don't repeat a new item just to meet the session length.
  if (chosen.length < size)
    for (const c of later) {
      if (chosen.length >= size) break
      if (!dueOnly || review(c.item.id, c.m)?.due <= now) chosen.push(c)
    }
  return { entries, remaining, chosen }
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
  const plan = globalPlan(true)
  if (renderer !== globalDeck) deckBack = origin()
  remember(globalDeck, '/library/global')
  const labels = {
    verb: 'Conjugations',
    word: 'Vocabulary',
    idiom: 'Idioms',
    sentence: 'Sentences',
    expression: 'Expressions',
  }
  const sections = Object.entries(labels)
    .map(([kind, label]) => {
      const entries = plan.entries.filter((e) => e.item.kind === kind)
      if (!entries.length) return ''
      return (
        '<article class="deckList"><h2>' +
        label +
        '</h2>' +
        entries
          .map(({ item }) => {
            const c = cards[item.k],
              f = item.form
            const fr = f ? f.fr : c.fr,
              en = f ? englishForm(f).answers[0] : c.en.join(' · ')
            return (
              '<div class="entry">' +
              button(
                icon('Volume2') + '<span class="sr">Listen</span>',
                "speak(this.nextElementSibling.querySelector('b').textContent)",
                'sound',
              ) +
              '<div class="grow"><b lang="fr">' +
              escapeText(fr) +
              '</b><p>' +
              escapeText(en) +
              '</p></div><small>' +
              reviewSummary(item) +
              '</small></div>'
            )
          })
          .join('') +
        '</article>'
      )
    })
    .join('')
  view(
    previous('deckBack()') +
      head(
        'Global deck',
        plan.entries.length +
          ' items · ' +
          plan.remaining +
          ' of ' +
          globalLimit() +
          ' reviews left today',
      ) +
      (sections
        ? (plan.remaining
            ? '<div class="lessonActions">' + button('Practise', 'startGlobal()') + '</div>'
            : '<p>Daily limit reached. More reviews tomorrow.</p>') + sections
        : '<article>Practise a lesson or save a word to start your collection.</article>'),
  )
}
