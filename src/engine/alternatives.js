// Only rotate a whole introductory clause at a known comma boundary.
// Compare both spans against the reference: no bag-of-words matching.
function frontedClause(text, q) {
  const fr = q.m === 2
  const opening = fr
    ? /^(?:si |s'il|en \p{L}+ant |quand |lorsqu[e']|après avoir |avant de |pendant que |bien que |même si )/u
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
  if (source.startsWith("c'est combien un")) x = x.replace(/^how much is it for /, 'how much is ')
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
  ['choisir sélectionner', 'choose select pick pick_out'],
  ['ramasser récupérer', 'collect pick_up'],
  ['terminer finir achever', 'finish complete'],
  ['raconter relater', 'recount narrate relate'],
  ['mentionner citer', 'mention cite'],
  ['établir déterminer', 'establish determine'],
  ['changer modifier', 'change modify alter'],
  ['montrer indiquer', 'show indicate demonstrate'],
  ['souligner', 'emphasise emphasize stress point_out'],
  ['contourner éluder', 'sidestep dodge evade'],
  ['évaluer mesurer', 'assess measure evaluate'],
  ['résumer synthétiser', 'summarise summarize sum_up'],
  ['reconstruire rebâtir', 'rebuild reconstruct'],
  ['soutenir étayer', 'support substantiate back_up'],
  ['détruire démolir', 'destroy demolish'],
  ['préciser clarifier', 'specify clarify explain'],
  ['raccourcir', 'shorten trim'],
  ['contacter joindre', 'reach contact get_hold_of'],
  ['collecter recueillir', 'collect gather'],
  ['distribuer répartir', 'distribute allocate'],
  ['recharger', 'charge recharge'],
  ['réserver', 'reserve book'],
  ['comprendre', 'understand comprehend'],
  ['prononcer', 'pronounce say'],
  ['goûter', 'taste try sample'],
  ['esquiver', 'avoid dodge sidestep'],
  ['reproduire copier', 'copy reproduce'],
  ['révéler', 'reveal disclose'],
  ['répondre donner_une_réponse', 'answer reply respond'],
  ['aider donner_un_coup_de_main', 'help assist give_a_hand'],
  ['téléphoner passer_un_coup_de_fil', 'phone call make_a_phone_call'],
  ['négocier', 'negotiate bargain'],
  ['discuter_de parler_de', 'discuss talk_about'],
  ['montrer indiquer', 'show indicate'],
  ['prouver démontrer', 'prove show demonstrate'],
  ['paraître sembler', 'appear seem look'],
  ['terminer finir', 'finish end'],
  ['conduire_à mener_à aboutir_à entraîner', 'lead_to result_in bring_about'],
  ['entraîner provoquer', 'cause bring_about'],
  ['contester remettre_en_question', 'challenge question call_into_question'],
  ['reproduire copier', 'reproduce copy'],
  ['établir démontrer', 'establish show'],
  ['examiner étudier', 'examine consider look_at'],
  ['observer constater', 'observe note notice'],
  ['comprendre saisir', 'understand comprehend grasp'],
  ['faire_apparaître révéler', 'reveal bring_out'],
  ['souligner mettre_en_évidence', 'highlight underline emphasize stress'],
  ['souligner insister_sur', 'stress emphasize emphasise'],
  ['reconnaître admettre', 'recognize acknowledge admit'],
  ['concerner', 'concern relate_to'],
  ['essayer_de tenter_de', 'try_to attempt_to'],
  ['chercher essayer_de_trouver', 'look_for search_for try_to_find'],
  ['rentrer_chez_nous rentrer_à_la_maison', 'go_home return_home'],
  ['visiter aller_voir', 'visit go_and_see'],
  ['voir consulter', 'see visit'],
  ['manger prendre_le_repas', 'eat have_a_meal'],
  ['réserver faire_une_réservation', 'book reserve make_a_reservation'],
  ['payer régler', 'pay settle'],
  ['coûter revenir_à', 'cost come_to'],
  ['trouver_une_solution trouver_une_réponse', 'find_a_solution'],
  ['éviter_les_retards éviter_tout_retard', 'avoid_delays'],
  ['habiter vivre résider', 'live reside'],
  ['travailler bosser', 'work'],
  ['recevoir obtenir', 'receive get'],
  ['baisser réduire', 'lower reduce cut'],
  ['agir', 'act take_action'],
  ['décider prendre_la_décision', 'decide make_the_decision'],
  ['changer modifier', 'change alter'],
  ['reporter remettre_à_plus_tard', 'postpone put_off'],
  ['annuler', 'cancel call_off'],
  ['apprécier aimer', 'like enjoy'],
  ['adorer aimer_beaucoup', 'love really_like'],
  ['exiger nécessiter', 'require demand'],
  ['croire penser', 'think believe reckon'],
  ['penser_à envisager', 'consider think_about think_of'],
  ['remarquer noter', 'notice note'],
  ["compter avoir_l'intention_de", 'intend_to plan_to'],
  ["acheter faire_l'acquisition_de", 'buy purchase acquire'],
  ['indiquer préciser', 'indicate specify'],
  ['choisir opter_pour', 'choose opt_for select'],
  ['avoir_lieu se_dérouler', 'take_place happen occur'],
  ['résoudre régler', 'solve resolve'],
  ['proposer suggérer', 'propose suggest'],
  ['interdire', 'ban prohibit forbid'],
  ['autoriser permettre', 'allow permit'],
  ['fournir donner', 'provide give'],
  ['refuser', 'refuse decline turn_down'],
  ['remplacer', 'replace substitute_for'],
  ['décrire', 'describe depict'],
  ['expliquer', 'explain account_for'],
  ['améliorer', 'improve enhance'],
  ['éviter', 'avoid steer_clear_of'],
  ['dépendre_de', 'depend_on hinge_on'],
  ['souhaiter vouloir', 'would_like'],
  ['chercher rechercher', 'look_for search_for seek'],
  ['habiter vivre', 'live reside'],
  ['penser croire', 'think believe'],
  ['finir terminer', 'finish complete'],
  ['préciser clarifier', 'clarify make_clear'],
  ['obtenir décrocher', 'obtain secure'],
  ['écarter exclure', 'rule_out exclude'],
  ['garder conserver', 'keep retain'],
  ['paraître sembler', 'seem appear'],
  ['financer', 'fund finance'],
  ['prévoir prédire', 'predict foresee'],
  ['déclencher susciter', 'spark trigger'],
  ['entendre compter', 'intend plan'],
  ['soutenir affirmer', 'argue maintain assert'],
  ['suggérer insinuer', 'imply suggest'],
  ['plaisanter blaguer', 'joke kid'],
  ['émouvoir toucher', 'move touch'],
  ['élargir étendre', 'extend expand broaden'],
  ['admettre accepter', 'admit allow'],
  ['arriver parvenir', 'arrive reach'],
  ['détester', 'hate detest'],
  ['admettre supposer', 'assume suppose'],
  ['retrancher supprimer', 'cut remove'],
  ['contrarier', 'bother annoy'],
  ['concéder accorder', 'grant concede'],
  ['dresser établir', 'draw_up prepare'],
  ['annoncer', 'announce declare'],
  ['aider assister', 'help assist'],
  ['réparer', 'fix repair mend'],
  ['permettre autoriser', 'permit allow'],
  ['découvrir', 'discover find_out'],
  ['offrir proposer', 'offer'],
  ['exiger', 'require demand'],
  ['montrer démontrer', 'show demonstrate'],
  ['renforcer', 'strengthen reinforce'],
  ['empêcher', 'prevent stop'],
  ['reconnaître admettre', 'acknowledge admit'],
  ['diminuer baisser', 'decrease decline'],
  ['réduire', 'reduce cut_down'],
  ['résoudre', 'solve resolve'],
  ['utiliser employer', 'use employ'],
  ['conseiller recommander', 'advise recommend'],
  ['réaliser accomplir', 'achieve accomplish'],
  ['examiner étudier', 'examine consider'],
  ['décaler reporter', 'postpone put_off'],
  ['approuver', 'approve endorse'],
  ['éviter', 'avoid avert'],
  ['repasser', 'return come_back'],

  ['désirer vouloir', 'want'],
  ['souhaiter', 'wish want'],

  ['suggérer', 'recommend suggest'],
  ['augmenter', 'increase go_up'],

  ['adorer', 'adore love'],
  ['retrouver', 'meet see_each_other'],
  ['rencontrer', 'meet see_each_other'],
  ['refuser', 'refuse deny'],
  ['blesser', 'hurt injure'],
  ['surprendre étonner', 'surprise astonish'],
  ['disparaître', 'disappear vanish'],
  ['mériter', 'deserve merit'],
  ['forcer obliger', 'force compel'],
  ['soutenir appuyer', 'support back'],
  ['causer provoquer', 'cause create'],
  ['répondre', 'respond reply answer'],
  ['contraindre obliger', 'force compel'],
  ['supposer présumer', 'suppose assume'],
  ['aborder examiner', 'approach'],
  ['poser créer', 'create pose'],
  ['subsister rester', 'remain'],
  ['poursuivre continuer', 'continue keep_going'],
  ['revenir incomber', 'fall_to'],
  ['rappeler', 'call_back phone_back'],
  ['incliner inciter', 'incline'],
  ['réagir', 'react respond'],
  ['participer', 'participate take_part'],
  ['dépendre remettre', 'depend_on rely_on'],
  ['tenter', 'try attempt'],
  ['autoriser', 'allow permit'],
  ['interdire', 'forbid prohibit'],
  ['rejeter', 'reject turn_down'],
  ['refuser', 'turn_down refuse'],
  ['vérifier', 'check verify'],
  ['planifier prévoir', 'plan'],
  ['traduire', 'translate render'],
  ['arriver', 'arrive get_there'],
  ['réserver', 'book reserve'],
  ['recommander conseiller', 'recommend suggest'],
  ['trouver', 'find locate'],
  ['obtenir', 'get obtain'],
  ['recevoir', 'get receive'],
  ['réduire', 'reduce cut_down_on'],
  ['continuer', 'continue carry_on'],
  ['entraîner provoquer causer', 'lead_to result_in'],
  ['masquer dissimuler', 'hide conceal'],
  ['prétendre affirmer', 'claim'],
  ['contester', 'challenge dispute'],
  ['viser', 'aim seek'],
  ['omettre oublier', 'omit leave_out'],
  ['appuyer', 'support back_up'],

  ['diminuer baisser', 'fall decrease'],
  ['monter augmenter', 'rise go_up'],
  ['chercher', 'look_for search_for'],
  ['plaire', 'like enjoy'],
  ['penser croire', 'think'],
  ['récupérer', 'pick_up collect'],
  ['entendre comprendre', 'understand'],
  ['enlever retirer', 'remove'],
  ['refuser', 'decline refuse'],
  ['finir terminer', 'finish end'],
  ['prévenir', 'warn alert'],
  ['découvrir', 'find_out discover'],
  ['protéger', 'protect safeguard'],
  ['essayer tenter', 'try'],
  ['recommencer', 'start_again restart'],
  ['réexaminer', 'review reconsider'],
  ['démontrer montrer', 'demonstrate show'],
  ['réduire', 'reduce cut'],
  ['retarder reporter', 'delay postpone'],
  ['améliorer', 'improve enhance'],
  ['commencer débuter', 'start begin'],
  ['terminer achever finir', 'finish complete'],
  ['commencer amorcer', 'begin start'],
  ['sembler paraître', 'seem appear'],
  ['demeurer rester', 'remain stay'],
  ['habiter vivre', 'live'],
  ['marcher fonctionner', 'work function'],
  ['informer prévenir avertir', 'inform notify'],
  ['comprendre saisir', 'understand grasp catch comprehend'],
  ['arriver survenir', 'happen occur take_place'],
  ['se_produire', 'happen occur take_place'],
  ['aboutir', 'succeed work_out'],
  ['considérer envisager', 'consider contemplate think_about'],
  ['changer modifier', 'change alter'],
  ['souligner préciser', 'point_out note'],
  ['préciser clarifier', 'clarify make_clear'],
  ['poursuivre continuer', 'continue carry_on go_on'],
  ['augmenter', 'increase rise go_up'],
  ['diminuer baisser', 'decrease fall go_down'],
  ['tenter essayer', 'try attempt'],
  ['annoncer déclarer', 'announce declare'],
  ['relever remarquer', 'notice observe'],
  ['atteindre', 'reach attain'],
  ['arriver parvenir', 'manage succeed'],
  ['vérifier contrôler', 'verify check'],
  ['échouer', 'fail fall_through'],
  ['disparaître', 'disappear vanish'],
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
  ['téléphoner', 'phone call ring ring_up'],
  ['appeler_pour téléphoner_pour', 'phone call ring ring_up'],
  ['appeler téléphoner_à', 'phone call ring ring_up'],
  ['aider donner_un_coup_de_main_à', 'help assist'],
  ["demander_un_coup_de_main demander_de_l'aide", 'ask_for_help'],
  ['choisir faire_un_choix', 'choose make_a_choice'],
  ['choisir opter_pour', 'choose opt_for'],
  ['répondre donner_une_réponse', 'reply answer'],
  ['déménager changer_de_logement', 'move_house move_home'],
  ['attendre patienter', 'wait'],
  ['revenir être_de_retour', 'come_back return'],
  ['acheter', 'buy purchase'],

  ['parler', 'speak talk'],
  ['revenir', 'return come_back'],
  ['partir', 'leave go_away'],
  ['intervenir', 'intervene step_in'],
  ['démissionner', 'resign step_down'],
  ['inscrire', 'register sign_up'],
  ['augmenter', 'rise go_up'],
  ['joindre', 'contact reach'],
  ['collecter récupérer', 'collect pick_up'],
  ['informer prévenir avertir', 'tell inform'],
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
    if (!token || typeof token !== 'string' || !/^[\p{L}']+(?: [\p{L}']+){0,5}$/u.test(token)) return
    const map = tables[lang]
    if (!map.has(token)) map.set(token, [])
    map.get(token).push({ family, slot })
  }
  const families = actionFamilies.slice()
  for (const edge of lexicalEdges) {
    if (!edge.startsWith('0 p ')) continue
    const [, , source, verb, alternative] = edge.split(' ')
    families.push([source, verb + ' ' + alternative])
  }
  families.forEach(([fr, en], family) => {
    for (const term of fr.split(' ')) {
      const [lemma, ...tail] = term.split('_')
      const french = (form, slot) => {
        if (form) add(1, [form, ...tail].join(' '), family, slot)
      }
      french(lemma, 'inf')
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
        if (Array.isArray(forms)) forms.forEach((w, i) => french(w, tense + i))
        else
          for (const [person, i] of [
            ['il', 2],
            ['ils', 5],
          ])
            if (typeof forms?.[person] === 'string') french(forms[person], tense + i)
      }
      const pp = row['past participle']
      if (pp && typeof pp === 'string')
        for (const ending of ['', 'e', 's', 'es']) french(pp + ending, 'pp' + ending)
    }
    for (const term of en.split(' ')) {
      const [lemma, ...particles] = term.split('_'),
        particle = particles.join(' ')
      const [past, pp = past] = englishParts[lemma] || [regularPast(lemma)]
      const third =
        lemma.replace(/([^aeiou])y$/, '$1ie') + (/(?:ss|sh|ch|x|o|z|s)$/.test(lemma) ? 'es' : 's')
      const ing =
        lemma
          .replace(/e$/, '')
          .replace(/^(step|begin|get|kid|cut|omit|stop|permit|prefer|submit)$/, '$1' + lemma.at(-1)) +
        'ing'
      ;[lemma, third, past, pp, ing].forEach((w, i) =>
        add(0, particle ? w + ' ' + particle : w, family, i),
      )
    }
  })
  return (actionTables = tables)
}

