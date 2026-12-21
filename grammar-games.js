// Each prompt supplies the context required to distinguish its possible forms.
const grammarSets=[
 ['Definite articles','le la les l’',0,`___ chemise est bleue.|la|The shirt is blue.|Chemise is feminine singular.
___ maillot est rouge.|le|The jersey is red.|Maillot is masculine singular.
___ enfants jouent dehors.|les|The children are playing outside.|The plural article stays les before a vowel.
___ école est ouverte.|l’|The school is open.|École starts with a vowel sound.
___ homme est ici.|l’|The man is here.|Homme has a silent h.
___ héros du livre est drôle.|le|The hero of the book is funny.|The aspirated h in héros blocks elision.
J’aime ___ pommes.|les|I like apples.|Use the plural definite article for a general preference.
___ eau est froide.|l’|The water is cold.|The vowel sound replaces the final a of la with an apostrophe.
___ soleil brille.|le|The sun is shining.|Soleil is masculine.
___ clé est sur la table.|la|The key is on the table.|Clé is feminine.
___ autobus est plein.|l’|The bus is full.|Autobus is singular here, as shown by est.
___ chaussures sont neuves.|les|The shoes are new.|The verb sont and adjective neuves both signal a plural.
___ fenêtre est ouverte.|la|The window is open.|Fenêtre is feminine.
Où est ___ pain ?|le|Where is the bread?|Pain is masculine singular.
___ amie de Léa arrive.|l’|Léa’s friend is arriving.|Amie begins with a vowel.`],
 ['Quantities & partitives','de du de_la de_l’ des d’',0,`Je bois ___ lait.|du|I drink milk.|An unspecified amount of masculine lait takes du.
Elle veut ___ soupe.|de la|She wants some soup.|Soupe is feminine singular.
Nous buvons ___ eau.|de l’|We drink water.|Eau starts with a vowel.
Il mange beaucoup ___ pain.|de|He eats a lot of bread.|Beaucoup takes de.
Je ne veux pas ___ café.|de|I don’t want any coffee.|Negating an indefinite quantity usually gives de.
Un kilo ___ pommes, merci.|de|A kilo of apples, thank you.|A measure takes de even when the noun is plural.
Tu veux ___ confiture ?|de la|Would you like some jam?|Confiture is feminine.
Il reste ___ huile.|de l’|There is some oil left.|Huile has a silent h.
Elle achète ___ fraises.|des|She buys some strawberries.|Unspecified plural items take des.
Un verre ___ eau, merci.|d’|A glass of water, thanks.|De after a measure shortens to d’ before a vowel.
Nous avons assez ___ sucre.|de|We have enough sugar.|Assez is a quantity expression.
Je prends ___ beurre.|du|I’ll have some butter.|Beurre is masculine.
Elle fait ___ natation.|de la|She goes swimming.|Faire de with feminine natation gives de la.
Ils font ___ vélo.|du|They go cycling.|De and le contract to du.
Je n’ai pas ___ argent.|d’|I don’t have any money.|After pas, de shortens before argent.`],
 ['Places & prepositions','à au aux en de du des chez',0,`Je vis ___ Paris.|à|I live in Paris.|Cities generally take à.
Elle habite ___ France.|en|She lives in France.|Feminine countries generally take en.
Il va ___ Canada.|au|He’s going to Canada.|Masculine country beginning with a consonant.
Nous allons ___ États-Unis.|aux|We’re going to the United States.|Plural country names take aux.
Je viens ___ Belgique.|de|I come from Belgium.|Origin with a feminine country takes de.
Il revient ___ Japon.|du|He’s coming back from Japan.|De plus le becomes du.
Elle revient ___ Pays-Bas.|des|She’s returning from the Netherlands.|De plus les becomes des.
Je vais ___ Léa.|chez|I’m going to Léa’s place.|Use chez for someone’s home.
Tu vas ___ le médecin demain.|chez|You’re going to the doctor tomorrow.|A person’s practice takes chez le médecin.
On part ___ Italie.|en|We’re leaving for Italy.|Italie begins with a vowel.
Je vais ___ cinéma.|au|I’m going to the cinema.|À and le contract.
Elle travaille ___ Dakar.|à|She works in Dakar.|Use à with a city.
Nous voyageons ___ train.|en|We travel by train.|Use en for travelling inside a vehicle.
Je rentre ___ pied.|à|I’m walking home.|À pied is a fixed expression.
Elle est ___ elle.|chez|She is at home.|Chez followed by a stressed pronoun means at someone’s place.`],
 ['Object pronouns','le la les lui leur y en',1,`Le billet ? Je ___ prends.|le|The ticket? I’ll take it.|Prendre takes a direct object.
Cette robe ? Je ___ porte.|la|That dress? I’m wearing it.|Robe is feminine singular.
Mes clés ? Je ___ cherche.|les|My keys? I’m looking for them.|Chercher takes a direct object.
Je parle à Luc. Je ___ parle.|lui|I’m speaking to Luc. I’m speaking to him.|Parler à takes an indirect object.
Tu écris à tes amis. Tu ___ écris.|leur|You write to your friends. You write to them.|À plus several people becomes leur.
Tu vas à Lyon ? Oui, j’___ vais.|y|Are you going to Lyon? Yes, I am.|Y replaces a place.
Des pommes ? J’___ prends deux.|en|Apples? I’ll take two.|Keep the number after en.
Du café ? J’___ veux bien.|en|Coffee? I’d love some.|En replaces a partitive.
Cette chanson, je ___ connais.|la|I know this song.|Connaître takes a direct object.
Le journal, je ___ lis.|le|I read the newspaper.|Journal is masculine.
Mes parents, je ___ vois demain.|les|I’m seeing my parents tomorrow.|Voir takes a direct object.
Elle téléphone à sa sœur. Elle ___ téléphone.|lui|She calls her sister. She calls her.|Téléphoner à takes an indirect object.
Il répond aux clients. Il ___ répond.|leur|He replies to the customers. He replies to them.|Plural indirect object.
Tu penses au voyage ? Oui, j’___ pense.|y|Are you thinking about the trip? Yes, I am.|Penser à plus a thing takes y.
Il parle de son voyage. Il ___ parle.|en|He talks about his trip. He talks about it.|Parler de plus a thing takes en.`]
]
const grammarQuestions=grammarSets.map(([title,options,l,rows],g)=>rows.split('\n').map((line,n)=>{
 const [prompt,answer,english,explain]=line.split('|')
 const sentence=prompt.replace('___',answer).replace(/’ /g,'’')
 return {id:'grammar:'+g+':'+n,area:title,hint:english,prompt,answers:[answer],english,explain,fr:sentence[0].toUpperCase()+sentence.slice(1),choices:options.split(' ').map(x=>x.replace('_',' '))}
}))
function grammarLink(i=-1){
 return row('Grammar games','Articles, quantities, prepositions and pronouns','Target',2,'grammarMenu('+i+')')
}
let grammarBack
function grammarMenu(i,restore=false){
 if(!restore)grammarBack=origin()
 remember(()=>grammarMenu(i,true))
 const unit=i<0?null:unitOf(i)?.id
 const focus=({3:1,7:2,967:2,9:3,10:2,389:3})[unit]??0
 view(previous('grammarBack()')+head('Grammar games','Choose the missing form. Each answer includes a reason and a translation.')+
 grammarSets.map(([title,options,l],g)=>!lessonGrammar(i).includes(g)?'':row(title,levels[l]+' · '+options.split(' ').map(x=>x.replace('_',' ')).join(' / ')+(i>=0&&g===focus?' · Suggested':' '),'PenLine',g,'grammarRun('+g+')')).join(''))
}
function grammarRun(g){
 run(priority(grammarQuestions[g],q=>q.id).map(q=>({...q,choices:shuffle(q.choices)})),grammarSets[g][0],home)
}

