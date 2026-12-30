const $ = (s) => document.querySelector(s)
const modes = [
    'Read it',
    'Hear it',
    'Write it',
    'Say it',
    'Multichoice',
    'ConjiTable',
    'Unscramble',
    'Masculine or feminine?',
  ],
  symbols = ['BookOpen', 'Headphones', 'PenLine', 'Mic']
const pages = ['Learn', 'Library', 'Statistics', 'Settings'],
  pageIcons = ['House', 'Layers', 'ChartNoAxesColumn', 'Menu']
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
const emptyProgress = () => ({ seen: {}, reviews: {}, log: [], done: [], daily: {} })
let db = emptyProgress()
function save() {
  return Parlons.saveProgress(db)
}
const isPhrase = (k) => cards[k]?.kind === 'phrase'
function collect(k) {
  if (isPhrase(k)) return
  db.seen[k] = true
  Parlons.changed('seen', k)
}
function restoreProgress(previous) {
  db = Object.assign(emptyProgress(), previous)
  migrate()
  db.done = db.done.filter((i) => path.includes(i))
  if (!path.includes(db.placedAt)) delete db.placedAt
  level = activeLevel()
}
async function boot() {
  const previous = await initialProgress
  openingProgress('Opening your learning path…')
  restoreProgress(previous)
  // Even when both storage APIs are blocked, allow temporary practice and backup export.
  // Writes stay ordered without delaying the first paint. Storage reports errors.
  Parlons.saveProgress(db).catch(() => {})
  Parlons.mount()
  if (db.tutorial !== 2) tutorial()
}
function openImportedProgress(previous) {
  restoreProgress(previous)
  save().catch(() => {})
  expandedUnits.clear()
  page = 0
  Parlons.announceProgressImport(db.done.length, db.log.length)
  home()
  if (db.tutorial !== 2) tutorial()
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
  sessionTitle
function go(i) {
  page = i
  ;[home, decks, stats, Parlons.settings][i]()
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
function home() {
  page = 0
  remember(home, '/learn/' + levels[level].toLowerCase())
  stopSound()
  Parlons.showHome()
}
