function everydayEnglishForms(x, source, q) {
  const question = q.fr?.includes('?')
  x = x
    .replace(/\byeah\b/g, 'yes')
    .replace(/\btime's (?=(?:the|dinner|breakfast|lunch|it)\b)/g, 'time is ')
    .replace(/\b(kids'|children's) menu\b/g, "children's menu")
    .replace(/\b(?:in the evening today|this evening)\b/g, 'tonight')
    .replace(/\b(?:tomorrow evening|tomorrow night)\b/g, 'tomorrow night')
    .replace(/\bon ((?:mon|tues|wednes|thurs|fri|satur|sun)day)\b/g, '$1')
    .replace(/\b(?:pardon me|excuse me) /g, 'sorry ')
  if (question) {
    if (/\b(?:avez|as|vendez)\b/.test(source)) x = x.replace(/\bdo you happen to have /, 'do you have ')
    if (/\bil y a\b/.test(source)) x = x.replace(/^do you know if there (is|are) /, '$1 there ')
    if (
      /\b(?:peux|pouvez|peut|pourriez|pourrais)\b/.test(source) &&
      !/\b(?:capable|si|quand|pourquoi)\b/.test(source)
    )
      x = x
        .replace(/^would it be possible for me to /, 'can i ')
        .replace(/^(?:could|may) (i|we) /, 'can $1 ')
        .replace(/^(?:could you|would you be able to) /, 'can you ')
    if (
      /\bon (?:va|prend|achète|commande|demande|regarde|fait|se retrouve|se tutoie|commence)\b/.test(
        source,
      )
    )
      x = x.replace(/^(?:should we|how about we|why do we not|let us) /, 'shall we ')
    if (/^j(?:e |')/.test(source) && !/dois/.test(source))
      x = x.replace(/^(?:would you like me to|should i) /, 'shall i ')
    if (/\b(?:quelle heure|quand)\b/.test(source))
      x = x.replace(/^(?:at what time|when) (?=do |does |is |are |will |can |shall )/, 'what time ')
    if (/\b(?:combien|prix)\b/.test(source)) x = x.replace(/^what is the price of /, 'how much is ')
    if (/\bquell?e?s?\b/.test(source)) x = x.replace(/^which (?=\w+ )/, 'what ')
    if (/\b(?:tu|vous)\b/.test(source))
      x = x
        .replace(/^you are /, 'are you ')
        .replace(/^you (like|play|work|come|live|have|want|take) /, 'do you $1 ')
    if (/\b(?:désirez|voulez|veux|voudriez)\b/.test(source))
      x = x
        .replace(/^would you care for /, 'would you like ')
        .replace(/^do you want to /, 'would you like to ')
  }
  if (/\b(?:vais|vas|allons|va|allez|vont) /.test(source))
    x = x
      .replace(/\bplanning to ([a-z]+)(?= |$)/g, (m, v) =>
        plannedInfinitive(v, source, q) ? 'going to ' + v : m,
      )
      .replace(/^(i|we) (?:plan|intend) to ([a-z]+)(?= |$)/, (m, p, v) =>
        plannedInfinitive(v, source, q) ? p + (p === 'i' ? ' am' : ' are') + ' going to ' + v : m,
      )
      .replace(/^do you (?:plan|intend) to ([a-z]+)(?= |$)/, (m, v) =>
        plannedInfinitive(v, source, q) ? 'are you going to ' + v : m,
      )
  if (/\b(?:aime|aimes|aimez|adore|déteste|horreur)\b/.test(source)) {
    x = x
      .replace(/^i (?:dislike|am not (?:fond of|keen on)) /, 'i do not like ')
      .replace(/^i (?:quite like|am (?:keen on|fond of)) /, 'i like ')
      .replace(/^are you (?:keen on|fond of) /, 'do you like ')
      .replace(/^i (?:adore|am (?:a big fan of|really into)) /, 'i love ')
      .replace(/^i (?:cannot (?:bear|stand)|detest|loathe) /, 'i hate ')
  }
  if (/\b(?:prendre|prends|prendrai)\b/.test(source))
    x = x.replace(/\bi (?:will (?:take|have)|would like) (?=(?:a|an|the|some|these) )/, 'i will have ')
  if (/\b(?:porte|portent|portez)\b/.test(source))
    x = x.replace(/^(he|she) has (?:got )?on /, '$1 is wearing ')
  if (/\b(?:trouve|cherche|cherchez|cherchons)\b/.test(source))
    x = x.replace(/\b(?:trying to find|searching for)\b/, 'looking for')
  if (/\b(?:est|sont|y a)\b/.test(source)) x = x.replace(/\bnear here\b|\bclose by\b/, 'nearby')
  if (/\b(?:m'appelle|t'appelles|appelez|s'appelle)\b/.test(source))
    x = x
      .replace(/\b(her|his|my) name's /, '$1 name is ')
      .replace(/^what are you called(?= |$)/, 'what is your name')
  return x
}

// Everyday register shifts. Only used for free sentence translation.
// Keep negators, complements, agreement and any explicit formality cues.
function everydayFrenchForms(x, source, q) {
  const question = q.fr?.includes('?')
  const casual = !/\b(formal|informal|plural|sir|madam|everyone|guys|both|all of you)\b/.test(source)
  x = x.replace(
    /^(?:moi (?=je |j')|toi (?=tu )|lui (?=il )|elle (?=elle )|nous (?=nous (?:sommes|allons|avons|venons|achetons|faisons|choisissons|lisons|cherchons|habitons|jouons) )|eux (?=ils )|elles (?=elles ))/,
    '',
  )
  // Spoken negatives can omit ne. Never drop pas or license a second negation.
  if (/\b(?:not|never|no|cannot|neither)\b|n't\b/.test(source))
    x = x
      .replace(
        /(^| — )(je|tu|il|elle|on|nous|vous|ils|elles) ne (?=(?:\p{L}+'?)\p{L}* (?:pas|jamais|plus|rien)\b)/gu,
        '$1$2 ',
      )
      .replace(/\bje n'(?=\p{L}+ (?:pas|jamais|plus|rien)\b)/gu, "j'")
      .replace(/\b(ils?|elles?|tu|on|nous|vous) n'(?=\p{L}+ (?:pas|jamais|plus|rien)\b)/gu, '$1 ')
      .replace(/^il (?:n'y a|y a) pas /, 'y a pas ')
  if (question) {
    if (/\b(?:have|got|sell|any|available)\b/.test(source))
      x = x.replace(/^auriez vous /, 'avez vous ').replace(/^vous auriez /, 'vous avez ')
    if (/\b(?:can|could|may|would|please)\b/.test(source))
      x = x
        .replace(/^pourriez vous /, 'pouvez vous ')
        .replace(/^vous pourriez /, 'vous pouvez ')
        .replace(/^(est ce que )?je pourrais /, '$1je peux ')
        .replace(/^pourrais je /, 'puis je ')
        .replace(/^pourrait on /, 'peut on ')
    if (/\b(?:is|are) there\b/.test(source)) x = x.replace(/^il y aurait /, 'il y a ')
    if (/\b(?:would you like|do you want)\b/.test(source))
      x = x.replace(/^(?:désirez vous|vous désirez|voulez vous|vous voulez) /, 'vous voulez ')
    if (/\b(?:price|how much|cost)\b/.test(source))
      x = x
        .replace(
          /^(?:quel est le prix de |c'est combien |combien est ce que (.+) coûte$)/,
          (_, thing) => 'combien coûte ' + (thing || ''),
        )
        .replace(/^quel est le prix du /, 'combien coûte le ')
        .replace(/^quel est le prix d'/, 'combien coûte ')
        .replace(/^(.+) c'est combien$/, 'combien coûte $1')
    if (/^(?:at )?what time|^when\b/.test(source))
      x = x
        .replace(/^(.*) à quelle heure( |$)/, 'à quelle heure $1$2')
        .replace(/^(à quelle heure|quand) (.+) (\p{L}+) (?:t )?il( |$)/u, '$1 $2 $3$4')
    if (/\b(?:where|located)\b/.test(source))
      x = x
        .replace(/^où (?:se trouve|se situe|est situé) /, 'où est ')
        .replace(/^(.+) (?:est|c'est) où$/, 'où est $1')
    if (/\b(?:where|when|why|how)\b/.test(source))
      x = x.replace(/^(tu|vous|on) (\p{L}+) (où|quand|comment)$/u, '$3 $1 $2')
    if (/\b(?:is|are|name|address|number)\b/.test(source))
      x = x
        .replace(/^c'est quoi (ton|votre|son) (numéro|nom)/, 'quel est $1 $2')
        .replace(/^c'est quoi (ton|votre|son) adresse/, 'quelle est $1 adresse')
  }
  if (casual) {
    if (!/\b(?:tu|vous|ton|ta|tes|vos|votre|toi|te)\b/.test(x.replace(/s'il (?:te|vous) plaît$/, '')))
      x = x.replace(/(?:s'il te plaît|je vous prie)$/, "s'il vous plaît")
    if (question && /\byou\b/.test(source) && !/\b(?:your|yours|yourselves|you and)\b/.test(source))
      x = x.replace(/^tu es (?=(?:de |français|libre|marié|sûr|étudiant))/, 'vous êtes ')
  }
  if (/\b(?:i'd like|i would like)\b/.test(source))
    x = x.replace(
      /^(?:j'aimerais|je souhaiterais|je voudrais)(?: avoir)? (?=(?:une?|du|des|de la|de l'|le|la|les) )/,
      'je voudrais ',
    )
  if (/\b(?:going to|plan to)\b/.test(source))
    x = x.replace(
      /^(je compte|nous comptons|on compte) (?=(?:peut être )?\p{L}*(?:er|ir|re)(?: |$))/u,
      (_, p) => (p === 'je compte' ? 'je vais ' : p === 'on compte' ? 'on va ' : 'nous allons '),
    )
  if (/\b(?:we|our|us)\b/.test(source)) {
    x = x
      .replace(
        /^nous sommes (?=(?:de |du |à |en |le |les |[0-9]|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche))/,
        'on est ',
      )
      .replace(/^nous allons /, 'on va ')
      .replace(
        /^nous (achetons|choisissons|lisons|cherchons|habitons|venons|jouons|dînons|avons) /,
        (all, v) => {
          const form = registerIndex().get('3 ' + v)
          return form ? 'on ' + form + ' ' : all
        },
      )
  }
  if (/\b(?:like|love|adore|keen|fond|hate|stand|prefer|rather)\b/.test(source)) {
    x = x
      .replace(/^(?:j'aime|j'apprécie)(?: bien)? /, "j'aime ")
      .replace(/^je n'apprécie pas /, "je n'aime pas ")
      .replace(/^j'aime mieux /, 'je préfère ')
    if (/\b(?:love|adore)\b/.test(source))
      x = x.replace(/^(j'aime|il aime|elle aime) (?:vraiment )?(?:beaucoup|énormément) /, (_, p) =>
        p === "j'aime" ? "j'adore " : p === 'il aime' ? 'il adore ' : 'elle adore ',
      )
    if (/\b(?:hate|stand)\b/.test(source))
      x = x
        .replace(/^j'ai horreur (?:des |du )/, (_, offset, str) =>
          str.startsWith("j'ai horreur des ") ? 'je déteste les ' : 'je déteste le ',
        )
        .replace(/^je ne supporte pas /, 'je déteste ')
  }
  if (/\b(?:would like|i'll have|i'll take|i will have|i will take)\b/.test(source))
    x = x.replace(/^je (?:prendrai|prends|vais prendre) /, 'je prends ')
  if (/\b(?:sorry|apologize)\b/.test(source)) x = x.replace(/^(?:je suis )?désolée?(?= |$)/, 'désolé')
  if (/\b(?:wearing|wears)\b/.test(source))
    x = x
      .replace(
        /^(il|elle) est en (robe|jean|tee shirt)(?= |$)/,
        (_, p, n) => p + ' porte ' + (n === 'robe' ? 'une ' : 'un ') + n,
      )
      .replace(/^(il|elle) a (.+) sur (lui|elle)$/, (all, p, n, t) =>
        (p === 'il' ? 'lui' : 'elle') === t ? p + ' porte ' + n : all,
      )
  if (
    /\b(?:am|pm|past|to|o'clock|midnight|noon|midday)\b|\b(?:it is|it's) \w+ (?:thirty|twenty)/.test(
      source,
    )
  )
    x = x.replace(/\b(\d+) h(?= |$)/g, (_, n) => n + (n === '1' ? ' heure' : ' heures'))
  return x
}

// Index each side by cues in the opposite language.
const everydaySenses = [
  ['bonjour|salut|coucou', 'hello|hi|hey|hi there'],
  ['bonjour|salut', 'good morning|hello|good afternoon'],
  ['au revoir|salut|à bientôt', 'goodbye|bye|bye for now|see you'],
  ['au revoir et|salut et', 'bye|goodbye'],
  ['à bientôt', 'see you soon|see you again soon'],
  ['au revoir à tous|au revoir tout le monde', 'goodbye everyone|goodbye everybody|bye everyone'],
  [
    'merci beaucoup|merci bien|un grand merci|mille mercis',
    'thank you very much|thank you so much|thanks very much|many thanks|thanks a lot|thanks so much',
  ],
  ['merci', 'thanks|thank you'],
  ["de rien|je vous en prie|je t'en prie", 'you are welcome|no problem|my pleasure'],
  ['volontiers|avec plaisir', 'gladly|with pleasure|i would love to|yes please'],
  [
    "oui volontiers|oui avec plaisir|oui s'il vous plaît|oui s'il te plaît",
    'yes please|yes thanks|yes thank you',
  ],
  ["s'il vous plaît|s'il te plaît|je vous prie", 'please'],
  ['désolé|désolée|pardon', 'sorry'],
  ['excusez moi|excuse moi|pardon', 'excuse me|sorry|pardon me'],
  ["bon appétit|bon app'|régale toi|régalez vous", 'enjoy your meal|enjoy your food|enjoy|bon appétit'],
  ['bonne chance', 'good luck|best of luck'],
  ['à demain', 'see you tomorrow|until tomorrow|till tomorrow'],
  ['au fait|à propos', 'by the way|incidentally'],
  [
    'amitiés|amicalement|bien amicalement|toutes mes amitiés',
    'kind regards|best wishes|best regards|all the best',
  ],
  ["bisous|bises|grosses bises|je t'embrasse", 'love|kisses|lots of love|with love'],
  ['amitiés', 'best wishes|regards|best'],
  [
    'comment ça va|ça va|comment allez vous|comment vas tu|vous allez bien|tu vas bien',
    'how are you|how are things|how is it going|how are you doing',
  ],
  ['ça va bien|je vais bien|tout va bien', 'i am fine|i am well|i am doing well|i am good'],
  ['pas trop mal|pas mal|plutôt bien', 'not too bad|not bad|pretty good|not so bad'],
  [
    'beaucoup mieux|bien mieux|ça va beaucoup mieux|je vais beaucoup mieux',
    'a lot better|much better|way better',
  ],
  ['et toi|et vous', 'and you|what about you|how about you'],
  ['attention|fais attention|faites attention', 'watch out|look out|careful|be careful|take care'],
  ['attention à', 'watch|mind|keep an eye on|be careful with'],
  ['tiens|tenez|voilà', 'here you are|here you go|there you go|here'],
  ["après toi|après vous|toi d'abord|passe devant", 'after you|you first|you go first|go ahead'],
  ['entrez|entre|entrez donc', 'come in|please come in|come on in|do come in'],
  ['au feu|il y a le feu|ça brûle|il y a un incendie', 'fire|there is a fire|fire here'],
  ["bon d'accord|bon ok|d'accord alors|eh bien d'accord", 'ok then|okay then|all right then|right ok'],
  [
    'sans problème|pas de problème|pas de souci|aucun problème',
    'no problem|no problem at all|no worries|sure thing',
  ],
  ["d'accord", 'ok|okay|all right|agreed'],
  ['tu as raison|vous avez raison', 'you are right|you are correct|that is right'],
  ["c'est vrai|c'est exact|c'est juste", 'that is true|it is true|that is correct'],
  [
    "ce n'est pas vrai|c'est pas vrai|c'est faux|ce n'est pas exact",
    'that is not true|it is not true|that is false',
  ],
  ['possible', 'possible|feasible'],
  ["c'est possible|peut être", 'possibly|it is possible|maybe|it could be'],
  ['je crois|je pense', 'i think|i believe'],
  ["je ne sais pas|je sais pas|j'en sais rien", 'i do not know|i have no idea'],
  ['sympa|sympathique|gentille', 'nice|friendly|pleasant'],
  ['très|vraiment', 'very|really'],
  ['un peu|un petit peu|légèrement', 'a little|a bit|a little bit|slightly'],
  ['un peu de', 'a little|a bit of|a little bit of'],
  ['beaucoup de', 'lots of|a lot of|plenty of'],
  ['pas mal de', 'quite a lot of|a fair amount of|quite a bit of'],
  ['aussi|également', 'also|as well|too'],
  ["d'abord|tout d'abord", 'first|first of all|to start with'],
  ['avant tout', 'first of all|first and foremost'],
  ['puis|ensuite|et puis', 'then|and then|next|after that'],
  ["c'est pour ça que|c'est pourquoi|c'est pour cela que|voilà pourquoi", 'that is why|so|which is why'],
  ['dans ce cas|dans ce cas là', 'in that case|if so'],
  [
    'et avec ça|et avec ceci|autre chose',
    'anything else|would you like anything else|anything more|anything else for you',
  ],
  ['pourquoi pas|pourquoi ne pas', 'why not'],
  ['adresse e mail|adresse électronique|adresse mail', 'email address|e mail address|email'],
  ['numéro de téléphone|numéro de tél', 'phone number|telephone number|number'],
  ['téléphone portable|portable|mobile', 'mobile phone|cell phone|mobile|cellphone'],
  ['portable', 'laptop|laptop computer'],
  ['courriel|e mail|mail', 'email|e mail|email message'],
  ['mails|e mails|courriels', 'emails|e mails'],
  ['internet', 'internet access|access to the internet|internet'],
  ['clé|clef', 'key'],
  ['clés|clefs', 'keys'],
  ['professeur|prof|enseignant', 'teacher|schoolteacher'],
  ['professeure|prof|enseignante', 'teacher|schoolteacher'],

  ['un problème|un souci|un ennui', 'a problem|an issue'],
  ['père|papa', 'father|dad'],
  ['mère|maman', 'mother|mum|mom'],
  ['grand mère|mamie', 'grandmother|grandma|gran'],
  ['parents', 'parents|folks'],
  ['mari|époux', 'husband'],
  ['femme|épouse', 'wife'],
  ['copains|amis', 'friends|mates'],
  ['célibataire', 'single|unmarried'],

  ['commerce|magasin|boutique', 'shop|store'],
  ['petite barbe', 'short beard|small beard'],
  ['brune', 'brunette|dark haired'],
  ['cheveux châtains', 'brown hair|chestnut hair'],
  ['gris', 'gray|grey'],
  ['libre|disponible', 'free|available'],
  ['libres|disponibles', 'free|available'],

  ['en vacances|en congé', 'on holiday|on vacation'],
  ['demain soir', 'tomorrow night|tomorrow evening'],
  ['ce soir', 'tonight|this evening'],
  ['le soir', 'at night|in the evening|in the evenings'],
  ['à midi', 'at noon|at midday|at 12 pm'],
  ['à minuit', 'at midnight|at 12 am'],
  ["en été|l'été", 'in summer|in the summer|during summer'],
  ["en hiver|l'hiver", 'in winter|in the winter|during winter'],
  ['le week end', 'at weekends|on weekends|on the weekend|at the weekend'],
  ['cinéma', 'cinema|movies|movie theater'],
  ['films', 'films|movies'],
  ["films d'art et d'essai", 'arthouse films|art films|art house movies'],
  ['football|foot', 'football|soccer'],
  ['vélo|bicyclette', 'bicycle|bike'],
  ['faire du vélo', 'cycle|go cycling|ride a bike'],
  ['fais du vélo', 'go cycling|cycle|ride my bike'],
  ['randonnée', 'hiking|walking'],
  ['faire du sport', 'play sport|play sports|do sport'],
  ['jouer de la guitare', 'play guitar|play the guitar'],
  ['de la guitare', 'the guitar|guitar'],
  ['apprendre', 'learn|study'],
  ['étudie', 'studying|learning'],
  ['étudies', 'studying|learning'],
  ['cuisiner', 'cooking|to cook'],
  ['parler', 'speak|talk'],
  ['acheter', 'buy|purchase'],
  ['appeler', 'call|phone|ring'],
  ['appelez|appelle|composez', 'call|phone|ring|dial'],
  ['téléphoner|passer un appel', 'make a call|make a phone call|phone|call'],
  ['loger|séjourner', 'stay|lodge'],
  ['loge|séjourne', 'staying|lodging'],
  ['habite', 'live|reside'],
  ['copine|amie', 'friend'],
  ['bureau de poste|poste', 'post office'],
  ['au magasin|à la boutique', 'at the shop|at the store'],
  ['faire la queue|faire la file', 'queue|stand in line|queuing|standing in line|waiting in line'],
  ['soldes', 'sales|sale'],
  ['vêtements', 'clothes|clothing'],
  ['lunettes de soleil', 'sunglasses|shades'],
  ['caisse', 'cash desk|checkout|till|cash register'],
  ['pantalon', 'trousers|pants'],
  ['baskets', 'trainers|sneakers|running shoes'],
  ['jean', 'jeans|a pair of jeans'],
  ['tee shirt|t shirt', 't shirt|tee shirt'],
  ['sac', 'bag|carrier bag'],
  ['paquet cadeau', 'gift wrapped|gift wrapping'],
  ['chambre', 'room|bedroom'],
  ['salle de bains|salle de bain', 'bathroom'],
  ["lit d'enfant|lit pour bébé", 'cot|crib|baby bed'],
  ['armoire', 'wardrobe|closet'],
  ['tarif|prix', 'price|rate'],
  ['réservation', 'booking|reservation'],
  ['réserver', 'book|reserve|make a reservation'],
  ['propriétaire', 'owner|landlord'],
  ['logement', 'accommodation|housing'],
  ['distributeur', 'cash machine|atm|cashpoint'],
  ['centre ville', 'town center|city center|downtown'],
  ['métro', 'metro|subway|underground'],
  ['gare', 'station|train station|railway station'],
  ['gare maritime', 'harbour station|harbor station|ferry terminal'],
  ['autoroute', 'motorway|highway|freeway'],
  ['feu|feux', 'traffic lights|traffic light|lights'],
  ['tout droit', 'straight ahead|straight on|straight'],
  ['aller simple', 'single|single ticket|one way ticket'],
  ['aller retour', 'return ticket|round trip ticket|return'],
  ['billet|ticket', 'ticket'],
  ['horaires', 'timetables|schedules'],
  ['camping', 'campsite|campground'],
  [
    'office de tourisme|bureau de tourisme',
    'tourist office|tourist information office|tourist information center',
  ],
  ['salle de fitness', 'gym|fitness room|fitness center'],
  ["près d'ici|dans le coin|par ici|à proximité", 'near here|around here|nearby|close by'],
  ['dans le quartier', 'in the area|in the neighborhood|around here|nearby'],
  ['part', 'leave|depart'],
  ['arrive', 'arrives|gets here'],
  ['partir', 'leave|depart|set off'],
  ['aller', 'get|go|travel'],
  ["jusqu'à", 'till|until'],
  ['commence|débute', 'starts|begins'],
  ['fermée', 'closed|shut'],
  ['finit|se termine', 'finish|end'],
  ['prix', 'price|cost'],
  ['goûter', 'try|taste'],
  ['entrée', 'starter|appetizer'],
  ['comme entrée|en entrée|pour commencer', 'as a starter|for my starter|to start'],
  [
    'comme plat principal|en plat principal|pour le plat principal',
    'for the main course|for my main course|for my main',
  ],
  ['plat du jour', 'dish of the day|daily special|special of the day'],
  ['bière pression', 'draft beer|draught beer|beer on draught|beer on tap'],
  ['carafe', 'jug|pitcher|carafe'],
  ['boisson', 'drink|beverage'],
  ['une table pour deux|une table pour deux personnes', 'a table for two|a table for two people'],
  ['cuisine', 'food|cuisine|cooking'],
  ['addition', 'bill|check'],
  ['apéro|apéritif', 'aperitif|drink before dinner'],
  ['coriandre', 'coriander|cilantro'],
  ['viande hachée', 'mince|ground meat|minced meat'],
  ['timbres', 'stamps|postage stamps'],
  ['carnet', 'book|booklet'],
  ['médecin|docteur', 'doctor|physician'],
  ['cabinet médical', "doctor's surgery|doctor's office"],
  ['médicament', 'medicine|medication'],
  ['médicaments', 'medication|medicines|drugs'],
  ['la nausée', 'nauseous|sick|nauseated'],
  ['crème solaire', 'suncream|sun cream|sunscreen|sunblock'],
  ['température|fièvre', 'temperature|fever'],
  ['mal à la tête|un mal de tête', 'a headache'],
  ['tout de suite|immédiatement', 'straightaway|straight away|immediately|right away'],
  ['code postal', 'postcode|postal code|zip code'],
  ['indicatif', 'dialing code|dialling code|area code'],
  ['permis de conduire', "driving licence|driver's license|driving license"],
  ['pompiers', 'fire brigade|fire department'],
  ['remplir', 'fill in|fill out|complete'],
  ['répéter', 'repeat|say again'],
  ['écrit', 'spelled|spelt'],
  ['bizarre|étrange', 'strange|weird|odd'],
  ['nouveau travail|nouvel emploi|nouveau boulot', 'new job|new role|new position'],
  ['dernier', 'last|final'],
  ['bon marché', 'cheap|inexpensive'],
  ['pas cher', 'inexpensive|cheap'],
  ['à côté', 'next door|nearby'],
  ['important', 'important|significant'],
  ['joli|beau', 'beautiful|lovely|gorgeous'],
  ['bon état', 'good condition|good shape'],
  ['vite|rapidement', 'fast|quickly|rapidly'],
  ['portable|ordinateur portable', 'laptop'],
  ['chez moi', 'at home|at my house|at my place'],
  ["c'est ça", 'right|is that right|correct'],
]

// Normalize time expressions only in clock contexts. Keep the period
// explicit unless the hour itself unambiguously encodes it.
function clockReading(x, fr) {
  if (fr)
    return x
      .replace(/\b1 heure\b/g, 'une heure')
      .replace(/\b(\d+) h(?= |$)/g, (_, h) => (h === '1' ? 'une heure' : h + ' heures'))
      .replace(
        /^(?:c'est|il est) (minuit|midi|une heure|\d+ heures?)(?: pile)?$/,
        (_, h) => 'il est ' + ({ minuit: '0 heures', midi: '12 heures', '0 heure': '0 heures' }[h] || h),
      )
      .replace(/\bheures? et (\d+) minutes?$/, (m, n) => m.split(' ')[0] + ' ' + n)
      .replace(/^il est (\d+ heures|une heure) moins (\d+) minutes?$/, 'il est $1 moins $2')
      .replace(/du mat'$/, 'du matin')
  return x
    .replace(/\b(1[3-9]|2[0-3]):00\b/g, (_, h) => h - 12 + ' pm')
    .replace(/\b([1-9]|1[0-2]):00 (?=am|pm|in the )/g, '$1 ')
    .replace(
      /\b([1-9]|1[0-2]) (in the morning|in the afternoon|in the evening|at night)\b/g,
      (_, h, p) => h + ' ' + (p === 'in the morning' || (h === '12' && p === 'at night') ? 'am' : 'pm'),
    )
    .replace(/\b12 am\b/, 'midnight')
    .replace(/\b12 pm\b/, 'noon')
    .replace(/(^it is | at )([1-9]|1[0-2]) ([1-5]\d)(?= |$)/, '$1$2:$3')
    .replace(/(^it is | at )half (?:past )?([1-9]|1[0-2])(?= |$)/, '$1$2:30')
}
function everydayQuantity(x, fr) {
  if (fr)
    x = x
      .replace(/\b([2-9]) cents\b/g, (_, n) => n + '00')
      .replace(/\bminutes?\b/g, 'min')
      .replace(/\bkilomètres?\b/g, 'km')
      .replace(/\bmètres carrés\b/g, 'm²')
  else
    x = x
      .replace(/\b([2-9]) hundred\b/g, (_, n) => n + '00')
      .replace(/€(\d+)\b/g, '$1 euros')
      .replace(/\b(a|1) hundred and /g, '100 ')
  x = x.replace(
    /\b100 (?:and )?([1-9]\d?)(?= (?:euros?|dollars?|centimètres?|grams?|grammes?)\b|$)/g,
    (_, n) => String(100 + Number(n)),
  )
  if (fr && x.startsWith('je mesure '))
    x = x.replace(
      /^(je mesure )(?:(?:un|1) (?:mètre|m) (\d\d)|(\d{3}) centimètres)$/,
      (m, p, n, t) => p + (t || '1' + n) + ' cm',
    )
  if (!fr && x.startsWith('i am '))
    x = x.replace(
      /^i am (?:1 meter (\d\d)(?: centimeters)?|1[.,](\d\d) meters|(\d{3}) cm)(?: tall)?$/,
      (m, a, b, c) => 'i am ' + (c || '1' + (a || b)) + ' cm',
    )
  return x
}
function everydayOrder(x, fr) {
  const pat = fr
    ? /^((?:chaque |le )?(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?: matin| soir)?|demain|la semaine prochaine|en été|en hiver|le week end|ce soir) ((?:je |j'|on |nous |il |elle |le |la |c'est ).+)$/
    : /^(on (?:mon|tues|wednes|thurs|fri|satur|sun)days|at weekends|in summer|in winter|tomorrow|tonight) ((?:i |we |they |he |she ).+)$/
  return x.includes(' — ') ? x : x.replace(pat, '$2 $1')
}
// Align register for short single-clause requests, preserving every
// argument. Avoid other subjects, competing possessives or plural cues.
function everydayRegister(x, source) {
  if (
    !/\byou\b/.test(source) ||
    /\b(?:both|plural|informal|formal|sir|madam|guys|everyone|all|your|yourselves)\b/.test(source)
  )
    return x
  return x.replace(
    /^(|où |quand |pourquoi |comment |que |à quelle heure |quel âge )tu (te |ne )?(\p{L}+)(.*)$/u,
    (all, wh, clitic, v, end) => {
      if (
        /(?:^| )(?:tu|on|toi|vous|nous|tes|ton|ta|vos|votre|te|que|si|mais|et|ou)(?: |$)/.test(end) ||
        end.includes(' — ')
      )
        return all
      const form = registerIndex().get('1 ' + v)
      if (!form || (['as', 'es'].includes(v) && / (?:parti|allé|arrivé)/.test(end))) return all
      return wh + 'vous ' + (clitic === 'te ' ? 'vous ' : clitic || '') + form + end
    },
  )
}
function conversationalFrench(x, s, q) {
  if (q.fr?.includes('?')) {
    x = x
      .replace(/^(tu as|vous avez) quel âge$/, 'quel âge $1')
      .replace(
        /^(tu fais|vous faites|tu prends|vous prenez|tu aimes faire|vous aimez faire) quoi( |$)/,
        'que $1$2',
      )
      .replace(/^qu'aimes tu /, 'que tu aimes ')
      .replace(/^que il y a /, 'il y a quoi ')
      .replace(/^(?:il est quelle heure|c'est quelle heure)$/, 'quelle heure il est')
      .replace(/^combien (cela|ça) fait$/, '$1 fait combien')
      .replace(/^(?:ça|cela) (?:coûte|fait) combien(?: en tout)?$/, 'cela fait combien')
      .replace(/^(?:ça|cela) (?:te|vous) dirait /, 'cela te dit ')
      .replace(/^cela vous dit /, 'cela te dit ')
      .replace(/^(?:tu as|vous avez) envie (d'|de )/, 'cela te dit $1')
      .replace(/^quelle est la durée du /, 'combien de temps dure le ')
      .replace(/^(le |la )(\p{L}+) dure combien de temps$/u, 'combien de temps dure $1$2')
      .replace(
        /^(?:combien de temps )?(?:ça|cela) (?:prend combien de temps|prend) pour /,
        'il faut combien de temps pour ',
      )
      .replace(/^combien de temps il faut /, 'il faut combien de temps ')
    if (/\bname\b/.test(s))
      x = x.replace(
        /^(?:vous vous appelez comment|tu t'appelles comment|comment vous vous appelez|comment tu t'appelles|quel est (?:ton|votre) nom)(?= — |$)/,
        'comment vous vous appelez',
      )
    if (/\b(?:age|old)\b/.test(s)) x = x.replace(/quel âge tu as/, 'quel âge vous avez')
    if (/\b(?:price|how much)\b/.test(s)) x = x.replace(/^combien (.+) coûte$/, 'combien coûte $1')
    x = everydayRegister(x, s)
  }
  if (/\b(?:birthday)\b/.test(s))
    x = x.replace(
      /^(?:c'est mon anniversaire|mon anniversaire c'est|mon anniversaire est) /,
      'mon anniversaire est ',
    )
  if (
    /\b(?:today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)\b/.test(
      s,
    )
  )
    x = x.replace(
      /^(?:nous sommes|on est|c'est|on sera) (?=(?:bien )?(?:le |lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche))/,
      'on est ',
    )
  if (/\b(?:sorry|please|excuse me)\b/.test(s))
    x = x.replace(/^(?:excusez moi|pardon|excuse moi) /, 'pardon ')
  if (/\b(?:please)\b/.test(s)) x = x.replace(/^je voudrais (?=(?:un|une|deux|2) )/, '')
  if (/\b(?:live|from)\b/.test(s))
    x = x.replace(/^(?:nous venons|on vient|on est|nous sommes) (de |du |des |d')/, 'nous venons $1')
  if (/\b(?:go|going|head|heading)\b/.test(s))
    x = x
      .replace(/^je me rends (à |au |chez )/, 'je vais $1')
      .replace(/^nous nous rendons (à |au |chez )/, 'nous allons $1')
  if (/\b(?:like|love)\b/.test(s))
    x = x.replace(/j'aime (?:beaucoup|énormément|vraiment beaucoup) /, "j'adore ")
  if (/\bwant\b/.test(s)) x = x.replace(/^je (?:veux|voudrais) /, 'je voudrais ')
  if (/\b(?:will|i'll|we'll)\b/.test(s))
    x = x
      .replace(/je (?:prendrai|prends|vais prendre|compte prendre) /g, 'je prends ')
      .replace(/^(?:on va prendre|nous allons prendre|on prendra|nous prendrons) /, 'on prend ')
  if (/\b(?:speak|speaks)\b/.test(s))
    x = x.replace(
      /(parle|parlez)( bien| un peu| pas)? (?:le |l')(?=français|allemand|espagnol|anglais)/,
      '$1$2 ',
    )
  if (/\b(?:you|your)\b/.test(s) && !/\b(?:both|formal|plural|everyone|sir|madam)\b/.test(s))
    x = x.replace(/^(quel est|quelle est) ton /, '$1 votre ')
  if (/\b(?:about|you|i am|i'm|thanks)\b/.test(s))
    x = x
      .replace(/^(?:cela va|ça va|je vais|tout va) bien merci/, 'bien merci')
      .replace(/ et toi$/, ' et vous')
  return x
}

function conversationalEnglish(x, s, q) {
  if (q.fr?.includes('?')) {
    x = x
      .replace(/^what does (.+) cost$/, 'how much is $1')
      .replace(/^how much does (.+) cost$/, 'how much is $1')
      .replace(/^how long's /, 'how long is ')
      .replace(/^from which platform does (.+) leave$/, 'what platform does $1 leave from')
      .replace(/^how come you are /, 'why are you ')
      .replace(/^how come you do /, 'why do you ')
    if (/\b(?:âge|ans)\b/.test(s) || s.includes('âge'))
      x = x.replace(/^(?:and )?(?:what is your age|how old are you)(?: then)?$/, 'how old are you')
    if (/\b(?:habites|habitez|vis|vivez)\b/.test(s)) x = x.replace(/\bare you living\b/, 'do you live')
    if (/\b(?:étudies|étudiez)\b/.test(s))
      x = x.replace(/\bdo you (?:study|learn)\b/, 'are you studying')
    if (s.includes('heure'))
      x = x.replace(/^(?:what is the time|do you have the time|what time is it now)$/, 'what time is it')
    if (s.includes('appelle')) x = x.replace(/^(?:may i have|what is) your name/, 'what is your name')
    if (/\b(?:c'est|ça|cela)\b/.test(s) && !/(?:ici|là|ceci)/.test(s))
      x = x.replace(/^(what is|how much is|is|how do you spell) (that|it|this)$/, '$1 it')
    if (/\b(?:comment|où) (?:est ce qu')?on\b/.test(s))
      x = x.replace(/^(how|where) (?:do you|does 1|can i|can you) /, '$1 do you ')
    if (/\b(?:veux|voulez|dit|désirez)\b/.test(s))
      x = x
        .replace(/^(?:do you )?(?:fancy|feel like) /, 'do you fancy ')
        .replace(/^would you care for /, 'would you like ')
    if (/\b(?:avez|avez vous|tu as)\b/.test(s)) x = x.replace(/^(do you have) any /, '$1 ')
    if (/\b(?:peux|pouvez|pourriez|pourrais)\b/.test(s))
      x = x.replace(/^(sorry )?could (i|you) /, '$1can $2 ')
  }
  if (/\b(?:besoin|faut)\b/.test(s)) x = x.replace(/\brequire\b/, 'need')
  if (/\b(?:veux|voudrais|souhaite)\b/.test(s)) x = x.replace(/^i want /, 'i would like ')
  if (/\b(?:suis|sommes|viens|venons|êtes|es)\b/.test(s))
    x = x
      .replace(/^(?:we come|we are originally) from /, 'we are from ')
      .replace(/^i come from /, 'i am from ')
  if (/\b(?:enfants|ans|cheveux|yeux|barbe|chien|chat|clé|portable)\b/.test(s))
    x = x.replace(/\bhas got /, 'has ').replace(/^my (\w+)'s got /, 'my $1 has ')
  if (s.includes('pas'))
    x = x
      .replace(
        /^i (?:do not (eat|speak) any|(eat|speak) no) /,
        (_, a, b) => 'i do not ' + (a || b) + ' ',
      )
      .replace(/\b(is|are|was|were) not any /, '$1 no ')
  if (/\b(?:jamais)\b/.test(s)) x = x.replace(/\bdo not ever /, 'never ')
  if (s.includes('heure') || s.includes('couche')) x = x.replace(/\bturn in\b/, 'go to bed')
  if (s.includes('arrêt') || s.includes('billet') || s.includes('aller simple'))
    x = x.replace(/\b1 way ticket\b/, 'single')
  if (s.includes('peu')) x = x.replace(/\ba little of (?=french|spanish|english|german)/, 'a little ')
  if (s.includes('merci')) x = x.replace(/\bthank you very much\b|\bthanks so much\b/, 'thanks a lot')
  if (s.includes('vélo')) x = x.replace(/\bride my bike\b/, 'go cycling')
  if (s.includes('fais')) x = x.replace(/\bgo sailing\b/, 'sail')
  return x.replace(
    /\b(the (?:train|bus|gallery|bathroom)|today|tomorrow)'s (?=late|closed|on|the|a|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d)/,
    '$1 is ',
  )
}

// Keep future forms in their original person. Only when the source
// expresses a future plan, not for tests of a specific tense.
function plannedAction(x, source) {
  if (!/\b(?:going to|will|plan to|may|might)\b|'ll\b/.test(source)) return x
  return x.replace(
    /^(je vais|je compte|tu vas|il va|elle va|nous allons|vous allez|ils vont|elles vont|on va) (peut être )?(\p{L}+)(?= |$)/u,
    (all, head, modal, v) => {
      const who = head.split(' ')[0]
      const i = frSubjects.indexOf(who.replace(/^elle/, 'il').replace(/^on$/, 'il'))
      const future = verbs[v]?.['futur simple']?.[i]
      if (!future || !/^\p{L}+$/u.test(future)) return all
      return frenchSubject(who, future) + (modal ? ' peut être' : '')
    },
  )
}
function politeCommand(x, source) {
  if (!source.includes('please') || /\b(?:your|you|sir|madam|both|formal|everyone)\b/.test(source))
    return x
  return x
    .replace(/^(?:veuillez |merci de )(me )?(\p{L}+)(.*)$/u, (all, me, verb, end) => {
      const command = verbs[verb]?.['impératif']?.[2]
      return command ? command + (me ? ' moi' : '') + end + " s'il vous plaît" : all
    })
    .replace(
      /^(\p{L}+) (.*)s'il vous plaît$/u,
      (_, v, rest) => (speechIndex().get('command ' + v) || v) + ' ' + rest + "s'il vous plaît",
    )
}
function spokenOrder(x, source, q) {
  if (q.fr?.includes('?')) {
    x = x
      .replace(
        /^(à quelle heure|quand|où) (est|part|arrive|ouvre|ferme|finit|commence) ((?:le |la |les |l').+)$/,
        '$1 $3 $2',
      )
      .replace(
        /^(.+) (jusqu'à quelle heure|à partir de quelle heure|avant quelle heure)(?= |$)/,
        '$2 $1',
      )
      .replace(/^(jusqu'à quelle heure|à partir de quelle heure) (?:est ce que |est ce qu')?/, '$1 ')
      .replace(/^(jusqu'à quelle heure|à partir de quelle heure) (\p{L}+) (vous|on) /u, '$1 $3 $2 ')
      .replace(/^à partir de quelle heure nous pouvons /, 'à partir de quelle heure on peut ')
      .replace(/^combien de (.+?) (?:y a t il|il y a) /, 'il y a combien de $1 ')
      .replace(/^(je peux .+) où$/, 'où $1')
      .replace(/^où (?:se trouve|se situe|est située?) /, 'où est ')
      .replace(/^à quel nom est (.+)$/, '$1 est à quel nom')
      .replace(/^que c'est(?: cela)?$/, "c'est quoi")
      .replace(/^c'est quoi cela$/, "c'est quoi")
      .replace(/^quel est (?:votre|ton) (numéro|nom|film préféré)/, 'quel est votre $1')
    if (/^(?:which|what) platform/.test(source))
      x = x
        .replace(/^(.+) part de quel quai$/, 'de quel quai $1 part')
        .replace(/^de quel quai part (.+)$/, 'de quel quai $1 part')
        .replace(/ part il$/, ' part')
  }
  if (/\b(?:please|would like|i'd like)\b/.test(source)) x = politeCommand(x, source)
  if (/\b(?:going to|will|plan to|may|might)\b|'ll\b/.test(source)) x = plannedAction(x, source)
  return x
}

function everydayRequests(x, s, q) {
  if (q.fr?.includes('?')) {
    if (/\b(?:avez|peux|pouvez|peut|veux|voulez|billets|désirez|souhaitez)\b/.test(s))
      x = x
        .replace(/^(?:where |how )?(?:can|may|could) (i|you|we) /, (a, p) =>
          a.replace(/(?:may|could)/, 'can'),
        )
        .replace(/^(can (?:i|you|we)) please /, '$1 ')
    if (/\b(?:coûte|combien)\b/.test(s)) x = x.replace(/^how much is it for /, 'how much is ')
    if (/\b(?:heure|quand|quelle)\b/.test(s))
      x = x
        .replace(/^what time's /, 'what time is ')
        .replace(/\b(?:does not it|is not it|correct)$/, 'right')
    if (/^(?:tu|vous|comment|quel|quelle|quels|quelles|c'est)\b/.test(s) && !s.includes('alors'))
      x = x.replace(/ then$/, '')
    if (/\b(?:est ce que|faut|dois)\b/.test(s))
      x = x.replace(/^(where |when |how )?do i must /, '$1must i ')
    if (s.includes('on ')) x = x.replace(/^how (?:does 1|can i) /, 'how do you ')
  }
  if (s.includes("s'il vous plaît") || s.includes("s'il te plaît")) {
    x = x
      .replace(/^(?:could you|would you) (?=sign|follow|complete|fill)/, '')
      .replace(/^i would like (?:a |1 )/, 'a ')
      .replace(/^(?:can i|may i|could i) have a /, 'a ')
      .replace(/ if you please$/, ' please')
  }
  if (/\b(?:préférer|préfère)\b/.test(s))
    x = x.replace(/^i would rather /, 'i prefer to ').replace(/^i would prefer to /, 'i prefer to ')
  if (/\b(?:aller|arriver|arrive|arrivons)\b/.test(s))
    x = x.replace(/\b(?:get to|arrive in|travel to) /, 'go to ')
  if (s.includes('merci') || s.includes('désolé')) x = x.replace(/^i am sorry /, 'sorry ')
  if (s.includes('français') && s.includes('parle'))
    x = x.replace(/a (little|bit)(?: of)? french/, 'a little french')
  if (s.includes('sortir') || s.includes('libre')) x = x.replace(/this coming week/, 'next week')
  if (s.includes('fête') || s.includes('soirée')) x = x.replace(/heading to /, 'going to ')
  if (s.includes('dit') || s.includes('envie')) x = x.replace(/^would you like a /, 'do you fancy a ')
  if (s.includes('logement') || s.includes('information')) x = x.replace(/\binfo\b/, 'information')
  if (s.includes('aller simple'))
    x = x.replace(/\b1 way(?: ticket)?\b/, 'single').replace(/^single /, 'a single ')
  if (s.includes('lit') || s.includes('chambre'))
    x = x.replace(/room on the ground (?:level|floor)/, 'ground floor room')
  if (s.includes('jusqu')) x = x.replace(/\btill\b/g, 'until')
  if (s.includes('adresse') || s.includes('numéro'))
    x = x.replace(/\b(?:telephone|phone) number\b/g, 'number')
  return x
}
