// Directional phrase families. Require a matching source sense before
// considering substitutions. Each side must contain one of the listed forms.
// English groupings adapted from Princeton WordNet 3.0 (see data/lexicon).
const bilingualPhrases = [
  ['horaires', 'train times|train timetable|train schedule'],
  ['aller retour', 'return ticket|round trip ticket|round trip fare'],
  ['téléphoner', 'make a call|make a phone call|make a telephone call'],
  ['en journée', 'by day|during the day'],
  ['pendant la journée', 'by day|during the day'],
  ['un peu', 'a little more|slightly more'],
  ['impact', 'lasting effect|lasting impact'],
  ['merci', 'many thanks|thank you very much|thanks very much'],
  ['inviter', 'invite|ask over'],
  ['rejoindre', 'join your team|become a member of your team|be part of your team'],
  ['j’aimerais mieux|je préférerais|je préfèrerais', 'i’d rather'],

  ['je réside|j’habite|je vis', 'i live'],
  ['je fais de la fièvre|j’ai de la fièvre', 'fever'],
  ['je me sens très mal|je ne me sens pas bien du tout', 'i feel awful'],
  ['il fait beau temps|il fait beau', 'nice weather'],
  ['porte une barbe|a une barbe', 'has a beard'],

  ['la semaine qui vient|la semaine prochaine', 'next week'],
  ['dans la soirée|ce soir', 'this evening'],

  ['avoir une vue sur|donner sur', 'overlook'],
  ['pas loin|tout près', 'very close'],
  ['tout près|juste à côté', 'very close'],
  ['aller à pied|marcher', 'walk'],
  ['porte à droite|porte sur la droite', 'door on the right'],
  ['porte à gauche|porte sur la gauche', 'door on the left'],
  ['prendre l’autoroute|emprunter l’autoroute', 'motorway'],
  ['vous ne trouvez pas|non', 'don’t you think'],

  ['il fait un froid de canard|il fait très froid', 'freezing'],
  ['on se voit demain|à demain', 'see you tomorrow'],
  ['je vous remercie|merci', 'thank you'],
  ['je travaille à', 'i work in|i have a job in'],
  ['j’adore', 'i love|i really love'],
  ['je préfère', 'i prefer|i’d prefer'],
  ['j’aime bien', 'i like|i quite like|i rather like'],
  ['beaucoup', 'a lot|very much'],
  ['le train est en retard', 'is late|is delayed'],
  ['plus grand', 'larger|bigger'],

  ['ferme tôt', 'closes early|shuts early'],
  ['pour une semaine', 'for a week|for one week'],
  ['pour une nuit', 'for a night|for one night'],

  ['deux semaines', 'for two weeks|for a fortnight'],
  ['doit arriver', 'supposed to arrive|expected to arrive|meant to arrive'],
  ['je loge', 'i’m staying|i’m lodging'],
  ['réserver', 'book|reserve'],
  ['des amis', 'with friends|with some friends|at some friends’ place'],
  ['vous servez', 'how late do you serve|until what time do you serve|what time do you serve until'],
  ['se trouve', 'is located|is situated'],
  ['en terrasse', 'outside|outdoors|on the terrace'],
  ['dehors', 'outside|outdoors'],
  ['médicaments', 'medication|medicine|medicines'],
  ['carte d’étudiant', 'student card|student id card'],
  ['démarre', 'starts|sets off'],
  ['appeler', 'to call|to phone|to telephone'],
  ['l’hôtel', 'the hotel|the hôtel'],
  ['j’organise', 'i’m organising|i’m organizing|i’m planning'],
  ['une soirée', 'having a party|throwing a party'],
  [
    'je ne me sens pas bien du tout',
    'i feel awful|i feel terrible|i feel dreadful|i feel really unwell',
  ],
  ['vacances', 'summer holidays|summer vacations'],
  ['deuxième', 'second|2nd'],
  ['troisième', 'third|3rd'],
  ['une fois sur deux', 'every other time|every second time'],
  ['football', 'football|soccer'],
  ['pas sûr', 'not sure|unsure|not certain'],
  ['très tôt', 'very early|really early'],

  ['tous les jours', 'every day|each day|daily'],
  ['sans compter', 'not counting|excluding'],
  ['à part', 'apart from|except for'],
  ['tout près', 'very close|really close|very close by|really close by'],
  ['le lendemain matin', 'the next morning|the following morning'],
  ['la semaine prochaine', 'next week|this coming week'],
  ['tout le monde', 'everyone|everybody'],
  ['beaucoup de', 'a lot of|lots of'],
  ['à deux pas', 'very close|very close by|a stone’s throw away'],
  ['penses partir', 'thinking of leaving|thinking of going'],
  ['véritable', 'real|genuine'],
  ['vrai', 'real|genuine'],
  ['difficiles', 'hard|difficult|challenging'],

  ['entreprise', 'company|firm'],
  ['à la campagne', 'in the country|in the countryside'],
  ['rapidement|vite', 'quickly|rapidly'],
  ['suffisant', 'sufficient|enough'],
  ['douteux', 'questionable|dubious'],
  ['financement', 'funding|financing'],
  ['simplement', 'merely|simply'],
  ['à peine', 'barely|hardly|only just'],
  ['modification', 'modification|change|alteration'],
  ['mettre en pratique', 'apply|put into practice'],
  ['au fond de', 'at the back of|at the rear of'],
  ['exactement', 'exactly|precisely'],
  ['soutiennent', 'support|back up'],
  ['réfuté', 'refuted|disproved'],
  ['récit', 'story|tale|account'],
  ['contre toute attente', 'against all expectations|contrary to all expectations'],
  ['loin de', 'far from|a long way from'],
  ['à bien des égards', 'in many respects|in many ways'],
  ['il me semble', 'it seems to me|it appears to me'],
  ['en d’autres mots', 'in other words|to put it another way'],
  ['d’une part', 'on the one hand|for one thing'],
  ['d’autre part', 'on the other hand|for another'],
  ['en raison du|à cause du', 'because of the|due to the|on account of the'],
  ['un travail|un emploi', 'a job'],
  ['pour une semaine|pour sept jours', 'for a week'],
  ['e mail|courriel|mail', 'email'],
  ['tôt|de bonne heure', 'early'],
  ['continuez tout droit|allez tout droit', 'straight'],
  ['tournez à gauche|prenez à gauche', 'turn left'],
  ['tournez à droite|prenez à droite', 'turn right'],
  ['à tout à l’heure|à plus tard', 'see you later'],

  ['je viens|j’arrive', 'i’m coming'],

  ['d’accord|je suis d’accord', 'i agree'],

  ['en centre ville|au centre ville', 'downtown'],
  ['roues|roulettes', 'wheels'],
  ['je prépare une soirée|j’organise une soirée', 'a party'],

  ['je voudrais|je souhaiterais|j’aimerais', 'i would like|i’d like'],
  ['souhaiteriez vous|voudriez vous|aimeriez vous', 'would you like to|would you care to'],
  ['il faut que|il est nécessaire que', 'it is necessary that|it’s necessary that'],
  ['j’ai terminé|j’ai fini', 'i have finished|i’ve finished|i am done|i’m done'],
  ['en ce moment même', 'right now|at this very moment'],
  ['bien que|quoique', 'although|even though'],
  ['malgré|en dépit de', 'despite|in spite of'],
  ['dans la mesure où', 'insofar as|in so far as|to the extent that'],
  ['à condition que|pourvu que', 'provided that|providing that|on condition that'],
  ['faute de|par manque de', 'for lack of|for want of'],

  ['à maintes reprises|de nombreuses fois', 'many times|time and again|on many occasions'],
  ['à vrai dire|à dire vrai', 'to tell the truth|truth be told'],
  ['à première vue|au premier abord', 'at first glance|at first sight'],
  ['à long terme|sur le long terme', 'in the long term|in the long run'],
  ['tout d’abord|en premier lieu', 'first of all|firstly|to begin with'],
  ['en particulier|notamment', 'in particular|particularly|especially'],

  ['pas du tout', 'not at all|not in the least'],
  ['difficile', 'difficult|hard|challenging'],
  ['il s’agit de', 'it is a question of|it’s a matter of|it is a matter of'],
  ['c’est pour cette raison que|c’est pour ça que', 'that is why|that’s why'],
  ['dès le début|dès le départ', 'from the outset|from the beginning|from the start'],
  ['en revanche|par contre', 'on the other hand|by contrast|in contrast'],
  ['en quelque sorte|d’une certaine manière', 'in a way|in a sense'],
  ['tout près de|très près de', 'very close to|very near'],
  ['au minimum|au moins', 'at least|at a minimum'],
  ['au maximum|au plus', 'at most|at a maximum'],
  ['en moyenne', 'on average|on the average'],

  [
    'de temps en temps|de temps à autre|parfois|quelquefois|occasionnellement',
    'sometimes|occasionally|on occasion|once in a while|now and then|now and again|at times|from time to time',
  ],
  ['en fin de compte|au bout du compte|finalement', 'ultimately|in the end|eventually'],
  [
    'immédiatement|tout de suite|sur le champ|sans attendre',
    'immediately|straight away|straightaway|right away|at once|without delay',
  ],
  ['brusquement|soudain|tout à coup|tout d’un coup', 'suddenly|all of a sudden'],
  ['environ|à peu près|approximativement', 'approximately|about|roughly|around|more or less'],
  ['encore une fois|une fois de plus|à nouveau|de nouveau', 'once more|once again|again'],
  ['en ce moment|actuellement|à l’heure actuelle', 'at present|currently|at the moment|right now'],
  ['surtout|principalement|essentiellement', 'mainly|chiefly|primarily|principally|for the most part'],
  [
    'probablement|selon toute vraisemblance|vraisemblablement',
    'probably|in all likelihood|in all probability',
  ],
  ['quand même|néanmoins|malgré tout|tout de même', 'nevertheless|even so|all the same|nonetheless'],
  ['de toute façon|de toute manière|quoi qu’il en soit', 'in any case|in any event|anyway|at any rate'],
  ['à cause de|en raison de|du fait de', 'because of|due to|on account of'],
  ['au lieu de|à la place de', 'instead of|in place of'],
  ['afin de|pour|dans le but de', 'in order to|so as to'],
  ['à mon avis|selon moi|à mon sens', 'in my opinion|in my view|as i see it'],
  ['dès que possible|le plus tôt possible', 'as soon as possible'],
  ['par exemple|à titre d’exemple', 'for example|for instance'],
  ['en d’autres termes|autrement dit', 'in other words|to put it another way'],
  ['en ce qui concerne|pour ce qui est de', 'as regards|with regard to'],
  ['en général|d’une manière générale', 'generally|generally speaking|in general'],

  ['d’habitude|habituellement|ordinairement', 'usually|normally|as a rule'],
  ['de nos jours|à notre époque', 'nowadays|these days'],
  ['pour le moment|pour l’instant', 'for now|for the time being'],
  ['jusqu’à présent|jusqu’ici|jusqu’à maintenant', 'up to now|so far|until now'],
  ['malheureusement|hélas', 'unfortunately|sadly'],
  ['heureusement|par chance', 'fortunately|luckily'],
  ['la plupart du temps|le plus souvent', 'most of the time|more often than not'],
  ['en même temps|simultanément', 'at the same time|simultaneously'],
  ['à plusieurs reprises|plusieurs fois', 'several times|on several occasions'],
  ['annuler', 'cancel|call off'],
  ['examiner|enquêter sur', 'investigate|look into'],
  ['reporter|remettre à plus tard', 'postpone|put off'],
  ['omettre', 'omit|leave out'],
  ['réduire', 'reduce|cut down on'],
  ['comprendre', 'understand|make sense of'],
  ['s’occuper de', 'take care of|look after'],
  ['tenir compte de|prendre en compte', 'take account of|take into account'],
  ['se débarrasser de', 'get rid of|dispose of'],
  ['manquer de', 'lack|be short of'],
  ['se rendre compte de', 'realize|realise|become aware of'],
  ['avoir besoin de', 'need|be in need of'],

  ['sans aucun doute|sans doute possible', 'without a doubt|without doubt|undoubtedly'],
  ['à l’avance', 'in advance|ahead of time|beforehand'],
  ['le lendemain', 'the next day|the following day'],
  ['la veille', 'the day before|the previous day'],
  ['en fait|en réalité', 'in fact|in reality'],
  ['bien sûr|évidemment', 'of course|naturally'],
  ['différons|reportons', 'postpone|defer|put back'],
  ['trop élevé|excessif', 'too high|excessive'],
  ['poursuis|continue', 'continue|carry on with'],
  ['habite|vit', 'lives|resides'],
  ['reste en vigueur|est toujours en vigueur', 'remains in force|is still in effect|remains in effect'],
  ['les places sont gratuites|les places ne coûtent rien', 'the seats are free|the seats cost nothing'],
  ['détient|possède', 'holds|has|possesses'],
  ['répare|remet en état', 'repairs|fixes'],
  ['manque de place|n’a pas assez de place', 'are short of space|do not have enough space'],
  ['fermé provisoirement|temporairement fermé', 'temporarily closed|closed for the time being'],
].map((pair) => pair.map((group) => group.split('|').map((x) => norm(x))))