// Match complete verb spans in order. A source sense may license one
// substitution. Neither articles nor arguments can be skipped. Try a
// shared particle or stem as part of a verb before excluding it.
function alignedActions(ref, answer, q) {
  if (q.context || translationKind(q) !== 'sentence' || !q.fr || !q.prompt) return false
  const lang = q.m === 2 ? 1 : 0
  const tokens = (s) => (lang ? s.replace(/^j'(?=[aeiouàéèêîôû])/, 'je ') : s).split(' ')
  if (lang && /^je [aeiouàéèêîôû]/.test(answer)) return false
  const left = tokens(ref),
    right = tokens(answer)
  if (Math.abs(left.length - right.length) > 5) return false
  const maps = verbAlternatives(),
    target = maps[lang]
  const evidence = new Set()
  const src = norm(lang ? q.prompt : q.fr)
    .replace(/'(?:d|ll) /g, ' ')
    .replace(/\bs'en (?:alla|allèrent|va|vont)\b/g, 'partir')
    .replace(/\b(?:j|l|m|t|s|n|d|qu)'/g, '')
    .split(' ')
  function spans(words, i, table) {
    const hits = []
    let term = ''
    for (let k = i; k < Math.min(words.length, i + (table === maps[0] ? 5 : 6)); k++) {
      term += (k === i ? '' : ' ') + words[k]
      const particles = /^(?:up|out|off|over|in|back)$/
      const pronoun = /^(?:it|us|you|him|her|them|me)$/
      const misplaced =
        table === maps[0] && k === i + 1 && particles.test(words[k]) && pronoun.test(words[k + 1])
      if (!misplaced) for (const r of table.get(term) || []) hits.push({ ...r, next: k + 1 })
      // Keep the intervening object and require the other side to match it.
      if (table === maps[0] && k > i + 1 && k <= i + 4 && particles.test(words[k])) {
        const object = words.slice(i + 1, k)
        if (
          object.length === 1
            ? pronoun.test(object[0])
            : /^(the|a|an|my|our|their|his|her|your|this|that)$/.test(object[0])
        )
          for (const r of table.get(words[i] + ' ' + words[k]) || [])
            hits.push({ ...r, next: k + 1, object })
      }
    }
    return hits
  }
  for (let i = 0; i < src.length; i++)
    for (const r of spans(src, i, maps[1 - lang])) evidence.add(r.family)
  if (!evidence.size) return false
  function visit(i, j, used) {
    while (i < left.length && left[i] === right[j]) {
      i++
      j++
    }
    if (i === left.length && j === right.length) return used.length > 0
    if (used.length === 2) return false
    for (let back = 0; back <= Math.min(2, i, j); back++) {
      if (back && left[i - back] !== right[j - back]) break
      const start = i - back
      const before = left.slice(Math.max(0, start - 5), start)
      const subject =
        before
          .join(' ')
          .replace(/qu'on/g, 'on')
          .match(
            /(?:^| )(je|tu|il|elle|on|nous|vous|ils|elles)(?: (?:ne|me|te|se|nous|vous|lui|leur|y|en|le|la|les))*$/,
          )?.[1] || ''
      const person = lang ? frSubjects.indexOf(subject.replace(/^elle/, 'il').replace(/^on$/, 'il')) : -1
      const aux = before
        .filter((w) => !/^(?:just|already|recently|never|not|also|finally)$/.test(w))
        .at(-1)
      const perfect = /^(?:has|had|have|is|was|were|are|be|been|being)$/.test(aux)
      for (const r of spans(left, start, target)) {
        if (r.next < i || !evidence.has(r.family) || used.includes(r.family)) continue
        if (person >= 0 && !r.slot.endsWith(String(person))) continue
        if (!lang && [2, 3].includes(r.slot) && r.slot !== (perfect ? 3 : 2)) continue
        for (const s of spans(right, j - back, target)) {
          if (s.family !== r.family || r.slot !== s.slot || s.next < j || (r.next === i && s.next === j))
            continue
          if (r.object && s.object) continue
          if (r.object && !r.object.every((w, n) => right[s.next + n] === w)) continue
          if (s.object && !s.object.every((w, n) => left[r.next + n] === w)) continue
          if (
            visit(r.next + (s.object?.length || 0), s.next + (r.object?.length || 0), [
              ...used,
              r.family,
            ])
          )
            return true
        }
      }
    }
    return false
  }
  return visit(0, 0, [])
}
// Small bilingual sense inventory, separate from the inflection logic.
// Each side licenses the other only when the source contains that sense.
// Never treat two words as equivalent via a chain of shared glosses.
const extraLexicalSenses = [
  ['argument', 'argument|point|line of reasoning'],
  ['raisonnement', 'reasoning|line of reasoning'],
  ['débat', 'debate|discussion'],
  ['exemple', 'example|illustration'],
  ['idée', 'idea|notion'],
  ['auteur|autrice', 'author|writer'],
  ['souci|problème', 'problem|issue|difficulty'],
  ['faute|erreur', 'error|mistake'],
  ['conséquence', 'consequence|result'],
  ['résultat', 'result|outcome'],
  ['avis|opinion|point de vue', 'opinion|view|point of view'],
  ['boulot|travail', 'work|job'],
  ['cinéma|ciné', 'cinema|movie theater'],
  ['début', 'start|beginning'],
  ['fin', 'end|conclusion'],
  ['conclusion', 'conclusion|ending'],
  ['frais', 'fees|charges'],
  ['salaire', 'pay|salary'],
  ['lieu', 'place|location'],
  ['séjour', 'stay|visit'],
  ['photo|photographie', 'picture|photo|photograph'],
]
const lexicalSenses = [
  ['film|cinéma', 'film|movie'],
  ['quartier', 'neighborhood|district'],
  ['pneu', 'tire|tyre'],
  ['valise', 'suitcase|case'],
  ['genre|type', 'kind|type|sort'],
  ['instant|moment', 'moment|instant'],
  ['région', 'area|region'],
  ['information|info', 'information|info'],
  ['répercussion|conséquence', 'consequence|repercussion'],
  ['tarif|prix', 'price'],
  ['cafard|blatte', 'cockroach'],
  ['ordinateur', 'computer|pc'],
  ['portable', 'mobile phone|cell phone'],
  ['magasin', 'store|shop'],
  ['vélo|bicyclette', 'bike|bicycle'],
  ['métro', 'metro|subway'],
  ['travail', 'job|work'],
  ['appartement', 'apartment|flat'],
  ['camion', 'lorry|truck'],
  ['ascenseur', 'lift|elevator'],
  ['trottoir', 'sidewalk|pavement'],
  ['essence', 'gasoline|petrol'],
  ['pantalon', 'pants|trousers'],
  ['pull', 'sweater|jumper'],
  ['biscuit', 'cookie|biscuit'],
  ['cinéma', 'cinema|movie theater'],
  ['opportunité|occasion', 'opportunity'],
  ['but|objectif', 'goal|objective|aim'],
  ['méthode', 'method|approach'],
  ['difficulté', 'difficulty|challenge'],
  ['lacune', 'gap|shortcoming'],
  ['preuve', 'proof|evidence'],
  ['erreur', 'mistake|error'],
  ['pénurie', 'shortage|scarcity'],
  ['loi', 'law|statute'],
  ['argument', 'argument|point'],
  ['opinion|avis', 'opinion|view'],
  ['enfant', 'child|kid'],
  ['photo', 'photo|photograph|picture'],
  ['demande|requête', 'request'],
  ['avis', 'opinion|view'],
  ['docteur|médecin', 'doctor'],
  ['sondage', 'poll|survey'],
  ['élève', 'pupil|student'],
  ['tarif', 'price|rate'],
  ['témoignage', 'account|testimony'],
  ['chèque', 'cheque|check'],
  ['habitude', 'habit|custom'],
  ['téléphone', 'telephone|phone'],
  ['résumé', 'summary|overview'],
  ['contrainte', 'constraint|restriction'],
  ['déclaration', 'statement|declaration'],
  ['avocat', 'lawyer|attorney'],
  ['problème', 'problem|issue'],
  ['caddie', 'shopping cart|trolley'],
  ['gare', 'railway station|train station'],
  ['parc d’attractions', 'theme park|amusement park'],
  ['parking', 'car park|parking lot'],
  ['kilo|kilogramme', 'kilo|kilogram'],
  ['litre', 'liter|litre'],
  ['salarié|employé', 'employee|worker'],
  ['sortie', 'trip|outing'],
  ['mot|terme', 'word|term'],
  ['boutique|échoppe', 'shop|store'],
  ['façade', 'façade|facade'],
  ['grand mère', 'grandmother|grandma'],
  ['grand père', 'grandfather|grandpa|grandad|granddad'],

  ['délai', 'time limit|deadline'],
  ['coût', 'cost|expense'],
  ['billet de banque', 'banknote|bill'],
  ['proposition', 'proposal|suggestion'],
  ['changement', 'change|alteration'],
  ['conséquence', 'consequence|result'],
  ['tâche', 'task|job'],
  ['occasion', 'opportunity|chance'],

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
const extraAdjectives = [
  ['difficile', 'difficult|hard|challenging'],
  ['simple|facile', 'simple|easy'],
  ['réel', 'real|genuine'],
  ['clair', 'clear|plain'],
  ['heureux|content', 'happy|pleased'],
  ['rapide', 'quick|fast'],
  ['exact', 'accurate|correct'],
  ['essentiel', 'essential|vital|crucial'],
  ['coûteux|cher', 'expensive|costly'],
]
const adjectives = [
  ['content|satisfait', 'happy|satisfied'],
  ['épineux|délicat', 'thorny|tricky'],
  ['goguenard|moqueur', 'mocking'],
  ['difficile|dur', 'hard|difficult'],
  ['nécessaire|indispensable', 'necessary|essential'],
  ['vaste', 'vast|extensive'],
  ['limité|restreint', 'limited|restricted'],
  ['cher', 'expensive|costly'],
  ['remarquable', 'remarkable|outstanding'],
  ['fatigué', 'tired|weary'],
  ['délicieux', 'delicious|tasty'],
  ['étrange|bizarre', 'strange|odd'],
  ['prudent', 'cautious|careful'],
  ['préoccupé', 'worried|concerned'],
  ['simple', 'simple|straightforward'],
  ['passionnant|captivant', 'fascinating|really interesting'],
  ['rapide|prompt', 'quick|fast'],
  ['omniscient', 'all knowing|omniscient'],
  ['évident', 'obvious|clear'],
  ['important', 'important|significant'],
  ['complexe', 'complex|complicated'],
  ['grave', 'serious|severe'],
  ['solide', 'solid|robust'],
  ['malade', 'ill|sick'],
  ['sale|malpropre', 'dirty'],
  ['énorme|immense', 'huge|immense|enormous'],
  ['petit', 'small|little'],
  ['désuet', 'old fashioned|dated|outdated'],
  ['inévitable|inéluctable', 'inevitable|unavoidable'],
  ['idiot|stupide', 'silly|stupid'],
  ['préoccupant|inquiétant', 'worrying|concerning|a cause for concern'],

  ['utile', 'useful|helpful'],

  ['fréquent|courant', 'frequent|common'],
  ['exact|correct', 'correct|accurate'],
  ['étonnant|surprenant', 'surprising|astonishing'],
  ['épuisé', 'exhausted|worn out'],
  ['excellent', 'excellent|outstanding'],
  ['certain|sûr', 'certain|sure'],

  ['probable', 'likely|probable'],
  ['improbable', 'unlikely|improbable'],
]
// Keep ambiguous English renderings tied to a French source sense.
// These alternatives are directional. An English gloss alone cannot
// choose gender or agreement for a French answer.
const englishPhrases = [
  ['difficile|difficiles', 'hard|difficult|challenging'],
  ['facile|faciles', 'simple|easy|straightforward'],
  ['dangereux|dangereuse', 'dangerous|unsafe'],
  ['inutile|inutiles', 'useless|pointless'],

  ['maths|mathématiques', 'maths|math|mathematics'],
  ['courriel|mail|email|e mail|arobase', 'email|email address|e mail address|e mail'],
  ['portable|téléphone', 'mobile|cellphone|mobile phone|cell phone'],
  ['habitude|normalement|habituellement', 'normally|usually|generally'],
  ['entre temps|pendant ce temps', 'meanwhile|in the meantime'],
  ['beau|belle|beaux|belles|joli|jolie|jolies|magnifique', 'beautiful|lovely|wonderful|gorgeous'],
  ['magnifique|sublime|remarquable|splendide|superbe', 'magnificent|splendid|wonderful|superb|stunning'],
  ['formidable|génial|fantastique', 'fantastic|great|wonderful|marvellous|marvelous'],
  ['vrai|vraie|véritable|réel|réelle', 'real|genuine'],
  ['vraiment|sincèrement', 'really|truly|genuinely|sincerely'],

  ['souvent|force de', 'often|frequently'],
  ['justement|précisément|exactement', 'precisely|exactly'],
  ['simplement|seulement|ne fait que', 'only|merely|just'],
  ['mal|à peine|difficilement|ne peut pas dire', 'hardly|scarcely|barely'],
  ['difficulté|difficultés|dur|dure|difficile|pas facile|peine', 'difficult|hard|challenging|tough'],
  ['facile|beau jeu|simple', 'simple|easy|straightforward'],
  ['content|contente|heureux|heureuse|ravi|ravie', 'happy|glad|pleased|delighted'],
  ['bien|bonne forme|ça va', 'fine|well|ok|okay|all right|alright'],
  ['malade|nausée|mal au coeur', 'sick|ill|unwell'],
  ['libre|disponible', 'free|available'],
  ['petit|petite', 'small|little'],
  ['grand|grande|gros|grosse', 'big|large'],
  ['court|courte|bref|brève', 'short|brief'],
  ['amusant|amusante|drôle', 'funny|amusing'],
  ['fermé|fermée|fermés|fermées', 'closed|shut'],
  ['fini|finie|terminé|terminée|achevé|achevée|achèvera', 'done|finished|over'],
  ['complet|complets|complète', 'fully booked|full|booked up'],
  ['local|locale|régional|régionale', 'local|regional'],
  ['décision|décidé|décide|tranché', 'decided|settled|resolved'],
  ['vrai|juste|raison|correct|corrects|exacts', 'right|correct'],
  ['utile|pratique', 'useful|helpful'],

  ['opinion|avis|point de vue|position', 'view|opinion|point of view|viewpoint|position'],
  ['avis|opinions|points de vue', 'views|opinions|points of view'],
  ['question|problème|souci|enjeu', 'issue|problem'],
  ['résultat|issue|conséquence', 'outcome|result'],
  ['effets|conséquences|résultats', 'effects|consequences'],
  ['écart|différence|distinction', 'distinction|difference'],
  ['raisonnement|thèse|argument|argumentation', 'argument|line of reasoning'],
  ['exemple|illustration', 'example|illustration'],
  ['histoire|récit|conte|fable', 'story|tale'],
  ['version|témoignage|récit', 'account|version of events'],
  ['contrainte|limite', 'constraint|limitation|restriction'],
  ['conclusion|résultat', 'finding|conclusion'],
  ['chiffres|statistiques', 'figures|numbers|statistics'],
  ['travail|boulot|emploi', 'work|job'],
  ['examen', 'exam|examination'],

  ['bus|autobus', 'bus|autobus'],
  ['métro', 'metro|subway|underground'],
  ['vacances', 'holiday|vacation'],
  ['médecin|docteur', 'doctor|physician'],
  ['vendeuse|vendeur', 'salesperson|sales assistant|shop assistant'],
  ['addition', 'bill|check'],
  ['carte|menu', 'menu|list'],

  ['magasin|boutique', 'shop|store'],
  ['maison|chez moi|chez nous', 'house|home'],
  ['stationnement|parking', 'car park|parking lot'],
  ['à gauche', 'on the left|to the left'],

  ['près|proche|côté', 'near|close to|near to'],
  ['plus', 'more time|extra time'],
  ['heure|heures', 'what time|at what time'],
  ['retard|tard', 'late|running late'],
  ['tout à l’heure|plus tard', 'later|later on'],
  ['bientôt|peu de temps', 'soon|shortly'],
  ['soir|soirée', 'this evening|tonight'],
  ['samedi|dimanche|lundi|mardi|mercredi|jeudi|vendredi', 'evening|night'],

  ['dès|quand|lorsque', 'when|once'],

  ['prévu|censé|censée', 'supposed to|expected to'],
  ['à condition|pourvu', 'provided|provided that|as long as|so long as'],
  ['raison|pourquoi', 'why|for what reason'],

  ['effet|fait', 'actually|in fact|as a matter of fact'],
  ['sûr|évidemment|entendu', 'certainly|definitely|of course|naturally'],

  ['surtout|principalement', 'mainly|chiefly|primarily|mostly'],
  ['pourtant|cependant|néanmoins|revanche', 'yet|however|still|nevertheless|nonetheless'],
  ['donc|résulte|conséquent|du coup|ainsi', 'so|therefore|consequently|as a result'],
  ['entendre|comprends|comprend|comprendre|comprenant|saisir', 'understand|comprehend|grasp'],
  ['ressort|montre|indique|révèle', 'shows|indicates|reveals'],

  ['arrivé|passé|produit|eu lieu', 'happened|took place|occurred'],
  ['contact|joindre|joignable', 'reach|get hold of|get in touch with|contact'],
  ['continuer|poursuivre', 'continue|carry on|go on'],
  ['répondre', 'answer|reply|give an answer'],
  ['repose|reposer|repos', 'rest|relax|have a rest'],
  ['parler|discute|discuter', 'speak to|talk to|speak with|talk with'],

  ['soutenir|appuyer', 'support|back up'],
  ['essayer|goûter', 'try|taste|sample'],
  ['attendre|attendiez|attendais', 'expect|anticipate'],
  ['penser|songe|compte', 'planning on|thinking of|thinking about'],
  ['jouer|pratiquer|sport', 'play sport|play sports|do sport|play any sport|do any sport'],
  ['revenir|rentrer', 'come back|return|get back'],
  ['appeler|téléphoner', 'call|phone|ring'],
  ['pense|crois|estime', 'i think|i believe|i reckon|i feel'],
  ['plutôt|mieux|préférerais', 'would rather|would sooner|would prefer to'],
  ['déteste|horreur|supporte pas', "hate|cannot stand|can't stand|can't bear"],
  ['adore|aime beaucoup', 'love|really like'],
  ['indifférent|fiche|moque|égal', 'could not care less|do not care at all'],
  ['manque|reste', 'left|remaining'],
]

const extraModifiers = [
  ['près du|à proximité du', 'near the|close to the'],
  ['juste à côté de', 'right next to|right beside'],
  ['tous les jours|chaque jour', 'each day|every day|daily'],
  ['toutes les semaines|chaque semaine', 'every week|each week|weekly'],
  ['tous les mois|chaque mois', 'every month|each month|monthly'],
  ['tout à fait|absolument', 'absolutely|completely|entirely'],
  ['certainement|bien sûr|évidemment', 'of course|certainly|definitely'],
  ['pourtant|néanmoins|toutefois|cependant', 'yet|however|nevertheless|nonetheless|still'],
  ['mais', 'but|yet'],
  ['de plus|en outre|par ailleurs', 'besides|moreover|furthermore|in addition'],
  ['sinon|autrement', 'otherwise|if not'],
  ['au contraire|bien au contraire', 'on the contrary|quite the opposite'],
  ['en revanche|par contre', 'by contrast|on the other hand|in contrast'],
  ['du moins|au moins', 'at least|at any rate'],
  ['apparemment|en apparence', 'apparently|on the surface|seemingly'],
  ["pour l'essentiel", 'for the most part|largely|mainly'],
  ['à condition que|pourvu que', 'provided|provided that|as long as|providing'],
  ['à cause de|en raison de', 'because of|due to|owing to'],
  ['compte tenu de|étant donné', 'given|in view of|considering'],
  ['en fait|en réalité', 'in fact|actually|in reality'],
  ["de toute façon|quoi qu'il en soit", 'anyway|in any case|at any rate'],
  ['surtout|principalement', 'mainly|primarily|chiefly'],
  ['vraiment', 'really|truly|genuinely'],
  ['très', 'very|really'],
  ['plutôt', 'rather|quite'],
  ['environ|à peu près', 'about|around|approximately|roughly'],
  ['un peu', 'a little|a bit|a little bit'],
  ['à peine', 'barely|hardly|scarcely'],
  ['possible|faisable', 'possible|feasible'],
  ['avoir besoin de', 'need|be in need of'],
  ['il est possible de|on peut', 'one can|we can|it is possible to'],
  ['il est possible que', 'it is possible that|it may be that'],
  ["je préférerais|j'aimerais mieux", 'i would rather|i would prefer to'],
  ["je souhaiterais|je voudrais|j'aimerais", "i would like|i'd like"],
  ['à votre avis|selon vous', 'in your view|in your opinion'],
  ['la question', "the question|what is being asked|what's being asked"],
  ['la raison', 'the reason|the reason why'],
  ['une occasion|une opportunité', 'an opportunity|a chance'],
  ['un avantage', 'an advantage|a benefit'],
  ['un obstacle', 'an obstacle|a barrier|a hurdle'],
  ['une menace', 'a threat|a menace'],
  ['un emploi|du travail', 'a job|work'],
  ['une robe', 'a dress|a frock'],
  ['des bonbons', 'some sweets|some candy'],
  ['un pantalon', 'a pair of trousers|a pair of pants'],
  ["l'école|l'établissement scolaire", 'the school'],
  ["l'hôpital|le centre hospitalier", 'the hospital'],
  ['la raison|le motif', 'the reason'],
  ['le document|le papier', 'the document'],
  ['la réunion|la rencontre', 'the meeting'],
  ['le plan|le projet', 'the plan'],
  ['avoir raison|être dans le vrai', 'be right'],
  ['il a raison|il est dans le vrai', "he is right|he's right"],
  ["trop cher|d'un prix trop élevé", 'too expensive'],
  ['chez nous|à la maison', 'home|at home'],
  ["le prix est trop élevé|c'est trop cher", "it is too expensive|it's too expensive"],
  ['le mois prochain|le mois qui vient', 'next month'],
  ['une photo|une photographie', 'a picture|a photo|a photograph'],
  ['et vous|et toi', 'and you|what about you|how about you'],
  [
    "de rien|je vous en prie|je t'en prie",
    "you're welcome|you are welcome|don't mention it|my pleasure",
  ],
  ["je suis d'accord|je partage cet avis", 'i agree|i am in agreement'],
  ["je ne suis pas d'accord|je ne partage pas cet avis", 'i disagree|i do not agree'],
  ['au fait|à propos', 'by the way|incidentally'],
  ['à mon sens|de mon point de vue', 'as far as i am concerned|from my point of view|in my opinion'],
  ['tout de suite|immédiatement', 'right now|immediately|straight away|at once'],
  ["pour commencer|tout d'abord", 'to begin with|to start with|first of all'],
  ["en d'autres termes|autrement dit", 'in other words|to put it another way'],
  ['mot pour mot', 'word for word|verbatim'],
  ["il s'agit de", 'it is about|it concerns'],
  ['en particulier|notamment', 'in particular|particularly|especially'],
  ['vu que|puisque', 'since|given that|seeing as'],
  ['à moins que', 'unless|except if'],
  ['sans doute', 'probably|most likely'],
  ['à la place de', 'instead of|in place of'],
  ['dès que', 'as soon as|once'],
  ['sans aucun doute', 'without a doubt|undoubtedly|without any doubt'],
  ['bien que|quoique', 'although|though|even though'],
  ['en fin de compte|finalement|au final', 'in the end|ultimately|eventually'],
  ['au départ|initialement', 'at first|initially|to begin with'],
  ['d’abord|en premier lieu', 'first|first of all|to start with'],
  ['bref|en somme|en résumé', 'in short|in brief|to sum up|in a nutshell'],
  ['en conséquence|par conséquent|du coup', 'as a result|consequently|therefore|so'],
  ['pour cette raison', 'for this reason|for that reason|as a result'],
  ['sur le champ|immédiatement|tout de suite', 'immediately|at once|right away|straight away'],
  ['pour le moment|pour l’instant|en ce moment|actuellement', 'at the moment|currently|at present'],
  ['souvent|fréquemment', 'often|frequently'],
  ['presque|pratiquement', 'almost|nearly'],
  ['de nouveau|encore une fois|à nouveau', 'once again|again|once more'],
  ['à l’époque', 'at the time|back then|in those days'],
  [
    'à mes yeux|pour moi|selon moi|à mon sens|à mon avis',
    'in my view|in my opinion|to my mind|as i see it',
  ],
  ['à vrai dire|en réalité|en fait', 'in fact|actually|in reality'],
  ['en d’autres termes|autrement dit', 'in other words|to put it another way|put differently'],
  ['pouvoir|en mesure de|capable de', 'able to|in a position to'],
  ['au contraire', 'on the contrary|quite the opposite'],
  ['la veille|le jour précédent', 'the day before|the previous day'],
  ['au moins|à tout le moins', 'at least|at the very least'],
  ['suite à|à la suite de', 'following|in the wake of'],
  ['au sujet de|à propos de', 'about|concerning|regarding'],
  ['afin de|dans le but de', 'in order to|so as to'],
  ['tous les deux|toutes les deux', 'both|both of them'],
  ['en vain', 'in vain|to no avail|without success'],
  ['par hasard', 'by chance|by accident'],
  ['en moyenne', 'on average|on the average'],
  ['heureusement', 'luckily|fortunately'],
  ['malheureusement', 'unfortunately|sadly'],
  ['à peine', 'barely|hardly|scarcely'],
  ['très', 'very|really'],
  ['seulement|uniquement', 'only|solely'],
  ['rien que', 'only|just'],
  ['au lieu de|plutôt que de', 'rather than|instead of'],
  [
    'de temps en temps|parfois|de temps à autre|quelquefois',
    'sometimes|at times|occasionally|from time to time|now and then',
  ],
  ['il y a', 'there is|there’s'],
  ['à plusieurs reprises', 'several times|on several occasions|repeatedly'],
]
const modifiers = [
  ['je voudrais|je souhaiterais', "i'd like|i would like"],
  ["j'aimerais mieux|je préférerais", "i'd rather|i would rather|i would prefer to"],
  ["j'habite|je vis", 'i live'],
  ['personnes|gens', 'people'],

  ['qui ont|ayant', 'people with|people who have'],
  ['tarifs|prix', 'prices|rates'],
  ["d'avis|d'opinions", 'opinions|views'],

  ['arrivé|parvenu', 'arrive at|reach'],
  ['garder|conserver', 'keep'],
  ["d'écarter|d'exclure", 'rule out'],
  ['dressé|établi', 'drew up'],
  ['admis|acceptés', 'allow|allowed'],
  ["d'argent liquide|d'espèces", 'cash'],
  ["n'arrive pas à|ne parviens pas à", "can't|cannot"],
  ['pneu à plat|pneu crevé', 'flat tyre|flat tire'],
  ['à plat|crevé', 'flat tire|flat tyre'],
  ['pas de problème|il y a pas de problème', 'no problem'],

  ['fait marrer|fait rire', 'cracks me up|makes me laugh'],
  ['appartient|revient', 'up to'],
  ['la légende raconte|la légende dit', 'legend has it'],
  ["je déteste|j'ai horreur de", 'i hate'],
  ['du littoral|côtières', 'coastal towns'],
  [
    "en l'état actuel des connaissances|au vu de ce que nous savons aujourd'hui",
    'given what we currently know',
  ],
  ["je soutiendrai|je défendrai l'idée", 'i will argue'],

  ['travaillons', 'work|have jobs'],
  ['prends', 'shall i|should i'],
  ['comment', 'how do you get to|how do you go to'],
  ['quelle direction', 'which way|what way'],
  ['train pour', 'train for|train to'],
  ['manger', 'having|eating'],
  ['et avec ceci', 'anything else|would you like anything else'],
  ['conseillez', 'advise me to|recommend i'],
  ['voulait', 'wanted|wished for'],
  ['monter', 'taking|bringing'],
  ['de côté', 'put some aside|save some'],
  ['prévu', 'foreseen|predicted'],
  ['répondre', 'give you an answer|answer you'],
  ["j'y viens", 'coming to|getting to'],
  ['un premier', 'initial|early'],
  ['plaindrait', 'feel sorry for|pity'],
  ["s'en fut", 'went away|left'],
  ['passé', 'went through|examined'],
  ['suffit', 'does the job|is enough'],

  ['sinon', 'otherwise|or'],
  ['a tourné court', 'ended abruptly|came to an abrupt end'],
  ["a tout d'un", 'has all the makings of|looks very much like'],
  ['contrarié', 'bothered|annoyed'],

  ['ah bon', 'oh really|really'],
  ["d'accord|ok", 'ok|okay|all right'],
  ['ça sent', 'that smells|it smells'],
  ['avoir mal|ne va pas', 'what is wrong|what is the matter'],
  ['pour combien de personnes|pour combien de gens', 'for how many people'],
  ["chambre d'hôtes", 'b&b|bed and breakfast'],
  ['maillot de bain', 'swimming costume|swimsuit|bathing suit'],
  ['pharmacie', "chemist's|pharmacy|drugstore"],
  ["pièce d'identité", 'some identification|any identification|any id|some id'],
  ['peut être', 'may|might'],
  ['à pied', 'walk|go on foot'],
  ['horaires', 'working hours|hours of work'],
  ['pas de problème', 'no problem|that is no problem'],
  ['parce que|car', 'because|since'],
  ['en plus|supplémentaires', 'more|additional|extra'],
  ['ça vous dérange|ça te dérange', 'do you mind|would you mind'],
  ['ça vous va|ça te va', 'all right|ok|okay'],
  ['grand père', 'grandad|grandfather|grandpa|granddad'],
  ["j'aimerais mieux|je préférerais", 'would rather|would prefer to'],
  ['se joindre à nous', 'join us|come along'],
  ['un instant|un moment', 'a moment|a minute'],
  ['puisque|comme', 'since|as'],
  ['dommage', 'shame|pity'],
  ['un justificatif|une pièce justificative', 'a supporting document'],
  ['tout à fait|entièrement', 'entirely|completely'],
  ['tout le mois de', 'the whole of|all of'],
  ['ça te dirait', 'fancy|feel like'],
  ['grande bretagne', 'great britain|britain'],
  ['la région|le coin', 'the area'],
  ['à sa place', 'in his place|in his shoes|in his position'],
  ['aube', 'dawn|daybreak'],
  ["il n'empêche", 'even so|nevertheless|nonetheless'],
  ['une éternité', 'in ages|for ages'],
  ['sans parler de|sans compter', 'not to mention|to say nothing of'],
  ['sans parler des', 'not to mention|to say nothing of'],
  ['quelques instants|quelques moments', 'a few moments|a moment'],
  ['soutient', 'argues|maintains|contends'],
  ['faute de quoi|sinon', 'failing which|otherwise'],
  ['bien suivi|bien compris', 'followed|understood'],
  ['se met à|commence à', 'starts|begins'],
  ['refusé|dit non', 'saying no|refusing'],
  ['en clair|autrement dit', 'in other words|put differently'],
  ['puis|ensuite|et puis|et ensuite', 'then|and then'],
  ['le plus difficile|le plus dur', 'hardest|most difficult'],
  ['une deuxième part|une seconde part', 'a second helping|another helping'],
  ['rares sont ceux qui|peu de gens', 'few people|not many people'],
  ["dans un premier temps|tout d'abord", 'first|to begin with'],
  ['admettons|supposons', 'assume|suppose'],
  ["peu m'importe|il m'importe peu", 'i care little'],
  ['marrer|rire', 'laugh'],
  ['entend', 'intends|plans'],
  ["s'insurgent contre|s'opposent vivement à", 'vehemently oppose|fiercely oppose'],
  ['laisse entendre|insinue', 'implies|suggests'],
  ['gardons nous de|veillons à ne pas', 'take care not to|be careful not to'],
  ['au nom de quoi|pour quelle raison', 'on what grounds'],
  ['fait couler', 'sparked|triggered'],
  ['se dégage|se dessine', 'is emerging'],
  ['me garderais', 'wary of|cautious about'],
  ['seconde écoute|deuxième écoute', 'listening again|another listen'],
  ['quotidien|vie quotidienne', 'daily|everyday'],
  ['me paraît|me semble', 'strikes me as|seems to me to be'],
  ["en l'état actuel", 'currently|now'],
  ['certes|soit', 'granted|admittedly'],
  ['sans mot dire|sans dire un mot', 'without a word'],
  ['il appartient|il revient', 'it is up to'],
  ['à demi mot|discrètement', 'discreetly'],
  ['a fini par', 'eventually|finally'],
  ["jusqu'à", 'so far as|as far as'],
  ['beaucoup moins|bien moins', 'much less|far less'],
  ['au fond|en fin de compte', 'after all'],
  ['peut être', 'perhaps|maybe'],
  ['textuellement', 'word for word|verbatim'],
  ['de peur de|de crainte de', 'for fear of'],
  ['à quoi bon|pourquoi', 'why'],
  ['arrivé à|parvenu à', 'arrive at|reach'],
  ['pris goût', 'developed a taste|acquired a taste'],
  ['faute de mieux', 'for lack of|for want of'],
  ['tôt ou tard', 'sooner or later|eventually'],
  ['en revanche|par contre', 'on the other hand|by contrast'],
  ['pourtant|néanmoins|cependant', 'however|nevertheless|nonetheless'],
  ['en outre|de plus', 'moreover|furthermore|in addition'],
  ['à cause de', 'because of|due to|owing to'],
  ['aussitôt que|dès que', 'as soon as'],
  ['en ce moment|actuellement', 'currently|at the moment|right now'],
  ['en général|généralement', 'usually|generally|in general'],
  ['à peu près|environ', 'about|around|approximately|roughly'],
  ['parfois|quelquefois', 'sometimes|at times'],
  ['chaque année|tous les ans', 'every year|each year'],

  ['de temps en temps|de temps à autre', 'from time to time|now and then|occasionally'],
  ['en raison de', 'due to|because of|owing to'],
  ['afin de', 'in order to'],
  ['à condition que|pourvu que', 'provided that|as long as'],

  ["d'abord|premièrement", 'firstly|first of all'],
  ["d'ailleurs", 'besides|what is more'],
  ['à vrai dire|à dire vrai', 'to tell the truth|in fact'],
  ['en particulier|notamment', 'in particular|particularly'],
  ['de nos jours', 'nowadays|these days'],
  ['réponse', 'reply|response'],
  ['à qui', 'reply|respond'],
  ['faute de mieux', 'for lack of a better option|for want of a better alternative'],
  ['menacée de', 'at risk of|in danger of'],
  ['juste en face de|en face de', 'opposite'],
  ['plus lentement', 'more slowly|a little slower'],

  ['on aurait dit', 'it looked like|it was like'],

  ['en panne', 'broke down|had a breakdown'],
  ['au juste|précisément', 'precisely|exactly'],

  ['en résumé|en somme', 'in short|in brief'],
  ['en conclusion|pour conclure', 'to conclude|in conclusion|to sum up'],

  ['formidable|merveilleux', 'wonderful|fantastic'],

  ['en jeu', 'at stake|on the line'],
  ['faute de mieux|à défaut de mieux', 'for want of a better alternative|without a better alternative'],

  ['à vélo', 'by bike|by bicycle'],
  ['sûrement|certainement', 'bound to'],
  ['au juste|précisément', 'exactly'],
  ['plus rapide|plus prompte', 'quicker|faster'],

  ['précis|particulier', 'specific|particular'],
  ['précise|particulière', 'specific|particular'],
  ['plus rapide', 'faster|quicker'],
  ['plus solides', 'stronger|more robust'],
  ['plus loin', 'further|farther'],
  ['hypertension', 'high blood pressure|hypertension'],
  ['vue sur la mer', 'sea view|view of the sea'],
  ['station service', 'gas station|petrol station'],
  ['seniors', 'pensioners|senior citizens'],
  ['à part|sauf', 'except|apart from'],
  ['en conclusion|pour conclure', 'to sum up|in conclusion'],
  ['par contre|en revanche', 'on the other hand|however'],
  ['dès que|aussitôt que', 'as soon as|the moment'],
  ['juste après|immédiatement après', 'just after|immediately after'],
  ['juste avant|immédiatement avant', 'just before|immediately before'],
  ['avec plaisir', 'gladly|with pleasure'],
  ['sans mal', 'easily|without difficulty'],
  ['non sans mal|avec difficulté', 'with some difficulty|not without difficulty'],
  ['au juste|précisément', 'exactly|precisely'],
  ['sûrement|certainement', 'surely|certainly'],
  ['en retard|trop tard', 'late'],
  ['faute de mieux|à défaut de mieux', 'for lack of a better option|without a better alternative'],
  ['en somme|en résumé', 'in short|in brief|in summary'],
  ['pour ma part|personnellement', 'for my part|personally'],
  ['sur ce point|à ce sujet', 'on that point|on this point'],
  ['vraiment|réellement', 'really|truly'],
  ['absolument', 'absolutely|completely'],
  ['tant|tellement', 'so much'],
  ['pendant que|tandis que', 'while|whilst'],
  ['ainsi|de cette manière', 'in this way'],
  ['au sens où|dans la mesure où', 'in the sense that'],
  ['au lendemain du|le lendemain du', 'the day after|the day following'],
  ['dès le début', 'from the start|from the beginning'],
  ['de moins|en moins', 'fewer|less'],
  ['du fait de|en raison de', 'because of|owing to'],
  ['malgré|en dépit de', 'despite|in spite of'],
  ['à nouveau|encore une fois', 'again|once again'],
  ["dans l'ensemble", 'on the whole|overall'],
  ['pourtant|malgré tout', 'nevertheless|nonetheless'],
  ['par conséquent|de ce fait', 'therefore|as a result'],
  ['en face de', 'opposite|across from'],
  ['sous couvert|sous prétexte', 'under the guise|under the pretext'],
  ['simplement', 'simply|just'],
  ['dixit', 'according to|so says'],
  ['en fait', 'in fact|actually'],
  ['au départ|au début', 'at first|initially'],
  ['vivement|fortement', 'highly|strongly'],
  ['en tout cas|de toute façon', 'in any case|anyway|in any event'],
  ['plutôt|assez', 'rather|quite|fairly'],
  ['actuellement|à présent', 'currently|at present'],
  ['franchement|honnêtement', 'honestly|frankly'],
  ['à mon avis|à mon sens', 'in my opinion|in my view|to my mind'],
  ['de mémoire|si je me souviens bien', 'as i recall|from memory'],
  ['avec le recul', 'in hindsight|looking back'],
  ['facilement|sans difficulté', 'easily|without difficulty'],
  ['midi', 'noon|midday'],
  ['précisément|exactement|justement', 'precisely|exactly'],
  ['pendant|durant', 'during'],
  ['dernièrement|récemment', 'recently|lately'],
  ['pour le moment|pour l’instant', 'for now|for the time being'],
  ['tout à coup|soudain', 'suddenly|all of a sudden'],
  ['à nouveau|de nouveau', 'again|once again'],
  ['ensuite|par la suite', 'afterwards|subsequently'],
  ['auparavant|précédemment', 'previously|beforehand'],
  ['sous couvert de|sous prétexte de', 'under the guise of|under the pretext of'],
  ['pardon|excusez moi', 'sorry|excuse me'],
  ['en tête de|au début de', 'at the start of|at the beginning of'],
  ['de jour comme de nuit|jour et nuit', 'day and night|night and day'],
  ['du moins|au moins', 'at least'],
  ['par ailleurs|en outre', 'furthermore|moreover'],
  ['au sujet de|à propos de', 'about|regarding'],
  ['quelqu’un|une personne', 'someone|somebody'],
  ['sans doute|probablement', 'probably'],
  ['la veille du|le jour avant le', 'the day before'],
  ['en majuscules', 'in capitals|in capital letters|in uppercase'],
  ['en minuscules', 'in lowercase|in lower case'],
  ['au lieu de|plutôt que de', 'instead of|rather than'],
  ['en permanence|constamment', 'constantly|all the time'],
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
let senseTables, extraTables
function senseIndex(everyday = false, extra = false) {
  if (extra && extraTables) return extraTables
  if (everyday && everydayTables) return everydayTables
  if (!extra && !everyday && senseTables) return senseTables
  const bySource = [new Map(), new Map()]
  function index(fr, en, englishOnly = false) {
    for (const [lang, cues, terms] of [
      [0, fr, en],
      [1, en, fr],
    ]) {
      if (terms.length < 2 || (englishOnly && lang === 1)) continue
      for (const cue of cues) {
        const key = cue.split(' ')[0]
        const table = bySource[lang]
        if (!table.has(key)) table.set(key, [])
        table.get(key).push({ cue, terms })
      }
    }
  }
  if (everyday) {
    for (const [fr, en] of everydaySenses) index(norm(fr).split('|'), norm(en).split('|'))
    return (everydayTables = bySource)
  }
  for (const [fr, en] of extra ? extraLexicalSenses : lexicalSenses) {
    const a = norm(fr).split('|'),
      b = en.split('|')
    index(a, b)
    if (!a.concat(b).some((w) => /[sx]$/.test(w) || w === 'how')) {
      index(
        a.map((w) => w + 's'),
        b.map((w) => (w === 'child' ? 'children' : w.replace(/([^aeiou])y$/, '$1ie') + 's')),
      )
    }
  }
  // Keep the agreement slot of each adjective. Invariant endings
  // cannot license an extra feminine marker or a missing plural.
  for (const [fr, en] of extra ? extraAdjectives : adjectives) {
    const stems = fr.split('|')
    for (const feminine of [false, true])
      for (const plural of [false, true]) {
        const forms = stems.map(
          (w) => w + (feminine && !w.endsWith('e') ? 'e' : '') + (plural ? 's' : ''),
        )
        index(forms, en.split('|'))
      }
  }
  for (const [fr, en] of extra ? extraModifiers : modifiers) index(norm(fr).split('|'), en.split('|'))
  if (extra) {
    for (const [fr, en] of englishPhrases) index(norm(fr).split('|'), en.split('|'), true)
    return (extraTables = bySource)
  }
  return (senseTables = bySource)
}
// Evaluate the longest licensed span first. Never use the output of
// one synonym replacement as evidence for a second one.
let everydayTables
function senseKey(x, source, lang, everyday = false) {
  const table = senseIndex(everyday)[lang]
  const src =
    ' ' + source + ' — ' + source.replace(/\b(?:l|d|j|qu)'/g, '').replace(/\bquoiqu'/g, 'quoique ') + ' '
  const substitutions = new Map()
  for (const word of new Set(src.trim().split(' '))) {
    for (const { cue, terms } of table.get(word) || []) {
      if (!src.includes(' ' + cue + ' ')) continue
      for (const term of terms) {
        const current = substitutions.get(term)
        if (!current || current.weight < cue.length)
          substitutions.set(term, { weight: cue.length, to: terms[0] })
      }
    }
  }
  if (!substitutions.size) return x
  const words = x.split(' '),
    out = []
  for (let i = 0; i < words.length;) {
    let next = i + 1,
      value = words[i]
    for (let j = Math.min(i + 6, words.length); j > i; j--) {
      const term = words.slice(i, j).join(' '),
        hit = substitutions.get(term)
      if (!hit) continue
      const before = words[i - 1] || ''
      if (!lang && /^(a|an)$/.test(before) && /^[aeiou]/.test(term) !== /^[aeiou]/.test(hit.to)) break
      if (
        lang &&
        /^(un|une|le|la|mon|ma|ton|ta|son|sa|ce|cet|cette)$/.test(before) &&
        genderOf(term) !== genderOf(hit.to)
      )
        break
      value = hit.to
      next = j
      break
    }
    out.push(value)
    i = next
  }
  return out.join(' ')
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
    x = x.replace(/^de quoi (?:tu as|as tu) besoin(?= |$)/, 'que il te faut')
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
