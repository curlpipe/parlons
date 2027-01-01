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
const shirtDictation = {
  ...phrase('Elle porte un jean et un tee-shirt vert.', '', 1),
  prompt: '',
}
check(shirtDictation, 'elle porte un jean et un t-shirt vert')
check(shirtDictation, 'Elle porte un jean et un T‑shirt vert.')
check(shirtDictation, 'Elle porte un jean et un t-shirt bleu', false)
check(shirtDictation, 'Elle porte un jean et un t-shirts vert', false)
check(shirtDictation, 'Elle a un jean et un t-shirt vert', false)
check(shirtDictation, 'lle porte un jean et un t-shirt vert', false)
check({ m: 1, fr: 'des t-shirts', answers: ['des t-shirts'] }, 'des tee-shirts')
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
// Independent transfer and minimal-pair checks for compositional rules.
for (const [fr, en, m, valid, wrong] of [
  ['Où est-ce que tu vas ?', 'Where are you going?', 2, 'Où vas-tu ?', 'Où va-t-il ?'],
  [
    'Excusez-moi, que voulez-vous acheter ?',
    'Excuse me, what do you want to buy?',
    2,
    "Excusez-moi, qu'est-ce que vous voulez acheter ?",
    "Excusez-moi, qu'est-ce que vous voulez vendre ?",
  ],
  [
    'Cette robe est-elle chère ?',
    'Is this dress expensive?',
    2,
    'Cette robe est chère ?',
    'Cette robe est-il chère ?',
  ],
  [
    'Ces enfants parlent français ?',
    'Do these children speak French?',
    2,
    'Ces enfants parlent-ils français ?',
    'Ces enfants parlent-elles français ?',
  ],
  [
    'Il est deux heures moins dix.',
    "It's ten to two.",
    2,
    'Il est une heure cinquante.',
    'Il est deux heures dix.',
  ],
  ['Il est dix heures moins cinq.', "It's five to ten.", 0, "It's 9:55.", "It's 10:05."],
  [
    'La taxe est de trois virgule cinq pour cent.',
    'The tax is 3.5%.',
    2,
    'La taxe est de 3,5 %.',
    'La taxe est de 35 %.',
  ],
  [
    'Il y a cent élèves.',
    'There are a hundred students.',
    0,
    'There are 100 students.',
    'There are 10 students.',
  ],
  [
    'Il faut que tu te prépares.',
    'You have to get ready.',
    2,
    'Tu dois te préparer.',
    'Tu dois me préparer.',
  ],
  [
    'Je devrais me lever tôt.',
    'I should get up early.',
    2,
    'Il faudrait que je me lève tôt.',
    'Il faudrait que je me levais tôt.',
  ],
  [
    'Le chef prépare les repas.',
    'The chef prepares the meals.',
    2,
    'Les repas sont préparés par le chef.',
    'Les repas sont préparé par le chef.',
  ],
  [
    'La fille adore le garçon.',
    'The girl loves the boy.',
    2,
    'Le garçon est adoré par la fille.',
    'La fille est adorée par le garçon.',
  ],
  [
    'Le chat poursuit le chien.',
    'The cat chases the dog.',
    2,
    'Le chien est poursuivi par le chat.',
    'Le chat est poursuivi par le chien.',
  ],
  [
    'La maison est vendue par la banque.',
    'The bank sells the house.',
    0,
    'The house is sold by the bank.',
    'The bank is sold by the house.',
  ],
  [
    'Elle commence et termine le travail.',
    'She starts and finishes the work.',
    0,
    'She begins and completes the work.',
    'She began and completes the work.',
  ],
  [
    'Je vous conseille ce livre.',
    'I recommend this book to you.',
    2,
    'Je vous recommande ce livre.',
    'Je vous recommandez ce livre.',
  ],
  ['Il parle avec moi.', 'He speaks to me.', 2, 'Il parle avec moi.', 'Il parles avec moi.'],
  [
    'Elle a annulé sa visite.',
    'She cancelled her visit.',
    0,
    'She canceled her visit.',
    'She cancels her visit.',
  ],
  [
    'Ils sont arrivés hier soir.',
    'They arrived last night.',
    2,
    'Hier soir, ils sont arrivés.',
    'Hier soir, elles sont arrivée.',
  ],
  [
    'Si tu acceptes, je signerai.',
    'If you agree, I will sign.',
    0,
    'I will sign if you agree.',
    'You will sign if I agree.',
  ],
  [
    'Nous avons perdu le contrat.',
    'We have lost the contract.',
    2,
    'On a perdu le contrat.',
    'On avons perdu le contrat.',
  ],
  ['Tu as vu le film ?', 'Have you seen the movie?', 2, "T'as vu le film ?", "T'avais vu le film ?"],
  ['Elle est née ici.', 'She was born here.', 2, 'Elle naquit ici.', 'Elle est né ici.'],
  [
    'Il veut réserver un appartement.',
    'He wants to book a flat.',
    0,
    'He wants to reserve an apartment.',
    'He wants to reserve a apartment.',
  ],
  [
    'Elles se sont vues hier.',
    'They saw each other yesterday.',
    2,
    'Hier, elles se sont vues.',
    'Hier, elles se sont vus.',
  ],
  [
    'Ayant accepté la demande, il a signé.',
    'Having accepted the request, he signed.',
    0,
    'After accepting the request, he signed.',
    'Before accepting the request, he signed.',
  ],
  [
    'Quelque difficile que ce soit, il faut essayer.',
    'However hard it may be, we must try.',
    0,
    'No matter how hard it is, we have to try.',
    'No matter how hard it was, we have to try.',
  ],
  [
    'Le résultat est surprenant.',
    'The result is surprising.',
    2,
    'Le résultat est étonnant.',
    'Le résultat est étonnante.',
  ],
  [
    'Les nouvelles sont inquiétantes.',
    'The news is worrying.',
    2,
    'Les nouvelles sont préoccupantes.',
    'Les nouvelles sont préoccupante.',
  ],
  [
    'Le rapport cache les erreurs.',
    'The report hides the errors.',
    0,
    'The report hides the mistakes.',
    'The report hides the mistake.',
  ],
  [
    'Nous pouvons nous rencontrer ici.',
    'We can meet here.',
    2,
    'On peut se rencontrer ici.',
    'On peuvent se rencontrer ici.',
  ],
  [
    'Je vous ai demandé de partir.',
    'I asked you to leave.',
    2,
    'Je vous ai demandé de partir.',
    "Vous m'avez demandé de partir.",
  ],
]) {
  const q = phrase(fr, en, m)
  check(q, valid)
  check(q, wrong, false)
  if (valid !== q.answers[0]) check({ ...q, m: 1 }, valid, false)
}

