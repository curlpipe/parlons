// Static paraphrases, independent of the answer engine. One row per card.
// [lesson, ID, five [target mode, transformation family, text] tuples, negative control, passing positions (1-based)].
const fs = require('node:fs'),
  assert = require('node:assert/strict')
const { data, evaluateAnswer } = require('./answer-runtime.cjs')
const rows = require('./lessons.json')
const lessonIds = Object.keys(data.modules).map(Number)
const clean = (s) =>
  s
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[^\p{L}\d']/gu, '')
let falsePass = 0
const totals = {},
  report = [],
  byLesson = new Map()
const names = {
  G: 'grammar',
  V: 'vocabulary',
  P: 'phrasing',
  R: 'register',
  M: 'combined',
  T: 'tense',
  I: 'idioms',
}
// Describe the surface edit, not the underlying linguistic cause.
// Trim identical edges so a modal elsewhere doesn't skew the counts.
function editType(ref, value) {
  const [a, b] = [ref, value].map((v) => v.toLowerCase().match(/[\p{L}'0-9]+/gu) || [])
  while (a.length && a[0] === b[0]) {
    a.shift()
    b.shift()
  }
  while (a.length && a.at(-1) === b.at(-1)) {
    a.pop()
    b.pop()
  }
  if (
    [...a, ...b].some((w) =>
      /^(can|may|could|might|would|will|should|able|pouvez|peux|voudrais|veux|voulez|voudriez|pourriez)$/.test(
        w,
      ),
    )
  )
    return 'Modal or request'
  if (!a.length || !b.length) return 'Added or omitted words'
  if (a.length === 1 && b.length === 1) return 'Single word'
  if (Math.min(a.length, b.length) === 1) return 'Word vs phrase'
  return a.some((w) => b.includes(w)) ? 'Restructured phrase' : 'Whole phrase replaced'
}
const breakdown = {}
const devOnly = process.argv.includes('--dev')
const output = process.argv.find((a) => a.startsWith('--out='))?.slice(6)
function count(key, ok) {
  const r = (totals[key] ??= { correct: 0, total: 0 })
  r.total++
  r.correct += Number(ok)
}
assert.equal(new Set(rows.map((r) => r[1])).size, rows.length)
for (const [lesson, id, examples, [mode, wrong], passing] of rows) {
  const c = data.cards[id]
  assert(data.modules[lesson]?.phrases.includes(id), id)
  assert.equal(c.type, 'sentence')
  assert.equal(examples.length, 5, id)
  const group = byLesson.get(lesson) || []
  group.push(id)
  byLesson.set(lesson, group)
  const holdout = lessonIds.indexOf(lesson) % 5 === 4
  if (devOnly && holdout) continue
  const negative = {
    phrase: true,
    phraseKey: id,
    item: { id, kind: c.type },
    fr: c.fr,
    m: mode,
    prompt: mode ? c.en[0] : c.fr,
    answers: mode ? [c.fr] : c.en,
  }
  if (evaluateAnswer(negative, wrong).ok) {
    console.log('False pass', id, wrong)
    falsePass++
  }
  const seen = new Set()
  for (const [index, [m, tag, value]] of examples.entries()) {
    const q = {
      phrase: true,
      phraseKey: id,
      item: { id, kind: c.type },
      fr: c.fr,
      m,
      prompt: m ? c.en[0] : c.fr,
      answers: m ? [c.fr] : c.en,
    }
    assert([0, 2].includes(m) && names[tag])
    assert(!seen.has(clean(value)), id + ' duplicate ' + value)
    seen.add(clean(value))
    assert(!q.answers.some((a) => clean(a) === clean(value)), id + ' matches course ' + value)
    const { ok, feedback } = evaluateAnswer(q, value)
    if (tag === 'P' && !ok) {
      const type = editType(q.answers[0], value)
      breakdown[type] = (breakdown[type] || 0) + 1
    }
    if (passing.includes(index + 1)) assert(ok, id + ' regression: ' + value)
    report.push({
      lesson,
      id,
      holdout,
      m,
      tag,
      source: q.prompt,
      ref: q.answers[0],
      value,
      ok,
      feedback,
    })
    for (const key of [
      'all',
      holdout ? 'held out' : 'development',
      c.level,
      m ? 'French' : 'English',
      names[tag],
    ])
      count(key, ok)
  }
}
for (const i of lessonIds) assert.equal(byLesson.get(i)?.length, 5, 'lesson ' + i)
assert.equal(falsePass, 0)
if (output) fs.writeFileSync(output, JSON.stringify(report))
module.exports = {
  total: report.length,
  missed: report.filter((r) => !r.ok).length,
  controls: rows.length,
  wrong: falsePass,
  totals,
  breakdown,
}
if (require.main === module)
  for (const [key, { correct, total }] of Object.entries(totals))
    console.log(
      key,
      correct + '/' + total,
      ((100 * correct) / total).toFixed(1) + '%',
      total - correct,
      'misses',
    )
