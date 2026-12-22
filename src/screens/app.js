const escapeText = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const $ = (s) => document.querySelector(s)
const icon = (name, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[
    name
  ]
    .map(
      ([tag, a]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('')}</svg>`
const button = (label, action, cls = 'btn') =>
  `<button class="${cls}" onclick="${action}">${label}</button>`
const modes = ['Read it', 'Hear it', 'Write it', 'Say it'],
  symbols = ['BookOpen', 'Headphones', 'PenLine', 'Mic']
const pages = ['Learn', 'Library', 'Statistics'],
  pageIcons = ['House', 'Layers', 'ChartNoAxesColumn']
const keys = Object.keys(cards).filter((k) => !cards[k].archived),
  deck = (i) => modules[i]?.keys ?? keys.filter((k) => cards[k].module === i)
const day = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)
const pick = (a) => a[Math.floor(Math.random() * a.length)]
function shuffle(a) {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
let db = { seen: {}, reviews: {}, log: [], done: [], daily: {} }
function save() {
  return Parlons.saveProgress(db)
}
const isPhrase = (k) => cards[k]?.kind === 'phrase'
function collect(k) {
  if (isPhrase(k)) return
  db.seen[k] = true
  Parlons.changed('seen', k)
}
let newLearner
async function boot() {
  const previous = await initialProgress
  if (previous) Object.assign(db, previous)
  newLearner =
    !db.tutorial && !db.done.length && !db.log.length && !db.testScores && !Object.keys(db.seen).length
  migrate()
  const packsChanged = upgradePackScores()
  const upgraded = upgradeVocabulary() || packsChanged
  if (db.placedAt != null) db.placedAt = modules[db.placedAt]?.alias ?? db.placedAt
  level = activeLevel()
  // Even when both storage APIs are blocked, allow temporary practice and backup export.
  // Writes stay ordered without delaying the first paint. Storage reports errors.
  Parlons.saveProgress(db, upgraded).catch(() => {})
  Parlons.mount()
  if (newLearner) tutorial()
}
let page = 0,
  level = 0,
  back,
  queue,
  pos,
  score,
  start,
  locked,
  finish,
  sessionTitle,
  retry
function view(html) {
  stopSound()
  Parlons.showMarkup(html)
  window.scrollTo(0, 0)
}
function go(i) {
  page = i
  ;[home, decks, stats][i]()
}
const nounLabel = (c) => withArticle(c) + (c.gender ? ' (' + c.gender + ')' : '')
const globalKeys = () => keys.filter((k) => db.seen[k] && !isPhrase(k))
const review = (key, m) => db.reviews[key + '|' + m]
function streak() {
  const days = new Set(db.log.map((x) => x.day))
  let d = day() - Number(!days.has(day())),
    n = 0
  while (days.has(d--)) n++
  return n
}
const meter = (p) => `<div class="meter"><i style="width:${p}%"></i></div>`
const badge = (name, i = 0) => `<span class="badge c${i % 6}">${icon(name, 24)}</span>`
const head = (title, sub = '') => `<h1>${title}</h1><p>${sub}</p>`
function row(name, sub, ico, i, action, end = '') {
  return button(
    badge(ico, i) +
      '<span class="grow"><b>' +
      name +
      '</b><small>' +
      sub +
      '</small></span>' +
      end +
      icon('ChevronRight', 18),
    action,
    'row',
  )
}
const previous = (action) => button(icon('ArrowLeft', 17) + 'Back', action, 'link')
function home() {
  page = 0
  remember(home, '/learn/' + levels[level].toLowerCase())
  stopSound()
  Parlons.showHome()
}
