// Cue fragment / reference span / alternatives. A row represents one sense,
// not a transitive synonym class. Both the cue and the reference must match.
function spanTable(rows) {
  return rows
    .trim()
    .split('\n')
    .map((row) => row.split('|').map(norm))
}
const pairedEnglishSpans = spanTable(
  `la règle|the rule|the regulation
ennuyeux|boring|dull
un appartement|an apartment|a flat
une pharmacie|a pharmacy|a drugstore
un taxi|a taxi|a cab
un vélo|a bicycle|a bike
portable|mobile phone|cell phone
téléviseur|television|tv
réfrigérateur|refrigerator|fridge
voiture|my car|my automobile
réservation|booking|reservation
je dois|i need to|i have to|i must
il faut|we need to|we have to|we must
prendre le train|take the train|travel by train
prendre un café|go for a coffee|go for coffee|have a coffee
je voudrais|i'd like|i would like
vous avez|do you have|have you got
j'aimerais|i'd like|i would like
à la campagne|in the countryside|in the country
tout de suite|immediately|right away|at once|straight away
immédiatement|immediately|right away|at once|straight away
hier soir|last night|yesterday evening
la semaine suivante|next week|the following week
mardi prochain|next tuesday|this coming tuesday
en vacances|on holiday|on vacation
en ce moment|at the moment|right now|currently
le soir|at night|in the evening
d'habitude|usually|normally
c'est vrai|that's true|that is true
il est possible|it's possible|it is possible
l'entreprise|the company|the firm
les problèmes|the problems|the issues
responsable|the manager|the boss
mon ancien|my old|my former
difficile|hard|difficult|challenging
facile|easy|simple
rapidement|quickly|swiftly
brusquement|suddenly|all at once
tout à coup|suddenly|all at once
itinéraire|the route|the itinerary
une erreur|a mistake|an error
à nouveau|again|once more
encore une fois|again|once more
un peu|a little|a bit
dès que|the moment|as soon as
à peine|barely|hardly
le moment où|the moment|the point at which
le lendemain|the next day|the following day
précédent|previous|preceding
autorisé|allowed|permitted
il s'agit de|it's a question of|it's a matter of
les horaires|the timetable|the schedule
restauration|has been written about|has been said in print about
le fait est que|the fact remains that|still
enseignement|teaching|instruction
ce qui compte|what matters|what counts
me suis rendu compte|realised|realized
s'est rendu compte|realised|realized
souligne|points out|stresses|emphasises|emphasizes
décide|decides|determines
autrefois|formerly|in the past
précisément|precisely|exactly
cependant|however|nevertheless|nonetheless
pourtant|yet|however
du mal à|trouble|difficulty
hypothèse|support your hypothesis|back up your hypothesis|substantiate your hypothesis
corroborent|support|back up|substantiate
cette analyse|emerges from|stands out from
comparative|one idea|a single idea
tenir la réunion|hold the meeting|have the meeting
contrainte|without that constraint|but for that constraint
inventé|invented that word|coined that word
au théâtre|at the theatre|at the theater
les réponses|answers|replies
citer|citing|quoting
la conviction|conviction|firm belief
le journal|the newspaper|the paper
ce journal|this newspaper's|this paper's
relata|recounted|described
dispute|the argument|the quarrel
ce chiffre|this figure|this number
plus loin|before going any further|before we go any further
problèmes|their problems|their issues
ses adversaires|his opponents'|his adversaries'|his rivals'
caricaturaux|caricatured|exaggerated
ces mots|those words|those remarks
attribuer|attributing|ascribing
se méprendre|misunderstand|misinterpret|misconstrue
l'auteur|the author|the writer
l'auteur|one author|one writer
on nous|we were lied to|we were told lies
au lendemain|after the disaster|after the catastrophe
partagée|true wealth|real wealth|genuine wealth
cesse de se creuser|keeps widening|keeps getting bigger|continues to grow
effet|the effect|the impact
le reste|the rest|the remainder
cette histoire|this story|this tale
de la cigale|the story of|the tale of|the fable of
l'envahisseur|the invader|the invading force
résiste|holding out against|standing firm against
l'accusation|the charge|the accusation
la difficulté|the difficulty|the challenge
contre pied|the opposite view|the opposite position
idée reçue|widely held belief|widely shared view
cité|cited|quoted
cite|cited in support|quoted in support
répondre|to respond|to reply
s'achever|be finished|be completed
se terminera|will end|will finish
me suis|i realised|i realized
dire|would be inclined to say|would tend to say
figurent|are recorded|are listed
à chaque|each time|every time
arrangerait|more convenient|easier
attendre un peu|wait a little|wait a short while
à l'avoir|reach him|contact him|get hold of him
sans nous en apercevoir|without realising it|without knowing it|without being aware of it
pour reprendre|to borrow the narrator's words|in the narrator's words
rôle|the role|the part
aucun|there's no|there isn't any
la porte|the door to our room|the door of our room
de rien n'était|nothing had happened|nothing had occurred|nothing had taken place
répartie|distributed|allocated
nous a menti|we were lied to|we'd been lied to
le chantier|the work|the job
s'achèvera pas|won't be finished|is not going to be finished|won't be done
l'essai|initial success|first success
transformer|initial success|first success
le délai|deadline was tight|deadline was short
désastre|disaster|catastrophe
début|the beginning|the start
disparut|disappeared|vanished
courriel|email|e mail
des lunettes|some glasses|a pair of glasses
lunettes de ski|some ski goggles|a pair of ski goggles
un cadeau|a gift|a present
téléphoner|call|telephone|phone
indicatif|code|prefix
d'essence|petrol|gas
pour bébés|infant paracetamol|paracetamol for babies
pilule du lendemain|morning after pill|emergency contraceptive pill
traitement|on any other medication|taking any other medication
chambre|a room with|a room that has
horaires|train times|train schedule|train timetable
côté|overlooking|facing
de la région|local speciality|regional speciality
boisson|as a drink|to drink
une vodka orange|vodka and orange|vodka and orange juice
pour le dessert|for dessert|for my dessert
tennis|play tennis|play a game of tennis
une photo|a photo|a picture
maigrir|lose weight|slim down
un film|a film|a movie
fermer|close|shut
boutique|shop|store
magasin|shop|store
toilettes|toilets|bathrooms|loos
une soirée|have a party|throw a party
une soirée|having a party|organising a party|organizing a party
se lever|to get up|to get out of bed
grasse matinée|sleep in|have a lie in
à l'origine|originally|initially
en recommandé|by recorded delivery|by registered mail
traversez|cross the|go across the|walk across the
facilement|easily|with ease
chez moi|at home|in my household
`,
)

