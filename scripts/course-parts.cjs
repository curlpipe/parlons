// Keep the shared cards and lesson structure available to synchronous course
// logic. Lesson reading and unassigned verb tables are independent resources.
module.exports = function splitCourse(data, asset) {
  const readings = new Map()
  const modules = {}
  const verbs = {}
  const cards = {}
  const phrases = {}
  const levelByUnit = new Map(data.units.map((unit) => [unit.id, unit.level]))
  for (const [key, card] of Object.entries(data.cards)) {
    if (card.kind !== 'phrase') {
      cards[key] = card
      continue
    }
    const { kind, type, level, module, archived } = card
    cards[key] = { kind, type, level, module, archived, tiles: card.fr.trim().includes(' ') }
    phrases[key] = card
  }
  for (const [id, { notes, culture, diagram, ...lesson }] of Object.entries(data.modules)) {
    modules[id] = lesson
    const level = levelByUnit.get(lesson.unit)
    if (!readings.has(level)) readings.set(level, { modules: {}, cards: {} })
    const reading = readings.get(level)
    reading.modules[id] = { notes, culture, diagram }
    for (const key of lesson.phrases) reading.cards[key] = phrases[key]
    for (const { verb } of lesson.assignments) verbs[verb] = data.verbs[verb]
  }
  return {
    ...data,
    modules,
    cards,
    verbs,
    verbNames: Object.keys(data.verbs),
    tenseNames: [...new Set(Object.values(data.verbs).flatMap(Object.keys))]
      .filter((tense) => tense !== 'verb')
      .map((tense) => (tense === 'present' ? 'présent' : tense)),
    parts: Object.fromEntries([
      ['verbs', asset({ verbs: data.verbs })],
      ['phrases', asset({ cards: phrases })],
      ...[...readings].map(([level, reading]) => ['level-' + level, asset(reading)]),
    ]),
  }
}
