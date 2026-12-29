const persons = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
const tenseNames = [...new Set(Object.values(verbs).flatMap((row) => Object.keys(row)))]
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
