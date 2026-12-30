const percent = (hits, n) => ((100 * hits) / n).toFixed(2) + '%'
const overall = { total: 0, missed: 0, controls: 0, wrong: 0 }
// Snapshot of the unmodified test sets. Individual historical checks still
// run inside each suite. Keep the denominators visible when fixtures change.
const floors = {
  'Grammar & course': [3483, 3484],
  'Dictionary & phrases': [958, 1000],
  'Round 1': [381, 400],
  'Round 2': [380, 400],
  'Round 3': [384, 400],
  'Round 4': [384, 400],
  'Round 5': [3326, 4296],
  'Every lesson': [2581, 3375],
}
let meetingTarget = 0,
  suiteCount = 0
function print(name, { total, missed, controls = total, wrong }) {
  console.log(
    name.padEnd(22),
    percent(total - missed, total).padStart(8),
    (total - missed + '/' + total).padStart(13),
    String(missed).padStart(8),
    (wrong + '/' + controls).padStart(12),
  )
}
function add(name, result) {
  print(name, result)
  const [minimum, size] = floors[name]
  if (result.total < size || result.total - result.missed < minimum) {
    console.error(name + ' regressed against ' + minimum + '/' + size + ' previously accepted.')
    process.exitCode = 1
  }
  suiteCount++
  if (!result.wrong && result.total - result.missed >= 0.95 * result.total) meetingTarget++
  if (result.wrong) process.exitCode = 1
  for (const key of Object.keys(overall))
    overall[key] += key === 'controls' ? (result.controls ?? result.total) : result[key]
}
console.log('Translation tests       Accepted   Valid passed   Missed  False passes')
add('Grammar & course', require('./benchmark.cjs'))
add('Dictionary & phrases', require('./coverage.cjs'))
for (let i = 1; i <= 4; i++) add('Round ' + i, require('./translation-round.cjs')(i, false))
add('Round 5', require('./round5.cjs'))
const lessons = require('./lessons.cjs')
add('Every lesson', lessons)
console.log('-'.repeat(69))
print('Overall', overall)
console.log(meetingTarget + '/' + suiteCount + ' suites reached 95% with zero false passes.')
// Baseline from the same eight suites before the combined report.
if (overall.total === 13755 && overall.controls === 7391) {
  const gain = overall.total - overall.missed - 10851
  console.log(
    'Historical change from 78.89% (includes 14 corrected examples):',
    (gain >= 0 ? '+' : '') +
      gain +
      ' accepted, ' +
      ((100 * gain) / overall.total).toFixed(2) +
      ' percentage points.',
  )
}
const needed = Math.floor(overall.total * 0.95) + 1 - (overall.total - overall.missed)
console.log(
  needed > 0 ? needed + ' more valid passes needed to exceed 95% overall.' : 'Above 95% overall.',
)
console.log('\nEvery lesson — missed alternatives by type')
for (const name of ['phrasing', 'vocabulary', 'combined', 'grammar', 'idioms', 'register', 'tense']) {
  const { correct, total } = lessons.totals[name]
  console.log(
    name.padEnd(14),
    String(total - correct).padStart(4),
    'missed out of',
    total,
    '(' + percent(correct, total) + ' accepted)',
  )
}
console.log('\nPhrasing misses grouped by the words that changed (approximate)')
for (const [name, n] of Object.entries(lessons.breakdown).sort((a, b) => b[1] - a[1]))
  console.log(name.padEnd(26), n)
console.log('\nOverall counts every valid test once per suite. Wrong answers are scored separately.')
