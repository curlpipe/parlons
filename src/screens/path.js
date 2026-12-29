const units = course.units
const path = units.flatMap((u) => u.core)
const unitOf = (i) => units.find((u) => u.id === modules[i]?.unit)
const pathLevel = (i) => unitOf(i).level - 1
const finished = (i) => db.done.includes(i) || !modules[i]?.keys.length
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
  level = pathLevel(i)
  page = 0
  remember(() => lesson(i, true), '/lessons/' + i)
  stopSound()
  Parlons.showLesson(i)
}
function jumpToLessonSection(target) {
  const section = $('.' + target)
  if (section.matches('details')) section.open = true
  section.tabIndex = -1
  section.focus({ preventScroll: true })
  section.scrollIntoView({ block: 'start' })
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
