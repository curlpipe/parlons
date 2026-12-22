// Compile the reviewed teaching plan without changing IDs in the source archive.
// Homographs such as le poste / la poste retain distinct meanings and genders.
module.exports = function vocabulary(data, read) {
  const { cards, modules, units } = data
  const aliases = (data.aliases = {})
  const canonical = new Map()
  const equivalent = new Set(
    'minuit métro médecin médicament quartier appartement loisir métier formation bonheur liberté réfrigérateur crème barbe'.split(
      ' ',
    ),
  )
  const exclude = new Set(['goodhap'])
  const names = new Map()
  for (const [k, c] of Object.entries(cards)) {
    if (c.kind !== 'word' || c.archived) continue
    if (c.fr === 'oeil') c.fr = 'œil'
    const key = equivalent.has(c.fr) ? c.fr : [c.fr, c.gender, c.en[0]].join('|')
    const id = canonical.get(key)
    if (!id) {
      canonical.set(key, k)
      if (!names.has(c.fr)) names.set(c.fr, k)
      continue
    }
    const target = cards[id]
    if (c.fr === 'barbe') target.gender = 'f'
    else target.gender ||= c.gender
    target.en = [...new Set([...target.en, ...c.en])].filter((x) => !exclude.has(x))
    aliases[k] = id
    c.archived = true
  }
  const resolve = (k) => aliases[k] || k
  for (const row of read('data/browser/word-corrections.txt').trim().split(/\r?\n/)) {
    const [word, translations] = row.split('|')
    if (names.has(word)) cards[names.get(word)].en = translations.split('/')
  }
  const rows = read('data/browser/vocabulary-plan.txt').trim().split(/\r?\n/)
  const assigned = new Map()
  for (const row of rows) {
    const [id, theme, text] = row.split('|')
    const lesson = modules[id]
    if (!lesson || !text) throw Error(row)
    const list =
      text.split(' ').length < 5 ? (lesson.additions ??= []) : ((lesson.themes ??= {})[theme] ??= [])
    for (const word of text.split(' ')) {
      const k = names.get(word.replaceAll('_', ' '))
      if (!k) throw Error('Unknown vocabulary ' + word)
      if (assigned.has(k)) throw Error('Duplicate assignment ' + word)
      assigned.set(k, +id)
      list.push(k)
    }
  }
  const first = new Map()
  for (const u of units)
    for (const i of u.core) {
      for (const j of [i, ...(modules[i].banks || []), modules[i].dialogue].filter((x) => x != null)) {
        const m = modules[j]
        const old = [...new Set([...m.keys, ...Object.values(m.packs || {}).flat()])]
        const keep = (k) => {
          const dest = assigned.get(k)
          if (dest == null) return true
          // A later lesson may reuse an early word. Remove it from premature lessons.
          return (
            u.level > units.find((unit) => unit.core.includes(dest)).level ||
            (i !== dest && u.level === 1 && modules[dest].unit === u.id)
          )
        }
        const normalize = (list) => [...new Set(list.map(resolve))].filter(keep)
        m.keys = normalize(m.keys)
        for (const [title, list] of Object.entries(m.packs || {})) m.packs[title] = normalize(list)
        if (m.senses)
          m.senses = Object.fromEntries(Object.entries(m.senses).map(([k, e]) => [resolve(k), e]))
        const updated = [
          ...new Set([
            ...m.keys,
            ...Object.values(m.packs || {}).flat(),
            ...(m.additions || []),
            ...Object.values(m.themes || {}).flat(),
          ]),
        ]
        if (updated.length !== old.length || old.some((k, n) => updated[n] !== k)) m.oldKeys = old
        for (const k of updated) if (!first.has(k)) first.set(k, u.level)
      }
    }
  for (const k of canonical.values()) if (!first.has(k)) throw Error('No lesson for ' + k)
  console.log(
    aliases &&
      Object.keys(aliases).length +
        ' duplicate entries merged, ' +
        assigned.size +
        ' curated placements',
  )
}
