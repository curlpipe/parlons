// A construction has one unchanged complement. Compile both left and right
// anchors so a paraphrase cannot drop a modifier or substitute a new object.
// Entries within one line work in either direction, never transitively.
function constructionGroups(text) {
  return text
    .trim()
    .split('\n')
    .map((line) => line.split('|').map((pattern) => pattern.split('@')))
}
const enComplementGroups = constructionGroups(`
how do i get to @|how can i get to @|which way is it to @|what is the way to @|how does one get to @|how do you get to @
i cannot wait for @ to start|i cannot wait for @ to begin|i am looking forward to the start of @|i am eager for @ to begin|i can hardly wait for @ to start
we must not take @ for granted|@ must not be taken for granted|we should not take @ for granted|let's not take @ for granted
@ does not stand up to scrutiny|@ does not hold up under scrutiny|@ fails to withstand scrutiny|@ does not bear close examination|@ falls apart under scrutiny
where is the @|where can i find the @|where is the @ located|where exactly is the @
do you live in @|are you living in @|do you reside in @|you live in @|is @ where you live|is your home in @
i would like some @ please|some @ please|could i have some @ please|may i have some @ please|can i get some @ please|can i have some @ please
i have just missed @|i just missed @|i missed @ just now|i have only just missed @
i cannot find @|i am unable to find @|i cannot seem to find @|i cannot locate @|i cannot manage to find @
we need @|we require @|we are in need of @|what we need is @|it is @ we need
i really like @|i like @ a lot|i am very fond of @|i enjoy @ a lot|i really enjoy @
what if we decided to @|why do not we decide to @|how about deciding to @|why not decide to @|suppose we decided to @|shall we decide to @
i would like to know @|i would like to find out @|i wish to know @|what i would like to know is @
you have to @|you must @|you need to @|you have got to @|it is necessary for you to @|it is necessary that you @
what surprises me is @|@ surprises me|i am surprised by @|it is @ that surprises me|i find @ surprising|what i find surprising is @
the aim is to @|the goal is to @|the objective is to @|we aim to @|the purpose is to @
we still have to @|we still need to @|we must still @|we have still got to @|we have yet to @
what matters is @|@ is what matters|it is @ that matters|what counts is @|@ is what counts|the important thing is @
i doubt that @|i doubt @|i am not convinced @|i am not convinced that @
there is no guarantee that @ will succeed|there is no guarantee @ will succeed|the success of @ is not guaranteed|nothing guarantees the success of @|it is by no means certain that @ will succeed|there is no guarantee of success for @
we should reconsider @|@ should be reconsidered|we ought to reassess @|we should review @|it would be advisable to reconsider @|@ warrants a fresh look
this comes at the expense of @|this is at the expense of @|this comes at the cost of @|this is to the detriment of @|@ suffers as a result|this is detrimental to @
@ is unlikely to be retained|it is unlikely that @ will be retained|@ probably will not be retained|there is little chance that @ will be retained|@ is unlikely to be kept in place|it is unlikely @ will be kept
one has to acknowledge @|we have to acknowledge @|one must acknowledge @|we cannot but acknowledge @|you have to admit @|we have no choice but to acknowledge @
i would be wary of endorsing @|i would be careful not to endorse @|i would hesitate to endorse @|i would be reluctant to endorse @|i would be cautious about endorsing @
it remains to be seen what @ is|what @ is remains to be seen|we have yet to determine what @ is|it remains to be established what @ is|what @ is has yet to be determined|the question of what @ is remains open
`)
const frComplementGroups = constructionGroups(`
comment aller à @|comment est ce qu'on va à @|comment va t on à @|comment se rendre à @|comment je fais pour aller à @|pour aller à @ comment on fait
j'ai hâte que @ commence|je suis impatient que @ commence|je suis impatient de voir @ commencer|vivement le début de @|j'attends avec impatience le début de @|j'ai hâte de voir @ commencer
il ne faut pas tenir @ pour acquis|on ne doit pas tenir @ pour acquis|il ne faut pas considérer @ comme acquis|@ ne doit pas être tenu pour acquis|gardons nous de tenir @ pour acquis|on ne saurait tenir @ pour acquis
il ne faut pas tenir @ pour acquise|on ne doit pas tenir @ pour acquise|il ne faut pas considérer @ comme acquise|@ ne doit pas être tenue pour acquise|gardons nous de tenir @ pour acquise|on ne saurait tenir @ pour acquise
@ ne résiste pas à l'examen|@ ne tient pas à l'examen|@ ne résiste pas à une analyse attentive|@ ne tient pas la route à l'examen|@ ne résiste pas à un examen approfondi|à l'examen @ ne tient pas
où est @|où se trouve @|c'est où @
je voudrais du @ s'il vous plaît|du @ s'il vous plaît|je peux avoir du @ s'il vous plaît|pourrais je avoir du @ s'il vous plaît|je prendrai du @ s'il vous plaît|est ce que je peux avoir du @ s'il vous plaît
tu habites à @|est ce que tu habites à @|habites tu à @|tu vis à @|vis tu à @|est ce que tu vis à @
on se voit @|à @|on se retrouve @|@ on se voit|on se voit donc @|je te dis à @
à quelle heure ouvre @|@ ouvre à quelle heure|quand ouvre @|@ ouvre quand|à quelle heure est ce que @ ouvre|quand est ce que @ ouvre
je viens de rater @|je viens de manquer @|je viens tout juste de rater @|je viens juste de manquer @
elle habite ici depuis @|ça fait @ qu'elle habite ici|il y a @ qu'elle habite ici|elle vit ici depuis @|ça fait @ qu'elle vit ici|voilà @ qu'elle habite ici
je ne trouve pas @|je n'arrive pas à trouver @|je ne parviens pas à trouver @|impossible de trouver @|je trouve pas @|je n'arrive pas à retrouver @
on a besoin d'@|nous avons besoin d'@|il nous faut @|c'est d'@ qu'on a besoin|on a besoin d'@ nous|c'est d'@ que nous avons besoin
j'aime beaucoup @|j'aime vraiment @|@ me plaît beaucoup|@ j'aime beaucoup ça|moi j'aime beaucoup @|j'apprécie beaucoup @
et si on décidait de @|pourquoi ne pas décider de @|on pourrait décider de @ non|si on décidait de @|pourquoi ne déciderait on pas de @|et si nous décidions de @
je voudrais connaître @|j'aimerais connaître @|je souhaiterais connaître @|j'aimerais bien connaître @|moi je voudrais connaître @|ce que je voudrais connaître c'est @
elle a finalement @|finalement elle a @|elle a @ en fin de compte|en fin de compte elle a @|pour finir elle a @
il faut que tu lises @|tu dois lire @|il te faut lire @|il est nécessaire que tu lises @|tu es obligé de lire @|il est indispensable que tu lises @
ce qui me surprend c'est @|@ me surprend|c'est @ qui me surprend|je suis surpris par @|@ voilà ce qui me surprend
il est hors de question de @|pas question de @|il n'est pas question de @|@ est hors de question|on ne saurait @|il est exclu de @
le but est de @|l'objectif est de @|il s'agit de @|@ tel est le but|le but c'est de @|ce qu'on cherche à faire c'est @
il reste à @|il faut encore @|on doit encore @|nous devons encore @
ce qui compte c'est @|c'est @ qui compte|@ c'est ce qui compte|l'important c'est @|c'est @ qui importe|ce qui importe c'est @
je doute que @|je ne suis pas sûr que @|je ne suis pas convaincu que @
rien ne garantit le succès de @|le succès de @ n'est pas garanti|il n'est pas certain que @ réussisse|il n'y a aucune garantie que @ réussisse|le succès de @ n'est nullement assuré|rien n'assure le succès de @
encore faut il @|il reste toutefois à @|il faut néanmoins @|il faut encore @|reste encore à @|il faut cependant @
il convient de réexaminer @|il y a lieu de réexaminer @|il faudrait revoir @|on devrait réexaminer @|@ mérite un nouvel examen|il serait bon de revoir @
c'est au détriment de @ que cela se fait|cela se fait au détriment de @|cela se fait aux dépens de @|cela se fait au prix de @|c'est aux dépens de @ que cela se fait|@ en pâtit
il est peu probable que @ soit maintenue|@ a peu de chances d'être maintenue|il y a peu de chances que @ soit maintenue|il est improbable que @ soit maintenue|@ ne sera probablement pas maintenue|le maintien de @ est peu probable
il serait vain de @|@ serait vain|il ne servirait à rien de @|à quoi bon @|il serait inutile de @|@ ne servirait à rien
force est de reconnaître @|il faut bien reconnaître @|on ne peut que reconnaître @|il faut admettre @|on est bien obligé de reconnaître @|il faut bien admettre @
je me garderais bien de cautionner @|je me garderais de cautionner @|je me garderais bien d'approuver @|je me garderais bien d'apporter mon soutien à @|je me retiendrais de cautionner @|je m'abstiendrais de cautionner @
reste à savoir quelle en est @|on ignore encore quelle en est @|il reste à déterminer quelle en est @|reste à déterminer quelle en est @|il reste à savoir quelle en est @|la question de savoir quelle en est @ reste ouverte
`)