// These families apply only to a comma-delimited sentence opener.
const discoursePhrases = [
  [
    'à vrai dire|à dire vrai|pour tout dire|en toute franchise',
    'to tell the truth|truth be told|honestly|quite frankly',
  ],
  [
    'à première vue|au premier abord|de prime abord',
    'at first glance|at first sight|on first inspection',
  ],
  ['en principe|en théorie|théoriquement', 'in principle|in theory|theoretically'],
  ['pour le moment|pour l’instant|à l’heure actuelle', 'for now|for the time being|at present'],
  [
    'en général|d’une manière générale|de façon générale',
    'in general|generally speaking|as a general rule',
  ],
  ['habituellement|d’ordinaire|d’habitude', 'usually|normally|most of the time'],
  [
    'de temps en temps|à l’occasion|parfois',
    'occasionally|from time to time|now and then|once in a while',
  ],
  ['sans aucun doute|indubitablement|assurément', 'without a doubt|undoubtedly|unquestionably'],
  ['en fait|en réalité|dans les faits', 'in fact|in reality|actually'],
  ['par exemple|à titre d’exemple|pour prendre un exemple', 'for example|for instance|as an example'],
  [
    'en d’autres termes|autrement dit|pour le dire autrement',
    'in other words|to put it another way|put differently',
  ],
  ['en bref|pour résumer|en résumé|en somme', 'in brief|to sum up|in short|in summary'],
  [
    'en fin de compte|au bout du compte|tout compte fait',
    'ultimately|in the end|when all is said and done',
  ],
  ['quoi qu’il en soit|en tout cas|de toute façon', 'in any case|in any event|at any rate'],
  ['néanmoins|toutefois|malgré tout|cependant', 'nevertheless|nonetheless|even so|however'],
  ['en revanche|par contre|à l’inverse', 'by contrast|in contrast|on the other hand'],
  ['par conséquent|en conséquence|de ce fait', 'consequently|as a result|therefore'],
  ['qui plus est|de surcroît|en outre|de plus', 'moreover|furthermore|in addition|what is more'],
  ['de même|pareillement|de la même manière', 'similarly|likewise|in the same way'],
  ['à mon avis|selon moi|à mon sens', 'in my opinion|in my view|as i see it'],
  [
    'selon le rapport|d’après le rapport|à en croire le rapport',
    'according to the report|as the report indicates|if the report is to be believed',
  ],
  ['chose étonnante|étonnamment|fait surprenant', 'surprisingly|unexpectedly|oddly enough'],
  [
    'contre toute attente|contrairement à ce qu’on attendait|à rebours des prévisions',
    'against all expectations|contrary to expectations|against expectations',
  ],
  ['en pratique|dans la pratique|concrètement', 'in practice|in practical terms|in actual practice'],
  [
    'à bien des égards|sous de nombreux aspects|à de nombreux points de vue',
    'in many respects|in many ways|in numerous respects',
  ],
  ['à cet égard|sur ce point', 'in this respect|on this point|in this regard'],
  ['en comparaison|à titre de comparaison', 'by comparison|for comparison'],
  ['en dernier ressort|en dernière instance', 'as a last resort|as a final resort'],
  ['à défaut de cela|faute de quoi|sinon', 'otherwise|failing that'],
].map((pair) => pair.map((group) => group.split('|').map(norm)))

