const units = course.units
const path = units.flatMap((u) => u.core)
const unitOf = (i) => units.find((u) => u.id === modules[i]?.unit)
const lessonNumber = (i) => {
  const unit = unitOf(i)
  return unit.number + '.' + (unit.core.indexOf(i) + 1)
}
const pathLevel = (i) => unitOf(i).level - 1
const finished = (i) =>
  db.done.includes(i) ||
  !modules[i] ||
  (!modules[i].phrases.length && !Object.keys(modules[i].packs).some((title) => !optionalPack(i, title)))
const nextLesson = (u) =>
  u.core.includes(currentLesson())
    ? currentLesson()
    : (u.core.find((i) => available(i) && !finished(i)) ?? u.core.find(available) ?? u.core[0])
const isDrill = (i) => ['letter', 'number'].includes(modules[i]?.type)
const expandedUnits = new Set()
let learnBack
function enterLesson(i) {
  learnBack = origin()
  lesson(i, true)
}
function lesson(i, restore = false) {
  if (!restore) learnBack = null
  if (!requireLesson(i)) return
  if (db.mastery?.[i] && checkCompletion(i)) save()
  level = pathLevel(i)
  page = 0
  remember(() => lesson(i, true), '/lessons/' + i)
  stopSound()
  Parlons.showLesson(i)
}
function returnToPath(i) {
  if (learnBack) {
    learnBack()
    return
  }
  page = 0
  level = pathLevel(i)
  expandedUnits.add(unitOf(i).id)
  home()
  $('#unit-' + unitOf(i).id)?.previousElementSibling.scrollIntoView({ block: 'start' })
}
