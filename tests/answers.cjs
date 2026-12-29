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
for (const [fr, en, valid, wrong, m] of [
  [
    'Elle lui a envoyé le contrat.',
    'She sent him the contract.',
    'She sent the contract to him.',
    'She sent the contract to her.',
    0,
  ],
  [
    'Il me donne le livre.',
    'He gives me the book.',
    'He gives the book to me.',
    'He gives the book to her.',
    0,
  ],
  [
    'Je leur ai montré la photo.',
    'I showed the photo to them.',
    'I showed them the photo.',
    'I showed her the photo.',
    0,
  ],
  [
    'Je lis le journal.',
    "I'm reading the newspaper.",
    'Je suis en train de lire le journal.',
    'Je suis en train de lire un journal.',
    2,
  ],
  [
    'Elle écrit une lettre.',
    'She is writing a letter.',
    'Elle est en train d’écrire une lettre.',
    'Elle est en train de écrire une lettre.',
    2,
  ],
  [
    'Nous avons envie de sortir.',
    'We want to go out.',
    'We feel like going out.',
    'We feel like staying in.',
    0,
  ],
]) {
  const q = phrase(fr, en, m)
  check(q, valid)
  check(q, wrong, false)
  check({ ...q, m: 1, answers: [fr] }, m === 2 ? valid : wrong, false)
}

// Transfer probes use different contexts from the course development set.
for (const [fr, en, m, good, bad] of [
  [
    'Je signerai le bail demain.',
    "I'll sign the lease tomorrow.",
    2,
    'Demain, je signerai le bail.',
    'Demain, je signerais le bail.',
  ],
  [
    'Si tu lis cette lettre, tu comprendras.',
    "If you read this letter, you'll understand.",
    0,
    "You'll understand if you read this letter.",
    "You'll understand unless you read this letter.",
  ],
  [
    'Nous allons partir mardi.',
    "We're going to leave on Tuesday.",
    2,
    'Nous allons partir mardi.',
    'Nous allons revenir mardi.',
  ],
  [
    'Nous attendons chaque mercredi.',
    'We wait every Wednesday.',
    2,
    'Nous attendons tous les mercredis.',
    'Nous attendons tous les mercredi.',
  ],
  [
    'Nous attendons chaque mercredi.',
    'We wait every Wednesday.',
    0,
    'We wait on Wednesdays.',
    'We wait on Wednesday.',
  ],
  [
    'Combien coûte votre vélo ?',
    'How much is your bike?',
    0,
    'How much does your bicycle cost?',
    'How much do your bicycles cost?',
  ],
  [
    'Puis-je emprunter ce livre ?',
    'May I borrow this book?',
    2,
    'Est-ce que je peux emprunter ce livre ?',
    'Est-ce que je pourrais vendre ce livre ?',
  ],
  ['Elle habite à Brest.', 'She lives in Brest.', 2, 'Elle vit à Brest.', 'Elle vis à Brest.'],
  [
    'Les capteurs fonctionnent bien.',
    'The sensors work well.',
    2,
    'Les capteurs marchent bien.',
    'Les capteurs marche bien.',
  ],
  [
    'Il marchait vite.',
    'He walked quickly.',
    2,
    'Il marchait rapidement.',
    'Il fonctionnait rapidement.',
  ],
  [
    'Le spectacle commence demain.',
    'The show starts tomorrow.',
    0,
    'The show begins tomorrow.',
    'The show began tomorrow.',
  ],
  [
    'Elle a commencé trop tôt.',
    'She started too early.',
    0,
    'She began too early.',
    'She begun too early.',
  ],
  [
    'Elle avait commencé trop tôt.',
    'She had started too early.',
    0,
    'She had begun too early.',
    'She had began too early.',
  ],
  [
    'Ils ont rejeté notre offre.',
    'They rejected our offer.',
    2,
    'Ils ont refusé notre offre.',
    'Ils ont refusés notre offre.',
  ],
  [
    'La date paraît correcte.',
    'The date seems correct.',
    2,
    'La date semble correcte.',
    'La date semblait correcte.',
  ],
  [
    "Elle m'a téléphoné dimanche.",
    'She called me on Sunday.',
    0,
    'She phoned me on Sunday.',
    'She phones me on Sunday.',
  ],
  [
    'Malgré le vent, le bateau avance.',
    'Despite the wind, the boat moves forward.',
    0,
    'In spite of the wind, the boat moves forward.',
    'Because of the wind, the boat moves forward.',
  ],
  [
    'Nous étudions pour que tu puisses te reposer.',
    'We study so that you can rest.',
    2,
    'Nous étudions afin que tu puisses te reposer.',
    'Nous étudions afin que tu peux te reposer.',
  ],
  [
    'Les prix ont augmenté immédiatement.',
    'Prices rose immediately.',
    2,
    'Les prix ont augmenté sans délai.',
    'Les prix avaient augmenté sans délai.',
  ],
  [
    "J'ai demandé si elle était là.",
    'I asked if she was there.',
    0,
    'I asked whether she was there.',
    'I asked why she was there.',
  ],
  [
    'Notre voisin propose une solution.',
    'Our neighbour proposes a solution.',
    0,
    'Our neighbor suggests a solution.',
    'Our neighbor suggested a solution.',
  ],
  [
    'Quand le soleil se couche, la ville change.',
    'When the sun sets, the city changes.',
    2,
    'La ville change quand le soleil se couche.',
    'Le soleil se couche quand la ville change.',
  ],
  [
    'Il faut que nous changions de train.',
    'We must change trains.',
    2,
    'Nous devons changer de train.',
    'Il faut que nous changeons de train.',
  ],
  [
    "L'équipe a travaillé malgré la pluie.",
    'The team worked despite the rain.',
    0,
    'The team worked in spite of the rain.',
    'The team worked before the rain.',
  ],
]) {
  const question = phrase(fr, en, m)
  check(question, good)
  check(question, bad, false)
  if (good !== question.answers[0]) check({ ...question, m: 1 }, good, false)
}
console.log(checked + ' answer checks passed')