function discoursePhraseMatch(q, ref, value) {
  const split = (text) => text?.match(/^([^,;:.!?]+),\s+([^,;:.!?]+[.!]?)$/u)
  const source = split(q.prompt)
  const reference = split(ref)
  const answer = split(value)
  if (!source || !reference || !answer) return false
  const direction = q.m === 2 ? 0 : 1
  const cue = norm(source[1])
  const from = norm(reference[1])
  const to = norm(answer[1])
  if (
    !discoursePhrases.some(
      (pair) =>
        pair[1 - direction].includes(cue) &&
        pair[direction].includes(from) &&
        pair[direction].includes(to),
    )
  )
    return false

  const clause = {
    fr: q.m === 2 ? reference[2] : source[2],
    prompt: source[2],
    m: q.m,
    phrase: true,
    item: { kind: 'sentence' },
    answers: [reference[2]],
  }
  return (
    equivalent(reference[2], clause) === equivalent(answer[2], clause) ||
    bilingualPhraseMatch(clause, reference[2], answer[2])
  )
}

function bilingualPhraseMatch(q, ref, value) {
  const direction = q.m === 2 ? 0 : 1
  const cue = ' ' + norm(q.prompt || '') + ' '
  const a = ' ' + norm(ref) + ' ',
    b = ' ' + norm(value) + ' '
  for (const pair of bilingualPhrases) {
    const options = pair[direction]
    if (
      direction === 0 &&
      pair[1].includes('about') &&
      !/ (approximately|roughly|about|around|more or less) [0-9]/.test(cue)
    )
      continue
    if (direction === 0 && pair[0].includes('pour') && !/ (afin de|dans le but de) /.test(a)) continue
    if (options.length < 2 || !pair[1 - direction].some((s) => cue.includes(' ' + s + ' '))) continue
    for (const from of options) {
      const at = a.indexOf(' ' + from + ' ')
      if (at < 0) continue
      const before = a.slice(0, at + 1),
        after = a.slice(at + from.length + 1)
      if (!b.startsWith(before) || !b.endsWith(after)) continue
      const to = b.slice(before.length, b.length - after.length)
      // Separable particles must follow a pronoun object ("put it off").
      if (
        direction === 1 &&
        /^(?:put off|call off|leave out)$/.test(to) &&
        /^ (?:it|them|him|her|us|me|you) /.test(after)
      )
        continue
      if (to !== from && options.includes(to) && b === before + to + after) return true
    }
  }
  return false
}
// Bind repeated names, places, days and quantities to their original values.
// Writing another name, adding a number or swapping people must not match.
const phraseSlots = new Map(
  [
    [
      'name',
      'paul pierre marie jean léa alice olivier luc sophie julie marc claire lucas lucie nicolas anne thomas julien sarah laura liam david anna lisa suzie susie jacques emma tom',
    ],
    [
      'city',
      'paris marseille lille bordeaux lyon toulouse nantes strasbourg dijon nice tours grenoble bruxelles londres london berlin madrid rome brussels liège',
    ],
    [
      'day',
      'lundi mardi mercredi jeudi vendredi samedi dimanche monday tuesday wednesday thursday friday saturday sunday',
    ],
    [
      'month',
      'janvier février mars avril mai juin juillet août septembre octobre novembre décembre january february march april may june july august september october november december',
    ],
  ].flatMap(([type, list]) => list.split(' ').map((w) => [w, type])),
)
function phraseFrame(mode, cue, ref) {
  const bindings = new Map()
  const source = norm(cue).split(' ')
  const target = norm(ref).split(' ')
  for (const word of target) {
    const tag = phraseSlots.get(word) || (/^\d+$/.test(word) ? 'number' : null)
    if (
      tag &&
      !/^[a-z] (?:for|comme) /.test(source.join(' ')) &&
      source.includes(word) &&
      !bindings.has(word)
    )
      bindings.set(word, '@' + tag + bindings.size)
  }
  const bind = (words) => words.map((w) => bindings.get(w) || w)
  return {
    key: mode + '|' + bind(source).join(' ') + '|' + bind(target).join(' '),
    target: bind(target),
    bindings,
  }
}
let coursePhraseIndex
function coursePhraseMatch(q, ref, value) {
  if (!q.prompt || /[@|]/.test(value + ref + q.prompt)) return false
  const { key, target, bindings } = phraseFrame(q.m, q.prompt, ref)
  if (!coursePhraseIndex) coursePhraseIndex = new Map(coursePhraseEdits)
  const edits = coursePhraseIndex.get(key)
  if (!edits) return false
  const words = norm(value)
    .split(' ')
    .map((w) => bindings.get(w) || w)
  return edits.some(([start, count, replacement]) => {
    const middle = replacement ? replacement.split(' ') : []
    if (words.length !== target.length - count + middle.length) return false
    return words.every(
      (w, i) =>
        w ===
        (i < start
          ? target[i]
          : i < start + middle.length
            ? middle[i - start]
            : target[i + count - middle.length]),
    )
  })
}