function constructionKey(text, fr) {
  const x = norm(text)
  if (fr) return x
  return phraseDialectKey(x)
    .replace(/\bcan't\b|\bcan not\b/g, 'cannot')
    .replace(/\b(where|there|it|what)'s /g, '$1 is ')
    .replace(/\bi'd (?=like |be )/g, 'i would ')
}
function constructionMatch(q, ref, value) {
  const fr = q.m === 2
  if ((!fr && q.m !== 0) || ref.length > 500 || value.length > 500 || /[.!?]\s+\p{L}/u.test(ref))
    return false
  const a = constructionKey(ref, fr),
    b = constructionKey(value, fr)
  for (const group of fr ? frComplementGroups : enComplementGroups) {
    for (const [left, right] of group) {
      if (!a.startsWith(left) || !a.endsWith(right) || a.length <= left.length + right.length) continue
      const part = a.slice(left.length, a.length - right.length)
      if (part !== part.trim() || part.split(' ').length > 14) continue
      // A bare noun cannot replace a finite clause after "doubt that".
      if (
        group[0][0] === 'i doubt that ' &&
        !/ (?:is|are|was|were|will|would|can|could|has|have|had) /.test(part)
      )
        continue
      if (group[0][0] === 'we need ' && /^(to|not) /.test(part)) continue
      if (
        group[0][0] === 'on se voit ' &&
        !/^(?:demain|bientôt|tout à l'heure|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|ce soir)$/.test(
          part,
        )
      )
        continue
      if (group[0][0] === "on a besoin d'" && !/^(?:un|une) /.test(part)) continue
      if (group.some(([start, end]) => start + part + end === b)) return true
    }
  }
  return false
}

// Directional rearrangements preserve both arguments. Do not swap a
// comparison, invert the cause, or treat arbitrary clauses as a bag of words.
frameSets[0].push(
  [
    /^my (sister|brother|mother|father|friend|son|daughter)'s name is (.+)$/,
    "my $1 is called $2|my $1 is named $2|my $1's called $2|$2 is my $1's name",
  ],
  [
    /^see you (monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/,
    "see you on $1|i'll see you $1|i'll see you on $1|we'll see each other on $1",
  ],
  [
    /^my (car|bike|coat|bag|shirt|dress|hat) is (red|blue|green|black|white|yellow|brown|pink|purple|grey|gray)$/,
    "my $1's $2|i have a $2 $1|i've got a $2 $1|my $1 is $2 in colour|the color of my $1 is $2",
  ],
  [
    /^what time does (.+) open$/,
    'what time is $1 open from|when is $1 open from|what time is opening time at $1',
  ],
  [
    /^(she|he)('s| has) lived (here|there|in .+) for (.+)$/,
    "$1 has lived $3 for $4|$1's been living $3 for $4|$1 has been living $3 for $4|$1 moved $3 $4 ago and still lives $3",
  ],
  [
    /^i have to (.+) now$/,
    "i need to $1 now|i must $1 now|now i have to $1|i've got to $1 now|i have to $1 right now",
  ],
  [/^despite (.+?) ((?:i|he|she|we|they|you) .+)$/, '$2 despite $1|in spite of $1 $2|$2 in spite of $1'],
  [
    /^despite (.+?) (he|she) carries on$/,
    '$2 keeps going despite $1|despite $1 $2 continues|$2 continues in spite of $1',
  ],
  [
    /^(he|she|it) might ([a-z]+ .+)$/,
    "$1 may $2|perhaps $1'll $2|maybe $1 will $2|it's possible $1'll $2|$1 could $2",
  ],
  [
    /^i prefer (.+?) to (the .+)$/,
    "i like $1 better than $2|i prefer $1 over $2|i like $1 more than $2|i'd choose $1 over $2|given the choice between $2 and $1 i prefer $1",
  ],
  [
    /^changing (.+) is out of the question$/,
    "there's no question of changing $1|it's out of the question to change $1|there's no way we can change $1|we can't possibly change $1|altering $1 is out of the question",
  ],
  [/^we still (?:have|need) to set (.+)$/, '$1 still needs to be set|$1 has yet to be set'],
  [
    /^we still (?:have|need) to (interpret|review|discuss|confirm|check) (.+)$/,
    '$2 still needs to be $1ed|$2 has yet to be $1ed',
  ],
  [
    /^i doubt (?:that )?(.+) is effective$/,
    "i'm doubtful about the effectiveness of $1|i have doubts about how effective $1 is|i question the effectiveness of $1",
  ],
  [/^if (.+) is to be believed (.+)$/, 'if we are to believe $1 $2'],
  [
    /^if (.+) is to be believed (everything|nothing) is (.+)$/,
    'according to $1 $2 is $3|$2 is $3 according to $1|if we believe $1 $2 has been $3',
  ],
  [
    /^(.+) had barely begun when (.+)$/,
    'barely had $1 begun when $2|$1 had hardly started when $2|scarcely had $1 begun when $2|$2 when $1 had only just started',
  ],
  [
    /^it would be futile to (deny|try|attempt|resist|ask|pretend|claim|insist|object|suggest) (.+)$/,
    '$1ing $2 would be futile|it would be pointless to $1 $2|there would be no point in $1ing $2|it would be of no use to $1 $2',
  ],
  [
    /^the problem is less about (.+?) than about (.+)$/,
    "the issue is more about $2 than about $1|it's $2 rather than $1 that's the main problem|$2 is more of a problem than $1|$1 is less of a problem than $2|the problem has more to do with $2 than with $1",
  ],
  [
    /^far from (prevent|avoid|delay|help)ing (.+?) (he|she|it) ([a-z]+) it$/,
    'instead of $1ing $2 $3 $4 it|$3 $4 $2 instead of $1ing it|rather than $1ing $2 $3 $4 it|$3 $4 $2 rather than $1ing it',
  ],
  [
    /^however (regrettable|unfortunate|difficult|important|serious|painful|costly) (.+?) may be (.+)$/,
    'as $1 as $2 is $3|$1 though $2 is $3|although $2 is $1 $3|$2 is $1 but $3|no matter how $1 $2 may be $3',
  ],
)
frameSets[1].push(
  [/^où est (la .+)$/, "elle est où $1|où est ce qu'elle est $1|$1 elle est où"],
  [/^où est (le .+)$/, "il est où $1|où est ce qu'il est $1|$1 il est où"],
  [
    /^(ma soeur|mon frère|ma fille|mon fils|mon père|ma mère) s'appelle (.+)$/,
    "$1 c'est $2|$1 se prénomme $2|$2 c'est $1",
  ],
  [/^(ma soeur|ma fille|ma mère) s'appelle (.+)$/, "$1 elle s'appelle $2"],
  [
    /^ma (voiture|robe|chemise|veste|jupe) est (rouge|bleue|verte|noire|blanche|jaune|grise)$/,
    "j'ai une $1 $2|elle est $2 ma $1|ma $1 elle est $2|moi j'ai une $1 $2",
  ],
  [/^je viens de (rater|manquer) (le .+)$/, '$2 je viens de le rater|$2 je viens de le manquer'],
  [/^je dois (.+) maintenant$/, 'maintenant je dois $1|il me faut $1 maintenant'],
  [/^malgré (.+?) ((?:elle|il|nous|vous|tu|je|ils|elles) .+)$/, '$2 malgré $1'],
  [
    /^malgré (ce .+?|la .+?) ((?:elle|il|nous|vous|tu|je|ils|elles) .+)$/,
    'en dépit de $1 $2|$2 en dépit de $1',
  ],
  [
    /^malgré le (.+?) ((?:elle|il|nous|vous|tu|je|ils|elles) .+)$/,
    'en dépit du $1 $2|$2 en dépit du $1',
  ],
  [
    /^il se peut qu'il parte (.+)$/,
    "il partira peut être $1|il est possible qu'il parte $1|peut être partira t il $1|peut être qu'il partira $1|il pourrait partir $1",
  ],
  [
    /^elle a fini par (ferm|accept|termin|annul|refus|sign|visit|publi|demand)er (.+)$/,
    'finalement elle a $1é $2|elle a finalement $1é $2|elle a $1é $2 en fin de compte|en fin de compte elle a $1é $2|pour finir elle a $1é $2',
  ],
  [
    /^je préfère (.+?) au (.+)$/,
    "j'aime mieux $1 que le $2|entre le $2 et $1 je préfère $1|$1 me plaît plus que le $2|je préfère $1 plutôt que le $2|j'aime davantage $1 que le $2",
  ],
  [
    /^il reste à (fix|décid|calcul|sign|confirm|détermin|publi|vérifi)er ((?:le|un|ce) .+)$/,
    '$2 reste à $1er|$2 doit encore être $1é',
  ],
  [
    /^je doute que (.+) soit efficace$/,
    "je doute de l'efficacité de $1|j'ai des doutes sur l'efficacité de $1|l'efficacité de $1 me paraît douteuse",
  ],
  [
    /^à en croire (.+?) ((?:tout|rien|il|elle|les|le|la|nous|on) .+)$/,
    "si l'on en croit $1 $2|$2 à en croire $1|selon $1 $2|d'après $1 $2|si on en croit $1 $2",
  ],
  [
    /^à peine (.+?) avait il commencé qu'(il .+)$/,
    "$1 venait à peine de commencer quand $2|$2 alors que $1 venait à peine de commencer|$1 avait à peine débuté quand $2|$1 avait à peine commencé qu'$2",
  ],
  [
    /^ce n'est pas tant le (.+?) que (la .+?) qui pose problème$/,
    "le problème tient moins au $1 qu'à $2|c'est moins le $1 que $2 qui pose problème|$2 pose davantage problème que le $1|le $1 pose moins problème que $2|le problème tient davantage à $2 qu'au $1",
  ],
  [
    /^loin de prévenir (la .+?) (il|elle) l'a précipitée$/,
    "au lieu de prévenir $1 $2 l'a précipitée|$2 a précipité $1 au lieu de la prévenir|$2 a hâté $1 au lieu de la prévenir|loin d'empêcher $1 $2 l'a précipitée|au lieu d'empêcher $1 $2 l'a hâtée",
  ],
  [
    /^pour (regrettable|important|grave|difficile|utile|pénible) que soit (.+?) ((?:il faut|on doit|nous devons) .+)$/,
    'aussi $1 que soit $2 $3|si $1 que soit $2 $3|malgré le caractère $1 de $2 $3|$2 est $1 mais $3|bien que $2 soit $1 $3',
  ],
)

frameSets[0].push(
  [
    /^do you like the (piano|guitar|violin|flute|cello|trumpet|saxophone|drums)$/,
    'do you like $1|are you into the $1',
  ],
  [
    /^if i were you i'd turn down (.+)$/,
    "i would reject $1 if i were you|i'd reject $1 in your position|if i were you i'd decline $1",
  ],
  [
    /^without (.+?) i would have (.+)$/,
    "i'd have $2 without $1|had it not been for $1 i'd have $2|if it hadn't been for $1 i would have $2",
  ],
  [/^without (.+?) i would have failed$/, "i wouldn't have succeeded without $1"],
  [
    /^as (.+?) increases ([a-z]+s) rise$/,
    '$2 rise as $1 increases|$2 go up as $1 grows|the more $1 increases the higher $2 go|as $1 grows $2 rise',
  ],
  [
    /^that (.+) is (clear|true|false|necessary|important|essential|unfair|legal|possible|wrong) is beyond doubt$/,
    'there is no doubt that $1 is $2|$1 is undoubtedly $2|there can be no doubt that $1 is $2|it is undeniable that $1 is $2',
  ],
  [/^that (.+) is clear is beyond doubt$/, 'the clarity of $1 is beyond doubt'],
  [
    /^however (regrettable|unfortunate|difficult|important|serious|painful|costly) (.+?) may be we must (.+)$/,
    'no matter how $1 $2 may be we have to $3',
  ],
  [/^(.+) had barely begun when (he|she|they|we|i) (.+)$/, '$2 $3 just as $1 began'],
  [/^if (.+) is to be believed everything is settled$/, "if $1 is to be believed it's all settled"],
)
frameSets[1].push(
  [/^tu aimes ((?:le|la|les) .+)$/, '$1 tu aimes ça|ça te plaît $1|$1 ça te plaît'],
  [
    /^tu peux (fermer|ouvrir|prendre|donner|envoyer|passer|apporter|chercher|venir|porter|lire|montrer) (.+)$/,
    'tu pourrais $1 $2',
  ],
  [/^je dois ([bcdfgjklmnpqrstv][a-zé]+) maintenant$/, 'je suis obligé de $1 maintenant'],
  [
    /^à ta place (je .+)$/,
    "si j'étais toi $1|moi à ta place $1|si j'étais à ta place $1|$1 si j'étais toi",
  ],
  [
    /^sans (.+?) j'aurais (.+)$/,
    "j'aurais $2 sans $1|si je n'avais pas eu $1 j'aurais $2|j'aurais $2 si je n'avais pas eu $1",
  ],
  [/^sans (.+?) j'aurais échoué$/, "sans $1 je me serais planté|sans $1 je n'aurais pas réussi"],
  [
    /^à mesure que (.+?) augmente les (.+?) montent$/,
    'plus $1 augmente plus les $2 montent|les $2 augmentent à mesure que $1 croît|à mesure que $1 croît les $2 augmentent|les $2 montent au fur et à mesure que $1 augmente',
  ],
  [
    /^que (.+) soit (claire?|simple|exacte?|juste|vraie?|utile|nécessaire|important|importante) ne fait aucun doute$/,
    'il ne fait aucun doute que $1 est $2|nul doute que $1 est $2|$1 est $2 cela ne fait aucun doute|il est indéniable que $1 est $2',
  ],
  [/^que (la .+) soit claire ne fait aucun doute$/, 'la clarté de $1 ne fait aucun doute'],
  [/^malgré (.+) elle continue$/, "$1 ne l'empêche pas de continuer|elle continue et ce malgré $1"],
  [/^ce qui me surprend c'est ((?:son|le|ce|un) .+)$/, 'je trouve $1 surprenant'],
  [/^ce qui me surprend c'est ((?:sa|la|cette|une) .+)$/, 'je trouve $1 surprenante'],
  [/^à peine (.+?) avait il commencé qu'il (.+)$/, 'il $2 dès le début de $1'],
)

// Keep irregular participles paired with their infinitives. Deriving them
// by stripping a suffix would accept forms such as "she finally selled".
for (const [gerund, past, infinitive, participle] of [
  ['selling', 'sold', 'vendre', 'vendu'],
  ['leaving', 'left', 'quitter', 'quitté'],
  ['resuming', 'resumed', 'reprendre', 'repris'],
  ['changing', 'changed', 'changer', 'changé'],
  ['reading', 'read', 'lire', 'lu'],
  ['writing', 'wrote', 'écrire', 'écrit'],
  ['taking', 'took', 'prendre', 'pris'],
  ['buying', 'bought', 'acheter', 'acheté'],
  ['seeing', 'saw', 'voir', 'vu'],
  ['finding', 'found', 'trouver', 'trouvé'],
  ['choosing', 'chose', 'choisir', 'choisi'],
  ['opening', 'opened', 'ouvrir', 'ouvert'],
  ['giving', 'gave', 'donner', 'donné'],
  ['losing', 'lost', 'perdre', 'perdu'],
  ['doing', 'did', 'faire', 'fait'],
  ['getting', 'got', 'obtenir', 'obtenu'],
]) {
  frameSets[0].push([
    new RegExp('^(he|she|i|we|they|you) ended up ' + gerund + ' (.+)$'),
    [
      '$1 eventually @ $2',
      'in the end $1 @ $2',
      '$1 finally @ $2',
      '$1 @ $2 in the end',
      'ultimately $1 @ $2',
    ]
      .join('|')
      .replaceAll('@', past),
  ])
  frameSets[1].push([
    new RegExp('^(elle|il|on) a fini par ' + infinitive + ' (.+)$'),
    [
      'finalement $1 a @ $2',
      '$1 a finalement @ $2',
      '$1 a @ $2 en fin de compte',
      'en fin de compte $1 a @ $2',
      'pour finir $1 a @ $2',
    ]
      .join('|')
      .replaceAll('@', participle),
  ])
}
