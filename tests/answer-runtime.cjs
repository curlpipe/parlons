const fs = require('node:fs')
const vm = require('node:vm')
const read = (f) => fs.readFileSync(f, 'utf8')
const data = require('../scripts/course.cjs')(read)
const files = require('../scripts/answer-files.cjs')
const source = files.map((f) => read('src/engine/' + f + '.js')).join('\n;\n')
const names = new Set()
for (const [, name] of source.matchAll(/^function (\w+)\(/gm)) {
  if (names.has(name)) throw Error('Duplicate grading function ' + name)
  names.add(name)
}
const createEvaluator = (lexicalEdges) =>
  vm.runInNewContext(source + '\n;({evaluateAnswer,cardinal})', {
    lexicalEdges,
    course: data,
    cards: data.cards,
    verbs: data.verbs,
  })
module.exports = { data, createEvaluator, ...createEvaluator(require('../data/lexicon/senses.json')) }
