const units = course.units
const path = units.flatMap((u) => u.core)
const unitOf = (i) => units.find((u) => u.id === modules[i].unit)
const pathLevel = (i) => unitOf(i).level - 1
const finished = (i) => db.done.includes(i)
const nextLesson = (u) =>
  u.core.includes(currentLesson())
    ? currentLesson()
    : (u.core.find((i) => available(i) && !finished(i)) ?? u.core.find(available) ?? u.core[0])
const focusedTense = (i) =>
  Object.keys(tenses)
    .filter((t) => tenses[t] <= modules[i].stage)
    .at(-1)
const isDrill = (i) => ['letter', 'number'].includes(modules[i]?.type)
const lessonLabel = (i) => {
  const m = modules[i]
  if (m.type === 'scene') return 'Conversation · 2 questions'
  if (m.type === 'verb') return m.verbs.length + ' verbs · ' + focusedTense(i)
  return [
    [studyKeys(i).length, isDrill(i) ? 'cards' : 'words'],
    [phraseKeys(i).length, 'phrases'],
  ]
    .filter(([n]) => n)
    .map(([n, label]) => n + ' ' + (n === 1 ? label.slice(0, -1) : label))
    .join(' · ')
}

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
function example(k) {
  const c = cards[k]
  return `<div class="example">${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'readCard(' + keys.indexOf(k) + ')', 'sound')}<div><b>${nounLabel(c)}</b><small>${c.en[0]}</small></div></div>`
}
function scenario(i) {
  const m = modules[i]
  return m.checks.map(([hint, answer, ...others], j) => ({
    lesson: i,
    prompt: m.text,
    fr: m.text,
    hint,
    answers: [answer],
    choices: shuffle([answer, ...others]),
    area: j ? 'Responding' : 'Comprehension',
    english: j ? course.english[answer] : undefined,
    scene: true,
  }))
}
