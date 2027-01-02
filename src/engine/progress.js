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
const optionalPack = (i, name) => modules[i].optionalPacks?.includes(name) === true
const studyKeys = (i) =>
  Object.entries(modules[i].packs).flatMap(([name, keys]) => (optionalPack(i, name) ? [] : keys))
const phraseKeys = (i) => modules[i].phrases
const lessonKeys = (i) => modules[i].keys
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
