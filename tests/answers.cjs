const assert = require('node:assert/strict')
const api = require('./answer-runtime.cjs')
const { data } = api
const grade = api.evaluateAnswer
let checked = 0
function check(q, value, expected = true) {
  const result = grade(q, value)
  assert.equal(
    result.ok,
    expected,
    JSON.stringify([q.fr, q.prompt, q.m, q.answers, value, result.verdict]),
  )
  checked++
}
function phrase(fr, en, m = 0, kind = 'sentence') {
  return { phrase: true, fr, m, prompt: m === 0 ? fr : en, answers: [m === 0 ? en : fr], item: { kind } }
}
for (const [fr, en, valid, invalid] of [
  ["Moi, c'est Nina.", "Hi, I'm Nina.", 'My name is Nina', 'My name is Lina'],
  ['Ça va bien ?', 'Are you doing well?', 'Are you OK?', 'You are doing well.'],
  ["J'ai les clés !", "I've got the keys!", 'I have the keys', 'I had the keys'],
  ['Il a une voiture.', 'He has a car.', "He's got a car.", 'He has two cars'],
  ['Vous avez une carte ?', 'Do you have a card?', 'Have you got a card?', 'Has you got a card?'],
  ["J'ai dix-neuf ans.", "I'm nineteen.", 'I am 19 years old', 'I am 90 years old'],
  ['Pourquoi ne viens-tu pas ?', 'Why do you not come?', "Why don't you come?", 'Why do you come?'],
  [
    'Peux-tu répéter, s’il te plaît ?',
    'Can you repeat, please?',
    'Could you please repeat?',
    'Could I please repeat?',
  ],
  [
    'Mon père est ingénieur.',
    "My father's an engineer.",
    'My father is an engineer',
    'My father was an engineer',
  ],
  [
    'Il reste des pommes ?',
    'is there any left? / are there any left?',
    'Are there any left?',
    'None left',
  ],
  ['Je pars demain.', 'Tomorrow I leave.', 'I leave tomorrow', 'I leave today'],
  ["J'étudie le français.", "I'm studying French.", 'I study French', 'I studied French'],
  ['Nous lisons le livre.', 'We read the book.', 'We are reading the book', 'We are reading a book'],
  ['Elle porte une robe.', "She's wearing a dress.", 'She wears a dress', 'She carries a dress'],
  ['Il lit chaque jour.', 'He reads every day.', 'He reads every day', 'He is reading every day'],
  ['Je parle à Paul.', 'I talk to Paul.', 'I talk to Paul', 'Paul talks to me'],
  ['Il fait 5 degrés.', 'It is 5 degrees.', "It's five degrees.", 'It is -5 degrees'],
  ['Il faut partir.', 'We have got to go.', 'We have got to go', 'We have to have a go'],
]) {
  const q = phrase(fr, en)
  check(q, valid)
  check(q, invalid, false)
}
for (const [fr, en, valid, invalid] of [
  ['Où habites-tu ?', 'Where do you live?', 'Vous habitez où ?', 'Vous habites où ?'],
  [
    'Tu prends le bus ?',
    'Do you take the bus?',
    'Est-ce que vous prenez le bus ?',
    'Vous prenez le train ?',
  ],
  ['Nous partons demain.', 'We leave tomorrow.', 'Demain, on part.', 'On partait demain.'],
  ['Tu me vois ?', 'Do you see me?', 'Me vois-tu ?', 'Te vois-tu ?'],
  [
    'Vous vous appelez comment ?',
    'What is your name?',
    'Comment vous appelez-vous ?',
    'Comment vous appelez-ils ?',
  ],
  ['Elle a le temps ?', 'Does she have time?', 'A-t-elle le temps ?', 'A-t-il le temps ?'],
  ['Il est quelle heure ?', 'What time is it?', 'Quelle heure est-il ?', 'Quel âge a-t-il ?'],
  ['Tu vas à Lyon ?', 'Are you going to Lyon?', 'Vas-tu à Lyon ?', 'Tu ne vas pas à Lyon ?'],
  ['Tu as vingt et un livres.', 'You have twenty-one books.', 'Tu as 21 livres.', 'Tu as 20 livres.'],
  ['Tu aimes ta maison.', 'You like your house.', 'Tu aimes ta maison.', 'Vous aimez ta maison.'],
  ['Nous sommes prêts.', 'We are ready.', 'Nous sommes prêts.', 'On est prêts.'],
  ['Tu viens demain ?', 'Are you coming tomorrow?', 'Est-ce que tu viens demain ?', 'Viens tu demain ?'],
]) {
  const q = phrase(fr, en, 2)
  check(q, valid)
  check(q, invalid, false)
}
const flat = phrase("J'ai un appartement.", 'I have a flat.')
check(flat, "I've got an apartment.")
check(flat, "I've got a apartment.", false)
check(flat, "I've got two apartments.", false)
check(phrase('Elle regarde des films.', 'She watches movies.'), 'She watches films.')
check(phrase('Le magasin est ouvert.', 'The shop is open.'), 'The store is open.')
check(phrase('Il est à plat.', 'It is flat.'), 'It is apartment.', false)
for (const [fr, gloss, answer, ok] of [
  ['portable', 'mobile phone', 'cell phone', true],
  ['portable', 'laptop', 'cell phone', false],
  ['addition', 'bill', 'check', true],
  ['addition', 'addition', 'check', false],
  ['vélo', 'bicycle', 'bike', true],
  ['vélo', 'cycling', 'bike', false],
  ['billet', 'ticket', 'banknote', false],
]) {
  const [k, c] = Object.entries(data.cards).find(([, c]) => c.fr === fr && c.en.includes(gloss))
  check({ k, fr, answers: c.en, m: 0 }, answer, ok)
}
const strict = phrase('Tu viens demain ?', 'Are you coming tomorrow?', 2)
for (const m of [1, 5, 6]) check({ ...strict, m }, 'Viens-tu demain ?', false)
check({ ...strict, choices: strict.answers }, 'Viens-tu demain ?', false)
check({ ...strict, target: 'inversion' }, 'Est-ce que tu viens demain ?', false)
check({ ...strict, target: 'inversion' }, 'Viens-tu demain ?')
check({ ...strict, context: 'informal' }, 'Vous venez demain ?', false)
check({ ...strict, reviewed: ['Tu arrives demain ?'] }, 'Tu arrives demain ?')
check(strict, 'Tu arrives demain ?', false)
check(phrase('Il est quelle heure ?', 'What time is it?', 2, 'idiom'), 'Quelle heure est-il ?', false)
check(phrase('Ça va ?', 'How are you?', 1), 'Comment ça va ?', false)
check(phrase('Tu es où ?', 'Where are you?', 2), 'Tu es ou ?', false)
check(phrase('Tu as 2 euros.', 'You have 2 euros.', 2), 'Tu as -2 euros.', false)
for (let n = 2; n < 100; n++) {
  const q = phrase(
    'Il a ' + api.cardinal(n, 'fr') + ' livres.',
    'He has ' + api.cardinal(n, 'en') + ' books.',
  )
  check(q, 'He has ' + n + ' books.')
  check(q, 'He has ' + (n + 1) + ' books.', false)
  const reverse = phrase(q.fr, q.answers[0], 2)
  check(reverse, 'Il a ' + n + ' livres.')
  check(reverse, 'Il a ' + (n + 1) + ' livres.', false)
}
// Every reference must still pass. Polarity changes must not be rescued
// by a similar word, another sense or an earlier cached decision.
for (const [key, c] of Object.entries(data.cards)) {
  if (c.kind === 'word') {
    for (const gloss of c.en) check({ k: key, fr: c.fr, answers: c.en, m: 0 }, gloss)
    continue
  }
  for (const m of [0, 1, 2]) {
    const q = { ...phrase(c.fr, c.en[0], m, c.type), phraseKey: key }
    check(q, q.answers[0])
    const original = q.answers[0]
    const changed = original.replace(m === 0 ? /^I (?=\w)/ : /^Je (?=\w)/i, m === 0 ? 'They ' : 'Ils ')
    if (changed !== original) check(q, changed, false)
    if (/\d/.test(original))
      check(
        q,
        original.replace(/\d/, (d) => (Number(d) + 1) % 10),
        false,
      )
    check(q, (m === 0 ? 'not ' : 'pas ') + q.answers[0], false)
  }
}
for (const [fr, en, good, bad] of [
  ['J’ai acheté une voiture.', 'I bought a car.', 'I purchased a car.', 'I purchase a car.'],
  [
    'Je voudrais acheter un livre.',
    'I would like to buy a book.',
    "I'd like to purchase a book.",
    'I would like to sell a book.',
  ],
  [
    'Ce livre appartient à Marie.',
    'The book belongs to Marie.',
    'Marie owns the book.',
    'Marc owns the book.',
  ],
  [
    'Nous avons réservé la chambre.',
    'We booked the room.',
    'We reserved the room.',
    'We have been reserving the room.',
  ],
  [
    'Elle a fini le ménage.',
    'She finished the housework.',
    'She has finished the housework.',
    'She have finished the housework.',
  ],
  [
    'Elle a fini hier.',
    'She finished yesterday.',
    'She finished yesterday.',
    'She has finished yesterday.',
  ],
  ['Je viens de partir.', 'I just left.', 'I have just left.', 'I have just leave.'],
  ['Je suis à Lyon.', 'I am in Lyon.', "I'm in Lyon.", 'I was in Lyon.'],
]) {
  const q = phrase(fr, en)
  check(q, good)
  check(q, bad, false)
}
for (const [fr, en, answer, feedback] of [
  ['Je suis à Paris.', 'I am in Paris.', 'I was in Paris.', 'tense'],
  ['Il parle.', 'He speaks.', 'She speaks.', 'who'],
  ['Il parle.', 'He speaks.', 'He does not speak.', 'negation'],
  ['J’ai deux frères.', 'I have two brothers.', 'I have three brothers.', 'quantity'],
  ['Elle doit travailler.', 'She must work.', 'She might work.', 'modal'],
])
  assert.match(grade(phrase(fr, en), answer).feedback, new RegExp(feedback))
check(phrase('Je suis étudiante.', 'I am a student.', 2), 'Je suis étudiant.')
check(phrase('Je suis étudiante.', 'I am a female student.', 2), 'Je suis étudiant.', false)
check(phrase('Je dois partir.', 'I have to leave.', 2), 'Il faut que je parte.')
check(phrase('Je dois partir.', 'I have to leave.', 2), 'Il faut que je pars.', false)
check(
  { ...phrase('Je dois partir.', 'I have to leave.', 2), target: 'devoir' },
  'Il faut que je parte.',
  false,
)
console.log(checked + ' answer checks passed')
