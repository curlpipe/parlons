const assert = require('node:assert/strict')
const { data, evaluateAnswer } = require('./answer-runtime.cjs')
// [card ID, three English alternatives, three French alternatives, wrong EN, wrong FR]
const rows = require('./round5.json')
const prior = new Set([1, 2, 3, 4].flatMap((i) => require('./round' + i + '.json').map((r) => r[0])))
const ids = Object.keys(data.cards).filter(
  (id) => data.cards[id].level === 'A1' && data.cards[id].type === 'sentence' && !prior.has(id),
)
assert.deepEqual(rows.map((r) => r[0]).sort(), ids.sort())
const clean = (t) =>
  t
    .toLowerCase()
    .normalize('NFC')
    .replaceAll('’', "'")
    .replace(/[^\p{L}\d']/gu, '')
const misses = [[], []],
  wrong = [[], []],
  full = [0, 0],
  any = [0, 0]
const known = require('./round-misses.json')[5].map((ids) => new Set(ids))
for (const [id, en, fr, noEn, noFr] of rows) {
  const c = data.cards[id]
  for (const k of [0, 1]) {
    const q = {
      phrase: true,
      phraseKey: id,
      item: { kind: 'sentence' },
      m: k * 2,
      fr: c.fr,
      prompt: k ? c.en[0] : c.fr,
      answers: k ? [c.fr] : c.en,
    }
    const good = k ? fr : en,
      foil = k ? noFr : noEn
    assert.equal(good.length, 3)
    assert.equal(
      new Set([q.answers[0], ...good, foil].map(clean)).size,
      5,
      id + ' ' + k + ' ' + [q.answers[0], ...good, foil],
    )
    let hits = 0
    for (const [j, value] of good.entries()) {
      if (evaluateAnswer(q, value).ok) hits++
      else {
        const key = id + '.' + j
        misses[k].push(key)
        if (!known[k].has(key)) {
          console.log('Regression', id, value)
          process.exitCode = 1
        }
      }
    }
    if (hits === 3) full[k]++
    if (hits) any[k]++
    if (evaluateAnswer(q, foil).ok) {
      if (require.main !== module) console.error('False pass', id, foil)
      wrong[k].push([id, foil])
      process.exitCode = 1
    }
  }
}
if (require.main === module)
  console.log(
    rows.length,
    'cards; EN, FR accepted',
    misses.map((m) => rows.length * 3 - m.length),
    'all three',
    full,
    'at least one',
    any,
    'wrong accepted',
    wrong,
  )
module.exports = {
  total: rows.length * 6,
  missed: misses.flat().length,
  controls: rows.length * 2,
  wrong: wrong.flat().length,
}
