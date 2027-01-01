// Each rule rewrites a single constituent in one turn. Matching the rest of
// the answer exactly protects quantities, comparisons, objects and speakers.
const sentenceFrames = {
  en: [
    [/^it's very close$/, "it's very near|it's really close"],
    [/^(he|she)'s (tall|short) and has (brown|blonde|dark|black|red) hair$/, '$1 is $2 with $3 hair'],
    [
      /^it's never happened to (me|us) before$/,
      "this has never happened to $1 before|that's never happened to $1 before|it's the first time that's happened to $1",
    ],
    [/^it's never happened to me before$/, "i've never had that happen to me before"],
    [
      /^would you have any information on /,
      'do you have any information on |have you got any information about |could you give me some information about ',
    ],
    [
      /^would you come with (me|us)$/,
      'could you come with $1|would you be able to come with $1|can you come with $1',
    ],
    [
      /^would you prefer it if i spoke /,
      'would you prefer me to speak |would you like it better if i spoke ',
    ],
    [
      /^would you prefer it if we met /,
      'would you prefer us to meet |would you like it better if we met ',
    ],
    [
      /^would you prefer it if i came /,
      'would you prefer me to come |would you like it better if i came ',
    ],
    [/^would you like me to /, 'would you like it if i were to |would you prefer me to '],
    [/^would you like me to take the top bunk$/, 'would you prefer me to take the upper bunk'],
    [/^would you like to stop here$/, 'shall we stop here'],
    [
      /^that's the project i'm involved in$/,
      "that's the project i'm taking part in|that's the project i'm participating in",
    ],
    [
      /^it's both (a [^ ]+) and (a [^ ]+(?: [^ ]+)?)$/,
      "it's $1 as well as $2|it's both $2 and $1|it is $1 and $2",
    ],
    [
      /^that's the colleague who helped me$/,
      "that's the person i work with who helped me|that's my colleague who gave me a hand",
    ],
    [/^we'd like to /, 'we would like to |we wish to '],
    [
      /^would you like to (come|join|sit|stay|meet|go|stop|try|eat|have|visit|see|drive|take) /,
      'would you care to $1 |do you want to $1 ',
    ],
    [/^could you possibly /, 'could you |would it be possible for you to |do you think you could '],
    [
      /^would you mind giving me (.+)$/,
      'could you let me have $1|could you give me $1|would you give me $1',
    ],
    [/^can i have (a |an |some |the )/, 'could i get $1|may i have $1|could i have $1'],
    [/^i have a (brother|sister|friend) who lives in /, "i've got a $1 who lives in "],

    [
      /^what do you do for a living$/,
      "what's your job|what's your occupation|what do you do for work|what kind of work do you do|what is your profession",
    ],
    [
      /^what (does|do) (she|he|they|you) look like$/,
      'what $1 $2 look like physically|what $1 $2 look like in terms of appearance',
    ],
    [/^do you (work|live|study) here$/, 'is this where you $1'],
    [/^where do you live$/, "where's home for you|where do you reside"],
    [/^do you (go|come|eat|work|shop|stay) here often$/, 'do you often $1 here'],
    [/^do you come here often$/, 'are you here often'],
    [/^do you go to bed /, 'do you get to bed '],
    [/^do you play any sport$/, 'are you into sports|do you do any sport|do you play any sports'],
    [/^do you want to (?!be |have been )/, 'would you care to |would you like to '],
    [
      /^do you want to come with (us|me)/,
      'would you care to join $1|would you like to join $1|do you want to join $1',
    ],
    [
      /^do you want to go for a (coffee|drink)/,
      'do you fancy going for a $1|would you like to go for a $1|would you be up for a $1',
    ],
    [/^do you want to go for a coffee/, 'do you fancy going for coffee|would you like to grab a coffee'],
    [
      /^do you want to come for dinner tomorrow night$/,
      'do you fancy coming to dinner tomorrow evening|would you like to come for dinner tomorrow evening',
    ],
    [/^do you want to meet us in /, 'would you like to join us in '],
    [
      /^are you being served$/,
      'is anyone helping you|is somebody looking after you|is someone serving you|is anyone serving you|is somebody helping you',
    ],
    [/^where are you staying$/, 'where are you lodging|where are you putting up'],
    [
      /^how long are you staying (in|at|with) /,
      'how long will you stay $1 |how long are you going to stay $1 |how long do you plan to stay $1 ',
    ],
    [
      /^when (is|are) (.+) supposed to get here$/,
      'when $1 $2 supposed to arrive|when $1 $2 supposed to get in|when $1 $2 expected to get here|when $1 $2 expected to arrive',
    ],
    [
      /^is this the (train|bus|coach|flight) for ([\p{L}]+)$/u,
      'is this the $2 $1|is this the $1 to $2|does this $1 go to $2',
    ],
    [/^is this seat free$/, 'is this seat unoccupied|is anyone sitting here|is this seat available'],
    [/^what time are (we|you|they) boarding$/, 'what time will $1 board|when will $1 board'],
    [
      /^how long does it take to get from (.+) to (.+)$/,
      'how long is the journey from $1 to $2|how long does the journey from $1 to $2 take|how long does it take to travel from $1 to $2',
    ],
    [
      /^is there (central heating|air conditioning|a lift|a balcony|a shower|a bath|a pool|a kitchen|a garden|a garage) in (the .+)$/,
      'does $2 have $1|has $2 got $1',
    ],
    [
      /^how many ([a-z]+s) are there in (the (?:family )?(?:room|apartment|flat|house|hotel|building|class|group))$/,
      'how many $1 does $2 have|how many $1 has $2 got|how many $1 are in $2',
    ],
    [
      /^is it a (modern|quiet|nice|good|comfortable|large|small) (hotel|restaurant|room|flat|apartment)$/,
      'is this $2 $1|is the $2 $1',
    ],
    [/^where can i plug in (my .+)$/, 'where can i plug $1 in|where could i plug $1 in'],
    [
      /^what time do you (serve(?: breakfast| lunch| dinner)?|stay open) (?:till|until)$/,
      'until what time do you $1|how late do you $1|up to what time do you $1',
    ],
    [/^what size do you take$/, 'what size are you|what size do you wear'],
    [
      /^how old (was|were) (he|she|you|they|we) back then$/,
      'how old $1 $2 then|how old $1 $2 at the time',
    ],
    [/^how many would you like$/, 'how many do you want|how many would you like to have'],
    [
      /^do you have an appointment$/,
      'have you got an appointment booked|have you made an appointment|do you have an appointment scheduled',
    ],
    [/^do you intend to get in touch with /, 'do you plan to contact |are you planning to contact '],
    [
      /^do (we|i|you|they) (?:need|have) to (.+) before leaving$/,
      'must $1 $2 before $1 leave|do $1 have to $2 before $1 leave|do $1 need to $2 before $1 leave',
    ],
    [/^do (we|i|you|they) (?:have|need) to /, 'must $1 |do $1 have to |do $1 need to '],
    [
      /^do we need to bring anything$/,
      'is there anything we need to bring|do we have to bring something|do we need to take anything|is there anything we should bring',
    ],
    [/^do we need to bring ([a-z ]+s)$/, 'are $1 necessary'],
    [/^are (we|they|you) allowed to /, 'are $1 permitted to '],
    [/^are you going to charge for /, 'are you going to bill for '],
    [
      /^what matters to me is (.+)$/,
      "what counts for me is $1|$1 is what matters to me|what's important to me is $1|what's important for me is $1",
    ],
    [
      /^what would you have done in my place/,
      'what would you have done in my position|what would you have done in my shoes',
    ],
    [/^what (do|did) you think of /, 'what $1 you make of '],
    [/^what time (do|does|will|can|should|did) /, 'at what time $1 '],
    [/^what time (is|are|was|were) /, 'at what time $1 '],
    [/^how much does (.+) cost$/, "what's the price of $1|what is the price of $1"],
    [/^what's the price of (.+)$/, 'how much is $1'],
    [
      /^what (?:will|would) you have to drink$/,
      'what would you like to drink|what would you like for a drink',
    ],
    [/^is it that way$/, 'is it over that way|is it in that direction over there'],
    [/^is it a gift$/, 'is this a present|is it a present|is this a gift'],
    [/^what does she look like$/, "what's she like in appearance|how would you describe her appearance"],
    [/^what does he look like$/, "what's he like in appearance|how would you describe his appearance"],
    [/^what do you do at weekends$/, 'on weekends what do you do|what do you do on weekends'],
    [/^how (do|can) (i|we) get to /, "what's the way to "],
    [/^how far is it from (.+) to (.+)$/, "what's the distance from $1 to $2|how far is $2 from $1"],
    [/^is (your email address|your address|your phone number|your name) (.+)$/, 'is $2 $1'],
    [/^i'd prefer you to (send|email|show|give) (me|us) (the .+)$/, "i'd prefer you to $1 $3 to $2"],
    [/^in his place (i .+)$/, 'if i were him $1|in his shoes $1|in his position $1'],
    [/^in her place (i .+)$/, 'if i were her $1|in her shoes $1|in her position $1'],
    [/^she has (blue|brown|green|grey|gray|hazel) eyes$/, 'her eyes are $1'],
    [/^he has (blue|brown|green|grey|gray|hazel) eyes$/, 'his eyes are $1'],
    [/^she's (tall|short) and has brown hair$/, "she's a $1 brunette|she is a $1 brunette"],
    [/^it's spelt with a double ([a-z])$/, "it's spelt with a pair of $1s|it's spelled with two $1s"],
    [/^he works on 5th /, 'he works over on fifth |his workplace is on fifth '],
    [/^i feel awful$/, 'i feel terrible|i feel dreadful'],
    [/^i don't want to /, "i don't wish to "],
    [/^i'm not sure$/, "i'm unsure|i'm not certain"],
    [/^it's time (things|we|they|you) /, "it's about time $1 "],
    [/^i'm not too keen on /, "i don't really like |i'm not very keen on "],
  ],
  fr: [
    [/^j'ai les ([\p{L}]+)$/u, 'les $1 je les ai'],
    [/^il a une (petite |grande |longue )?barbe$/, 'il porte une $1barbe'],
    [/^j'habite (à .+)$/, "c'est $1 que j'habite"],
    [/^je fais du vélo le week end$/, 'je fais du vélo le samedi et le dimanche'],
    [/^il joue au (tennis|foot|football|basket|rugby|golf)$/, 'il fait du $1|le $1 il y joue'],
    [/^je sais (nager|conduire|lire|écrire|cuisiner)$/, '$1 je sais faire'],
    [/^je ne mange pas de (poisson|porc|fromage|pain)$/, "le $1 je n'en mange pas"],
    [/^je ne mange pas de viande$/, "la viande je n'en mange pas"],
    [/^je ne comprends pas ce (mot|texte|passage|message|problème)$/, 'ce $1 je ne le comprends pas'],
    [/^il fait beau( aujourd'hui| ce matin| ce soir)?$/, 'le temps est beau$1|il fait beau temps$1'],
    [
      /^vous prenez la (première|deuxième|troisième) à (gauche|droite)(.*)$/,
      'prenez la $1 à $2$3|vous prenez la $1 rue à $2$3|prenez la $1 rue à $2$3',
    ],
    [/^vous prenez la deuxième à /, 'vous prenez la seconde à '],
    [/^il y a (un .+ et une .+|une .+ et un .+)$/, 'on trouve $1'],
    [/^vous devez rester au lit/, 'vous devez garder le lit'],
    [/^je suis (le frère|la soeur|la mère|le père) de (.+)$/, "$1 de $2 c'est moi"],
    [/^il a les cheveux /, 'il a des cheveux '],
    [/^vous parlez bien (français|anglais|espagnol|allemand)$/, 'vous parlez un bon $1'],
    [
      /^tu joues de quel instrument$/,
      'de quel instrument joues tu|de quel instrument est ce que tu joues',
    ],
    [/^tu as raison$/, "c'est toi qui as raison"],
    [
      /^je préfère (le .+|la .+|les .+|l'.+) à (la .+|l'.+)$/,
      "entre $1 et $2 je préfère $1|j'aime mieux $1 que $2",
    ],
    [
      /^je préfère (le .+|la .+|les .+|l'.+) au ([\p{L}]+)$/u,
      "entre $1 et le $2 je préfère $1|j'aime mieux $1 que le $2",
    ],
    [/^je (vous|te) dois combien$/, 'combien est ce que je $1 dois|combien $1 dois je'],
    [/^il me faut des (.+)$/, "des $1 il m'en faut|il me faut des $1 moi"],
    [
      /^je pars en vacances (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/,
      'je pars $1 en vacances',
    ],
    [/^il y a trop de bruit$/, "c'est trop bruyant|ça fait trop de bruit"],
    [/^il n'y a pas d'eau chaude$/, "on n'a pas d'eau chaude"],
    [
      /^il y a (.+) dans (ma|la|cette|notre) (chambre|valise|salle|maison|voiture)$/,
      'dans $2 $3 il y a $1',
    ],
    [/^il y a (.+) jours en ([\p{L}]+)$/u, '$2 compte $1 jours|en $2 il y a $1 jours'],
    [/^je ne sais pas (conduire|nager)$/, 'je suis incapable de $1'],
    [/^c'est tout près$/, "c'est juste à côté|c'est vraiment tout près"],
    [/^quel est (ton|votre|son) (.+) préféré$/, "c'est quoi $1 $2 préféré|$1 $2 préféré c'est quoi"],
    [/^ça s'écrit comment$|^comment ça s'écrit$/, "comment écrit on ça|comment est ce qu'on écrit ça"],
    [/^combien (coûte|coûtent) (.+)$/, '$2 $1 combien|combien est ce que $2 $1'],
    [/^où (est|sont) (.+)$/, "$2 $1 où|$2 c'est où"],
    [/^qu'est ce que je vous sers$/, 'que vous sers je|je vous sers quoi'],
    [/^qu'est ce que tu dis de /, 'que penses tu de '],
    [/^qu'est ce que vous dites de /, 'que pensez vous de '],
    [/^à quoi (elle|il) ressemble$/, '$1 ressemble à quoi'],
    [/^quel est le numéro de /, 'quel est le numéro de téléphone de '],
    [/^quel est l'indicatif /, "quel est l'indicatif téléphonique "],
    [/^est ce que je suis bien au /, "c'est bien le "],
    [/^quelle est l'adresse de (.+)$/, '$1 est à quelle adresse|à quelle adresse est $1'],
    [/^vous avez besoin de /, 'auriez vous besoin de '],
    [/^vous avez besoin d'/, "auriez vous besoin d'"],
    [
      /^je n'ai pas envie de prendre d'entrée$/,
      "je n'ai pas envie de prendre une entrée|je ne veux pas d'entrée",
    ],
    [/^j'ai horreur des /, 'je ne supporte pas les '],
    [/^j'ai horreur du /, 'je ne supporte pas le '],
    [/^je réside (en |à )/, "je vis $1|j'habite $1"],
    [/^il fait (froid|chaud) vous ne trouvez pas$/, 'il fait $1 non'],
    [/^c'est (bien )?(.+) ton adresse$/, "ton adresse c'est $1$2"],
    [/^ton adresse c'est (bien )?(.+)$/, "c'est $1$2 ton adresse|est ce que ton adresse est $1$2"],
    [/^tu te couches (tard|tôt)$/, 'vous vous couchez $1'],
    [/^ça va bien merci$/, 'ça va merci'],
    [/^au revoir et à (demain|bientôt)$/, 'à $1 au revoir|au revoir on se voit $1'],
    [/^je suis d'accord$/, "d'accord"],
  ],
}

// Turn information requests into indirect questions. Only move an auxiliary
// when the subject boundary is known. Never discard a negation.
const requestLeads = [
  'can you tell me',
  'could you tell me',
  'would you tell me',
  'would you mind telling me',
  'could you let me know',
  'can you let me know',
  'would you be able to tell me',
  'do you know',
  'do you happen to know',
  'could you please tell me',
]
function* indirectEnglish(text) {
  if (text.endsWith(' please')) {
    if (!text.slice(0, -7).endsWith(' please'))
      for (const x of indirectEnglish(text.slice(0, -7)))
        if (!x.includes(' please ')) yield x + ' please'
    return
  }
  if (
    /^(?:how are you keeping|what do you make of|what can i get you|what will you have|how would you like|what are you having|how do you do|how are you$)/.test(
      text,
    )
  )
    return
  let body
  const wh = text.match(
    /^(where|when|what time|how long|how often|why|how much|how|what|which [a-z]+) (is|are|was|were|will|can|should|would|do|does) (.+)$/,
  )
  if (wh) {
    const [, word, aux, tail] = wh
    const subject = tail.match(/^(i|you|we|they|he|she|it|there) (.+)$/)
    if (subject) {
      const [, person, rest] = subject
      if (aux === 'does') return
      body = word + ' ' + person + ' ' + (aux === 'do' ? '' : aux + ' ') + rest
    } else if (
      /^(is|are|was|were)$/.test(aux) &&
      /^(?:the|your|my|our|his|her|their|this|these|those) (?:[a-z]+ ){0,3}[a-z]+$/.test(tail) &&
      !/\b(?:on|in|at|to|for|of|from|with|open|closed|free|available|ready|here|there|now|today|tomorrow|\w+ing)\b/.test(
        tail,
      ) &&
      /^(where|when|what|what time|how much)$/.test(word)
    ) {
      body = word + ' ' + tail + ' ' + aux
    }
  } else {
    const loc = text.match(
      /^(where|what|when)'s ((?:the|your|my|our|his|her|their) (?:[a-z]+ ){0,2}[a-z]+)$/,
    )
    if (loc && !/\b(?:in|for|of|on|to|from|with|here|now|there|open|today|\w+ing)\b/.test(loc[2]))
      body = loc[1] + ' ' + loc[2] + ' is'
    const exists = text.match(/^(is|are) there (.+)$/)
    if (exists) body = 'if there ' + exists[1] + ' ' + exists[2]
  }
  if (
    !body ||
    /\b(?:you tell|you know|you mean|you think|you want|you like|you feel|you prefer|you mind|you suggest|i help|you do for|you say|we do if)\b/.test(
      body,
    )
  )
    return
  for (const lead of requestLeads) {
    if (lead.startsWith('do you') && / (you|your) /.test(body)) continue
    yield lead + ' ' + body
  }
}

const frInformation = [
  'pouvez vous me dire',
  'pourriez vous me dire',
  'vous pouvez me dire',
  'vous pourriez me dire',
  'est ce que vous pouvez me dire',
  'est ce que vous pourriez me dire',
  'savez vous',
  'est ce que vous savez',
  'sauriez vous',
  'vous savez',
]
function* indirectFrench(text) {
  let body
  const wh = text.match(
    /^(où|quand|à quelle heure|comment|combien de temps|combien|dans quelle rue|à quel étage) (?:est ce que |est ce qu')?(.+)$/,
  )
  if (wh) {
    const [, word, tail] = wh
    if (
      /^(?:je |j'|il |elle |on |nous |ils |elles |le |la |les |l'|ce |cette |ces |ça |se trouve |se trouvent |est |sont |ouvre |ferme |arrive |part |coûte |coûtent |dure |commence |commencent )/.test(
        tail,
      ) &&
      !/\b(?:vous|tu|toi|te|ton|ta|tes|peut on|dois je|devons nous|est il|est elle|sont ils|sont elles)\b/.test(
        tail,
      )
    )
      body = word + ' ' + tail
  } else if (/^(?:quel est le|quelle est la|quels sont les|quelles sont les) /.test(text)) body = text
  else if (/^(?:est ce qu'il y a|il y a) /.test(text))
    body = text.replace(/^(?:est ce qu'il y a|il y a) /, "s'il y a ")
  else if (/^qu'est ce que (?:je |nous |on |ça )/.test(text))
    body = text.replace(/^qu'est ce que /, 'ce que ')
  if (!body || / (?:combien de|tous les combien|non$|t'|te |vous sers|ça va$)/.test(body)) return
  for (const lead of frInformation) yield lead + ' ' + body
}

const englishIng = {
  give: 'giving',
  make: 'making',
  take: 'taking',
  come: 'coming',
  write: 'writing',
  use: 'using',
  leave: 'leaving',
  close: 'closing',
  repeat: 'repeating',
  send: 'sending',
  call: 'calling',
  wait: 'waiting',
  pass: 'passing',
  help: 'helping',
  show: 'showing',
  tell: 'telling',
  check: 'checking',
  lend: 'lending',
  sign: 'signing',
  speak: 'speaking',
  read: 'reading',
  bring: 'bringing',
  open: 'opening',
  spell: 'spelling',
  email: 'emailing',
  find: 'finding',
  say: 'saying',
  print: 'printing',
  explain: 'explaining',
  turn: 'turning',
  hold: 'holding',
  recommend: 'recommending',
  put: 'putting',
  get: 'getting',
  move: 'moving',
  book: 'booking',
  pick: 'picking',
  confirm: 'confirming',
  ask: 'asking',
  drive: 'driving',
  meet: 'meeting',
  go: 'going',
  visit: 'visiting',
  stop: 'stopping',
  stay: 'staying',
  join: 'joining',
  look: 'looking',
  have: 'having',
  try: 'trying',
  pay: 'paying',
  sit: 'sitting',
  borrow: 'borrowing',
  change: 'changing',
  park: 'parking',
  see: 'seeing',
  order: 'ordering',
  reserve: 'reserving',
  buy: 'buying',
  play: 'playing',
  eat: 'eating',
  drink: 'drinking',
  walk: 'walking',
}
const englishBare = Object.fromEntries(Object.entries(englishIng).map(([k, v]) => [v, k]))
function* serviceFrames(mode, text, cue) {
  if (mode === 0) {
    const request = text.match(/^(?:can you|could you|would you mind) ([a-z]+)( .*)?$/)
    if (request && /(?:pouvez|pourriez|peux|pourrais|dérangerait|voudriez|voulez)/.test(cue)) {
      const verb = text.startsWith('would you mind') ? englishBare[request[1]] : request[1]
      const ing = englishIng[verb]
      if (
        ing &&
        !/^(?:can|could) you (?:speak (?:french|english|german|spanish)|tell the difference|do that on your own)/.test(
          text,
        ) &&
        !/\b(?:not|please please)\b/.test(text)
      ) {
        const obj = request[2] || ''
        const action = verb + obj
        for (const lead of [
          'could you',
          'would you',
          'can you',
          'would it be possible to',
          'could i ask you to',
          'may i ask you to',
          'could i get you to',
          'would you be willing to',
          'would it be possible for you to',
          'would you be able to',
          'do you think you could',
          'could you possibly',
          'would you be so kind as to',
        ])
          yield lead + ' ' + action
        for (const lead of ['would you mind', 'do you mind']) yield lead + ' ' + ing + obj
      }
    }
    const permission = text.match(/^(?:can|could|may) i ([a-z]+)( .*)?$/)
    if (
      permission &&
      !/^(can|could|may) i (help|get you|give you|show you|have|drink alcohol)/.test(text) &&
      englishIng[permission[1]] &&
      /(?:je peux|je pourrais|puis je)/.test(cue)
    ) {
      const [, verb, obj = ''] = permission
      for (const lead of [
        'would it be all right for me to',
        'would it be alright for me to',
        'would it be possible to',
        'would it be okay for me to',
        'is it possible for me to',
        'would i be able to',
        'do you think i could',
        'is it okay if i',
        'is it all right if i',
        'do you mind if i',
        'would it be possible for me to',
        'would you mind if i were to',
      ])
        yield lead + ' ' + verb + obj
    }
    const invite = text.match(/^(?:would you like to|do you want to) ([a-z]+)( .*)?$/)
    if (
      invite &&
      englishIng[invite[1]] &&
      !/^(?:drive|pay|order|stop|leave|give|take|put|speak|have)$/.test(invite[1])
    ) {
      const [, verb, obj = ''] = invite
      for (const lead of [
        'would you fancy',
        'do you fancy',
        'do you feel like',
        'would you feel like',
        'would you be interested in',
        'would you be up for',
      ])
        yield lead + ' ' + englishIng[verb] + obj
    }
  } else {
    const ask = text.match(
      /^(?:(?:est ce que )?vous (?:pouvez|pourriez)|(?:pourriez|pouvez) vous) (.+)$/,
    )
    if (ask && /^(?:can|could|would) you /.test(cue)) {
      const action = ask[1]
      const inf = (/^[aeiouéèêà]/.test(action) ? "d'" : 'de ') + action
      for (const lead of [
        'serait il possible',
        'est ce que ce serait possible',
        'est ce que ça vous dérangerait',
        'cela vous dérangerait il',
        'ça vous dérangerait',
        'auriez vous la gentillesse',
        'pourrais je vous demander',
        'est ce que je pourrais vous demander',
        'vous serait il possible',
        'serait il possible pour vous',
        'puis je vous demander',
      ])
        yield lead + ' ' + inf
    }
    const permission = text.match(/^(?:est ce que je peux|est ce que je pourrais|je peux|puis je) (.+)$/)
    if (
      permission &&
      !/boire de l'alcool/.test(text) &&
      /^(?:can|could|may) i /.test(cue) &&
      !/^vous (?:renseigner|aider)/.test(permission[1])
    ) {
      const action = permission[1]
      const inf = (/^[aeiouéèêà]/.test(action) ? "d'" : 'de ') + action
      for (const lead of [
        'serait il possible',
        'est ce que ce serait possible',
        'est il possible',
        'est ce possible',
        'me serait il possible',
        'est ce qu’il me serait possible',
        'serait il possible pour moi',
      ])
        yield norm(lead) + ' ' + inf
      for (const lead of [
        'pourrais je',
        'je pourrais',
        'est ce que je pourrais',
        'est ce que je peux',
        'puis je',
      ])
        yield lead + ' ' + action
    }
  }
}

function* sentenceVariants(mode, cue, ref) {
  const turns = ref.split(' — '),
    sources = cue.split(' — ')
  if (
    (mode !== 0 && mode !== 2) ||
    ref.length > 1200 ||
    turns.length !== sources.length ||
    turns.length > 6
  )
    return
  for (let i = 0; i < turns.length; i++) {
    const t = turns[i],
      s = sources[i],
      text = norm(t),
      source = norm(s)
    const question = t.includes('?') && !/[.?!]\s+\p{L}/u.test(t)
    const before = turns.slice(0, i).map(norm),
      after = turns.slice(i + 1).map(norm)
    const emit = (x) => [...before, x, ...after].join(' — ')
    if (/\d|mètre|kilo|metre|cent |centim|o'clock|days in |département|arrives at /.test(text))
      for (const alt of measuredForms(text, mode === 2)) yield emit(alt)
    for (const phrasing of (mode === 2 ? frenchTopicForms : englishTopicForms)(text, question, source))
      yield emit(phrasing)
    if (mode === 0 && !question) for (const x of calendarPhrases(text)) yield emit(x)
    for (const [pattern, changes] of frameSets[mode / 2]) {
      if (!pattern.test(text)) continue
      for (const form of changes.split('|')) {
        const alt = text.replace(pattern, form)
        if (
          alt !== text &&
          !/ (?:que [aeioué]|de (?:le (?!(?:rater|manquer|voir|faire|dire|prendre|lire|vendre|retrouver|chercher|trouver)(?: |$))|les |[aeioué])|de de |to to |you you |in in )/.test(
            alt,
          )
        )
          yield emit(norm(alt))
      }
    }
    if (!question && !t.includes('?')) {
      for (const alt of statementForms(mode, text, source)) yield emit(alt)
    }
    if (question) {
      for (const alt of mode === 2 ? indirectFrench(text) : indirectEnglish(text)) yield emit(alt)
      for (const alt of serviceFrames(mode, text, source)) yield emit(alt)
    }
  }
}
// Preserve tense and polarity. Ambiguous contractions ('d, 's) are handled
// only where the existing grammar engine can disambiguate them.
function phraseDialectKey(x) {
  return x
    .replace(
      /\b(i'm|we're|they're|you're|don't|doesn't|didn't|can't|couldn't|wouldn't|shouldn't|won't|isn't|aren't|haven't|hasn't|hadn't|mustn't|i've|we've|they've|you've|i'll|we'll|you'll|they'll)\b/g,
      (w) => frameContractions[w],
    )
    .replace(/\ban apartment\b/g, 'a flat')
    .replace(/\b(the|my|your|our) apartment\b/g, '$1 flat')
}
const frameContractions = {
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
  "mustn't": 'must not',
  "i'm": 'i am',
  "we're": 'we are',
  "they're": 'they are',
  "you're": 'you are',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "wouldn't": 'would not',
  "shouldn't": 'should not',
  "won't": 'will not',
  "isn't": 'is not',
  "aren't": 'are not',
  "i've": 'i have',
  "we've": 'we have',
  "they've": 'they have',
  "you've": 'you have',
  "i'll": 'i will',
  "we'll": 'we will',
  "you'll": 'you will',
  "they'll": 'they will',
}
function sentenceFrameMatch(q, ref, value) {
  const answer = norm(value),
    key = phraseDialectKey(answer)
  for (const alt of sentenceVariants(q.m, q.prompt || '', ref))
    if (alt === answer || (q.m === 0 && phraseDialectKey(alt) === key)) return true
  return false
}

// Apply only one local paraphrase, with the surrounding sentence unchanged.
const localPhrases = {
  en: [
    [/\b(i|we) have (a [a-z]+) and (two [a-z]+s)$/, '$1 have $3 and $2'],
    [/^i'm a colleague of ([a-z]+)'s$/, "i work with $1|i'm one of $1's colleagues"],
    [/^i don't speak (french|english|german|italian|spanish)$/, "$1 is a language i don't speak"],
    [/\bspeak a little (french|english|german|italian|spanish)\b/, 'speak some $1'],
    [/\bbig stores\b/, 'large stores|large shops|big shops'],
    [/^i think so$/, "i think that's right"],
    [/^we leave for work /, 'we head to work |we set off for work '],
    [/^i'm not going out because /, "i'm staying in because "],
    [/\btake the train\b/, 'travel by train|go by train'],
    [/^we used to live in the countryside$/, 'we lived in the country|we lived in the countryside'],
    [/\breally sorry about /, 'so sorry about |so sorry to hear about '],
    [/^i can't believe it$/, 'i can hardly believe it|i can scarcely believe it'],
    [/^i was late because of (the .+)$/, '$1 made me late'],
    [/\bpick (them|him|her|us|me) up from /, 'collect $1 from '],
    [
      /^i have a friend who lives in /,
      "i have a friend who is living in |i've got a friend living in |a friend of mine lives in ",
    ],
    [/\bcalled (the [a-z]+) back/, 'phoned $1 back|rang $1 back|called back $1'],
    [
      /\bthey'd let the (room|flat|apartment|house)\b/,
      "they had let the $1|they'd rented out the $1|they had rented out the $1",
    ],
    [/\bhave the work finished /, 'have the work done |get the work finished |get the work done '],
    [/\bthe way we were treated$/, 'the treatment we received'],
    [/\b(need|have) to buy (a |some |the )/, '$1 to get $2'],
    [/\b(need|have) to finish before /, '$1 to be finished before '],
    [
      /^(the [a-z]+) will be (sent|delivered|closed|published|announced|released|available|ready|open) tomorrow$/,
      '$1 is going to be $2 tomorrow|tomorrow $1 is going to be $2|tomorrow $1 will be $2',
    ],
    [/\bas a result /, 'for that reason |consequently |therefore '],
    [/\bthe talks came to nothing\b/, 'the talks achieved nothing|the talks went nowhere'],
    [/\ba competitive exam\b/, 'a competitive examination'],
    [/\bthe competitive exam\b/, 'the competitive examination'],
    [/\bdreamed about\b/, 'dreamt of|dreamed of|dreamt about'],
    [/\bfor a bit$/, 'for a little while|a little'],
    [/\bany documentation about /, 'any documents about |any documentation on '],
    [/\ba map that shows /, 'a map that indicates |a map showing '],
    [/\bwe have to come in on /, 'we have to come into work on '],
    [/\bi usually go /, 'i normally go |i generally go '],
    [/\bwhen i go out$/, 'when i leave'],
    [/\ba lasting impact on /, 'a lasting effect on '],
    [/\bhe (had|has) finished his /, 'he $1 completed his '],
    [/\btime was short\b/, 'time was tight'],
    [/\bthe back of the (room|hall|building|theatre)\b/, 'the rear of the $1'],
    [
      /\bhas (already )?been (cancelled|postponed) because of /,
      'has $1been $2 owing to |has $1been $2 due to ',
    ],
    [/\bby the time (we|they) arrived\b/, 'by the time $1 got there'],
    [/^it seems to me that /, 'it appears to me that |my impression is that '],
    [/^i'm inclined to /, "i tend to |i'm rather inclined to "],
    [/^i'd be inclined to /, "i would tend to |i'd tend to "],
    [
      /\bto thank you for helping me/,
      'to express my thanks to you for helping me|to thank you for your help',
    ],
    [/\bto make a call\b/, 'to make a phone call|to make a telephone call'],
    [/\bto join your team\b/, 'to become a member of your team|to be part of your team'],
    [/\bthe train times for /, 'the train timetable for |the train schedule for '],
    [/\bthe finishing touches to /, 'the finishing touches on '],
    [/\bafter the cuts$/, 'after the cutbacks'],
    [/\ba little more time\b/, 'a bit more time'],
    [/\bshift the focus of (the [a-z]+) a little\b/, 'shift the focus of $1 slightly'],
    [/\bno matter what\b/, 'regardless of what'],
    [/\byou'll see she has /, "you'll find she has |you'll see she's got "],
    [/\bwhy bother /, 'what’s the point of '],
    [/\bcut (the [a-z]+) short$/, 'bring $1 to an early end'],
    [/\bwould like to know /, 'would like to find out '],
    [/\bto think it over\b/, 'to think it through|to give it some thought'],
    [/\bthere's little agreement\b/, "there's not much agreement"],
    [/\bgo to bed (early|late)\b/, 'get to bed $1'],
    [/\bplenty of water\b/, 'lots of water|a lot of water'],
    [/\bthe easiest (way|thing)\b/, 'the simplest $1'],
    [/\bthe day after tomorrow\b/, 'in two days’ time'],
    [/\bmy (son|daughter|brother|sister) is (\w+) years old$/, "my $1's $2 years old"],
    [/\b(today|tomorrow)'s (monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/, '$1 is $2'],
    [/\ba drink first\b/, 'an aperitif|a drink before dinner'],
    [/\bwhat (are|were) the opening hours/, 'what $1 your opening hours'],
    [/\bthe second turning on the /, 'the second street on the |the second road on the '],
    [/\bthe first street on the /, 'the first street to the |the first '],
    [/\bvacate the room\b/, 'leave the room|check out of the room'],
    [/\ba table outside\b/, 'a table outdoors'],
    [/\bany other models\b/, 'any other styles'],
    [/\bfeel like having /, 'fancy '],
    [/\bmy husband's name is /, "my husband is called |my husband's called "],
    [/\bmy wife's name is /, "my wife is called |my wife's called "],
    [/\bthe summer holidays (start|begin) /, 'the summer vacations $1 |the summer vacation starts '],
    [/\bdoesn't want to /, 'does not wish to '],
    [/\bmeet (him|her|them|us) at the /, 'meet up with $1 at the '],
    [/\bhow long will it take to get to /, 'how long will it take to reach '],
    [/\ba strange noise\b/, 'an odd noise|a weird noise'],
    [/\bthe day before yesterday\b/, 'two days ago'],
    [/\bany other medication\b/, 'any other medicine|any other medicines'],
    [/\bthree times a week\b/, 'three times per week'],
    [/\bturn (left|right) at /, 'take a $1 at '],
    [/\bto speak to /, 'to talk to |to speak with '],
    [/\bto talk to /, 'to speak with |to speak to '],
    [/\bto call (him|her|them|you|me) back\b/, 'to ring $1 back|to phone $1 back'],
    [/\bsend me (the [a-z]+) by email\b/, 'email me $1|email $1 to me'],
    [/\bthe next size up\b/, 'a size larger|a size bigger'],
    [/\bdo you have (this|that) in /, 'have you got $1 in '],
    [/\bi'm getting (pears|apples|oranges)\b/, "i'm buying $1|i'll have $1"],
    [/\bare you buying (pears|apples|oranges)\b/, 'are you getting $1'],
    [/\bwhat time do you close for lunch/, 'what time do you close for your lunch break'],
  ],
  fr: [
    [/\bmais peu de /, 'mais pas beaucoup de '],
    [/\bparler avec (ma famille|mes parents|mes amis)\b/, 'parler à $1'],
    [/\bje suis végétarien$/, 'je suis végé'],
    [/\bce soir je croise /, 'dans la soirée je croise '],
    [/\bj'ai de la fièvre\b/, 'je fais de la fièvre'],
    [/\bprendre l'autoroute\b/, "emprunter l'autoroute"],
    [/\bune drôle de (chose|histoire)\b/, 'une $1 bizarre'],
    [/\bun drôle de (goût|bruit)\b/, 'un $1 bizarre'],
    [/\bcette (chaise|table|valise) (.+) avec des roulettes$/, 'cette $1 $2 avec des roues'],
    [/\bavec des roulettes$/, 'avec des roues'],
    [/\blundi de la semaine prochaine\b/, 'lundi prochain'],
    [/\b(mardi|mercredi|jeudi|vendredi|samedi|dimanche) de la semaine prochaine\b/, '$1 prochain'],
    [/\b(ton|votre|mon) e mail\b/, '$1 courriel'],
    [/\bun bruit bizarre\b/, 'un drôle de bruit'],
    [/\bdes problèmes de santé\b/, 'des soucis de santé'],
    [/\bimmédiatement$/, 'tout de suite|sur le champ'],
    [/\bles choses évoluent\b/, 'les choses changent'],
    [/\btout à fait possible\b/, 'parfaitement possible|complètement possible'],
    [/\bil importe de /, 'il est important de '],
    [/\bil importe d'/, "il est important d'"],
    [/\bje ne suis pas sûr que /, 'je ne suis pas certain que '],
    [/\bje ne suis pas sûre que /, 'je ne suis pas certaine que '],
    [/\bje souhaiterais simplement /, "j'aimerais simplement |je voudrais simplement "],
    [/\bj'aimerais mieux que /, 'je préférerais que |je préfèrerais que '],
    [/\bparler à un médecin\b/, 'discuter avec un médecin'],
    [
      /\bje suis (à|au) (paris|lyon|marseille|bordeaux) pour une semaine$/,
      'je suis $1 $2 pour sept jours',
    ],
    [/\bmes parents sont à /, 'mes parents ils sont à '],
  ],
}

// Equivalent discourse markers and collocations. Do not use general synonym
// substitution outside the phrases listed here (e.g. hard to hear vs hard work).
const discourseFrames = {
  en: [
    [/^(he|she)'s a teacher in /, "$1's teaching in |$1 teaches in "],
    [
      /^(my|his|her|our) (brother|sister|father|mother|son|daughter) has (blue|green|brown|grey|gray|hazel) eyes$/,
      "$1 $2's eyes are $3",
    ],
    [/^i live in ([a-z]+)$/, '$1 is where i live'],
    [/^(she|he) studies (.+) in ([a-z]+)$/, "$1's a student of $2 in $3"],
    [/^(he|she) plays (tennis|football|basketball|golf|rugby)$/, '$2 is a sport $1 plays'],
    [/^we buy (.+) at the (bakery|supermarket|market)$/, 'we get $1 at the $2'],
    [/^i'm finishing my /, "i'm finishing up my |i'm finishing off my "],
    [/^(he|she)'s (tall|short) and has /, "$1's $2 and has got "],
    [
      /^my mother in law is my husband's mother$/,
      "my husband's mother is my mother in law|my husband's mum is my mother in law",
    ],
    [/^we're from the united kingdom$/, "we're from the uk"],
    [/^i'm putting on a (coat|jacket)$/, "i'm getting into a $1"],
    [/^i need a (doctor|dentist)$/, 'i need to see a $1'],
    [
      /^we're reading your message$/,
      "we're going through your message|we're reading the message you sent",
    ],
    [/^i'm a friend of ([a-z]+)'s$/, "i'm $1's friend"],
    [
      /^my (son|daughter|brother|sister) is (six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen)$/,
      "my $1's $2",
    ],
    [/^(she|he)'s not very old$/, "$1's not particularly old"],
    [/^i think so$/, 'i think so yes|yes i think so'],
    [/^i need some ([a-z]+s)$/, 'i need $1'],
    [/^it's my treat$/, 'my treat'],
    [/^i prefer sleeping in a hotel$/, "i'd rather sleep at a hotel|i prefer sleeping at a hotel"],
    [/^(.+) at (midnight|noon)$/, 'at $2 $1'],
    [/^it's too (hot|cold) in here$/, "it's too $1 here"],
    [/^you (.+) didn't you$/, 'you $1 right|you $1 correct'],
    [
      /^you arrived yesterday didn't you$/,
      "you got here yesterday didn't you|didn't you arrive yesterday",
    ],
    [
      /^i'm fine thanks what about you$/,
      "fine thanks how about you|i'm fine thanks how about you|fine thanks what about you",
    ],
    [/^we have to pick (him|her|them) up from /, 'we must collect $1 from |we need to collect $1 from '],
    [/^we're visiting a flat /, "we're going to see a flat |we're going to see an apartment "],
    [/^if you won the lottery /, 'if you were to win the lottery '],
    [/each other often$/, 'each other a lot'],
    [
      /^you told me you'd finished$/,
      "you told me you were done|you said to me that you had finished|you told me you'd finished up",
    ],
    [/so things improve$/, 'so that things improve|to make things better'],
    [/^i doubt it's /, "i doubt that it's "],
    [/my phone battery/, "my phone's battery"],
    [
      /^i laughed so hard i cried$/,
      'i laughed until i cried|i laughed till i cried|i laughed so hard that i cried|i laughed so much i cried|i laughed so much that i cried',
    ],
    [/we'd barely started /, "we'd hardly begun |we had barely begun "],
    [/^we can carry on /, 'we can keep going |we can continue '],
    [/your point of view/, 'your perspective'],
    [/^i'd checked (.+) though$/, "however i'd checked $1"],
    [/^i haven't seen (.+) for (.+) weeks$/, "i haven't seen $1 in $2 weeks"],
    [/^we're having (.+) repainted$/, "we're getting $1 repainted"],
    [/^she had her hair cut /, 'she got her hair cut '],
    [/^they phoned each other /, 'they called each other |they rang each other '],
    [
      /^i haven't seen (you|him|her|them) in ages$/,
      "i haven't seen $1 for ages|it's been ages since i saw $1",
    ],
    [/^i'd like to take the train$/, 'i want to travel by train'],
    [/^we're the owners$/, "we're the ones who own it"],
    [/^i already have to (.+)$/, 'i have to $1 already'],
    [/^we'd rather /, 'we would prefer to '],
    [/^if i had (.+) i would have (.+)$/, 'i would have $2 if i had $1'],
    [/^i'd prefer (?!to |you |him |her |them |it if )(.+)$/, "i'd rather have $1"],
    [/^i'd (like|prefer) you to (.+)$/, 'i would $1 you to $2'],
    [/^i can't help (.+)ing$/, 'i cannot help $1ing'],
    [/^i really think (.+)$/, 'i really do think $1'],
    [/^when the work is finished /, 'once the work is finished '],
    [/^it is not that /, "it's not that "],
    [/^i'm not (.+) because /, 'i am not $1 because '],
    [/^they haven't (.+) for months$/, 'they have not $1 for months'],
    [/^i had to (.+)$/, 'i was obliged to $1'],
    [/^i've got to (.+)$/, 'i have to $1|i need to $1'],
    [/^i'd like to (.+)$/, 'i would like to $1'],
    [/^i'd like (a|an|some) (.+)$/, 'i would like $1 $2'],
    [/^we have to (.+)$/, 'we need to $1|we must $1'],
    [/^we need to (.+)$/, 'we have to $1|we must $1'],
    [/^we can (.+)$/, 'we are able to $1'],
    [/^i can't (?!wait |believe |stand |help |bear )(.+)$/, "i'm not able to $1|i am unable to $1"],
    [/^i don't know (whether|if) /, "i'm not sure $1 |i am not sure $1 "],
    [/^i want to (?!know )(.+)$/, "i'd like to $1|i would like to $1"],
    [
      /^i'm going to (buy|book|call|see|order|go|try|send|visit|ask|take|have|meet|start|make|look|choose) /,
      "i am going to $1 |i plan to $1 |i'm planning to $1 ",
    ],
    [/^i intend to /, 'i plan to '],

    [
      /^if i've understood correctly /,
      "if i understand correctly |if i understood correctly |if i've got it right |if i have understood correctly |if i have understood this correctly ",
    ],
    [
      /^if i'm following you /,
      "if i understand you |if i've understood you correctly |if i follow you correctly ",
    ],
    [/\bnear the office\b/, 'by the office|close to the office'],
    [
      /\bsee the manager and explain the problem\b/,
      'see the boss and explain the problem|see the boss and explain the issue|see the manager and explain the issue',
    ],
    [/^given that /, 'since |as |considering that |in view of the fact that '],
    [/^while i understand /, 'although i understand |even though i understand |much as i understand '],
    [
      /^they had many /,
      'they had lots of |they had numerous |they had a large number of |they had a lot of ',
    ],
    [/\bthat was when /, 'that was the point at which |that was the moment when '],
    [/\ba voice rose from /, 'a voice was raised from '],
    [/\bfell silent\b/, 'became silent|went quiet'],
    [/\bchildren were born\b/, 'babies were born'],
    [/\bfled the (village|city|country)\b/, 'escaped from the $1'],
    [
      /^let's remember that /,
      "let's not forget that |we should remember that |we must remember that |let us remember that |let us not forget that ",
    ],
    [/\bwritten long after /, 'written well after '],
    [/\bnever told (him|her|his|them|me|us) /, "didn't ever tell $1 |did not ever tell $1 "],
    [/\bdeclared that /, 'announced that |stated that '],
    [/\bwould return before /, 'would go back before '],
    [
      /^whatever the season /,
      'no matter the season |whatever season it is |no matter what season it is |regardless of the season ',
    ],
    [/\bmy old boss\b/, 'my former boss|my old manager|my former manager'],
    [/\bsteps off the train\b/, 'gets off the train'],
    [/\ba beautiful (landscape|view|painting|sunset)\b/, 'a stunning $1|a magnificent $1'],
    [/\bthe cycle path\b/, 'the bike path'],
    [/\bthe work is finished\b/, 'the work is done|the work is complete|the work has been completed'],
    [/\blocal products\b/, 'local goods'],
    [/\bthe debate is necessary\b/, 'the debate is needed'],
    [/\bcaution is called for\b/, 'caution is needed|we need to be cautious'],
    [/\bby outsourcing /, 'by contracting out '],
    [/\bgetting out of the habit of /, 'losing the habit of '],
    [/\ban error corrected\b/, 'an error fixed|a mistake corrected|a mistake fixed'],
    [/\bno proof that /, 'no evidence that '],
    [/\bthat company is /, 'that firm is '],
    [/\bearn more money\b/, 'make more money'],
    [/\bin the autumn\b/, 'in the fall|in autumn|in fall'],
    [/\bi haven't resigned yet$/, "i haven't handed in my resignation yet"],
    [
      /^as you're (?:well|no doubt) aware /,
      'as you are well aware |as you know very well |as you no doubt know |as you are no doubt aware |as you well know ',
    ],
    [/\btimes are hard\b/, 'times are difficult|times are challenging|times are tough'],
    [/^that's all i needed$/, "just what i needed|that's just what i needed|that was all i needed"],
    [/\bi have my doubts\b/, 'i do have my doubts'],
    [/\btastes funny\b/, 'tastes odd|tastes strange'],
    [/\bwore himself out\b/, 'exhausted himself'],
    [/\bshould have ended\b/, 'should have finished'],
    [
      /\bhard to (hear|understand|follow|see|read|explain|believe|tell)\b/,
      'difficult to $1|challenging to $1',
    ],
    [/\bthe set is magnificent\b/, 'the set is spectacular'],
    [/\bin one sentence\b/, 'in a single sentence'],
    [/\bthe author points out that /, 'the writer points out that |the author stresses that '],
    [/\blarge cities\b/, 'big cities'],
    [
      /^i intend to (.+) as soon as possible$/,
      'i intend to $1 as soon as i can|i intend to $1 as quickly as possible|i plan to $1 as soon as i can',
    ],
    [/\ba bargain\b/, 'a great deal|a really good deal'],
    [/\bthe figures are inflated\b/, 'the figures are exaggerated|the figures are overstated'],
    [/\bwhat could you make out\b/, 'what could you discern|what could you see'],
    [/\bone author\b/, 'one writer'],
    [/\bmerely a /, 'just a |only a '],
    [/\ba change of pace\b/, 'a change of tempo'],
    [/\bwithout crediting the author\b/, 'without naming the author'],
    [/\bthe change in hours\b/, 'the shift in hours|the change in working hours'],
    [/\banother option\b/, 'an alternative'],
    [/\bwe'd first have to /, "first we'd have to |we would first have to |we'd have to first "],
    [/\brely on the figures\b/, 'trust the figures'],
    [/\bwe first need to /, 'we first have to |first we need to |we need first to '],
    [/\bit isn't enough$/, "it isn't sufficient|it's not sufficient"],
    [/\bthe same wording\b/, 'the same phrasing'],
    [
      /\bat the start of each /,
      'at the start of every |at the beginning of each |at the beginning of every ',
    ],
    [/\bof our time$/, 'of our age'],
    [/\breal action\b/, 'genuine action|concrete action'],
    [/\bdid you really expect /, 'did you genuinely expect '],
    [/\bbeat around the bush\b/, 'beat about the bush'],
    [
      /^i'll turn now to /,
      "i'll now turn to |i'll move on to |i'll now move on to |i will now turn to |let me now turn to ",
    ],
    [/\bthe preliminary results\b/, 'the initial results'],
    [/^before i turn to /, 'before i move on to |before turning to |before moving on to '],
    [/^i'll consider the /, "i'll examine the |i'll look at the "],
    [/\bthe limitations of /, 'the limits of '],
    [
      /^to put it another way /,
      'in other words |to put it differently |put another way |to say it another way |to rephrase that ',
    ],
    [/\ba chance to respond\b/, 'an opportunity to respond|a chance to reply'],
    [
      /^i couldn't care less about /,
      "i could not care less about |i don't care in the slightest about |i do not care in the slightest about ",
    ],
    [/\btheir problems\b/, 'their issues'],
    [/^forget it /, "never mind |don't bother "],
    [/^what's it called in /, "what's it known as in |what do you call it in "],
    [/\band yet we /, 'but we |yet we '],
    [/^should the ([a-z]+) change /, 'if the $1 were to change |if the $1 should change '],
    [/\btravel by day\b/, 'travel during the day|travel in the daytime'],
    [
      /^provided (the|you|he|she|we|they) /,
      'provided that $1 |as long as $1 |providing $1 |on condition that $1 ',
    ],
    [/\beven a little\b/, 'even slightly'],
    [/^whether you like it or not /, 'like it or not |whether or not you like it '],
    [/^i'm afraid so$/, "i'm afraid that's the case"],
    [/\brealised their mistake\b/, 'saw their mistake|realized their mistake'],
    [
      /^whatever their reasons for /,
      'regardless of their reasons for |no matter what their reasons for ',
    ],
    [/\bseemed endless\b/, 'felt endless|seemed never ending'],
    [/^what matters is /, "what counts is |the important thing is |what's important is "],
    [
      /\bno basis for claiming that /,
      'no basis for asserting that |no grounds for claiming that |no grounds for asserting that ',
    ],
    [/\bcame into force\b/, 'took effect|came into effect'],
    [/\bthe gap has widened\b/, 'the gap has grown'],
    [/\bkeeps widening\b/, 'keeps growing|continues to widen'],
    [/\bwas returned to its owners\b/, 'was restored to its owners'],
    [/\bmuch more will be /, 'a lot more will be '],
    [/\bwill be written about /, 'will be written on '],
  ],
  fr: [
    [/^ça va bien merci et (toi|vous)$/, 'ça va merci et $1'],
    [/^j'ai besoin d'un (médecin|dentiste)$/, "j'ai besoin de voir un $1"],
    [/^c'est bon j'ai acheté /, "ça y est j'ai acheté "],
    [/^ça s'écrit avec deux ([a-z])$/, "ça s'écrit avec un double $1"],
    [/^je préfère dormir à l'hôtel$/, "je préfère loger à l'hôtel"],
    [
      /^il fait trop (chaud|froid) ici$/,
      'ici il fait trop $1|il fait trop $1 par ici|il fait trop $1 là',
    ],
    [/^c'est tout près$/, "c'est très près"],
    [/^je veux aller à /, 'je veux me rendre à '],
    [
      /^je préfère le (train|bus|métro) au (train|bus|métro)$/,
      'je préfère prendre le $1 plutôt que le $2',
    ],
    [/^j'organise une soirée$/, 'je donne une soirée'],
    [/^je vais lui téléphoner/, 'je compte lui téléphoner'],
    [/^c'est où cette /, 'elle est où cette '],
    [/^tu as la pêche/, 'tu as la forme'],
    [/^il coûte les yeux de la tête ce ([a-z]+) /, 'ce $1 coûte les yeux de la tête '],
    [/^il a les cheveux châtains$/, 'il est châtain'],
    [/^je suis à (.+) pour une semaine$/, 'je reste à $1 pour une semaine'],
    [/^vous restez combien de temps à (.+)$/, 'vous restez à $1 combien de temps'],
    [/^je vois ([a-z]+) (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/, 'je vois $1 ce $2'],
    [/^je vais prendre le (train|bus) de /, 'je prends le $1 de '],
    [/^ça prend combien de temps pour aller /, "ça prend combien de temps d'aller "],
    [/^je suis du (sud|nord) de /, 'je suis originaire du $1 de '],
    [/^il faut (.+) avant quelle heure$/, 'avant quelle heure faut il $1'],
    [/une bouteille de blanc du pays/, 'une bouteille de vin blanc du pays'],
    [/^je ne sais pas quoi /, 'je ne sais que '],
    [/^j'ai envie de prendre /, 'je prendrais bien '],
    [/^je n'ai pas envie de prendre d'entrée$/, "je n'ai pas envie d'une entrée"],
    [/^tu vas dans quel ([a-z]+)$/, 'dans quel $1 vas tu|dans quel $1 est ce que tu vas'],
    [/^il me faut des lunettes de /, 'il me faut une paire de lunettes de '],
    [
      /^à mon avis /,
      'à mon sens |selon moi |de mon point de vue |pour moi |pour ma part |personnellement je pense que ',
    ],
    [/^j'ai l'impression (que |qu')/, "il me semble $1|j'ai le sentiment $1"],
    [
      /^je pense (que |qu')/,
      "je crois $1|je trouve $1|j'ai l'impression $1|j'ai le sentiment $1|il me semble $1",
    ],
    [/^je crois (que |qu')/, "je pense $1|il me semble $1|j'ai l'impression $1"],
    [/^en revanche /, "par contre |à l'inverse "],
    [/^pourtant /, 'cependant |néanmoins |malgré cela |malgré tout '],
    [/^cependant /, 'néanmoins |toutefois '],
    [/^par conséquent /, "en conséquence |de ce fait |donc |c'est pourquoi "],
    [/^de plus /, 'en outre |qui plus est |par ailleurs '],
    [/^autrement dit /, "en d'autres termes |pour le dire autrement |en d'autres mots "],
    [/^en d'autres termes /, 'autrement dit |pour le dire autrement '],
    [/^en ce qui concerne /, "pour ce qui concerne |s'agissant de "],
    [/^il est nécessaire (de |d')/, 'il est indispensable $1|il est essentiel $1'],
    [/^il est important (de |d')/, 'il importe $1|il est essentiel $1|il est important $1'],
    [/^à condition (que |qu')/, 'pourvu $1'],
    [/\bà plusieurs reprises\b/, 'plusieurs fois'],
    [/\bà l'heure actuelle\b/, 'actuellement|en ce moment'],
    [/\bà titre d'exemple\b/, 'par exemple'],
    [/\bde temps en temps\b/, 'de temps à autre|parfois|quelquefois'],
    [/\bde temps à autre\b/, 'de temps en temps|parfois'],
    [/\ble plus tôt possible\b/, 'dès que possible'],
    [/\ble week end$/, 'en fin de semaine'],
    [/\bdeux fois par (jour|semaine|mois|an)$/, 'deux fois chaque $1'],
  ],
}

// Statements and requests have different permissible moods. Use the English
// cue to distinguish a present intention from a prediction or a past wish.
function* statementForms(mode, text, cue) {
  if (mode === 2) {
    const want = text.match(
      /^(?:je voudrais|je souhaiterais|j'aimerais) (?!mieux |que |qu'|bien |vraiment |pouvoir )(.+)$/,
    )
    if (want && !/^te remercier/.test(want[1]) && /^(?:i'd|i would) like /.test(cue)) {
      const body = want[1]
      for (const start of [
        'je désirerais',
        "j'aimerais bien",
        "j'aimerais beaucoup",
        "ce que je voudrais c'est",
        "ce que j'aimerais c'est",
        "ce que je souhaiterais c'est",
      ])
        if (!(/^ce que/.test(start) && /^(?:deux |trois |des |te remercier)/.test(body)))
          yield start + ' ' + body
    }
    if (/^i (?:intend|plan) to /.test(cue)) {
      const m = text.match(/^j'ai l'intention (de |d')(.+)$/)
      if (m)
        for (const lead of [
          'mon intention est',
          'mon projet est',
          'je me propose',
          "j'ai prévu",
          "j'ai l'intention",
        ])
          yield lead + ' ' + m[1] + m[2]
    }
    const emphasis = text.match(
      /^(j'aime|j'adore|je déteste|je préfère) ((?:le |la |l'|les |ce |cette |ces )[\p{L}]+(?: [\p{L}]+)?)$/u,
    )
    if (emphasis && !/ (?:à|de|du|et|ou|au|aux) /.test(text)) {
      const [, v, obj] = emphasis
      const subject = obj.startsWith('les ') || obj.startsWith('ces ') ? 'ce sont' : "c'est"
      yield 'ce que ' + v + ' ' + subject + ' ' + obj
      yield subject + ' ' + obj + ' que ' + v
    }
  } else {
    const wish = text.match(
      /^i'd like to (?!be able to |know if |thank |say |apologise |apologize )(.+)$/,
    )
    if (wish && /^(?:je voudrais|j'aimerais|je souhaiterais) /.test(cue)) {
      for (const prefix of [
        "what i'd like to do is",
        'what i would like to do is',
        "i'd like to",
        'i wish to',
        'i would like to',
      ])
        yield prefix + ' ' + wish[1]
    }
    const suggestion = text.match(/^we could (?!have |be |not |always |perhaps |just )(.+)$/)
    if (suggestion && cue.startsWith('on pourrait ')) {
      for (const prefix of [
        'one thing we could do is',
        'what we could do is',
        'we could perhaps',
        'perhaps we could',
        'maybe we could',
        'we could possibly',
        'one idea would be to',
        'it would be possible for us to',
      ])
        yield prefix + ' ' + suggestion[1]
    }
  }
}
const frameSets = ['en', 'fr'].map((lang) => [
  ...sentenceFrames[lang],
  ...localPhrases[lang],
  ...discourseFrames[lang],
])

// Keep the numeric value, ordinal suffix, tense and time reference together.
const calendarOrdinals = [
  ...ordinalDays,
  ...ordinalDays.slice(0, 9).map((day) => 'twenty ' + day),
  'thirtieth',
  'thirty first',
]
function* calendarPhrases(text) {
  const day = text.match(
    /^(it's|it is|it was|it'll be|it will be|my birthday is on) (.+?)(?: (today|yesterday|tomorrow))?$/,
  )
  if (!day) return
  const [, tense, date, time] = day
  const parts = date.match(
    /^(?:(?:the )?(.+?) (?:of )?)?(january|february|march|april|may|june|july|august|september|october|november|december)(?: (?:the )?(.+))?$/,
  )
  if (!parts || !!parts[1] === !!parts[3]) return
  const month = parts[2],
    raw = parts[1] || parts[3]
  const index = calendarOrdinals.indexOf(raw) + 1 || parseInt(raw, 10)
  if (!index || index > 31) return
  const digits =
    index +
    ([1, 21, 31].includes(index)
      ? 'st'
      : [2, 22].includes(index)
        ? 'nd'
        : [3, 23].includes(index)
          ? 'rd'
          : 'th')
  const word = calendarOrdinals[index - 1]
  if (raw !== digits && raw !== word) return
  for (const ordinal of [word, digits]) {
    for (const variant of [
      month + ' ' + ordinal,
      month + ' the ' + ordinal,
      'the ' + ordinal + ' of ' + month,
    ]) {
      if (tense === 'my birthday is on') {
        yield variant + ' is my birthday'
        yield "my birthday's on " + variant
        yield 'my birthday is on ' + variant
      } else {
        yield tense + ' ' + variant + (time ? ' ' + time : '')
        if (time)
          yield (
            time + (tense === 'it was' ? ' was ' : tense.endsWith('be') ? ' will be ' : ' is ') + variant
          )
      }
    }
  }
}
