// A placement grants access, never completion credit. Old completed lessons remain available.
// Definitions run before path.js. Resolve the path lazily on first use.
let cachedBands
function bands() {
  return (cachedBands ??= levels.map((_, l) => path.filter((i) => pathLevel(i) === l)))
}
function examPassed(l) {
  return db.exams?.[l] >= 16
}
function examReady(l) {
  const start = path.indexOf(db.placedAt)
  return bands()[l].every((i) => finished(i) || path.indexOf(i) < start)
}
function frontier() {
  const start = Math.max(0, path.indexOf(db.placedAt))
  for (let j = start; j < path.length; j++) {
    const i = path[j]
    if (!finished(i)) return j
    if (bands()[pathLevel(i)].at(-1) === i && !examPassed(pathLevel(i))) return j
  }
  return path.length
}
function pendingExam() {
  const i = path[frontier()]
  return i !== undefined && finished(i) ? pathLevel(i) : -1
}
function available(i) {
  if (finished(i)) return true
  const index = path.indexOf(i)
  if (index >= 0) return index <= frontier()
  const u = unitOf(i)
  return !!u && u.extra.includes(i) && u.core.every((j) => finished(j) || path.indexOf(j) < frontier())
}
function currentLesson() {
  return path[Math.min(path.length - 1, frontier())]
}
function activeLevel() {
  return pathLevel(currentLesson())
}
function levelProgress(l) {
  const items = units.filter((u) => u.level === l + 1).flatMap((u) => u.core)
  return { total: items.length, done: items.filter(finished).length, locked: !items.some(available) }
}
function practised(k) {
  return modes.some((_, m) => db.history[cardId(k, m)] || review(k, m)) || db.history['gender:' + k]
}
function lessonStatus(i) {
  const best = db.best?.[i] || 0
  const covered = studyKeys(i).filter(practised).length
  const count = studyKeys(i).length
  const words = count ? covered + ' / ' + count + ' practised' : lessonLabel(i)
  return {
    desc: words + (best ? ' · Best ' + best + '%' : ''),
    ratio: finished(i) ? 1 : best ? best / 100 : count ? covered / count : 0,
  }
}
const bankKeys = (i) => [
  ...new Set([
    ...deck(i),
    ...Object.values(modules[i].packs || {}).flat(),
    ...(modules[i].additions || []),
    ...Object.values(modules[i].themes || {}).flat(),
  ]),
]
const sourcesFor = (i) => [
  i,
  ...(modules[i].banks || []),
  ...(modules[i].dialogue != null ? [modules[i].dialogue] : []),
]
const lessonKeys = (i) => [
  ...new Set([...sourcesFor(i).flatMap(bankKeys), ...(modules[i].importKeys || [])]),
]
const studyKeys = (i) => lessonKeys(i).filter((k) => !isPhrase(k))
const phraseKeys = (i) => lessonKeys(i).filter(isPhrase)
function unitCards(id) {
  const u = unitOf(id)
  return [...new Set([...u.core, ...u.extra].filter(available).flatMap(studyKeys))]
}
function saveBest(i, value) {
  db.best ??= {}
  db.best[i] = Math.max(db.best[i] || 0, value)
}
function requireLesson(i) {
  if (available(i)) return true
  level = activeLevel()
  go(0)
  return false
}
