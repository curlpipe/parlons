// Each bilingual frame has five independent everyday situations. The five
// variants of the frame combine with two renderings of the highlighted span.
const assert = require('node:assert/strict')
const { evaluateAnswer } = require('./answer-runtime.cjs')
const groups = require('fs')
  .readFileSync(__dirname + '/coverage.txt', 'utf8')
  .trim()
  .split(/\r?\n\s*\r?\n/)
const grammarOnly = require('./answer-runtime.cjs').createEvaluator([]).evaluateAnswer
let passed = 0,
  wrong = 0,
  lexicalGain = 0
const seen = new Set(),
  examples = []
for (const block of groups) {
  const [header, ...lines] = block.split(/\r?\n/)
  const [lang, src, ref, foil, ...frames] = header.split('|')
  const m = lang === 'fr' ? 2 : 0
  let hits = 0
  for (const line of lines) {
    const [source, model, ...options] = line.split('|')
    const render = (frame, span) => frame.replace('@', span).replace(/que (il |elle )/g, "qu'$1")
    const prompt = render(src, source),
      answer = render(ref, model)
    const q = {
      fr: m ? answer : prompt,
      phrase: true,
      m,
      prompt,
      answers: [answer],
      item: { kind: 'sentence' },
    }
    const yes = [model, ...options].flatMap((span) => frames.map((f) => render(f, span)))
    assert.equal(new Set([...yes, answer].map((s) => s.toLowerCase())).size, 11, line)
    assert(!seen.has(prompt))
    seen.add(prompt)
    const no = [
      render(foil, model),
      render(ref, lines[(lines.indexOf(line) + 1) % lines.length].split('|')[1]),
    ]
    for (const value of [...yes, ...no]) {
      const ok = evaluateAnswer(q, value).ok
      if (ok && !grammarOnly(q, value).ok) lexicalGain++
      examples.push({ prompt, answer, value, expected: yes.includes(value), ok })
      if (yes.includes(value)) hits += Number(ok)
      else if (ok) {
        console.error('False pass', prompt, value)
        wrong++
      }
    }
  }
  if (require.main === module) console.log(lang, hits, '/50', src)
  passed += hits
}
assert.equal(seen.size, 100)
module.exports = { total: 1000, missed: 1000 - passed, wrong, controls: 200 }
if (require.main === module) console.log({ passed, total: 1000, lexicalGain, wrong, foils: 200 })
if (require.main === module && process.argv[2])
  require('fs').writeFileSync(process.argv[2], JSON.stringify(examples, null, 2))
assert.equal(wrong, 0)
assert.ok(passed >= 814, 'Check which valid variants regressed')
assert.ok(lexicalGain > 0, 'Dictionary was not applied')

