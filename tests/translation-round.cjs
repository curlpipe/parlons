// [course ID, level, source FR, source EN, good EN, foil EN, good FR, foil FR]

const { data, evaluateAnswer } = require('./answer-runtime.cjs')
const assert = require('node:assert/strict')
module.exports = function run(round, report = true) {
  // Keep previous successes individually. These test-only IDs record unresolved false rejections.
  const rows = require('./round' + round + '.json')
  const remaining = require('./round-misses.json')[round].map((ids) => new Set(ids))
  for (let prior = 1; prior < round; prior++) {
    const earlier = require('./round' + prior + '.json')
    for (const [id, , fr, en] of rows)
      assert(!earlier.some((r) => r[0] === id || r[2] === fr || r[3] === en), id)
  }
  assert.equal(new Set(rows.map((r) => r[0])).size, 200)
  assert.equal(rows.length, 200)
  assert.equal(new Set(rows.map((r) => r[2])).size, 200)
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
          const known = !j && remaining[m / 2].has(id)
          if (!known) process.exitCode = 1
          if (!known || process.argv.includes('--misses'))
            console.log(id, m ? 'FR' : 'EN', j ? 'FALSE PASS' : 'MISS', x)
        }
      }
    }
  }
  const sum = [0, 1, 2, 3].map((i) => Object.values(totals).reduce((n, t) => n + t[i], 0))
  if (!report) return { total: rows.length * 2, missed: sum[0] + sum[2], wrong: sum[1] + sum[3] }
  console.log('Level   EN missed / wrong accepted   FR missed / wrong accepted')
  for (const [l, t] of Object.entries(totals)) console.log(l, ...t)
  console.log('Total', ...sum)
  console.log(rows.length * 2 - sum[0] - sum[2], 'valid accepted;', sum[1] + sum[3], 'wrong accepted')
}
