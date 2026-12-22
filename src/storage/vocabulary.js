// Re-index positional mastery from the saved order, once per legacy profile.
// Completed lessons and historical answer logs keep their original identifiers.
function upgradePackScores() {
  if (db.packFilterVersion === 1) return false
  for (const [i, previous] of previousPackWords) {
    const record = db.mastery?.[i]
    if (!record) continue
    const current = (modules[i].importKeys || []).filter((k) => !isPhrase(k))
    for (const task of ['core', 'write', 'dictation', 'say', 'gender']) {
      const name = 'extra-' + task
      if (!record[name]) continue
      const before = [...previous.keys()].filter(
        (k) => task !== 'gender' || ['m', 'f'].includes(previous.get(k)),
      )
      const marks = new Map(before.map((k, index) => [k, record[name][index]]))
      record[name] = current
        .filter((k) => task !== 'gender' || cards[k].gender)
        .map((k) => marks.get(k) || '-')
        .join('')
    }
  }
  db.packFilterVersion = 1
  return previousPackWords.size > 0
}
function upgradeVocabulary() {
  if (db.vocabularyVersion === 1) return false
  const canonical = (k) => course.aliases[k] || k
  for (const [old, key] of Object.entries(course.aliases)) {
    if (db.seen[old]) db.seen[key] = true
    delete db.seen[old]
    for (let m = 0; m < 4; m++) {
      const from = cardId(old, m),
        to = cardId(key, m)
      const r = db.reviews[from],
        h = db.history[from]
      if (r && (!db.reviews[to] || db.reviews[to].due > r.due)) db.reviews[to] = r
      if (h) {
        const other = db.history[to] || { wrong: 0, total: 0, last: 0 }
        db.history[to] = {
          wrong: h.wrong + other.wrong,
          total: h.total + other.total,
          last: Math.max(h.last, other.last),
        }
      }
      delete db.reviews[from]
      delete db.history[from]
    }
  }
  if (db.picks) db.picks.k = canonical(db.picks.k)
  if (db.reviewBudget) db.reviewBudget.used = [...new Set(db.reviewBudget.used.map(canonical))]
  for (const [id, record] of Object.entries(db.mastery || {})) {
    const i = Number(id),
      m = modules[i]
    if (!m?.oldKeys || m.type === 'scene') continue
    function ids(keys, task) {
      const vs = lessonVerbs(i, keys)
      if (task === 'gender') return keys.filter((k) => cards[k].gender).map((k) => 'gender:' + k)
      if (task === 'verbs')
        return vs.flatMap((v) =>
          verbs[v].persons.map((p) => 'verb:' + v + ':' + p + ':' + focusedTense(i)),
        )
      if (task === 'past')
        return vs.flatMap((v) => [
          'aux:' + v,
          'pp:' + v,
          ...(verbs[v].aux === 'être' && verbs[v].base === v && verbs[v].persons.includes(5)
            ? ['agree:' + v]
            : []),
        ])
      return [...keys]
    }
    for (const task of ['core', 'dictation', 'write', 'say', 'gender', 'verbs', 'past']) {
      if (!record[task]) continue
      const sorted = (keys) => ids(keys, task).sort((a, b) => a.localeCompare(b, 'en'))
      const previous = new Map()
      sorted(m.oldKeys).forEach((k, j) => {
        const key = task === 'gender' ? 'gender:' + canonical(k.slice(7)) : canonical(k)
        const mark = record[task][j] || '-'
        if (!previous.has(key) || previous.get(key) < mark) previous.set(key, mark)
      })
      record[task] = sorted(bankKeys(i))
        .map((k) => previous.get(k) || '-')
        .join('')
    }
  }
  db.vocabularyVersion = 1
  return true
}