// Minimal pairs that share the troublesome word, with the rest held fixed.
for (const [fr, en, m, yes, no] of [
  [
    'Nous devons reporter le concert.',
    'We must postpone the concert.',
    0,
    'We must put the concert off.',
    'We must call off the concert.',
  ],
  [
    'Je vais annuler la réunion.',
    'I am going to cancel the meeting.',
    0,
    "I'm going to call the meeting off.",
    "I'm going to called off the meeting.",
  ],
  ['Elle va le reporter.', 'She will postpone it.', 0, 'She will put it off.', 'She will put off it.'],
  [
    'Elle a annulé le spectacle.',
    'She cancelled the show.',
    0,
    'She called off the show.',
    'She calls off the show.',
  ],
  ['Je téléphone à Louise.', 'I call Louise.', 2, "J'appelle Louise.", "J'appelles Louise."],
  [
    'Nous aiderons Léa.',
    'We will help Léa.',
    2,
    'Nous donnerons un coup de main à Léa.',
    'Nous donnons un coup de main à Léa.',
  ],
  [
    'Vous répondez demain.',
    'You answer tomorrow.',
    2,
    'Vous donnez une réponse demain.',
    'Vous donne une réponse demain.',
  ],
  ["J'attends ici.", 'I wait here.', 2, 'Je patiente ici.', 'Je patientais ici.'],
  [
    'Nous choisissons ce modèle.',
    'We choose this model.',
    2,
    'Nous optons pour ce modèle.',
    'Nous optez pour ce modèle.',
  ],
  [
    'Il faut appeler Paul.',
    'We have to call Paul.',
    2,
    'Nous devons téléphoner à Paul.',
    'Nous devons appeler à Paul.',
  ],
  ['Elle a fait un choix.', 'She made a choice.', 2, 'Elle a choisi.', 'Elle choisit.'],
  ['Je me suis cassé le bras.', 'I broke my arm.', 0, "I've broken my arm.", 'I have broke my arm.'],
  [
    'Je me suis cassé le bras hier.',
    'I broke my arm yesterday.',
    0,
    'I broke my arm yesterday.',
    'I have broken my arm yesterday.',
  ],
  ['Qui a été choisi ?', 'Who was chosen?', 0, 'Who has been chosen?', 'Who has chosen?'],
  ['Tu as des frères ?', 'Do you have brothers?', 0, 'Have you any brothers?', 'Have you no brothers?'],
  [
    'Nous travaillons en Espagne.',
    'We work in Spain.',
    0,
    "We're working in Spain.",
    'We worked in Spain.',
  ],
  [
    'Nous travaillons chaque lundi.',
    'We work every Monday.',
    0,
    'We work every Monday.',
    "We're working every Monday.",
  ],
  ['Je loue un appartement.', 'I rent an apartment.', 0, 'I rent a flat.', 'I hire an apartment.'],
  [
    'Je vais payer par carte.',
    'I am going to pay by card.',
    0,
    "I'm going to pay with a card.",
    "I'm going to pay with cash.",
  ],
  [
    'La sœur de mon ami habite ici.',
    "My friend's sister lives here.",
    0,
    'The sister of my friend lives here.',
    'The friend of my sister lives here.',
  ],
  ['Salut, ça va ?', 'Hi, how are you?', 0, 'Hello, how are you?', 'Hello, how do you do?'],
  [
    'On discutait tranquillement.',
    'We were having a quiet chat.',
    0,
    'We were having a quiet chat.',
    "We're having a quiet chat.",
  ],

  [
    'Nous avons un vélo.',
    'We have a bike.',
    2,
    'Nous avons une bicyclette.',
    'Nous avons un bicyclette.',
  ],
  ['Je vois une voiture.', 'I see a car.', 0, 'I see an automobile.', 'I see a automobile.'],
  ['Elle a commencé.', 'She started.', 0, 'She began.', 'She begun.'],
  [
    'Le rapport est difficile.',
    'The report is difficult.',
    0,
    'The report is hard.',
    'The report is easy.',
  ],
  ['Le car arrive.', 'The coach is arriving.', 0, 'The coach is arriving.', 'The manager is arriving.'],
  [
    'Elle voit la montagne.',
    'She sees the mountain.',
    0,
    'She can see the mountain.',
    "She can't see the mountain.",
  ],
  [
    'Nous entendons la radio.',
    'We hear the radio.',
    0,
    'We can hear the radio.',
    'We could hear the radio.',
  ],
  ['Je ne comprends pas.', 'I do not understand.', 0, "I can't understand.", 'I understand.'],
  ['Je ne peux pas voir.', 'I cannot see.', 0, "I can't see.", 'I do not see.'],
  [
    'Nous partirons demain matin.',
    'We will leave tomorrow morning.',
    2,
    'Nous partirons demain dans la matinée.',
    'Nous partirons demain dans la soirée.',
  ],
  ['Je vais commencer.', 'I will start.', 0, 'I will begin.', 'I will stop.'],
]) {
  const q = { fr, m, phrase: true, prompt: m ? en : fr, answers: [m ? fr : en] }
  assert.ok(evaluateAnswer(q, yes).ok, yes)
  assert.ok(!evaluateAnswer(q, no).ok, no)
  assert.ok(!evaluateAnswer({ ...q, m: 1, answers: [fr] }, yes).ok, 'Dictation: ' + yes)
}