// Check all presentative cards, including contractions and changes of person or time.
const presentative = /^(?:this is|that is|it is|it's|that's) /i
for (const [id, c] of Object.entries(data.cards)) {
  if (c.kind !== 'phrase' || !/^c'est /i.test(c.fr) || !presentative.test(c.en[0])) continue
  const q = { ...phrase(c.fr, c.en[0], 0, c.type), phraseKey: id, answers: c.en }
  for (const head of ['This is', 'It is', "It's", 'That is', "That's"])
    check(q, c.en[0].replace(presentative, head + ' '))
  for (const head of ['He is', 'They are', 'It was'])
    check(q, c.en[0].replace(presentative, head + ' '), false)
}
check(phrase("C'est impossible.", "It's impossible."), 'This is possible.', false)
check(phrase("C'est mon vélo.", 'This is my bike.'), 'It is my bike.')
check(phrase("C'est mon vélo.", 'This is my bike.'), 'It is your bike.', false)
check(phrase('Il est tard.', "It's late."), 'This is late.', false)
check(phrase('Cette maison-ci est blanche.', 'This house is white.'), 'That house is white.', false)
check(phrase('Je vis seul.', 'I live alone.', 2), 'Je habite seul.', false)
// Transfer probes outside the four course samples.
for (const [fr, en, m, good, bad] of [
  ['Nous jouons au tennis.', 'We play tennis.', 2, 'On joue au tennis.', 'On jouons au tennis.'],
  ['Nous allons au parc.', 'We go to the park.', 2, 'On va au parc.', 'On allait au parc.'],
  [
    'Je voudrais une soupe.',
    "I'd like some soup.",
    2,
    'Je souhaiterais une soupe.',
    'Je souhaite une soupe.',
  ],
  ['Il répare le vélo.', 'He repairs the bike.', 0, 'He fixes the bicycle.', 'He fixed the bicycle.'],
  ['Elle garde la clé.', 'She keeps the key.', 2, 'Elle conserve la clé.', 'Elle conservait la clé.'],
  [
    'Il vit dans le nord de la France.',
    'He lives in the north of France.',
    0,
    'He lives in northern France.',
    'He lives in southern France.',
  ],
  [
    'Elle part le 12 mars.',
    'She leaves on March 12th.',
    0,
    'She leaves on March 12.',
    'She leaves on March 13.',
  ],
  [
    'Je crains que Paul ne soit malade.',
    "I'm afraid Paul is sick.",
    2,
    'Je crains que Paul soit malade.',
    'Je crains que Paul ne soit pas malade.',
  ],
]) {
  const q = phrase(fr, en, m)
  check(q, good)
  check(q, bad, false)
}
// Everyday forms must transfer to new complements without losing
// quantities, tense, agreement or the distinction between speech and dictation.
for (const [fr, en, m, good, bad] of [
  [
    'Vous avez une chambre pour mardi ?',
    'Do you have a room for Tuesday?',
    2,
    'Auriez-vous une chambre pour mardi ?',
    'Auriez-vous une chambre pour lundi ?',
  ],
  [
    'Je vais acheter un dictionnaire.',
    "I'm going to buy a dictionary.",
    0,
    "I'm planning to buy a dictionary.",
    'I was planning to buy a dictionary.',
  ],
  ['Je vais visiter Lyon.', "I'm going to visit Lyon.", 2, 'Je visiterai Lyon.', 'Je visiterais Lyon.'],
  [
    "Je n'aime pas les bananes.",
    "I don't like bananas.",
    0,
    "I'm not keen on bananas.",
    "I'm keen on bananas.",
  ],
  [
    "Je n'aime pas les bananes.",
    "I don't like bananas.",
    2,
    "J'aime pas les bananes.",
    "J'aime les bananes.",
  ],
  [
    'Il est neuf heures et quart.',
    "It's quarter past nine.",
    0,
    "It's nine fifteen.",
    "It's fifteen to nine.",
  ],
  ['Il est neuf heures et quart.', "It's quarter past nine.", 2, 'Il est 9 h 15.', 'Il est 9 h 45.'],
  [
    'Nous avons un portable.',
    'We have a mobile phone.',
    0,
    'We have a cell phone.',
    'We had a cell phone.',
  ],
  [
    'Où est la station de métro ?',
    "Where's the metro station?",
    0,
    'Where is the subway station?',
    'Where is the bus station?',
  ],
  ['Tu prends du café ?', 'Do you have coffee?', 2, 'Vous prenez du café ?', 'Vous prenons du café ?'],
]) {
  const q = phrase(fr, en, m)
  check(q, good)
  check(q, bad, false)
}
check(phrase("Je n'aime pas les bananes.", "I don't like bananas.", 1), "J'aime pas les bananes.", false)
const owners = data.cards.s3320
const rental = { ...phrase(owners.fr, owners.en[0]), phraseKey: 's3320', answers: owners.en }
check(rental, 'We are the landlords.')
check(rental, 'We are the tenants.', false)
check(rental, 'They are the landlords.', false)
check(rental, 'We are not the landlords.', false)
check(
  phrase('Nous sommes les propriétaires de ce vélo.', "We're the owners of this bike."),
  'We are the landlords of this bike.',
  false,
)
// Vary the objects and speakers.
for (const [fr, en, m, yes, no] of [
  [
    'Elle vient d’acheter un manteau.',
    'She has just bought a coat.',
    0,
    "She's just purchased a coat.",
    "She's just sold a coat.",
  ],
  [
    'Pourriez-vous ouvrir la fenêtre ?',
    'Could you open the window?',
    0,
    'Would you mind opening the window?',
    'Would you mind closing the window?',
  ],
  [
    'Tu veux visiter le château ?',
    'Do you want to visit the castle?',
    0,
    'Do you feel like visiting the castle?',
    'Do you feel like visiting the church?',
  ],
  [
    'Le train est en retard.',
    'The train is late.',
    2,
    'Le train, il est en retard.',
    'Le train, elle est en retard.',
  ],
  [
    'Elle ne parle pas italien.',
    'She does not speak Italian.',
    2,
    'Elle parle pas italien.',
    'Elle parle italien.',
  ],
  [
    'Tu veux du lait ? — Non, merci.',
    'Would you like some milk? — No, thanks.',
    0,
    'Would you like some milk? — Nope, thank you.',
    'Would you like some milk? — Yes, thanks.',
  ],
  [
    'Vous cherchez la gare ?',
    'Are you looking for the station?',
    2,
    'Est-ce que tu cherches la gare ?',
    'Est-ce que tu cherchais la gare ?',
  ],
]) {
  const q = phrase(fr, en, m)
  check(q, yes)
  check(q, no, false)
  check({ ...q, m: 1, answers: [fr] }, yes, false)
}
// A cue for an English paraphrase isn't a family of French synonyms.
check(phrase('Nous partons lundi soir.', 'We leave Monday night.', 2), 'Nous partons jeudi soir.', false)
check(phrase('La route est dangereuse.', 'The road is dangerous.', 2), 'La route est dangereux.', false)
// Previously reported translations. Pair each accepted expression with a meaning change.
for (const [fr, en, yes, no] of [
  [
    'Nous allons voir un film samedi.',
    "We're going to see a film on Saturday.",
    "We're gonna see a film on Saturday",
    "We're gonna see a film on Sunday",
  ],
  ['Désolé, je ne peux pas.', "Sorry, I can't.", 'Sorry, I am not able to', 'Sorry, I am able to'],
  ['Je peux les essayer ?', 'Can I try them on?', 'Can I try them', 'Can I try it?'],
  [
    'Il reste des œufs ? — Oui, il en reste deux.',
    'Are there any eggs left? — Yes, there are two left.',
    'Are there any eggs left over? yes there are two left',
    'Are there any eggs left over? yes there are three left',
  ],
  [
    'Il peut venir ce soir.',
    'He can come tonight.',
    'He is able to come tonight.',
    'He was able to come tonight.',
  ],
  [
    'Je vais faire du pain.',
    'I am going to make bread.',
    "I'm gonna make bread.",
    "I'm gonna buy bread.",
  ],
]) {
  const q = phrase(fr, en)
  check(q, yes)
  check(q, no, false)
  check({ ...q, m: 1, answers: [fr] }, yes, false)
}
const search = phrase('Je cherche une chambre.', "I'm looking for a room.", 2)
check(search, "Je suis à la recherche d'une chambre.")
check(search, 'Je suis à la recherche de de la chambre.', false)
check(
  phrase('Je cherche de la farine.', "I'm looking for flour.", 2),
  'Je suis à la recherche de de la farine.',
  false,
)
// Perturb a single feature of the reference without changing the source.
const contrasts = [
  [
    ['tomorrow', 'yesterday'],
    ['today', 'tomorrow'],
    ['two', 'three'],
    ['before', 'after'],
    ['morning', 'evening'],
    ['never', 'always'],
    ['he', 'she'],
    ['we', 'they'],
    ['my', 'your'],
    ['is', 'was'],
    ['are', 'were'],
    ['would', 'will'],
    ['could', 'must'],
    ['not ', ''],
  ],
  [
    ['demain', 'hier'],
    ['deux', 'trois'],
    ['une heure', 'deux heures'],
    ['lundi', 'samedi'],
    ['matin', 'soir'],
    ['il', 'elle'],
    ['nous', 'vous'],
    ['toujours', 'jamais'],
    ['mon', 'ton'],
    ['ma', 'ta'],
  ],
]
for (const id of new Set(require('../scripts/phrase-sources.json').map(([id]) => id))) {
  const card = data.cards[id]
  for (const m of [0, 2]) {
    const q = { ...phrase(card.fr, card.en[0], m), phraseKey: id }
    for (const [a, b] of contrasts[m / 2]) {
      const changed = q.answers[0].replace(new RegExp('\\b' + a + '\\b', 'i'), b)
      if (changed === q.answers[0]) continue
      check(q, changed, false)
      break
    }
  }
}
// Formerly labelled valid by the paraphrase generator.
for (const [id, m, value] of [
  ['s304', 2, 'Je suis à la recherche de du tofu.'],
  ['s3731', 2, 'Je suis à la recherche de de la coriandre fraîche.'],
  ['s3416', 0, "Are you planning to Susie's party?"],
  ['s3416', 0, "Do you plan to Susie's party?"],
  ['s1477', 2, "Ce dont j'ai besoin, c'est d'un peu de temps à mon avis."],
  ['s1477', 2, "Ce dont j'ai besoin, c'est d'un peu de temps selon moi."],
  ['s1477', 2, "Ce dont j'ai besoin, c'est d'un peu de temps à mon sens."],
  ['s2251', 2, "Je dirais que c'est un peu serré à mon avis."],
  ['s2251', 2, "Je dirais que c'est un peu serré selon moi."],
]) {
  const c = data.cards[id]
  check({ ...phrase(c.fr, c.en[0], m), phraseKey: id }, value, false)
}
// Reviewed learner reports with contrastive examples.
for (const [id, yes, no] of [
  ['s406', 'What is it that he said?', 'What is it that she said?'],
  ['s407', 'Did it please you?', 'Did you please it?'],
  ['s455', 'What a scare', 'What a shame!'],
  ['s429', 'We were living in the countryside', 'We are living in the countryside'],
  [
    's449',
    'The day we left, it was lovely weather. The day before, it was still snowing',
    'The day we left, it was lovely weather. The day before, it had stopped snowing',
  ],
  ['s2259', "I wouldn't say no to seconds", "I wouldn't say no to a first helping"],
]) {
  const c = data.cards[id],
    q = { ...phrase(c.fr, c.en[0]), phraseKey: id }
  check(q, yes)
  check(q, no, false)
}
// Article agreement still applies to synonyms.
for (const [id, value] of [
  ['s3208', 'Is there an subway station near here?'],
  ['s3208', 'Is there an metro station near here?'],
  ['s2096', 'In theory, you can have an mistake corrected.'],
  ['s3021', "I don't care if he's in the hot seat. I want him to have an chance to respond."],
  [
    's2514',
    "I don't want to pay a extra charge. — Without an explicit clause, that surcharge cannot be demanded.",
  ],
]) {
  const c = data.cards[id]
  check({ ...phrase(c.fr, c.en[0]), phraseKey: id }, value, false)
}
// Transfer checks use new objects, recipients and times.
for (const [fr, en, m, yes, no] of [
  [
    'Quand commence la réunion ?',
    'When does the meeting start?',
    2,
    'La réunion commence quand ?',
    'La réunion finit quand ?',
  ],
  [
    'Combien de temps dure le spectacle ?',
    'How long does the show last?',
    2,
    'Le spectacle dure combien de temps ?',
    'Le spectacle durait combien de temps ?',
  ],
  [
    'Il y a un canapé et une lampe.',
    'There is a sofa and a lamp.',
    2,
    'Il y a une lampe et un canapé.',
    'Il y a deux lampes et un canapé.',
  ],
  [
    'Je préfère la veste bleue.',
    'I prefer the blue jacket.',
    2,
    "C'est la veste bleue que je préfère.",
    "C'est la veste noire que je préfère.",
  ],
  [
    'Elle a envoyé une carte à son frère.',
    'She sent her brother a card.',
    0,
    'She sent a card to her brother.',
    'She sent a card to his brother.',
  ],
  [
    'Je voudrais connaître les horaires pour Nantes.',
    "I'd like to know the train times for Nantes.",
    0,
    "I'd like to know the train schedule for Nantes.",
    "I'd like to know the train schedule for Lyon.",
  ],
]) {
  check(phrase(fr, en, m), yes)
  check(phrase(fr, en, m), no, false)
}
check(
  phrase(
    'Je vais prendre la mousse au chocolat comme dessert.',
    "For dessert, I'll have the chocolate mousse.",
  ),
  "For dessert, I'd like have the chocolate mousse.",
  false,
)

for (const [fr, en, m, yes, no] of [
  [
    'Veuillez signer ici, s’il vous plaît.',
    'Please sign here.',
    0,
    'Could you sign here, please?',
    'Could you sign there, please?',
  ],
  [
    'Je mesure un mètre soixante-douze.',
    'I am one metre seventy-two centimetres tall.',
    0,
    'I am 172 cm tall.',
    'I am 173 cm tall.',
  ],
  ['Elle a les yeux verts.', 'She has green eyes.', 0, 'Her eyes are green.', 'His eyes are green.'],
  [
    'Mon frère a les yeux verts.',
    'My brother has green eyes.',
    2,
    'Les yeux de mon frère sont verts.',
    'Les yeux de ma sœur sont verts.',
  ],
  [
    'Je ne les ai pas vus depuis six semaines.',
    "I haven't seen them for six weeks.",
    0,
    'I last saw them six weeks ago.',
    'I last saw them six days ago.',
  ],
  [
    'Tu fais quoi demain ?',
    'What are you doing tomorrow?',
    2,
    'Que fais-tu demain ?',
    'Que fais-tu ce soir ?',
  ],
  [
    'Je ne peux pas m’empêcher de rire.',
    "I can't help laughing.",
    0,
    'I cannot help but laugh.',
    "I can't help but laughed.",
  ],
]) {
  check(phrase(fr, en, m), yes)
  check(phrase(fr, en, m), no, false)
}
console.log(checked + ' answer checks passed')
