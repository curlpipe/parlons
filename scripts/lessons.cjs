// Keep authoring tables out of the browser engine. Verify lesson IDs and
// vocabulary links at build time so a curriculum change cannot silently orphan notes.
module.exports = function addLessons(data, read) {
  const lines = (file) =>
    read('data/browser/' + file + '.txt')
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split('|'))
  const { modules, units, cards } = data
  const cultureIds = new Set(units.flatMap((u) => u.core))
  for (const [id, context, ...rest] of lines('culture-context')) {
    if (!cultureIds.delete(Number(id)) || !context || rest.length)
      throw Error('Check cultural context for lesson ' + id)
    modules[id].cultureContext = context
  }
  if (cultureIds.size) throw Error('Missing culture for ' + [...cultureIds])
  for (const [id, name, explanation, url, ...rest] of lines('culture-terms')) {
    const lesson = modules[id]
    if (
      !lesson?.cultureContext ||
      !name ||
      !explanation ||
      rest.length ||
      (url && !url.startsWith('https://'))
    )
      throw Error('Invalid cultural term ' + id)
    ;(lesson.terms ??= []).push({ name, explanation, url })
  }
  for (const [id, ...row] of lines('guide-revisions')) {
    if (!modules[id]?.cultureContext || row.length !== 7 || row.some((x) => !x))
      throw Error('Invalid guide ' + id)
    modules[id].guide = row
  }
  for (const [id, fr, en, ...extra] of lines('culture-examples')) {
    if (!modules[id]?.cultureContext || !fr || !en || extra.length) throw Error('Invalid example ' + id)
    ;(modules[id].cultureExamples ??= []).push([fr, en])
  }
  // These longer worked examples belong to the shared grammar of a unit.
  const upper = new Map(units.filter((u) => u.level >= 3).map((u) => [u.source, u]))
  for (const [id, ...steps] of lines('grammar/reasoning')) {
    if (!upper.has(+id) || steps.length !== 4 || steps.some((x) => !x.trim()))
      throw Error('Invalid reasoning row ' + id)
    upper.get(+id).reasoning = steps
    upper.delete(+id)
  }
  if (upper.size) throw Error('Missing worked examples for ' + [...upper.keys()])
  const bands = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  for (const [index, band] of bands.entries()) {
    const pending = new Set(units.filter((u) => u.level === index + 1).flatMap((u) => u.core))
    for (const [id, ...note] of lines('grammar/' + band)) {
      if (!pending.delete(Number(id)) || note.length !== 7 || note.some((v) => !v.trim()))
        throw Error('Invalid grammar row ' + band + ' ' + id)
      modules[id].clinic = note
    }
    if (pending.size) throw Error('Missing grammar for ' + [...pending])
  }
  for (const [id, fr, gloss] of lines('senses')) {
    const lesson = modules[id]
    const keys = [id, ...(lesson.banks || [])].flatMap((i) => [
      ...modules[i].keys,
      ...Object.values(modules[i].packs || {}).flat(),
    ])
    const matches = keys.filter((k) => cards[k].fr === fr)
    if (!matches.length || !gloss) throw Error('Unknown word ' + id + ' ' + fr)
    lesson.senses ??= {}
    for (const k of matches) lesson.senses[k] = gloss.split('/')
  }
  // Unqualified dictionary lookups should include the common senses too.
  for (const card of Object.values(cards)) {
    if (card.kind !== 'word') continue
    const preferred = {
      hasard: 'chance',
      prêter: 'to lend',
      service: 'service',
      construction: 'construction',
      patate: 'potato',
      arrêté: 'decree',
      règlement: 'regulation',
      député: 'member of parliament',
    }[card.fr]
    if (typeof preferred === 'string')
      card.en = [
        preferred,
        ...card.en.filter(
          (x) => x !== preferred && !['accidence', 'to borrow', 'accommodation'].includes(x),
        ),
      ]
  }
}
