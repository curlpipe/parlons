const fs = require('node:fs')
const vm = require('node:vm')
const read = (f) => fs.readFileSync(f, 'utf8')
const data = require('../scripts/course.cjs')(read)
const api = vm.runInNewContext(
  ['verbs', 'translations', 'grammar', 'alternatives', 'answers']
    .map((f) => read('src/engine/' + f + '.js'))
    .join('\n;\n') + '\n;({evaluateAnswer,cardinal})',
  { course: data, cards: data.cards, verbs: data.verbs },
)
module.exports = { data, ...api }
