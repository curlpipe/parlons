// Focused probes, kept separate from the historic eligibility denominator.
const assert = require('node:assert/strict')
const { evaluateAnswer } = require('./answer-runtime.cjs')
const cases = [
  // Source, reference, role reversal, meaning-preserving rewording, target mode.
  ['Paul aide Marie.', 'Paul helps Marie.', 'Marie helps Paul.', 'Marie is helped by Paul.', 0],
  ['Paul helps Marie.', 'Paul aide Marie.', 'Marie aide Paul.', 'Marie est aidée par Paul.', 2],
  [
    'Le chien suit le chat.',
    'The dog follows the cat.',
    'The cat follows the dog.',
    'The cat is followed by the dog.',
    0,
  ],
  [
    'The dog follows the cat.',
    'Le chien suit le chat.',
    'Le chat suit le chien.',
    'Le chat est suivi par le chien.',
    2,
  ],
  ['Paul a appelé Luc.', 'Paul has called Luc.', 'Luc has called Paul.', 'Paul called Luc.', 0],
  ['Paul called Luc.', 'Paul a appelé Luc.', 'Luc a appelé Paul.', 'Paul a téléphoné à Luc.', 2],
  [
    'Luc a été aidé par Paul.',
    'Luc was helped by Paul.',
    'Paul was helped by Luc.',
    'Paul helped Luc.',
    0,
  ],
  [
    'Paul donne un livre à Luc.',
    'Paul gives a book to Luc.',
    'Luc gives a book to Paul.',
    'Paul gives Luc a book.',
    0,
  ],
  [
    'Paul gives a book to Luc.',
    'Paul donne un livre à Luc.',
    'Luc donne un livre à Paul.',
    'Paul lui donne un livre, à Luc.',
    2,
  ],
  [
    'Je vais de Paris à Lyon.',
    'I go from Paris to Lyon.',
    'I go from Lyon to Paris.',
    'I travel from Paris to Lyon.',
    0,
  ],
  [
    'I go from Paris to Lyon.',
    'Je vais de Paris à Lyon.',
    'Je vais de Lyon à Paris.',
    'Je me rends à Lyon depuis Paris.',
    2,
  ],
  [
    'Je travaille de neuf à cinq.',
    'I work from nine to five.',
    'I work from five to nine.',
    'I work from 9 to 5.',
    0,
  ],
  [
    'I work from nine to five.',
    'Je travaille de neuf à cinq.',
    'Je travaille de cinq à neuf.',
    'Je travaille de 9 à 5.',
    2,
  ],
  [
    'Je veux deux pommes et trois bananes.',
    'I want two apples and three bananas.',
    'I want three apples and two bananas.',
    'I want three bananas and two apples.',
    0,
  ],
  [
    'I want two apples and three bananas.',
    'Je veux deux pommes et trois bananes.',
    'Je veux trois pommes et deux bananes.',
    'Je veux trois bananes et deux pommes.',
    2,
  ],
  ['Il arrive demain.', 'He arrives tomorrow.', 'Today he arrives.', 'Tomorrow he arrives.', 0],
  ['He arrives tomorrow.', 'Il arrive demain.', 'Maintenant il arrive.', 'Demain il arrive.', 2],
]
let caught = 0
for (const [prompt, ref, wrong, good, m] of cases) {
  const q = { m, phrase: true, prompt, fr: m ? ref : prompt, answers: [ref] }
  const valid = evaluateAnswer(q, good),
    bad = evaluateAnswer(q, wrong)
  assert(!valid.quickRejected, good)
  assert(!bad.ok, wrong)
  if (bad.quickRejected) caught++
  else console.log('Review needed', wrong)
}
console.log('Role changes caught', caught, 'of', cases.length, '· Valid alternatives blocked 0')
assert.equal(caught, cases.length)
