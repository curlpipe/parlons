const assert = require('node:assert/strict')
const fs = require('node:fs')
const project = require('../scripts/course.cjs')
const read = (f) => fs.readFileSync(f, 'utf8')
const data = project(read)
const load = (name) => JSON.parse(read(project.files[name]))
const lessons = Object.values(load('courses')).flat()
assert.equal(Object.keys(data.modules).length, lessons.length)
const ids = data.units.flatMap((u) => u.core)
const unitFinishers = new Set(data.units.map((u) => u.core.at(-1)))
for (const [j, l] of lessons.entries()) {
  const m = data.modules[ids[j]]
  assert.equal(m.notes, l.notes)
  assert.match(m.notes, /^### \S/)
  assert((m.notes.match(/^### /gm) || []).length >= 4, l.name)
  const answers = m.notes.match(/^> \*\*Model answer\*\*$/gm) || []
  assert.equal(answers.length, unitFinishers.has(ids[j]) ? 2 : 1, l.name)
  assert.match(m.culture, /^### \S/)
  for (const match of (m.notes + '\n' + m.culture).matchAll(
    /!\[[^\]]+\]\(lesson-figures\/([a-z0-9-]+\.svg)/g,
  )) {
    assert(fs.existsSync('data/course/figures/' + match[1]), match[1])
  }
  if (data.units.some((u) => u.id === ids[j])) assert(l.unitTitle && l.unitTitle !== m.title)
  assert.equal(m.culture, l.culture)
  assert.deepEqual(
    m.phrases,
    l.sentences.map((n) => 's' + n),
  )
  assert.deepEqual(m.optionalPacks ?? [], Object.keys(l.optionalVocabulary ?? {}), l.name)
  for (const [theme, deck] of Object.entries({ ...l.vocabulary, ...l.optionalVocabulary }))
    if (deck.length)
      assert.deepEqual(
        m.packs[theme],
        deck.map((n) => 'v' + n),
      )
  for (const [t, group] of Object.entries(l.conjugations)) {
    for (const [id, people] of Object.entries(group)) {
      const a = m.assignments.find((a) => a.tense === t && a.key === 'v' + id)
      assert.deepEqual(a.persons, people)
    }
  }
}
for (const [word, number, phrase] of [
  [1494, '12.2', /presque autant/i],
  [644, '15.2', /mot de passe/i],
  [2387, '15.2', /carte SIM/i],
  [5122, '1.3', /numéro de téléphone/i],
  [4934, '7.2', /mal aux dents/i],
  [9011, '23.3', /s'inscrit à la Sécurité sociale/i],
  [2645, '29.1', /piste cyclable/i],
  [10636, '43.3', /titre accrocheur/i],
]) {
  const index = lessons.findIndex((lesson) => lesson.name.startsWith(number + ':'))
  const lesson = lessons[index]
  assert(Object.values(lesson.vocabulary).flat().includes(word), lesson.name)
  assert(
    lesson.sentences.some((id) => phrase.test(data.cards['s' + id].fr)),
    lesson.name,
  )
  assert.equal(data.cards['v' + word].module, ids[index])
}
for (const [table, prefix] of [
  ['vocabulary', 'v'],
  ['sentences', 's'],
]) {
  for (const row of load(table)) {
    const x = data.cards[prefix + row.id]
    assert.equal(x.fr, row.french)
    assert.equal(x.level, row.level)
    assert.equal(x.context, row.context)
    assert.deepEqual(x.en, prefix === 'v' ? row.english : [row.english, ...(row.acceptedEnglish || [])])
  }
}
assert.deepEqual(Object.values(data.verbs), load('conjugations'))
// Deliberately sparse and out of order. No live files are touched.
const sample = {
  courses: {
    A1: [
      {
        name: '1.1: Test',
        vocabulary: { Words: [105, 0] },
        sentences: [72],
        conjugations: { présent: { 105: ['tu'] } },
      },
    ],
  },
  vocabulary: [
    { id: 105, type: 'verb', french: 'lire', english: ['read'] },
    { id: 0, type: 'noun', french: 'ami', english: ['friend'] },
  ],
  sentences: [{ id: 72, type: 'expression', french: 'Salut', english: 'Hi' }],
  conjugations: [{ verb: 'lire', present: ['lis', 'lis'] }],
}
const build = () => project((f) => JSON.stringify(sample[require('node:path').basename(f, '.json')]))
assert.equal(build().modules[0].assignments[0].verb, 'lire')
sample.vocabulary.reverse()
sample.vocabulary[0].english = ['pal']
sample.sentences.push({ id: 309, type: 'idiom', french: 'Ça roule', english: 'All good' })
sample.courses.A1[0].sentences.push(309)
assert.equal(build().cards.v0.en[0], 'pal')
assert.deepEqual(build().idiomKeys, ['s309'])
sample.sentences.shift()
sample.conjugations.pop()
sample.vocabulary.shift()
const reduced = build()
assert.deepEqual(reduced.modules[0].keys, ['v105', 's309'])
assert.deepEqual(reduced.modules[0].assignments, [])
console.log('Course mapping and edit checks passed')