const pairedFrenchSpans = spanTable(
  `car park|le parking|le stationnement
the house|la maison|la demeure
the city|quitté la ville|quitté la cité
coffee|un café|un petit café
sandwich|un sandwich|un casse croûte
buy bread|acheter du pain|prendre du pain
leave now|partir|y aller
tomorrow morning|demain matin|demain dans la matinée
immediately|immédiatement|sur le champ|tout de suite
right away|tout de suite|immédiatement
i think|je crois|je pense
would like|voudrait|aimerait
i'd like|je voudrais|j'aimerais|je souhaiterais
what do you think|qu'est ce que tu dis|qu'est ce que tu penses
a little|un peu de|un petit peu de
turning|deuxième|seconde
get there|y aller|s'y rendre
overlooking|donne sur|a vue sur
in that case|dans ce cas|alors

train|le départ est à|on part à
lunch break|la pause déjeuner|le déjeuner
called|s'appelle|se nomme
gift|un cadeau|un présent
the museum|dans le musée|au musée
work|un travail|un emploi
looks after|s'occupe de|prend soin de
every morning|tous les matins|chaque matin
parking|le parking|le stationnement
family|de la famille|des proches
quickly|vite|rapidement
important|il importe de|il est important de
perfectly|tout à fait|complètement
completely|tout à fait|complètement
in fact|en fait|en réalité
succeeded|sont parvenues à|ont réussi à
joke|saisir une plaisanterie|comprendre une plaisanterie
the minutes|figurent au procès verbal|soient consignées au procès verbal
response|à qui incombe|à qui revient
taking a shower|prend sa douche|se douche
before winter|avant l'hiver|avant que l'hiver arrive
help|vous aider|vous donner un coup de main
afterwards|ensuite|puis
to think|m'incline à penser|m'incite à penser
first|d'abord|en premier
have a party|organiser une soirée|faire une soirée
a party|organiser une fête|faire une fête
health problems|problèmes de santé|soucis de santé
the sea|côté mer|donnant sur la mer
a strange|bizarre|étrange
i'm thinking of|je pense aller|j'envisage d'aller
`,
)

// Undo a single source-backed change before checking syntax. Never feed
// substitutes back into the dictionary or remove unrecognised extra words.
function composedSpan(q, ref, value) {
  const fr = q.m === 2
  const cue = ' ' + norm(q.prompt || '') + ' ',
    target = ' ' + norm(ref) + ' ',
    answer = ' ' + norm(value) + ' '
  if (!cue.trim() || answer.length > 1200) return false
  for (const row of fr ? pairedFrenchSpans : pairedEnglishSpans) {
    if (!cue.includes(' ' + row[0] + ' ') || !target.includes(' ' + row[1] + ' ')) continue
    const [, base, ...options] = row
    for (const option of options) {
      const segment = ' ' + option + ' '
      if (!answer.includes(segment)) continue
      const restored = answer.replace(segment, ' ' + base + ' ')
      if (restored === target) return true
      const candidate = restored.trim() + (value.includes('?') ? '?' : '')
      if (fr && /\b(?:du le|de du|de les|de le|de de) /.test(candidate)) continue
      if (
        requestSyntax(q, ref, candidate) ||
        phrasingMatch(q, ref, candidate) ||
        equivalent(ref, q) === equivalent(candidate, q) ||
        sentenceFrameMatch(q, ref, candidate)
      )
        return true
    }
  }
  return false
}

