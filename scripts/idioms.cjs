// IDs refer to the original scenario rows. Keep those complete utterances for listening.
module.exports = (data, read) => {
  const rows = (name) =>
    read('data/browser/' + name + '.txt')
      .trim()
      .split(/\r?\n/)
      .map((row) => row.split('|'))
  for (const [id, fr, en] of rows('idiom-forms')) data.idioms[id] = [fr, en]
  const assigned = new Set()
  for (const [lesson, ranges] of rows('lesson-idioms')) {
    const i = Number(lesson)
    const band = data.units.find((u) => u.core.includes(i)).level - 1
    const ids = (data.modules[i].idiomIds = [])
    for (const range of ranges.split(' ')) {
      const [first, last = first] = range.split('-').map(Number)
      for (let id = first; id <= last; id++) {
        if (assigned.has(id) || !data.idioms[id]) throw Error('Invalid idiom ' + id)
        assigned.add(id)
        ids.push(id)
        data.idiomBands[id] = band
      }
    }
  }
  if (assigned.size !== data.idioms.length)
    throw Error('Missing idioms ' + data.idioms.flatMap((_, id) => (assigned.has(id) ? [] : [id])))
}