// Generate changes from the reference only. Keep the complete subject and
// predicate intact, including tense, modifiers and destination.
function frenchQuestionVariant(ref, answer) {
  const trim = (s) => s.replace(/ (?:s'il vous plaît|s'il te plaît)$/, '')
  const a = trim(ref),
    b = trim(answer)
  if (ref.slice(a.length) !== answer.slice(b.length)) return false
  const wh =
    '(à quoi|à qui|avec qui|où|quand|combien de temps|combien|à quelle heure|dans quelle rue|à quelle adresse|à quel étage|à quelle station)'
  const front = a.match(new RegExp('^' + wh + ' (?:est ce que |est ce qu\x27)?(.+)$'))
  if (front) {
    const [, word, rest] = front
    const inverted = rest.match(
      /^(est|sont|commencent|commence|ouvre|ouvrent|ferme|ferment|dure|durent|coûte|coûtent|part|partent|arrive|arrivent|va venir|va durer|doit arriver|va partir|se trouve|se trouvent) ((?:le |la |les |un |une |des |ce |cette |ces |mon |ma |mes |votre |vos |l').+)$/,
    )
    if (inverted) {
      const [, verb, subject] = inverted
      const normal = subject + ' ' + verb
      if (b === normal + ' ' + word || b === word + ' est ce que ' + normal) return true
      const article = subject.split(' ')[0]
      const pronoun = /^(les|des|ces|mes|vos)$/.test(article)
        ? 'ils'
        : /^(la|une|cette|ma)$/.test(article)
          ? 'elle'
          : /^(le|un|ce|mon)$/.test(article)
            ? 'il'
            : null
      if (pronoun) {
        const [first, ...tail] = verb.split(' ')
        const liaison = /[ae]$/.test(first) ? ' t ' : ' '
        if (
          !verb.startsWith('se ') &&
          b === [word, subject, first + liaison + pronoun, ...tail].join(' ')
        )
          return true
        if (
          word === 'où' &&
          verb === 'est' &&
          (b === subject + ' ' + pronoun + ' est où' || b === pronoun + ' est où ' + subject)
        )
          return true
      }
      if (
        /^(est|sont)$/.test(verb) &&
        /^(où|à quel étage|dans quelle rue|à quelle adresse)$/.test(word) &&
        (b === subject + " c'est " + word || b === "c'est " + word + ' ' + subject)
      )
        return true
    }
    if (
      /^((?:je|tu|vous|on|nous|il|elle|ils|elles) |(?:le |la |les |l').+ )/.test(rest) &&
      b === rest + ' ' + word
    )
      return true
  }
  const what = a.match(/^(?:quel est|quelle est) (.+)$/)
  if (what && (b === what[1] + " c'est quoi" || b === "c'est quoi " + what[1])) return true
  if (/^est ce qu'/.test(a) && b === a.slice(10)) return true
  return false
}

// A fronted adjunct must be marked by a comma and match the entire tail.
function frontedPhrase(raw, other, fr) {
  const m = raw.match(/^([^,?!;.]{2,55}),\s+(.+)$/)
  if (!m) return false
  const adjunct = norm(m[1])
  const allowed = fr
    ? /^(?:dans |chez |à |au |aux |en |pour le |ce matin$|ce soir$|demain|hier|le soir$|la semaine |lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/
    : /^(?:in |at |on |for (?:lunch|dinner|dessert|breakfast)|this (?:morning|evening|week)|tomorrow|yesterday|last (?:year|week|night)|next (?:year|week))/
  return allowed.test(adjunct) && !/[,:;]/.test(m[2]) && norm(m[2]) + ' ' + adjunct === other
}

function phraseFrameKey(x, fr, cue) {
  if (fr) {
    x = x
      .replace(/^c'est moi (le |la |l')/, 'je suis $1')
      .replace(/^c'est toi (le |la |l')/, 'tu es $1')

      .replace(/^il y a une odeur de (gaz|brûlé|tabac|moisi) dans /, 'ça sent le $1 dans ')
      .replace(/^je vais appeler le /, 'je vais téléphoner au ')
      .replace(/^je vais appeler la /, 'je vais téléphoner à la ')
      .replace(/^c'est (.+) que je préfère$/, 'je préfère $1')
      .replace(/^ce que je préfère (?:c'est|ce sont) (.+)$/, 'je préfère $1')
      .replace(/^c'est nous (les .+)$/, 'nous sommes $1')
      .replace(
        /^(?:je voudrais|j'aimerais|je souhaiterais) (?:avoir )?(?=un |une |des |du |de la |deux |trois )/,
        (m) => (/\b(?:like|have|take|get)\b/.test(cue) ? 'je voudrais ' : m),
      )
      .replace(/^(?:je suis|je viens) (du (?:sud|nord) de |de l'(?:est|ouest) de )/, 'je viens $1')
      .replace(/^(?:vous voulez|vous désirez|vous souhaitez) (un |une |des )/, (m, d) =>
        /^(?:a |an |some )/.test(cue) ? d : m,
      )
      .replace(
        /^il y a (?:là )?((?:un|une|des) [^ ]+) et ((?:un|une|des) [^ ]+)$/,
        (_, a, b) => 'il y a ' + [a, b].sort().join(' et '),
      )
    return x
  }
  return x
    .replace(/^(?:what|which) street is (.+) on$/, 'which street is $1 on')
    .replace(/^on (?:what|which) street is (.+)$/, 'which street is $1 on')
    .replace(/^(where are you) staying at$/, '$1 staying')
    .replace(/^for how long (are|have|will) /, 'how long $1 ')
    .replace(/^(?:i'd rather|i would rather) (?:have|take) (.+?) than (.+)$/, 'i prefer $1 to $2')
    .replace(/^(i'd rather|i would rather) have (.+)$/, (_, p, obj) =>
      cue.startsWith('je préfère ') ? 'i prefer ' + obj : _,
    )
    .replace(/^i'd rather (sleep|stay|go|leave|start|work|travel) /, 'i prefer to $1 ')
    .replace(
      /\b(every) second (monday|tuesday|wednesday|thursday|friday|saturday|sunday|day|week|month|year)\b/g,
      'every other $2',
    )
    .replace(
      /\b(send|sends|sent|sending|email|emails|emailed|emailing|give|gives|gave|giving|show|shows|showed|showing|lend|lends|lent|lending) (me|us|them|him|her|you|(?:my|your|his|her|our|their) (?:teacher|friend|brother|sister|mother|father|boss)) ((?:a|an|the|this|that) [a-z]+)$/,
      '$1 $3 to $2',
    )
    .replace(/^are you sure$/, 'you sure')
    .replace(
      /^(?:i'd like you to meet|meet|here's) (my (?:sister|brother|partner|friend|wife|husband) .+)$/,
      'meet $1',
    )
    .replace(
      /^i'd like to try (?:these (.+?) (?:on in size|in a size) (\d+)|a (\d+) in these (.+))$/,
      (_, a, n, k, b) => 'try size ' + (n || k) + ' in these ' + (a || b),
    )
    .replace(
      /\b(speak|speaks) (?:good (french|english|spanish|german|italian)|(french|english|spanish|german|italian) well)\b/g,
      (_, v, a, b) => v + ' good ' + (a || b),
    )
    .replace(/\b(have|has) an appointment booked\b/g, '$1 an appointment')
    .replace(/\b(a room|a flat|an apartment|a house) that has /g, '$1 with ')
    .replace(/\b(?:is|are) up on the (\w+) floor/g, (m) => m.replace(' up on', ' on'))
    .replace(/^the price includes (.+)$/, '$1 is included in the price')
    .replace(/^are there any (.+) in (this [^ ]+|that [^ ]+)$/, 'does $2 contain $1')
    .replace(/\b(?:don't|do not) (?:like|want) (.+) one bit$/, (m) => m.replace(/one bit$/, 'at all'))
}