// Requests and suggestions can legitimately change punctuation. Require the
// same action and object, not just a question mark or a politeness marker.
function requestSyntax(q, ref, value) {
  if (
    /^(?:je voudrais du |il serait vain de )/.test(norm(ref)) &&
    q.m === 2 &&
    constructionMatch(q, ref, value)
  )
    return true
  const a = norm(ref),
    b = norm(value)
  if (q.m === 2) {
    const ticket = a.match(
      /^(votre|vos) (billet|billets|passeport|passeports|carte|cartes|ticket|tickets) s'il vous plaît$/,
    )
    if (ticket)
      return (
        /^(?:puis je|je peux|est ce que je peux|pourrais je) voir /.test(b) &&
        b
          .replace(/^(?:puis je|je peux|est ce que je peux|pourrais je) voir /, '')
          .replace(/ s'il vous plaît$/, '') ===
          ticket[1] + ' ' + ticket[2]
      )
    if (value.includes('?') && !ref.includes('?')) return false
    if (a.startsWith('je voudrais ') && a.endsWith(" s'il vous plaît"))
      return b === a.replace("s'il vous plaît", "s'il te plaît")
    if (a.startsWith('où est ')) return b === a.slice(7) + " où est ce que c'est"
    return false
  }
  if (/^your (tickets?|passes|passports?|id|boarding pass|card|licence) please$/.test(a))
    return /^(?:can|may|could) i see /.test(b) && b.replace(/^(?:can|may|could) i see /, '') === a
  if (
    /^(?:a |an |two |some |the ).+ please$/.test(a) &&
    !/ (?:is|are|must|should|could|can|will|has|was|were) /.test(a)
  ) {
    const person = a.startsWith('a table for ') ? '(?:i|we)' : 'i'
    const lead = new RegExp('^(?:can|could|may) ' + person + ' (?:have|get) ')
    if (lead.test(b) && b.replace(lead, '') === a) return true
  }
  const imperative = a.replace(/^please | please$/g, '')
  if (
    a !== imperative &&
    /^(?:sign|follow|come|wait|take|show|give|tell|send|bring|pass|open|close|repeat|speak|write|call|leave|turn|stop|look|check|confirm|help)\b/.test(
      imperative,
    )
  ) {
    return (
      /^(?:could|can|would) you /.test(b) &&
      b.replace(/^(?:could|can|would) you (?:please )?/, '').replace(/ please$/, '') === imperative
    )
  }
  const proposal = a.match(/^let's ([a-z]+)( .+)?$/)
  if (proposal) {
    const [, verb, tail = ''] = proposal
    return (
      b === 'shall we ' + verb + tail ||
      (!!englishIng[verb] && b === 'how about ' + englishIng[verb] + tail)
    )
  }
  if (!value.includes('?') && a.startsWith('i do not understand '))
    return (
      b.replace(/^i (?:don't|do not|can't|cannot) (?:understand|get) /, 'i do not understand ') === a
    )
  return false
}

// A question word may sit before the subject, after the finite verb, or
// at the end. Keep everything governed by the verb in the same order.
function frenchInterrogative(ref, answer) {
  const strip = (x) => x.replace(/^(?:excusez moi|pardon) /, '').replace(/ s'il (?:vous|te) plaît$/, '')
  const a = strip(ref),
    b = strip(answer)
  const head = a.match(
    /^(à quelle heure|à partir de quelle heure|combien de temps|de quel quai|à quoi|quand|comment|où|dans quelle rue|à quel étage|pourquoi) (?:est ce que |est ce qu')?(.+)$/,
  )
  const noun = /^(?:le |la |les |l'|un |une |tes |vos |mon |ma |mes |ce |cette )/
  if (head) {
    const [, w, body] = head
    const personal = body.match(
      /^(je|tu|nous|vous|elle|il|on|ils|elles) ((?:me |te |se |nous |vous |y |en )?)([\p{L}]+)(.*)$/u,
    )
    if (personal) {
      const [, p, clitic, v, tail] = personal
      const person = { je: 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }[p]
      const verbForms =
        morphologyIndex()
          .fr.get(v)
          ?.filter((f) => f.index === person) || []
      if (verbForms.length) {
        const link = person === 2 && /[ae]$/.test(v) ? ' t ' : ' '
        if (
          (p !== 'je' || /^(dois|puis|suis|vais|ai)$/.test(v)) &&
          b === w + ' ' + clitic + v + link + p + tail
        )
          return true
        if (
          !/^(?:pourquoi|à quoi)$/.test(w) &&
          !/^ (?:que |qu'|de |des |du |le |la |les )/.test(tail) &&
          b === p + ' ' + clitic + v + ' ' + w + tail
        )
          return true
        if (
          p === 'on' &&
          (!clitic || clitic === 'se ') &&
          verbForms.some((f) => f.tense === 'present')
        ) {
          const nous = verbForms
            .filter((f) => f.tense === 'present')
            .map((f) => verbs[f.lemma]?.present?.[3])
            .filter(Boolean)
          for (const form of nous) {
            const nv = (clitic ? 'nous ' : '') + form
            if (b === w + ' ' + nv + ' nous' + tail || b === w + ' est ce que nous ' + nv + tail)
              return true
          }
        }
      }
    }
    const inverted = body.match(
      /^(est|sont|part|arrive|ouvre|ferme|commence|commencent|vont|coûte|coûtent) (.+)$/,
    )
    if (inverted && noun.test(inverted[2])) {
      const [, v, n] = inverted
      if (b === w + ' est ce que ' + n + ' ' + v || b === n + ' ' + v + ' ' + w) return true
      if (/^(où|dans quelle rue|à quel étage)$/.test(w) && /^(est|sont)$/.test(v)) {
        const loc = v === 'est' ? 'se trouve' : 'se trouvent'
        if (b === w + ' ' + loc + ' ' + n || b === n + ' ' + loc + ' ' + w) return true
      }
      if (w === 'à quelle heure' && v === 'est' && b === w + " est ce qu'il y a " + n) return true
    }
    const ordinary = body.match(
      /^((?:le |la |les |l'|tes |vos ).+?) (va venir|va partir|vient|part|commencent|commence|ouvre|ferme)$/,
    )
    if (ordinary && b === w + ' ' + ordinary[2] + ' ' + ordinary[1]) return true
  }
  const post = a.match(
    /^(tu vas|vous allez|on va|tu habites|vous habitez) (dans quel(?:le)? [\p{L}]+|à quelle adresse)$/u,
  )
  if (post) {
    const [, pred, wh] = post
    const [person, verb] = pred.split(' ')
    if (b === wh + ' est ce que ' + pred || b === wh + ' ' + verb + ' ' + person) return true
  }
  const time = a.match(
    /^(?:est ce que )?(.+?) (avant quelle heure|à quelle heure|à partir de quelle heure|combien de temps)(.*)$/,
  )
  if (time) {
    const [, pred, wh, tail] = time
    if (b === pred + tail + ' ' + wh) return true
    if (pred.startsWith('il faut ') && b === wh + ' faut il ' + pred.slice(8) + tail) return true
    if (pred.startsWith('on peut ') && b === wh + ' pouvons nous ' + pred.slice(8) + tail) return true
  }
  const price = a.match(/^(?:à combien sont|combien coûtent) les (.+?)( au kilo)?$/)
  if (price) {
    const [, goods, unit = ''] = price
    if (b === 'combien coûtent les ' + goods + unit || b === 'elles sont à combien les ' + goods + unit)
      return true
    if (
      unit &&
      ['les ' + goods + ' sont à combien le kilo', "c'est combien le kilo de " + goods].includes(b)
    )
      return true
  }
  const frame = a.replace(/^est ce que |^est ce qu'/, '')
  const possession = frame.match(/^(vous avez|tu as) (.+)$/)
  if (
    possession &&
    b === (possession[1] === 'vous avez' ? 'auriez vous ' : 'aurais tu ') + possession[2]
  )
    return true
  if (
    frame.startsWith('vous faites ') &&
    / (?:modèle|vêtements|chaussures|taille|couleur) /.test(frame + ' ') &&
    /^(?:vous avez|vous vendez) /.test(b) &&
    b.replace(/^vous (?:avez|vendez) /, 'vous faites ') === frame
  )
    return true
  if (
    a.includes(' bien à ') &&
    [a + " c'est ça", a.replace(' bien à ', ' à ') + " c'est ça"].includes(b)
  )
    return true
  return false
}

// Compare independent turns. Canonicalise equivalent grammatical constructions,
// preserving the lexical arguments rather than comparing unordered tokens.
function englishConstruction(text, cue, question) {
  let x = phraseDialectKey(text)
    .replace(/\b(what|when|where|who|how)'s /g, '$1 is ')
    .replace(/^there's too much noise$/, 'there is too much noise')
    .replace(/^it's (?:too noisy|too loud)$/, 'there is too much noise')
    .replace(/^i am not at all fond of (.+)$/, 'i do not like $1 at all')
    .replace(
      /^i have not seen (you|them|him|her) (?:for|in) (\w+ (?:days|weeks|months|years))$/,
      'i last saw $1 $2 ago',
    )
    .replace(/^i have an? (egg|nut|peanut|almond) allergy$/, 'i am allergic to $1s')
    .replace(/^i am wearing (jeans|a coat|a jacket)$/, 'i have $1 on')
    .replace(/^how early can we (?:come|arrive)$/, 'what is the earliest we can arrive')
    .replace(/^what bar are you going to$/, 'which bar are you headed to')
    .replace(/^are there ([a-z]+s) in (the [a-z]+)$/, 'does $2 have $1')

    .replace(
      /\b(mr|mrs|ms|miss|dr) ([a-z]+)'s (daughter|son|wife|husband|brother|sister)\b/g,
      'the $3 of $1 $2',
    )
    .replace(
      /\b(a|the) (doctor|lawyer|nurse|dentist|teacher|guide|driver|pharmacist|waiter|person|receptionist) who speaks (english|italian|spanish|german|french)\b/g,
      (_, det, n, l) =>
        (det === 'the' ? 'the' : /^[ei]/.test(l) ? 'an' : 'a') + ' ' + l + ' speaking ' + n,
    )
    .replace(
      /\b(an|a|the) (english|italian|spanish|german|french) speaking (doctor|lawyer|nurse|dentist|teacher|guide|driver|pharmacist|waiter|person|receptionist)\b/g,
      '$1 $2 speaking $3',
    )
    .replace(/\b(i am|you are|we are|they are) going to go\b/g, '$1 going')
    .replace(/\btry on (the|this|these|that|those|a|an|your) ((?:[a-z]+ )?[a-z]+)$/, 'try $1 $2 on')
    .replace(/\b(i|we|you|they) (?:have|need) to\b/g, '$1 need to')
    .replace(/\b(i|we|you|they) have got (?!to )/g, '$1 have ')
    .replace(
      /\b(i|we|you|they) cannot (?:get|understand) (the|this|that) (rule|regulation|word|sentence|question)\b/g,
      '$1 do not understand $2 $3',
    )
    .replace(
      /\b(i|we|you|they) do not get (the|this|that) (rule|regulation|word|sentence|question)\b/g,
      '$1 do not understand $2 $3',
    )
    .replace(
      /^(could|can|would) you tell me (?:the time|what time it is)(?: please)?$/,
      'tell me the time',
    )
    .replace(/^please (could|can|would) you tell me (?:the time|what time it is)$/, 'tell me the time')
    .replace(/\b(i|we|they|you|he|she) reread (the [a-z]+)$/, '$1 read $2 again')
    .replace(/\bnever finish learning\b/g, 'never stop learning')
    .replace(/\bthe author points out /g, 'the writer points out ')
    .replace(/\blarge cities\b/g, 'big cities')
    .replace(/\b(?:really|very) (early|late|close|nice|good|happy|sorry)\b/g, 'very $1')
    .replace(/\bthe (?:following|next) (day|morning|week|year)\b/g, 'the next $1')
    .replace(/\b(?:last night|yesterday evening)\b/g, 'last night')
    .replace(/\b(?:a short while|a little while|a bit) ago\b/g, 'a little while ago')
    .replace(/\ba (?:real|genuine) (invitation|problem|surprise|challenge|opportunity)\b/g, 'a real $1')
    .replace(/\b(?:a way|a means) of (saying|doing|expressing|showing|avoiding) /g, 'a way of $1 ')
    .replace(/\bthe (?:film|movie)\b/g, 'the film')

    .replace(/^i am on my way$/, 'i am coming')
    .replace(
      /\bif i had (accepted|tried|known|seen|taken|been|done|understood|realised|realized|thought|read|started|left|had) /,
      'had i $1 ',
    )
    .replace(
      /^if i'd (accepted|tried|known|seen|taken|been|done|understood|realised|realized|thought|read|started|left|had) /,
      'had i $1 ',
    )
  if (question) {
    x = x
      .replace(
        /^would you mind (?:emailing (it|them) to (me|us)|sending (it|them) to (me|us) by email)(?: please)?$/,
        (_, a, b, c, d) => 'would you mind emailing ' + (a || c) + ' to ' + (b || d),
      )
      .replace(/^do you have /, 'have you got ')
      .replace(/^is there a discount for (.+)$/, 'do $1 get a discount')
      .replace(/^is (it|this) an expensive (restaurant|hotel|shop)$/, 'is this $2 expensive')
      .replace(/^what (?:are the opening hours|hours are you open)$/, 'what are the opening hours')
      .replace(/^what day (?:is market day|is the market on)$/, 'what day is the market on')
      .replace(/^what time do you close$/, 'what time is closing time')
      .replace(/^what time (?:do you make it|have you got)$/, 'what time is it')
      .replace(/^what (?:is there for dessert|desserts are there)$/, 'what desserts are there')
      .replace(/^(?:which|what) street is (.+) (?:in|on)$/, 'which street is $1 on')
      .replace(/^where is (the [a-z ]+) located$/, 'where is $1')
      .replace(
        /^what is (?:your favourite|your favorite) (movie|film|book|colour|sport)$/,
        'what $1 do you like most',
      )
      .replace(/^what (?:movie|film) do you like most$/, 'what film do you like most')
      .replace(/^how do you say (.+) in (french|english)$/, 'what is the $2 for $1')
      .replace(/^how do you pronounce (.+)$/, 'how is $1 pronounced')
      .replace(/^what is the earliest we can come$/, 'what is the earliest we can arrive')
      .replace(/^whose name is (the booking|the reservation) in$/, 'what name is $1 under')
      .replace(/^why are you laughing$/, 'what are you laughing about')
      .replace(/^are you coming or (?:are you not|aren't you|not)$/, 'are you coming or not')
      .replace(/^is (the doctor|the nurse|he|she) coming (.+)$/, 'will $1 come $2')
      .replace(/^when is (the doctor|the nurse|he|she) coming$/, 'when will $1 come')
      .replace(/^are (your parents|they|you) (?:in|home|at home)$/, 'are $1 at home')
      .replace(/^what do you think of /, 'how do you like ')
      .replace(/^what do we do next$/, 'what is our next step')
      .replace(/^what language would you like (the .+) in$/, 'in what language would you like $1')
      .replace(/^would you fancy going for /, 'would you like to get ')
      .replace(/^would you like (?:to have )?an aperitif$/, 'would you like a drink first')
  }
  return x
}

// Move only the recognised subject and its complete predicate. One rewrite
// per turn prevents independent changes to the owner, noun and agreement.
function* frenchTopicForms(x, question, cue) {
  const body = x.replace(/^(?:est ce que |est ce qu')/, '')
  const desc = body.match(
    /^((?:le |la |les |ce |cette |ces |mon |ma |mes |tes |vos )[\p{L}]+) (est |sont |me va |me vont )(.+)$/u,
  )
  if (desc) {
    const [, noun, v, pred] = desc
    const article = noun.split(' ')[0]
    const pronoun = /^(le|ce|mon)$/.test(article)
      ? 'il'
      : /^(la|cette|ma)$/.test(article)
        ? 'elle'
        : / (?:chaussures|lunettes|filles|soeurs|valises|clés|toilettes|robes|amies)$/.test(noun)
          ? 'elles'
          : / (?:parents|frères|billets|enfants|amis|livres|garçons)$/.test(noun)
            ? 'ils'
            : null
    if (pronoun) {
      yield noun + ' ' + pronoun + ' ' + v + pred
      yield pronoun + ' ' + v + pred + ' ' + noun
      if (question && /^(?:est |sont )$/.test(v)) yield noun + ' ' + v + pronoun + ' ' + pred
    }
  }
  const possess = x.match(
    /^((?:mon|ma|ton|ta|son|sa|leur|notre|votre) [\p{L}]+) a les (yeux|cheveux) (.+)$/u,
  )
  if (possess) yield 'les ' + possess[2] + ' de ' + possess[1] + ' sont ' + possess[3]
  if (/^nous avons (?:un|une|deux|trois|des) /.test(x)) yield x.slice(11) + ' voilà ce que nous avons'
  const identification = x.match(/^(.+?) c'est ((?:le |la |les |mon |ma |mes |l').+)$/)
  if (identification) yield identification[2] + " c'est " + identification[1]
  if (/^mon anniversaire est (?:le |en )/.test(x)) yield x.slice(21) + " c'est mon anniversaire"
  const included = x.match(
    /^((?:le|la|les) .+) (?:est inclus|est incluse|sont inclus|sont incluses) dans le prix$/,
  )
  if (included) yield 'le prix comprend ' + included[1]
  if (!question) return
  const noun = x.match(/^quel est le nom (?:de (.+)|du (.+)|des (.+))$/)
  if (noun) {
    const subject = noun[1] || (noun[2] ? 'le ' + noun[2] : 'les ' + noun[3])
    const verb = /^les /.test(subject) ? "s'appellent" : "s'appelle"
    yield 'comment ' + verb + ' ' + subject
    yield subject + ' ' + verb + ' comment'
  }
  const hour = body.match(/^à quelle heure est le (dîner|déjeuner|souper)$/)
  if (hour) {
    const verb = { dîner: 'dîne', déjeuner: 'déjeune', souper: 'soupe' }[hour[1]]
    yield "à quelle heure est ce qu'on " + verb
    yield 'on ' + verb + ' à quelle heure'
  }
  const fav = body.match(/^(?:quel est ton|quelle est ta) ([\p{L}]+) (préféré|préférée)$/u)
  if (fav) yield 'tu préfères ' + (fav[2] === 'préféré' ? 'quel ' : 'quelle ') + fav[1]
  const adjective = body.match(/^(il|elle) est ([\p{L}]+) (ce|cet|cette) ([\p{L}]+)$/u)
  if (adjective) yield adjective[3] + ' ' + adjective[4] + ' est ' + adjective[1] + ' ' + adjective[2]
  const kind = body.match(/^c'est (un|une) ([\p{L}]+) ([\p{L}]+)$/u)
  if (kind)
    yield (
      (kind[1] === 'une' ? 'cette ' : /^[aeiouéh]/.test(kind[2]) ? 'cet ' : 'ce ') +
      kind[2] +
      ' est ' +
      kind[3]
    )
  const meeting = x.match(/^(quand|où|à quelle heure) est ce qu'on se retrouve(.*)$/)
  if (meeting) yield meeting[1] + ' nous retrouvons nous' + meeting[2]
  const transit = x.match(/^(quand|à quelle heure) est ce (?:que |qu')([\p{L}]+) doit arriver$/u)
  if (transit) {
    yield transit[2] + ' doit arriver ' + transit[1]
    yield transit[1] + ' doit arriver ' + transit[2]
  }
  const number = x.match(/^quel est le numéro pour (.+)$/)
  if (number) {
    yield 'quel numéro faut il appeler pour ' + number[1]
    yield 'on appelle quel numéro pour ' + number[1]
  }
  const contents = x.match(/^qu'est ce qu'il y a dans ((?:le |la |ce |cet |cette |un |une |l').+)$/)
  if (contents) yield 'que contient ' + contents[1]
  const course = x.match(/^qu'est ce qu'il y a comme (.+)$/)
  if (course) {
    yield "qu'est ce que vous avez comme " + course[1]
    yield 'il y a quoi en ' + course[1]
  }
  const start = x.match(/^à quelle heure est ce que vous (fermez|ouvrez)$/)
  if (start && cue.startsWith('when ')) yield 'vous ' + start[1] + ' quand'
}
function* englishTopicForms(x, question, cue) {
  const color = '(red|orange|yellow|green|blue|black|white|grey|gray|brown|pink|purple)'
  const desc = x.match(
    new RegExp(
      "^(?:the|my) (suitcase|bag|jacket|shirt|car|coat|dress|skirt)(?:'s| is) " + color + '( with .+)?$',
    ),
  )
  if (desc) {
    const [, noun, shade, tail = ''] = desc
    const article = /^[aeiou]/.test(shade) ? 'an ' : 'a '
    if (x.startsWith('the ')) yield "it's " + article + shade + ' ' + noun + tail
    yield x.split(' ')[0] + ' ' + noun + ' is ' + shade + ' in colour' + tail
    if (tail === ' with wheels') yield x.split(' ')[0] + ' wheeled ' + noun + ' is ' + shade
    if (tail.startsWith(' with ')) yield x.slice(0, -tail.length) + ' and has ' + tail.slice(6)
  }
  const hair = x.match(
    /^(he|she)(?:'s got| has) (short |long )?(brown|blond|blonde|black|red|white|grey|gray) hair$/,
  )
  if (hair)
    yield (hair[1] === 'he' ? 'his' : 'her') + ' hair is ' + (hair[2] ? hair[2] + 'and ' : '') + hair[3]
  const wearing = x.match(/^(he|she|i)(?:'s|'m| is| am) wearing (.+)$/)
  if (wearing) {
    const [, p, item] = wearing
    yield p + (p === 'i' ? ' have ' : ' has ') + item + ' on'
    yield p + (p === 'i' ? "'ve got " : "'s got ") + item + ' on'
  }
  const pain = x.match(/^my (head|stomach|tooth|ear|back) hurts$/)
  if (pain) {
    const article = pain[1] === 'ear' ? 'an ' : 'a '
    for (const p of ['i have ', "i've got "]) yield p + article + pain[1] + 'ache'
  }
  if (/^it hurts (here|there)$/.test(x)) {
    yield 'i have pain ' + x.slice(9)
    yield (x.endsWith('here') ? 'this' : 'that') + ' is where it hurts'
  }
  const inversions = x.match(/^there(?:'s| is| are) ((?:a|an) [a-z]+) and ((?:a|an) [a-z]+)$/)
  if (inversions) yield x.slice(0, x.indexOf(inversions[1])) + inversions[2] + ' and ' + inversions[1]
  const smell = x.match(/^there(?:'s| is) a smell of (.+?) in (.+)$/)
  if (smell) {
    yield 'i can smell ' + smell[1] + ' in ' + smell[2]
    yield smell[2] + ' smells of ' + smell[1]
  }
  const possess = x.match(/^i(?:'ve got| have) the (keys|tickets|passports|documents|bags)$/)
  if (possess) yield 'the ' + possess[1] + ' are with me'
  const language = x.match(/^(you|they|we) speak (english|french|spanish|german|italian) well$/)
  if (language)
    yield { you: 'your', they: 'their', we: 'our' }[language[1]] + ' ' + language[2] + ' is good'
  if (!question) return
  const prep = x.match(/^which (floor|street|platform|page|line|channel) (is|are) (.+) (on|in)$/)
  if (prep) {
    for (const p of prep[1] === 'street' ? ['in', 'on'] : [prep[4]]) {
      yield p + ' which ' + prep[1] + ' ' + prep[2] + ' ' + prep[3]
      yield 'what ' + prep[1] + ' ' + prep[2] + ' ' + prep[3] + ' ' + p
    }
  }
  const when = x.match(/^when (?:do|does) (the .+) (start|end|open|close|finish|begin)$/)
  if (when) {
    const [, subject, v] = when
    const be = x.startsWith('when do ') ? 'are' : 'is'
    yield 'when ' + be + ' ' + subject + ' due to ' + v
    yield 'when ' + be + ' ' + subject + ' ' + ({ close: 'closing', begin: 'beginning' }[v] || v + 'ing')
  }
  const place = x.match(/^is (the [a-z]+) (interesting|expensive|cheap|nice|good|large|small)$/)
  if (place)
    yield 'is it ' + (/^[aeiou]/.test(place[2]) ? 'an ' : 'a ') + place[2] + ' ' + place[1].slice(4)
  const date = x.match(/^what day(?:'s| is) market day$/)
  if (date) {
    yield 'what day is the market on'
    yield 'which day is the market held'
  }
  const need = x.match(/^do i need (an? .+)$/)
  if (need) {
    yield 'is ' + need[1] + ' required'
    yield 'must i have ' + need[1]
  }
  const meeting = x.match(/^when will (you|we|they) be able to (.+)$/)
  if (meeting) {
    yield 'when can ' + meeting[1] + ' ' + meeting[2]
    if (meeting[2] === 'come') yield 'when will ' + meeting[1] + ' be able to make it'
  }
  const duration = x.match(/^how long will (the .+) (last|take)$/)
  if (duration) yield 'how long is ' + duration[1] + ' going to ' + duration[2]
  const pronounce = x.match(/^how do you pronounce (.+)$/)
  if (pronounce) yield 'how is ' + pronounce[1] + ' pronounced'
}

// Units are part of the match. Only convert numbers inside a recognised
// measurement, calendar or time expression, never bare numeric fragments.
function* measuredForms(text, fr) {
  if (fr) {
    const n = numericText(text, 'fr').replace(/\bcent ([1-9]\d?)\b/g, (_, rest) =>
      String(100 + Number(rest)),
    )
    if (/^(?:appelez le |ça coûte |je mesure |\d+ kilos? )/.test(n)) yield n
    if (/^\d+ kilos? /.test(n)) yield n.replace(/ kilos? /, ' kg ')
    const height = n.match(/^je mesure (un|[12]) mètres? ([1-9]\d?)(?: centimètres)?$/)
    if (height) {
      const cm = (height[1] === '2' ? 200 : 100) + Number(height[2])
      yield 'je mesure ' + cm + ' centimètres'
      yield (
        'je mesure ' + (cm < 200 ? 'cent ' : 'deux cent ') + cardinal(+height[2], 'fr') + ' centimètres'
      )
    }
    const region = n.match(/^(\d+) est le numéro du département de (.+)$/)
    if (region) {
      yield 'le numéro du département de ' + region[2] + ' est ' + region[1]
      yield 'le département de ' + region[2] + ' porte le numéro ' + region[1]
    }
    return
  }
  const n = numericText(text, 'en')
  const height = n.match(/^i(?:'m| am) ([12]) met(?:re|er)s? ([1-9]\d?) centimet(?:re|er)s tall$/)
  if (height) {
    const cm = 100 * Number(height[1]) + Number(height[2])
    yield "i'm " + cm + ' cm tall'
    yield "i'm " + (cm / 100).toFixed(2) + ' metres tall'
    yield "i'm " + cm + ' centimetres tall'
    yield text.replace(/ centimet(?:res|ers) tall$/, '')
  }
  const days = n.match(/^there are (\d+) days in ([a-z]+)$/)
  if (days && +days[1] <= 31) {
    yield days[2] + ' has ' + days[1] + ' days'
    yield days[2] + ' has ' + cardinal(+days[1], 'en') + ' days'
  }
  const dept = n.match(/^(\d+) is the département number of (.+)$/)
  if (dept) {
    yield dept[2] + "'s département number is " + dept[1]
    yield 'the département number for ' + dept[2] + ' is ' + text.split(' is ')[0]
  }
  const time = n.match(/^it(?:'s| is) ([1-9]|1[01]) o'clock in the (morning|afternoon|evening)$/)
  if (time)
    for (const mm of ['', ':00']) yield "it's " + time[1] + mm + (time[2] === 'morning' ? ' am' : ' pm')
  const runs = n.match(/^the (bus|train|coach|flight) arrives at (\d\d?) (15|30|45) doesn't it$/)
  if (runs) {
    const t = runs[2] + ':' + runs[3]
    yield 'is the ' + runs[1] + ' due at ' + t
    yield 'the ' + runs[1] + ' arrives at ' + t + ' right'
  }
}

const everydayRewrites = [
  [/^they both have (.+)$/, "both of them have $1|both have $1|they've both got $1"],
  [/^i'm a colleague of ([\p{L}]+)'s$/u, "i'm $1's colleague"],
  [/^([a-z]) for ([\p{L}]+)$/u, "$1 as in $2|$1 like $2|that's $1 for $2"],
  [
    /^that's (.+) with a capital ([a-z])$/,
    "it's $1 with a capital $2|that's $1 with a capital letter $2",
  ],
  [/^send my (love|best wishes|regards) to /, 'give my $1 to '],
  [/^i'm staying at the ([\p{L}]+) hotel$/u, "i'm staying at the hotel $1"],
  [/^my birthday is in ([a-z]+)$/, 'i have my birthday in $1|$1 is my birthday month'],
  [
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday) week$/,
    "$1 of next week|next week's $1",
  ],
  [/\bthe summer holidays start /, 'the summer vacations begin '],
  [/\bplay football every other /, 'play soccer every second '],
  [/^i don't like (.+) at all$/, 'i really dislike $1'],
  [/^(he|she) can't (drive|swim|read|write|cook|ski)$/, '$1 is unable to $2'],
  [/^sorry i don't understand/, "i'm sorry i don't understand"],
  [/^(she|he)'s coming (tomorrow|next week|next month|tonight)$/, "$1'll be here $2"],
  [/^i'm coming$/, 'coming'],
  [/^goodbye everyone$/, 'goodbye all'],
  [/^welcome to (.+)$/, "a warm welcome to $1|we're glad to welcome you to $1"],
  [/^good luck in your /, 'good luck with your '],
  [/^ok see you (.+) then$/, 'all right see you $1 then|right then see you $1'],
  [/\bnot counting (the|my|our) /, 'excluding $1 |not including $1 '],
  [
    /\btrying on (the [a-z]+ [a-z]+) if it fits /,
    'trying $1 on if it fits |trying on $1 if it fits me ',
  ],
  [/\bsend (.+) recorded delivery$/, 'send $1 by registered mail'],
  [/^a ([a-z]+) please$/, 'one $1 please'],
  [/^((?:two|three|four|five|six|ten|a) kilos? of .+) please$/, "i'd like $1 please"],
  [/^i've got one (brother|sister|child|son|daughter)$/, "i've got a $1"],
  [/^(he|she)'s got (.+)$/, '$1 has $2'],
  [/^(he|she)'s wearing (.+)$/, "$1 has $2 on|$1's got $2 on"],
  [/^it hurts here$/, 'this is where it hurts|i have pain here'],
  [/^it hurts there$/, 'that is where it hurts|i have pain there'],
  [/^we're fully booked$/, 'we have no vacancies|there are no vacancies'],
  [/^we can walk there$/, "it's within walking distance"],
  [/^i love (the |this |that )(.+)$/, "i'm a big fan of $1$2"],
  [/^where's the (meeting|party|conference|concert|wedding)$/, 'where is the $1 being held'],
  [/^are you replying to /, 'are you going to reply to '],
  [/^what are you doing (tomorrow|tonight|this weekend|on .+)$/, 'what are you up to $1'],
  [/^how are you$/, 'how are you doing|how are you keeping'],
  [/^are you (.+) too$/, 'are you also $1'],
  [/^by the way have you got /, 'incidentally do you have |by the way do you have '],
  [/^how do i get to /, 'how do i go to '],
  [/^take the (first|second|third) turning on the (left|right)$/, 'turn $2 at the $1 turning'],
  [/^is there central heating in the (apartment|flat)$/, 'is the $1 centrally heated'],
  [/^is there a (.+) for (students|children|pensioners)$/, 'do $2 get a $1'],
  [/^i'd like to book /, "i'd like to reserve "],
  [/^is (.+) included in the price$/, 'does the price include $1'],
  [/^(.+) is included in the price$/, 'the price covers $1'],
  [
    /^we're going to go out for (lunch|dinner) tomorrow night$/,
    "we're going out for $1 tomorrow evening|we're planning to eat out for $1 tomorrow night",
  ],
  [/^we're going for (lunch|dinner) /, "we're going out for $1 "],
  [/^the baby changing area$/, 'the changing area for babies'],
  [/\bbaby changing area\b/, 'changing area for babies|baby changing station'],
  [/^when do you close for lunch$/, 'when do you close for your lunch break'],
  [/^what are the opening hours$/, 'when are you open'],
  [/^what time do you close$/, 'when is closing time'],
  [/^is (the .+) interesting$/, 'is $1 of interest'],
  [/^when is the doctor coming$/, 'when will the doctor be here'],
  [/^are you on (any other medication)$/, 'are you taking $1'],
  [/\bthe morning after pill\b/, 'emergency contraception|the emergency contraceptive pill'],
  [/^i feel awful$/, "i don't feel well at all"],
  [/^i'm allergic to (egg|almond)s$/, "i've got an $1 allergy"],
  [/^what's wrong$/, "what's up"],
  [/^hello i'm listening$/, "hello go ahead|yes i'm listening"],
  [/^what's (your|his|her|their) (?:telephone|phone) number$/, "what's $1 number"],
  [/^are you coming (?:round|around) /, 'are you coming over |are you coming to our place '],
  [
    /^when are you coming (?:round|around) /,
    'when are you coming over |when are you coming to our place ',
  ],
  [
    /^it's (monday|tuesday|wednesday|thursday|friday|saturday|sunday) today isn't it$/,
    'it is $1 today right',
  ],
  [
    /^today's (monday|tuesday|wednesday|thursday|friday|saturday|sunday) isn't it$/,
    'it is $1 today right',
  ],
  [/^(.+) isn't it$/, '$1 right|$1 correct'],
  [/^what about (you|him|her|them)$/, 'how about $1'],
  [/^what's the matter$/, "what's wrong"],
  [/^do you (play|speak|work|live|go) (.+)$/, 'you $1 $2'],
  [/^is (he|she) there$/, 'is $1 available|is $1 in'],
  [/^the (bus|train|flight) is due /, 'the $1 is scheduled '],
  [/^we're the owners$/, 'we own the place'],
  [/^i like (.+) a lot$/, "i'm really fond of $1"],
  [/^am i speaking (too fast|too slowly|too loudly)$/, 'do i speak $1'],
]

// Recast a single constituent of a turn. Unmatched complements, subjects
// and modifiers must still agree with the reference.
const discourseRewrites = [
  [/^what's your favou?rite ([a-z]+)$/, 'which $1 do you like best'],
  [/^there was (a .+) on television(.*)$/, '$1 was on tv$2|$1 was on television$2'],
  [
    /^(.+)(?<!\b(?:before|after|until|since|from|by|for|not)) (on (?:mon|tues|wednes|thurs|fri|satur|sun)day (?:evening|morning|afternoon)|that night|that evening|the following morning)$/,
    '$2 $1|it was $2 that $1',
  ],
  [/\bwalked (there|home|back)\b/, 'went $1 on foot'],
  [/\bwalking (there|home|back)\b/, 'going $1 on foot'],
  [/^suddenly (the [a-z]+|i|you|we|he|she|they) /, '$1 suddenly |all at once $1 '],
  [/\bfor opening (bottles|cans|tins|doors)\b/, 'used to open $1'],
  [
    /\bhard to (come by|find|understand|believe|explain|get|follow|accept|see|say)\b/,
    'difficult to $1|challenging to $1',
  ],
  [/\balready (have to work .+?)$/, '$1 already'],
  [/\b(i|we|they|you) have almost no /, '$1 have hardly any '],
  [/\b(i|we|they|you)'ve almost no /, '$1 have hardly any '],
  [/\bcan't just /, "cannot simply |can't simply "],
  [/\bmeans a lot to /, 'is very important to |matters a lot to '],
  [/^the moment (i|he|she|we|they|you|it|the) /, 'as soon as $1 '],
  [/\bin stitches$/, 'laughing uncontrollably'],
  [/\bthank you (for|very much for) /, 'thanks so much for |many thanks for '],
  [/\bkicking myself now$/, 'now regretting it'],
  [/\bfor saying no$/, 'for declining'],
  [
    /\b(i|we|they|you) (?:haven't|have not) seen (them|him|her|you|it) for (\w+ (?:days|weeks|months|years))$/,
    "$1 last saw $2 $3 ago|it's been $3 since $1 saw $2|it has been $3 since $1 saw $2",
  ],
  [/\bfor ages$/, 'for such a long time'],
  [/\b(i|we|they|you) mustn't forget /, '$1 have to remember |$1 need to remember '],
  [
    /^(she(?= had her )|he(?= had his )|i(?= had my )|you(?= had your )) had [a-z]+ hair cut$/,
    '$1 got a haircut|$1 had a haircut',
  ],
  [/^(.+) (when i go out|when we arrive|when we leave)$/, '$2 $1'],
  [/^that was when /, 'it was then that '],
  [
    /^if ((?:her|his|my|their|the) [a-z]+) is to be believed /,
    'if we can trust $1 |if $1 can be trusted ',
  ],
  [/^if he's to be believed /, 'if we are to believe him '],
  [/^what do you think about /, "what's your opinion of "],
  [
    /^what (language|date|time|size|colour) would you like /,
    'which $1 do you want |what $1 do you want ',
  ],
  [/\bit's time things changed\b/, 'it is time for things to change'],
  [/\bcaution is called for\b/, 'we need to be careful'],
  [/^may i join /, 'would it be ok if i joined '],
  [/^would you fancy /, 'do you feel like '],
  [/\bturn next to the /, 'move on to the '],
  [/\bfind (this|that|the) (argument|claim|proposal|explanation) /, 'consider $1 $2 |think $1 $2 is '],
  [/^i believe so$/, "i think that's the case|i suppose so"],
  [/^what emerges from (the [a-z]+s) is /, 'what $1 reveal is |what $1 show is '],
  [/^yet /, 'however |still |but '],
  [/^where opinions differ is /, 'opinions differ '],
  [/\bfrom the outset\b/, 'right from the beginning'],
  [/\bputting it into practice\b/, 'applying it|implementing it'],
  [/\bwhat the (terms|words|figures) mean\b/, 'the meaning of the $1'],
  [/\bi won't beat around the bush\b/, "i'll get straight to the point"],
  [/\byou're well aware /, 'you know full well '],
  [/\bare no doubt aware /, 'no doubt know |are surely aware '],
  [
    /^would you mind emailing (it|them) to (me|us)\b/,
    'could you send $1 to $2 via email|could you send $1 to $2 by email|would you send $1 to $2 by email',
  ],
  [/^would you mind spelling (it|that)\b/, 'can you spell $1 for me|would you mind spelling that out'],
  [/^would you mind giving me /, 'could i have '],
  [/^would you like me to /, 'shall i '],
  [/\bimmediately$/, 'at once|straight away|right away'],
  [/\bthe wind picks up\b/, 'the wind strengthens'],
  [/^i'm afraid so$/, 'unfortunately yes'],
  [/\b(their|his|her|our|my) reasons for leaving\b/, 'the reasons for $1 departure'],
  [/\bonly take effect /, 'come into force only '],
  [/\bthe gap keeps widening\b/, 'the gap is getting bigger and bigger'],
  [/^is it a problem if /, 'do you mind if '],
  [/\bmuch (more|less|better|worse|higher|lower|longer|shorter) /, 'a great deal $1 |considerably $1 '],
  [
    /\bcan't help (admir|notic|smil|believ|lov|lik|imagin)ing\b/,
    "can't help but $1e|cannot help but $1e|can't but $1e",
  ],
  [
    /\bcan't help (think|laugh|wonder|feel|ask|suspect)ing\b/,
    "can't help but $1|cannot help but $1|can't but $1",
  ],
  [/\bpay so little attention to /, 'take so little notice of '],
  [
    /^to borrow (the [a-z]+)'s words /,
    "to quote $1 |as $1 puts it |to use $1's own words |to use $1's phrase ",
  ],
  [/\bin the first place$/, 'to begin with|for a start|for starters'],
  [/\b(i|we|you|they) do (need|think|want|believe|know|understand) /, '$1 $2 '],
  [/\bdidn't know each other\b/, 'were unacquainted'],
  [/\bit's up to us to /, 'it falls to us to |it is our responsibility to '],
  [/\b(i|they|we|you) dislike /, "$1 don't like "],
  [/\bsidestepped (the|my|that) (question|issue)\b/, 'dodged $1 $2'],
  [/\bwhy bother ([a-z]+ing) /, 'why go to the trouble of $1 '],
]
frameSets[0].push(...everydayRewrites, ...discourseRewrites)

frameSets[1].push(
  [/^bien sûr que oui$/, 'évidemment'],
  [/^toute la salle a /, 'tous les gens dans la salle ont '],
  [/\bentra dans /, 'fit son entrée dans '],
  [/\bne jouons pas /, 'évitons de jouer '],
  [/\b(la réunion|la séance|la rencontre) est maintenue$/, '$1 aura bien lieu'],
  [/\bs'est bornée à /, "s'est limitée à "],
  [/\bincombe à /, 'revient à '],
  [/\bquand bien même on le voudrait\b/, 'même si on le voulait'],
  [/^pour un peu on le ([a-z]+rait)$/, 'on le $1 presque'],
  [
    /\b(elle|il) étudie la (médecine|philosophie|biologie|physique|géographie|chimie)$/,
    '$1 fait des études de $2',
  ],
  [/\b(la chambre|la fenêtre|le balcon) donne sur /, '$1 a vue sur '],
  [/\bsont trop petites$/, 'ne sont pas assez grandes'],
  [/^(ce (?:pantalon|pull|manteau|chapeau)) me va bien$/, 'il me va bien $1'],
  [/^regarde le /, 'jette un œil au '],
  [/\by aller à pied$/, 'marcher jusque là'],
  [/\by aller$/, "s'y rendre"],
  [/^elle a un cœur d'or$/, 'son cœur est en or'],

  [/^tu fais quoi\b/, "que fais tu|qu'est ce que tu fais"],
  [/^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) prochain\b/, '$1 qui vient'],
  [/^normalement /, 'si tout va bien '],
  [/\b(bus|trains|trams) vont en centre ville\b/, '$1 desservent le centre ville'],
  [
    /^(?:excusez moi )?c'est quelle direction\b/,
    'pardon quelle direction faut il prendre|quelle direction faut il prendre',
  ],
  [/\b(on) voudrait /, '$1 aimerait '],
  [/\bcôté (mer|rue|cour)$/, 'donnant sur la $1'],
  [/^quelle est l'adresse du ([a-z]+)$/, 'le $1 quelle est son adresse|le $1 habite à quelle adresse'],
  [/^quel est le numéro de (l'.+)$/, '$1 quel est son numéro'],

  [
    /^quelles sont les heures d'ouverture$/,
    "quels sont les horaires d'ouverture|vous ouvrez à quelles heures",
  ],
  [/^(le [a-zé]+) se tient quel jour$/, "quel jour se tient $1|c'est quel jour $1"],
  [/^est ce que les (soldes|cours|travaux) commencent\b/, 'les $1 commencent ils'],
  [/^(.+) finalement$/, 'finalement $1'],
  [/^(il|elle) s'appelle /, '$1 se nomme '],
  [/\bporte un jean et un /, 'est en jean et en '],
  [/\bde la pilule du lendemain\b/, "d'une contraception d'urgence"],

  [/\b(blonds|bruns|noirs) et (courts|longs)$/, '$2 et $1'],
  [
    /^ils ont les yeux ([a-z]+) tous les deux$/,
    'tous les deux ont les yeux $1|ils ont tous les deux les yeux $1',
  ],

  [/^je suis ((?:la fille|le fils|la sœur|le frère) de .+)$/, "$1 c'est moi"],
  [/\bmonsieur /, 'm '],
  [/^comment vont (tes|vos|ses) (parents|amis|enfants)$/, '$1 $2 comment vont ils'],
  [/^j'ai un (frère|fils|chien|chat)$/, "un $1 j'en ai un"],
  [/^mes amitiés à /, 'passe le bonjour à |toutes mes amitiés à '],
  [
    /\bfin (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)$/,
    'à la fin du mois de $1',
  ],
  [/^(.+) c'est mon anniversaire$/, 'mon anniversaire est $1'],
  [/^il travaille (sur .+|à .+)$/, "c'est $1 qu'il travaille"],
  [/^ça va prendre combien de temps\b/, 'combien de temps ça va prendre|combien de temps faudra t il'],
  [
    /^il est toujours en retard le (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/,
    'tous les $1s il est en retard',
  ],
  [/^est ce que je dois signer\b/, 'faut il que je signe'],
  [
    /^((?:je|tu|il|elle|nous|vous|on|ils|elles) .+) (demain|cette semaine|le lundi|le mardi|le mercredi|le jeudi|le vendredi|le samedi|le dimanche)$/,
    '$2 $1',
  ],
  [/\bdemain (à .+ heures)$/, '$1 demain'],
  [/^pourquoi pas demander\b/, 'et si on demandait'],
  [/^est ce que tu veux /, 'tu voudrais '],
  [/^il neige$/, 'il est en train de neiger'],
  [/^j'ai mal au (dos|bras|pied|genou)$/, 'le $1 me fait mal'],
  [/\bgrande et brune\b/, 'brune et grande'],
  [/^je ne parle pas (allemand|anglais|espagnol|italien)$/, "l'$1 je ne le parle pas"],
  [/\bau cinéma\b/, 'au ciné'],
  [/^je n'arrive pas à y croire$/, "je n'en reviens pas"],
)
frameSets[0].push(
  [/^i love (playing|reading|watching|listening to) /, "i'm a big fan of $1 "],
  [/\bfit me well$/, 'are a good fit'],
  [/\bmarseille\b/, 'marseilles'],
  [/^there's too much noise$/, 'it is too noisy'],
  [/\ba local family\b/, 'a family of locals'],
  [/\b(cost|costs) a fortune\b/, '$1 an arm and a leg'],
  [/\bgoing to go out for dinner\b/, 'planning to eat out'],
  [/^if all goes well /, 'normally '],
  [/^how early can we come$/, 'what time can we arrive from'],
  [/^do you fancy ordering a second /, 'fancy ordering another '],
  [/\bhaving a drink first$/, 'an aperitif'],
  [/^how about having a drink first$/, 'shall we have an aperitif'],
  [/^is it an expensive restaurant$/, 'is the restaurant expensive|is it pricey there'],

  [/^i feel like having /, "i'd like "],
  [/^do you prefer (.+) or (.+) films$/, 'which do you prefer $1 or $2 movies'],
  [/\b(are|were|is|was) supposed to /, '$1 meant to '],
  [/^what time do you close$/, 'what time is closing time'],
  [/\bdoes visiting time start$/, 'do visiting hours begin'],
  [/\bthe number to call\b/, 'the phone number'],
  [/\b(the|my|your) bag's (red|green|blue|black|white|brown)\b/, '$1 bag is $2'],
)

frameSets[0].push(
  [
    /\bto borrow (the [a-z]+)'s words\b/,
    "to quote $1|as $1 puts it|to use $1's own words|to use $1's phrase",
  ],
  [
    /\bthank you (you shouldn't have|that's very kind|that's very nice)/,
    'many thanks $1|thanks so much $1',
  ],
  [
    /\bwould you mind speaking (more slowly|more clearly|more loudly)/,
    'would you mind speaking a little $1',
  ],
  [/\bwait a little$/, 'wait a little while|wait a short while'],
  [
    /^would it be more convenient for you to (wait|stay|start|meet) (.+)$/,
    'would $1ing $2 be more convenient for you',
  ],
  [/^all we need now is /, "all that's missing now is |all we lack now is "],
  [/^never mind /, 'no matter '],
  [/\bwho (exactly )?is pleased\b/, 'who $1is happy'],
  [/\b(caricatured|competing|conflicting) arguments\b/, '$1 lines of argument'],
  [/^you do need to /, 'it is necessary to '],
  [/\bas though nothing had happened\b/, 'as though nothing had taken place'],
  [/\bthat's precisely /, "that's exactly |that's just "],

  [/\bsidestepped the (first|second|third)\b/, 'dodged the $1'],
  [/\bstopped waiting$/, 'gave up waiting'],
  [/\binstead of /, 'rather than '],
  [/\bmore than one trick up (my|his|her|your) sleeve\b/, 'several tricks up $1 sleeve'],
  [/\bit goes without saying\b/, "it is self evident|it's obvious|it is obvious"],
  [/\breread (the [a-z]+)\b/, 'read $1 again'],
  [/\bthat remains (unclear|unknown|unexplained|unresolved)\b/, "that's still $1"],
  [/\bdialled\b/, 'dialed'],
  [/\bi'd be hard pressed to /, "it would be hard for me to |i'd be struggling to "],
  [
    /\bput that question back to you\b/,
    'ask you the same question|turn the question around|ask you that in return',
  ],
  [/\bthe (course|debate|film|meeting|show|concert) ended\b/, 'the $1 finished'],
  [/\bas well as (my|your|their|our|his|her) /, 'along with $1 '],
  [/\bkeep a record of /, 'document '],

  [/^i'd prefer (.+) (tea|coffee|wine|water)$/, 'i would rather have $1 $2'],
)
