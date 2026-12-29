// Only rotate a whole introductory clause at a known comma boundary.
// Compare both spans against the reference: no bag-of-words matching.
function frontedClause(text, q) {
  const fr = q.m === 2
  const opening = fr
    ? /^(?:si |s'il|quand |lorsqu[e']|après avoir |avant de |pendant que |bien que |même si )/
    : /^(?:if |when |after |before |although |even if |even though |while |unless |as soon as )/
  const ref = fr ? q.fr : q.answers?.[0]
  if (!ref || /[;:?!—]|\.\s/.test(ref)) return text
  const parts = ref.split(/,\s+/).map(norm)
  if (parts.length !== 2 || !opening.test(parts[0]) || parts.some((p) => !p.includes(' '))) return text
  return text === parts[1] + ' ' + parts[0] ? norm(ref) : text
}
function timeAdjunct(x, fr) {
  // Keep dates attached to their clause. Do not move a time expression
  // across a coordinator, a reported statement or another time expression.
  const when = fr
    ? /^(avant hier|après demain|hier(?: soir| matin)?|demain(?: soir| matin)?|aujourd'hui|ce matin|ce soir|cet après midi|en automne|en hiver|en été|au printemps) (.+)$/
    : /^(yesterday(?: morning| evening)?|today|tomorrow(?: morning| evening)?|tonight|this morning|this evening|this afternoon|last night|in (?:summer|winter|spring|autumn|fall)) (.+)$/
  if (/(?:^| )(?:que|qu'|et |mais |si |quand |and |but |if |when |that |because |—)/.test(x)) return x
  return x.replace(when, (all, time, rest) =>
    rest.includes(' ') &&
    !/\d/.test(rest) &&
    !/(?:^| )(?:hier|demain|yesterday|tomorrow|today|tonight|ce soir|ce matin|this morning|aujourd'hui)(?: |$)/.test(
      rest,
    )
      ? rest + ' ' + time
      : all,
  )
}
function englishSyntax(x, source) {
  x = englishFrames(timeAdjunct(x, false), source)
    .replace(
      /^((?:is|are|was|were) (?:the |a |an |my |our |your |this |that )?[a-z]+) far away$/,
      '$1 far',
    )
    .replace(/\b(totally|completely) (disagree|agree|disagreed|agreed)\b/g, 'completely $2')
    .replace(
      /\b(this|that|the) (issue|question|problem|subject|theme) lies at the heart of /g,
      '$1 $2 is at the heart of ',
    )
    .replace(
      /\b(the (?:hotel|building|room|hall|house|city|town|school|country)) in which /g,
      '$1 where ',
    )
    .replace(/\btime and again\b/g, 'again and again')
    .replace(/\b(?:everybody|somebody|anybody)\b/g, (w) => w.slice(0, -4) + 'one')
    .replace(/\bno 1(?= (?:ever|has|had|is|was|will|would|could|can|home|at|here|there)|$)/g, 'nobody')
    .replace(/\b(kilo|centi|milli)?metres?\b/g, (w) => w.replace('tre', 'ter'))
    .replace(/\b(\d+)(?:st|nd|rd|th)\b/g, (w, n) =>
      ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'][n] === w
        ? [
            '',
            'first',
            'second',
            'third',
            'fourth',
            'fifth',
            'sixth',
            'seventh',
            'eighth',
            'ninth',
            'tenth',
          ][n]
        : w,
    )
    .replace(/\b(every|each) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g, 'on $2s')
    .replace(/\banother (\d+) (?=[a-z]+s\b)/g, '$1 more ')
    .replace(/^were (it|he|she|i|they|we|you) not for /, 'if $1 were not for ')
    .replace(
      /\b(wonder(?:ed|ing|s)?|asked|asking|not sure|know|knew|decide|decided|find out) whether (?=(?:i|he|she|we|you|they|it|the) )/g,
      '$1 if ',
    )
    .replace(
      /\bso that (?=(?:i|you|he|she|they|we|people|the \w+) (?:can|could|would|may|might) )/g,
      'so ',
    )
    .replace(/^how about (?=\w+ing\b)/, 'what about ')
    .replace(/^how much does ((?:a|an|the|this|that|your) [a-z ]+) cost( please)?$/, 'how much is $1$2')
    .replace(/^how much do ((?:the|these|those|your) [a-z ]+) cost( please)?$/, 'how much are $1$2')
    .replace(/^((?:can|could|would|may|will) (?:i|we|you)) please (.+)$/, '$1 $2 please')
    .replace(/^(?:may|can|could) (i|we) (?:get|have) (?=a |an |the |some |your |\d)/, 'may $1 have ')
    .replace(/^(i|you|we|they) do not agree with /, '$1 disagree with ')
    .replace(/^(he|she|it) does not agree with /, '$1 disagrees with ')
    .replace(/\b(i|you|we|they) (?:need to|have to) (?=[a-z])/g, '$1 must ')
    .replace(/\b(he|she|it) needs to /g, '$1 has to ')
  if (/\b(?:heures?|midi|minuit)\b/.test(source))
    x = x
      .replace(/\b([1-9]|1[012]) o'clock\b/g, '$1')
      .replace(/\bat (\d+) on the dot\b/g, 'at exactly $1')
      .replace(/\baround (?=\d+)/g, 'approximately ')
  if (/\b(?:vas|allez|allons|vont|va|vais)\b/.test(source))
    x = x.replace(
      /^(when|how|where|why|what) (?:are (you|we|they)|is (he|she|it)|am (i)) going to (?=[a-z])/,
      (a, wh, u, v, w) => wh + ' will ' + (u || v || w) + ' ',
    )
  if (/^je m'appelle /.test(source)) x = x.replace(/^my name is /, 'i am ')
  if (/\b(?:peux|peut|puis|pouvons)\b/.test(source) && source.includes(' '))
    x = x.replace(/^may (i|we) /, 'can $1 ')
  if (/\b(?:si tu veux|si vous voulez)$/.test(source)) x = x.replace(/ if you want$/, ' if you like')
  if (/\b(?:que moi|que toi|que lui|qu'elle|que nous|que vous|qu'ils)\b/.test(source))
    x = x.replace(
      /( as \w+ as )(?:(i|we|they|you) do|(he|she) does)$/,
      (all, start, a, b) =>
        start + { i: 'me', he: 'him', she: 'her', we: 'us', they: 'them', you: 'you' }[a || b],
    )
  return x
}
function frenchSyntax(x, source) {
  x = frenchFrames(x, source)
    .replace(/(^| )pour tout le monde(?= |$)/g, '$1pour tous')
    .replace(/(^| )si (\p{L}+) soient (ils|elles) /gu, '$1aussi $2 soient $3 ')
    .replace(
      /(^| )(la|cette) (maison|salle|ville|pièce|région|chambre|classe|école) dans laquelle /g,
      '$1$2 $3 où ',
    )
    .replace(
      /(^| )(le|ce) (village|pays|bâtiment|quartier|bureau|restaurant) dans lequel /g,
      '$1$2 $3 où ',
    )
    .replace(/(^| )tous les (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)s\b/g, '$1chaque $2')
    .replace(/(^| )(\d+ heures?) à peu près$/, '$1à peu près $2')
    .replace(
      /^(?!.*(?:^| )(?:vous|votre|vos|tu|ton|ta|tes|te|toi)(?: |$))(.+) s'il te plaît$/,
      "$1 s'il vous plaît",
    )
    .replace(/^et si (tu |on |vous |nous )/, 'si $1')
    .replace(/(^| )ça(?= |$)/g, '$1cela')
    .replace(/(^| )afin (que |qu')/g, '$1pour $2')
    .replace(/(^| )quoique /g, '$1bien que ')
    .replace(/(^| )quoiqu'/g, "$1bien qu'")
    .replace(/(^| )tandis que /g, '$1alors que ')
    .replace(/(^| )lorsque /g, '$1quand ')
    .replace(/(^| )lorsqu'(?=[aeioué])/g, '$1quand ')
    .replace(/^il n'y a (?=personne |rien |pas |plus |jamais )/, 'y a ')
    .replace(/^y a (?!personne |rien |pas |plus |jamais )/, 'il y a ')
    .replace(/ (d'accord|sûr|convaincu|prêt|content) du tout$/, ' du tout $1')
    .replace(/\bune dizaine de /g, 'environ 10 ')
    .replace(/ si tu (?:le souhaites|le veux)$/, ' si tu veux')
    .replace(/ si vous (?:le souhaitez|le voulez)$/, ' si vous voulez')
  if (/^my name is /.test(source)) x = x.replace(/^(?:je suis|moi c'est) /, "je m'appelle ")
  if (/\bmore\b/.test(source)) x = x.replace(/ davantage (?=\p{L}+(?:e|é|i|u)(?:s)?$)/u, ' plus ')
  if (/\b(?:how much|what price)\b/.test(source))
    x = x.replace(/^(?:à combien est|(?:il|elle) (?:est à|coûte) combien) /, 'combien coûte ')
  if (/\b(?:what|which) (?:size|colour|color|time|language|day|number)\b/.test(source))
    x = x.replace(/^((?:vous|tu|il|elle) \p{L}+) (quell?e? \p{L}+)$/u, '$2 $1')
  if (/\b(?:need to|must|have to)\b/.test(source)) {
    if (/^we /.test(source))
      x = x.replace(/^il faut (\p{L}+)(?= |$)/u, (all, v) => (verbs[v] ? 'nous devons ' + v : all))
    x = x.replace(/^il faut qu'on (\p{L}+)(?= |$)/u, (all, f) => {
      if (!/^we /.test(source)) return all
      const options = morphologyIndex()
        .fr.get(f)
        ?.filter((a) => a.index === 2 && a.tense === 'subjonctif présent')
      return options?.length === 1
        ? 'il faut que nous ' + verbs[options[0].lemma]['subjonctif présent'][3]
        : all
    })
  }
  return x
}
// Opposite-language evidence disambiguates polysemous verbs (e.g. marcher
// is not fonctionner when the prompt is about walking). Compare slots,
// not stems. A homograph may have multiple slots, never a different one.
const actionFamilies = [
  ['commencer débuter', 'start begin'],
  ['terminer achever finir', 'finish complete'],
  ['commencer amorcer', 'begin start'],
  ['sembler paraître', 'seem appear'],
  ['demeurer rester', 'remain stay'],
  ['habiter vivre', 'live'],
  ['marcher fonctionner', 'work function'],
  ['informer prévenir avertir', 'inform notify'],
  ['comprendre saisir', 'understand grasp catch'],
  ['proposer suggérer', 'propose suggest'],
  ['rater manquer', 'miss'],
  ['rejeter refuser', 'reject refuse turn_down'],
  ['plaisanter rigoler', 'joke kid'],
  ['préciser indiquer', 'specify indicate'],
  ['modifier ajuster', 'adjust modify'],
  ['éclaircir clarifier', 'clarify'],
  ['pallier compenser', 'compensate'],
  ['régler payer', 'pay'],
  ['souhaiter vouloir', 'want'],
  ['appeler téléphoner', 'phone call ring ring_up'],
  ['acheter', 'buy purchase'],
  ['répondre', 'respond reply'],
  ['parler', 'speak talk'],
  ['revenir', 'return come_back'],
  ['partir', 'leave go_away'],
  ['intervenir', 'intervene step_in'],
  ['démissionner', 'resign step_down'],
  ['inscrire', 'register sign_up'],
  ['augmenter', 'rise go_up'],
  ['joindre', 'contact reach'],
  ['collecter récupérer', 'collect pick_up'],
  ['informer prévenir avertir', 'tell'],
  ['revenir rentrer', 'come_back'],
  ['rentrer revenir', 'come_home'],
  ['terminer finir', 'end'],
  ['réparer', 'repair fix'],
  ['aider', 'help assist'],
  ['envoyer expédier', 'send dispatch'],
  ['conserver garder', 'keep retain'],
  ['changer modifier', 'change modify'],
  ['choisir sélectionner', 'choose select'],
  ['construire bâtir', 'build construct'],
  ['diminuer réduire', 'reduce decrease'],
  ['rechercher chercher', 'seek'],
]
let actionTables
function verbAlternatives() {
  if (actionTables) return actionTables
  const tables = [new Map(), new Map()]
  function add(lang, token, family, slot) {
    if (!token || typeof token !== 'string' || !/^\p{L}+(?: \p{L}+)?$/u.test(token)) return
    const map = tables[lang]
    if (!map.has(token)) map.set(token, [])
    map.get(token).push({ family, slot })
  }
  actionFamilies.forEach(([fr, en], family) => {
    for (const lemma of fr.split(' ')) {
      add(1, lemma, family, 'inf')
      const row = verbs[lemma]
      if (!row) continue
      for (const tense of [
        'present',
        'imparfait',
        'conditionnel présent',
        'futur simple',
        'subjonctif présent',
        'passé simple',
      ]) {
        const forms = row[tense]
        if (Array.isArray(forms)) forms.forEach((w, i) => add(1, w, family, tense + i))
      }
      const pp = row['past participle']
      if (pp && typeof pp === 'string')
        for (const ending of ['', 'e', 's', 'es']) add(1, pp + ending, family, 'pp' + ending)
    }
    for (const term of en.split(' ')) {
      const [lemma, particle] = term.split('_')
      const [past, pp = past] = englishParts[lemma] || [regularPast(lemma)]
      const third =
        lemma.replace(/([^aeiou])y$/, '$1ie') + (/(?:ss|sh|ch|x|o|z|s)$/.test(lemma) ? 'es' : 's')
      const ing =
        lemma
          .replace(/e$/, '')
          .replace(/^(step|begin|get|kid|permit|prefer|submit)$/, '$1' + lemma.at(-1)) + 'ing'
      ;[lemma, third, past, pp, ing].forEach((w, i) =>
        add(0, particle ? w + ' ' + particle : w, family, i),
      )
    }
  })
  return (actionTables = tables)
}
function alignedActions(ref, answer, q) {
  if (q.context || translationKind(q) !== 'sentence' || !q.fr || !q.prompt) return false
  const lang = q.m === 2 ? 1 : 0
  const tokens = (s) => (lang ? s.replace(/^j'/, 'je ') : s).split(' ')
  const left = tokens(ref),
    right = tokens(answer)
  // Keep the entire subject and object fixed. One change may include
  // a particle, but never discard an unmatched part of either clause.
  let i = 0,
    end = 0
  while (i < left.length && left[i] === right[i]) i++
  while (end < Math.min(left.length, right.length) - i && left.at(-1 - end) === right.at(-1 - end)) end++
  const maps = verbAlternatives(),
    target = maps[lang]
  const a = target.get(left.slice(i, left.length - end).join(' '))
  const b = target.get(right.slice(i, right.length - end).join(' '))
  if (!a || !b) return false
  const evidence = new Set()
  const src = norm(lang ? q.prompt : q.fr)
    .replace(/\bs'en (?:alla|allèrent|va|vont)\b/g, 'partir')
    .replace(/\b(?:j|l|m|t|s|n|d|qu)'/g, '')
    .split(' ')
  for (let k = 0; k < src.length; k++) {
    for (const token of [src[k], src[k] + ' ' + src[k + 1]]) {
      for (const row of maps[1 - lang].get(token) || []) evidence.add(row.family)
    }
  }
  const subject =
    left
      .slice(0, i)
      .join(' ')
      .match(
        /(?:^| )(je|tu|il|elle|on|nous|vous|ils|elles)(?: (?:ne|me|te|se|lui|leur|y|en|le|la|les))*$/,
      )?.[1] || ''
  const person = lang ? frSubjects.indexOf(subject.replace(/^elle/, 'il').replace(/^on$/, 'il')) : -1
  const aux = left
    .slice(0, i)
    .filter((w) => !/^(?:just|already|recently|never|not|also|finally)$/.test(w))
    .at(-1)
  const perfect = /^(?:has|had|have|is|was|were|are|be|been|being)$/.test(aux)
  return a.some(
    (r) =>
      evidence.has(r.family) &&
      (person < 0 || r.slot.endsWith(String(person))) &&
      (lang || ![2, 3].includes(r.slot) || r.slot === (perfect ? 3 : 2)) &&
      b.some((s) => s.family === r.family && s.slot === r.slot),
  )
}
// Small bilingual sense inventory, separate from the inflection logic.
// Each side licenses the other only when the source contains that sense.
// Never treat two words as equivalent via a chain of shared glosses.
const lexicalSenses = [
  ['automne', 'autumn|fall'],
  ['pull', 'jumper|sweater'],
  ['programme', 'programme|program'],
  ['comprimé', 'tablet|pill'],
  ['déchets', 'trash|rubbish|garbage'],
  ['poussette', 'pushchair|stroller'],
  ['cuisinière', 'cooker|stove'],
  ['cadeau', 'gift|present'],
  ['réponse', 'reply|response|answer'],
  ['entrée', 'admission|entry'],
  ['sentier|chemin', 'path|trail'],
  ['pierre', 'rock|stone'],
  ['client', 'client|customer'],
  ['chiffre', 'figure|number'],
  ['fonds', 'funds|money'],
  ['résultat', 'result|finding'],
  ['habitant|résident', 'resident|inhabitant'],
  ['calendrier|planning', 'schedule|timetable'],
  ['intervenant', 'speaker|presenter'],
  ['remarque|observation', 'point|comment|remark'],
  ['hausse|augmentation', 'increase|rise'],
  ['époque|période', 'period|time'],
  ['façon|manière', 'way|manner|how'],
  ['moyens|ressources', 'resources'],
  ['erreur|faute', 'mistake|error'],
]
const modifiers = [
  ["par ici|près d'ici", 'nearby|around here|near here'],
  ['le lendemain|le jour suivant', 'the next day|the following day'],
  ['la veille|le jour précédent', 'the previous day|the day before'],
  ['enfin|finalement', 'finally|at last'],
  ['bien sûr|évidemment', 'of course|obviously'],
  ['bien que|quoique', 'even though|although'],
  ['à peine', 'barely|hardly|scarcely'],
  ['à jamais|pour toujours', 'forever|for ever'],
  ['principalement|surtout', 'mainly|primarily'],
  ['suffisant|suffi', 'enough|sufficient'],
  ['essentiel|primordial|vital', 'essential|vital|crucial'],
  ['discutable', 'questionable|debatable'],
  ['réellement|vraiment', 'really|actually'],
  ['complètement|totalement', 'totally|completely'],
  ['sous', 'under|beneath'],
  ['mais aussi|ainsi que', 'but also|as well as'],
  ['toutefois|cependant|pourtant|néanmoins', 'however|yet|nevertheless'],
  ['puis|ensuite', 'then|afterwards'],
  ['sans délai|immédiatement|tout de suite', 'immediately|without delay|straight away|right away'],
  ['désormais|maintenant|à présent', 'now'],
  ['au mot près|mot pour mot', 'word for word|verbatim'],
  ['à la lettre|littéralement', 'literally'],
  ['à haute voix|à voix haute', 'aloud|out loud'],
  ['souvent|fréquemment', 'often|frequently'],
  ['parfois|quelquefois|de temps en temps', 'sometimes|occasionally'],
  ['rarement', 'seldom|rarely'],
  ['presque', 'nearly|almost'],
  ["d'habitude|habituellement", 'usually|normally'],
  ['environ|à peu près', 'about|around|approximately'],
  ['rapidement|vite', 'quickly|rapidly'],
  ['mal', 'badly|poorly'],
  ['en route|chemin faisant', 'along the way|in the process'],
  ['donc|par conséquent', 'therefore|consequently'],
  ['malgré', 'despite|in spite of'],
  ['en raison de|à cause de', 'because of|due to'],
  ['hélas|malheureusement', 'unfortunately|sadly'],
  ['par exemple', 'for instance|for example'],
  ['en particulier|notamment', 'in particular|especially'],
  ['entre chien et loup|au crépuscule', 'at dusk'],
  ['à ceci près que|sauf que', 'except that|with the difference that'],
  ['nombre de|beaucoup de', 'many of|a lot of'],
  ['un peu|un brin', 'a bit|a little'],
]
let senseTables
function senseIndex() {
  if (senseTables) return senseTables
  const bySource = [new Map(), new Map()]
  function index(fr, en) {
    for (const [lang, cues, terms] of [
      [0, fr, en],
      [1, en, fr],
    ]) {
      if (terms.length < 2) continue
      for (const cue of cues) {
        const key = cue.split(' ')[0]
        const table = bySource[lang]
        if (!table.has(key)) table.set(key, [])
        table.get(key).push({ cue, terms })
      }
    }
  }
  for (const [fr, en] of lexicalSenses) {
    const a = fr.split('|'),
      b = en.split('|')
    index(a, b)
    if (!a.concat(b).some((w) => /[sx]$/.test(w) || w === 'how')) {
      index(
        a.map((w) => w + 's'),
        b.map((w) => (w === 'child' ? 'children' : w.replace(/([^aeiou])y$/, '$1ie') + 's')),
      )
    }
  }
  for (const [fr, en] of modifiers) index(fr.split('|'), en.split('|'))
  return (senseTables = bySource)
}
function senseKey(x, source, lang) {
  const table = senseIndex()[lang]
  const src = ' ' + source.replace(/\b(?:l|d|j|qu)'/g, '').replace(/\bquoiqu'/g, 'quoique ') + ' '
  let target = ' ' + x + ' '
  for (const word of new Set(src.trim().split(' '))) {
    for (const { cue, terms } of table.get(word) || []) {
      if (!src.includes(' ' + cue + ' ')) continue
      const matches = terms.filter((t) => target.includes(' ' + t + ' '))
      if (matches.length === 1 && matches[0] !== terms[0]) {
        const before = target.slice(0, target.indexOf(' ' + matches[0] + ' '))
        if (
          lang === 0 &&
          / (?:a|an)$/.test(before) &&
          /^[aeiou]/.test(matches[0]) !== /^[aeiou]/.test(terms[0])
        )
          continue
        if (
          lang === 1 &&
          / (?:un|une|le|la|mon|ma|ton|ta|son|sa|ce|cet|cette)$/.test(before) &&
          genderOf(matches[0]) !== genderOf(terms[0])
        )
          continue
        target = target.replace(' ' + matches[0] + ' ', ' ' + terms[0] + ' ')
      }
    }
  }
  return target.trim()
}
function englishFrames(x, source) {
  x = x
    .replace(/\b(holidays?)\b/g, (w) => (source.includes('vacances') ? 'holiday' : w))
    .replace(
      /\b(some|about|roughly|approximately) (\d+) (days|years|months|weeks|minutes|hours)\b/g,
      'about $2 $3',
    )
    .replace(/\bthe following (morning|evening|week|year|month)\b/g, 'the next $1')
    .replace(/\bfrom day 1\b/g, 'from the first day')
    .replace(/\bfor the 2 (?!of )([a-z]+s)\b/g, 'for both $1')
    .replace(/\bwould (?:have|need) to /g, 'would need to ')
    .replace(/\b((?:the|these|those) [a-z]+s) have to (?=[a-z])/g, '$1 need to ')
    .replace(/\b(i|you|they|we) must have (?=a |an |the |some )/g, '$1 need ')
    .replace(/\b(agree|agreed) about (?=what |how |which |whether )/g, '$1 on ')
    .replace(/^(on the 1 hand .+) on the other hand /, '$1 on the other ')
    .replace(/\b(that|this|it) is the reason why /g, '$1 is why ')
    .replace(/\b(is|was|are|were) far away$/, '$1 far')
    .replace(/\b(the only [a-z]+s) that have (?=[a-z])/g, '$1 to have ')
    .replace(/^(without [a-z]+) (no [a-z]+)$/, '$2 $1')
    .replace(/\b(to|can|could|should|must|would|will) make up for /g, '$1 compensate for ')
    .replace(
      /\b(i|we|they|you|he|she) (will|would|can|could|should|must) (often|sometimes|usually) ([a-z]+(?: each other| it| her| him| us| them)?)$/,
      '$1 $2 $4 $3',
    )
    .replace(
      /\b(switch|switches|switched|switching) (on|off) (the|a|my|your) /g,
      (_, v, d, a) => v.replace('switch', 'turn').replace('turnes', 'turns') + ' ' + d + ' ' + a + ' ',
    )
    .replace(
      /\b(\d+) (days?|hours?|minutes?|seconds?|weeks?|years?|months?) afterwards\b/g,
      '$1 $2 later',
    )
    .replace(/\b(the same) goes for /g, '$1 applies to ')
  if (/(?:^| )il m'arrive /.test(source)) x = x.replace(/\boccasionally\b/g, 'sometimes')
  if (/\b(?:gratuit|gratuite|gratuits|gratuites)\b/.test(source))
    x = x.replace(/\bfree of charge\b/g, 'free')
  if (/\b(?:engagé|engagés|engagée|engagées) à /.test(source))
    x = x.replace(/\b(we|they|you) committed (ourselves|themselves|yourselves) to /g, (all, s, p) =>
      ({ we: 'ourselves', they: 'themselves', you: 'yourselves' })[s] === p ? s + ' committed to ' : all,
    )
  if (/(?:^| )pour (?:tous|tout le monde)\b/.test(source)) x = x.replace(/\bfor everyone\b/g, 'for all')
  if (source.includes('alors que') || source.includes('tandis que'))
    x = x.replace(/\bwhereas\b/g, 'while')
  if (source.includes('aime') && !source.includes('adore')) {
    x = x.replace(/^((?:i|we|they|you) (?:like|love)|(?:he|she) (?:likes|loves)) going /, '$1 to go ')
    if (source.includes('cinéma')) x = x.replace(/\bto the movies\b/g, 'to the cinema')
  }
  if (/(?:^| )se (?:retrouve|retrouver)/.test(source))
    x = x
      .replace(/\bmeet up(?= at | in | on | tomorrow|$)/g, 'meet')
      .replace(/^where shall we meet\b/, 'where are we meeting')
  if (/\b(?:au|en) bateau\b/.test(source) || source.includes('le bateau'))
    x = x.replace(/\bon a boat$/, 'by boat')
  if (source.includes('le train') || source.includes('correspondance'))
    x = x.replace(/\bdeparts\b/g, 'leaves')
  if (source.includes('il y a') || source.includes('est ce'))
    x = x.replace(/\b(?:around here|near here)$/, 'nearby')
  if (source.includes('quelqu') || source.includes('personne')) x = x.replace(/\bno one\b/g, 'nobody')
  if (/(?:^| )(?:lève|lever|levez|levons)(?: |$)/.test(source))
    x = x.replace(/\bget out of bed\b/g, 'get up')
  if (/\b(?:dépos|condu)/.test(source))
    x = x.replace(/\bgive (me|you|her|him|them|us) a ride\b/g, 'give $1 a lift')
  if (source.includes('à la maison')) x = x.replace(/\bnobody at home\b/g, 'nobody home')
  if (source.includes('besoin') || source.includes('faudrait'))
    x = x.replace(/\bneed some ([a-z]+s)\b/g, 'need $1')
  if (source.includes('devant'))
    x = x.replace(/\bin front of the (?=station|museum|school|shop|hotel|theater)/g, 'outside the ')
  if (source.includes('taille'))
    x = x.replace(/^what size (do|does) (\w+) wear$/, 'what size $1 $2 take')
  if (source.includes('interphone')) x = x.replace(/\bintercom system\b/g, 'intercom')
  if (source.includes('dîner') || source.includes('dîne')) x = x.replace(/\bdine\b/g, 'have dinner')
  if (source.includes('la voiture'))
    x = x.replace(/^(can|could|may) (we|i) park (our|my) car\b/, (all, v, s, p) =>
      (s === 'we' ? 'our' : 'my') === p ? v + ' ' + s + ' park the car' : all,
    )
  return x
}
function frenchFrames(x, source) {
  x = x
    .replace(/(^| )nul ne /g, '$1personne ne ')
    .replace(/(^| )il en va de même /g, '$1il en est de même ')
    .replace(/(^| )d'un côté (.+) de l'autre côté /g, "$1d'un côté $2 de l'autre ")
    .replace(/ (d'accord|sûr|convaincu|prêt|content) du tout(?= —|$)/, ' du tout $1')
    .replace(
      /(^| )(\d+) (jours?|minutes?|heures?|secondes?|ans?|mois|semaines?) après(?= |$)/g,
      '$1$2 $3 plus tard',
    )
    .replace(/(^| )commencé de (?=\p{L})/gu, '$1commencé à ')
    .replace(/(^| )pour en revenir (à |au |aux )/g, '$1pour revenir $2')
    .replace(/(^| )à tout le moins /g, '$1pour le moins ')
    .replace(
      /^(je|tu|il|elle|nous|vous|ils|elles) ne (suis|es|est|sommes|êtes|sont) pas d'accord avec /,
      '$1 $2 en désaccord avec ',
    )
    .replace(/^je voulais savoir si /, 'je me demandais si ')
    .replace(/^je me posais la question de savoir si /, 'je me demandais si ')
    .replace(/(^| )s'entendre sur /g, "$1se mettre d'accord sur ")
    .replace(/(^| )ce qui importe /g, '$1ce qui compte ')
    .replace(
      /(^| )(?:(il|elle) s'en alla|(ils|elles) s'en allèrent)(?= |$)/g,
      (_, start, one, many) => start + (one ? one + ' partit' : many + ' partirent'),
    )
    .replace(/ est quelqu'un de (?=très |vraiment |assez |plutôt |particulièrement )/, ' est ')
  if (/\b(?:like|likes)\b/.test(source))
    x = x.replace(
      /^(j'aime|tu aimes|il aime|elle aime|nous aimons|vous aimez|ils aiment|elles aiment) bien /,
      '$1 ',
    )
  if (/\b(?:would you like|do you want)\b/.test(source))
    x = x.replace(/^(vous souhaitez|tu souhaites) (?=\p{L})/u, (_, s) =>
      s.startsWith('tu') ? 'tu veux ' : 'vous voulez ',
    )
  if (/\b(?:where|at the heart of|located)\b/.test(source))
    x = x.replace(
      /(^| )se (trouve|trouvent) /g,
      (_, start, v) => start + (v === 'trouve' ? 'est ' : 'sont '),
    )
  if (/\b(?:need|must|have to)\b/.test(source)) {
    x = x
      .replace(/^il est nécessaire d'avoir (un|une|des) /, 'il faut $1 ')
      .replace(/^j'aurais besoin de (\p{L}+s)(?= |$)/u, 'il me faudrait des $1')
      .replace(/^il faut qu'on (\p{L}+)(?= |$)/u, (all, v) => {
        const forms = morphologyIndex()
          .fr.get(v)
          ?.filter((f) => f.index === 2 && f.tense === 'subjonctif présent')
        return forms?.length === 1 && /^you (?:need|must|have to)/.test(source)
          ? 'il faut ' + forms[0].lemma
          : all
      })
  }
  if (/^what do you need\b/.test(source))
    x = x.replace(/^de quoi (?:tu as|as tu) besoin(?= |$)/, "qu'est ce qu'il te faut")
  if (/\b(?:all|everyone|everybody)\b/.test(source))
    x = x.replace(/(^| )tout le monde (\p{L}+)(?= |$)/gu, (all, start, v) => {
      const forms = morphologyIndex()
        .fr.get(v)
        ?.filter((f) => f.index === 2 && f.tense === 'present')
      const plural = forms?.length === 1 && verbs[forms[0].lemma].present[5]
      return plural ? start + 'tous ' + plural : all
    })
  return x
}
