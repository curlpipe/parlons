// [course ID, level, source FR, source EN, good EN, foil EN, good FR, foil FR]
const rows = require('./round1.json')
const { data, evaluateAnswer } = require('./answer-runtime.cjs')
const assert = require('node:assert/strict')
assert.equal(new Set(rows.map((r) => r[0])).size, 200)
assert.equal(rows.length, 200)
assert.equal(new Set(rows.map((r) => r[2])).size, 200)
// Development baseline. No extra false accepts or lost coverage per band.
const limits = { A1: [4, 4], A2: [1, 1], B1: [3, 4], B2: [7, 8], C1: [6, 5], C2: [5, 15] }
const totals = {}
for (const [id, l, fr, en, ...cases] of rows) {
  const c = data.cards[id]
  assert.deepEqual([c.level, c.fr, c.en[0]], [l, fr, en])
  for (const m of [0, 2]) {
    const [yes, no] = cases.slice(m, m + 2)
    const q = {
      fr,
      phraseKey: id,
      m,
      phrase: true,
      item: { kind: 'sentence' },
      prompt: m ? en : fr,
      answers: m ? [fr] : c.en,
    }
    assert(!q.answers.includes(yes) && yes !== no, id)
    const result = (totals[l] ??= [0, 0, 0, 0])
    for (const [j, x] of [yes, no].entries()) {
      if (evaluateAnswer(q, x).ok !== (j === 0)) {
        result[m + j]++
        if (j || process.argv.includes('--misses'))
          console.log(id, m ? 'FR' : 'EN', j ? 'FALSE PASS' : 'MISS', x)
      }
    }
  }
}
console.log('Level   EN missed / wrong accepted   FR missed / wrong accepted')
for (const [l, t] of Object.entries(totals)) console.log(l, ...t)
const sum = [0, 1, 2, 3].map((i) => Object.values(totals).reduce((n, t) => n + t[i], 0))
console.log('Total', ...sum)
for (const [level, [en, fr]] of Object.entries(limits)) {
  const [missEn, falseEn, missFr, falseFr] = totals[level]
  if (falseEn || falseFr || missEn > en || missFr > fr) process.exitCode = 1
}
