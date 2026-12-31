const persons = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
const tenseNames =
  (typeof course !== 'undefined' && course.tenseNames) ||
  [...new Set(Object.values(verbs).flatMap((row) => Object.keys(row)))]
    .filter((k) => k !== 'verb')
    .map((t) => (t === 'present' ? 'présent' : t))
function conjugated({ key, verb, tense, persons: assigned }) {
  const forms = verbs[verb]?.[tense === 'présent' ? 'present' : tense]
  if (!forms) return []
  const imperative = tense === 'impératif'
  const order = imperative ? ['tu', 'nous', 'vous'] : persons
  const single = typeof forms === 'string'
  return (single ? [''] : (assigned ?? order)).flatMap((person) => {
    const answer = single ? forms : Array.isArray(forms) ? forms[order.indexOf(person)] : forms[person]
    if (!answer) return []
    const subject = person === 'je' && /^[aàâeéèêiîoôuûyh]/i.test(answer) ? 'j’' : person + ' '
    let fr = single || imperative ? answer : subject + answer
    if (tense.startsWith('subjonctif')) fr = (/^i/.test(fr) ? 'qu’' : 'que ') + fr
    return [
      {
        key,
        verb,
        tense,
        person,
        answer,
        id: ['conj', key || verb, tense, person].join(':'),
        fr,
        prompt: verb,
        hint: [tense, person].filter(Boolean).join(' · '),
        answers: [...new Set([answer, fr])],
        area: 'Conjugation',
      },
    ]
  })
}
const verbTasks = (i) => modules[i].assignments.flatMap(conjugated)
const subjectLabel = (person, verb) =>
  (['pleuvoir', 'falloir'].includes(verb)
    ? person
    : { il: 'il / elle / on', ils: 'ils / elles' }[person] || person) || 'No subject'
const formConfidenceKey = ({ verb, tense, person }) => [verb, tense, person].join('|')
function conjugationOverview() {
  const forms = new Map(),
    verbs = new Map()
  function add(map, key, row, history) {
    if (!map.has(key)) map.set(key, { ...row, records: [] })
    map.get(key).records.push(history)
  }
  for (const [id, history] of Object.entries(db.history)) {
    if (!id.startsWith('conj:') || !history.total) continue
    const [, card, tense, person] = id.split('|')[0].split(':')
    const row = { verb: cards[card]?.fr || card, tense, person }
    add(forms, formConfidenceKey(row), row, history)
    add(verbs, row.verb, { verb: row.verb }, history)
  }
  const calculate = (map) =>
    new Map(
      [...map].map(([key, { records, ...row }]) => [key, { ...row, ...confidenceFromHistory(records) }]),
    )
  return { forms: calculate(forms), verbs: calculate(verbs) }
}
