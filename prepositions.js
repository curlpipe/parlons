// Rows use a bracketed answer. An empty pair means that the verb takes no preposition.
const prepGroups=[]
function prep(lesson,id,title,options,rule,body){
 const choices=options.split('|').map(x=>x||'No preposition')
 const questions=body.trim().split('\n').map((line,n)=>{
 const [s,english,why]=line.split('|')
 const [mark,x]=s.match(/\[([^\]]*)\]/)
 const answer=x||'No preposition'
 if(!choices.includes(answer))throw Error('Missing choice '+title+' '+answer)
 const fr=s.replace(mark,x).replace(/’ /g,'’').replace(/  +/g,' ')
 return {id:'prep:'+id+':'+n,lesson,area:'Preposition Buster',prompt:s.replace(mark,'___'),fr,hint:english,english,choices,answers:[answer],explain:why||rule}
 })
 prepGroups.push({id:'prep-'+id,lesson,title:'Preposition Buster · '+title,choices,rule,questions})
}
prep(38,'cities','Cities & addresses','à|de|en|au|chez','A city usually takes à for location and de for origin. Chez points to a person or their home.',`
Je vis [à] Lyon.|I live in Lyon.
Tu viens [de] Paris ?|Are you from Paris?
Elle habite [à] Dakar.|She lives in Dakar.
Je suis [chez] Paul.|I’m at Paul’s place.
Il vient [de] Lille.|He comes from Lille.`)
prep(19,'calendar','Dates & clock time','à|en|au|le|','Use à for a clock time, en with a month or a year and au with printemps. Leave a particular weekday bare.',`
Le cours commence [à] midi.|Class starts at noon.
Je pars [en] juillet.|I leave in July.
Je viens [] lundi prochain.|I’m coming next Monday.|A specific weekday needs no equivalent of English “on”.
Les fleurs reviennent [au] printemps.|The flowers return in spring.
Le café ferme [le] lundi.|The café closes on Mondays.|Le plus a weekday marks a routine.
On se voit [à] trois heures.|See you at three.`)
prep(3,'food','Recipes & flavours','au|aux|à la|à l’|de|du','À introduces a characteristic ingredient or flavour. Un pain au chocolat contains chocolate. De often identifies the main substance or follows a measure.',`
Je prends un pain [au] chocolat.|I’ll have a chocolate pastry.|À + le chocolat becomes au chocolat.
Une tarte [aux] pommes, merci.|An apple tart, thanks.|À plus les becomes aux.
Une glace [à la] vanille, s’il vous plaît.|A vanilla ice cream, please.|Vanille is feminine.
Tu veux une soupe [à l’] oignon ?|Would you like onion soup?|The vowel in oignon calls for l’.
Un kilo [de] farine suffit.|A kilo of flour is enough.|A measure takes de.
Voici une salade [de] fruits.|Here’s a fruit salad.|The salad consists of fruit.`)
prep(4,'objects','Purpose, contents & ownership','à|de|d’|en|pour','A thing’s purpose often takes à. Use de for what is inside or who owns it, and en for material.',`
Voici une tasse [à] café vide.|Here’s an empty coffee cup.|It is designed for coffee.
Je bois une tasse [de] café.|I drink a cup of coffee.|Here the cup measures the drink.
C’est la veste [de] Léa.|It is Léa’s jacket.
Le verre est [en] plastique.|The glass is made of plastic.
Voilà un verre [d’] eau.|There’s a glass of water.
Où est la brosse [à] dents ?|Where is the toothbrush?`)
prep(51,'position','Position & direction','sous|sur|entre|devant|derrière|parmi','Use entre for a position between points and parmi for membership within a group.',`
Les clés sont [sous] la table.|The keys are under the table.|Sous means underneath.
Le sac est [sur] le lit.|The bag is on the bed.|Sur means on a surface.
La chaise est [entre] les deux lits.|The chair is between the two beds.
Il est [devant] la porte.|He is in front of the door.|Devant indicates position. Avant usually indicates time or order.
Le chat est [derrière] la chaise.|The cat is behind the chair.|Derrière is the opposite of devant.
Elle est [parmi] ses amis.|She is among her friends.`)
prep(56,'team','Playing a sport','au|à la|à l’|aux|du|de la','Jouer takes à for games and sports. Combine à with the definite article belonging to the game.',`
Je joue [au] football.|I play football.|À + le football becomes au football.
Elle joue [à la] crosse.|She plays lacrosse.|Crosse is feminine.
Nous jouons [au] rugby.|We play rugby.
Ils jouent [au] hockey.|They play hockey.|Hockey has an aspirated h. Use le hockey.
Tu joues [aux] cartes ?|Do you play cards?|À + les cartes becomes aux cartes.`)
prep(56,'courts','Games or activities?','au|aux|de la|du|des','Compare jouer à for playing a game and faire de for doing an activity. The verb determines the link.',`
Tu joues [au] golf ?|Do you play golf?
Nous faisons [du] tennis.|We play tennis.
Vous jouez [aux] échecs ?|Do you play chess?
Je joue [au] cricket.|I play cricket.
Ils font [du] basket-ball.|They play basketball.
Elle fait [de la] danse.|She dances.`)
prep(93,'modal','Two verbs, no link','à|de|pour|','Pouvoir, vouloir, savoir, devoir and aller can lead straight into another infinitive. Other verbs select a link of their own.',`
Tu peux [] venir ?|Can you come?
Je veux [] sortir.|I want to go out.
Nous allons [] partir.|We’re going to leave.
Elle sait [] nager.|She knows how to swim.
Il décide [de] rester.|He decides to stay.|Learn décider de as a pair.
Je commence [à] comprendre.|I’m starting to understand.|Commencer is commonly followed by à.`)
prep(58,'transport','Transport','en|à|au|dans|sur','Common ways to travel include en voiture, en bus, à pied and à vélo. Use dans to say where you are inside a particular vehicle.',`
Je vais au travail [en] train.|I go to work by train.
Elle vient [à] pied.|She comes on foot.
Nous partons [en] avion.|We leave by plane.
Mon sac est [dans] le bus.|My bag is inside the bus.
Je rentre [en] voiture.|I go home by car.
Les clés sont [sur] le siège.|The keys are on the seat.|Sur indicates a surface.`)
prep(60,'wait','Wait, look for, listen','à|de|pour|','Attendre, chercher and écouter take a direct object. French omits the English “for” or “to” here.',`
Nous attendons [] le train.|We are waiting for the train.
Tu cherches [] la gare ?|Are you looking for the station?
J’écoute [] le guide.|I’m listening to the guide.
Je parle [à] Léa.|I’m talking to Léa.|Parler à names the person you address.
Il regarde [] le plan.|He is looking at the map.|Regarder takes a direct object.
Elle répond [à] Paul.|She answers Paul.|Répondre à needs à even where English uses no preposition.`)
prep(967,'countries','Countries & islands','à|au|aux|en|à la','Country names with articles generally take en for feminine or vowel-initial names, au for masculine consonants and aux for plurals. Learn exceptions as complete phrases.',`
Je pars [au] Canada.|I’m leaving for Canada.
Elle vit [en] France.|She lives in France.
Ils vont [aux] États-Unis.|They are going to the United States.
Je travaille [à] Oman.|I work in Oman.|Oman is normally used without an article. Learn à Oman and d’Oman together.
Tu vis [à] Cuba ?|Do you live in Cuba?|Cuba is used without an article.
On va [à] Madagascar.|We’re going to Madagascar.|Learn à Madagascar as a whole.
Il voyage [en] Iran.|He is travelling in Iran.|Iran ordinarily takes an article and starts with a vowel.
On habite [en] Corse.|We live in Corsica.|Established island usage varies. Learn en Corse alongside à Cuba.
Ils vont [à] Malte.|They’re going to Malta.|Malte is used without an article.`)
prep(967,'from','Origins','de|d’|du|des|en','Venir de gives an origin. De contracts with le and les. Before a vowel it can become d’.',`
Je viens [du] Maroc.|I come from Morocco.
Elle revient [de] France.|She’s back from France.
Nous revenons [des] Pays-Bas.|We’re back from the Netherlands.
Il arrive [d’] Oman.|He arrives from Oman.
Ils viennent [de] Cuba.|They come from Cuba.
Tu viens [d’] Italie ?|Are you from Italy?`)
prep(97,'routine','Before & after','avant de|après|pour|sans|en','Before doing something uses avant de and an infinitive. Sans plus an infinitive means without doing it.',`
Je mange [avant de] partir.|I eat before leaving.
Il part [sans] déjeuner.|He leaves without having lunch.
Elle se lève tôt [pour] travailler.|She gets up early to work.|Pour expresses purpose.
Je marche [après] le dîner.|I walk after dinner.|After plus a noun is après.
Je me lave les mains [avant de] manger.|I wash my hands before eating.`)
prep(10,'body','Body parts','au|à la|aux|à l’|du','With avoir mal à use the definite article belonging to the body part.',`
J’ai mal [au] dos.|My back hurts.
Tu as mal [à la] tête ?|Does your head hurt?
Elle a mal [aux] yeux.|Her eyes hurt.
Il a mal [à l’] oreille.|His ear hurts.
J’ai mal [au] ventre.|My stomach hurts.`)
prep(56,'activities','Faire & activities','du|de la|de l’|des|au','Faire de combines with the article of an activity. Compare du judo, de la boxe and de l’équitation. A plural activity can take des.',`
Elle fait [du] judo.|She does judo.
Nous faisons [de la] voile.|We go sailing.
Tu fais [de l’] équitation ?|Do you go horse riding?
Ils font [des] activités nautiques.|They do water sports.|Des introduces several unspecified activities.
Je fais [de l’] athlétisme.|I do athletics.
Vous faites [de la] boxe ?|Do you box?`)
prep(75,'music','Sports or instruments?','au|aux|du|de la|de l’','Jouer de introduces an instrument. Jouer à introduces a game or sport.',`
Elle joue [du] piano.|She plays the piano.
Nous jouons [de la] guitare.|We play the guitar.
Il joue [de l’] accordéon.|He plays the accordion.
Ils jouent [aux] échecs.|They play chess.
Je joue [au] tennis.|I play tennis.
Tu joues [de la] batterie ?|Do you play the drums?`)
prep(14,'duration','Time & duration','depuis|pendant|dans|en|il y a|pour','Depuis connects a start to the present. Pendant measures a span. Dans counts forward, il y a counts back and en measures completion time.',`
Je travaille ici [depuis] trois ans.|I’ve worked here for three years.
Le train part [dans] dix minutes.|The train leaves in ten minutes.
Elle a lu le livre [en] deux heures.|She finished reading the book in two hours.
Nous avons parlé [pendant] une heure.|We talked for an hour.
Je suis arrivé [il y a] trois jours.|I arrived three days ago.
Je réserve une chambre [pour] deux nuits.|I’m booking a room for two nights.|Pour gives a planned duration.`)
prep(81,'link','Infinitive links','à|de|d’|','Learn the first verb together with its link. The English infinitive alone won’t tell you which one to choose.',`
J’apprends [à] conduire.|I’m learning to drive.
Elle accepte [de] venir.|She agrees to come.
Aide-moi [à] porter ce sac.|Help me carry this bag.
Nous essayons [d’] entrer.|We’re trying to get in.
Vous devez [] attendre.|You must wait.
Il refuse [de] payer.|He refuses to pay.
Je réussis [à] ouvrir la porte.|I manage to open the door.`)
prep(373,'feel','Verbs & feelings','à|de|d’|pour|','A verb can change meaning with its complement. Think of someone with penser à and give an opinion with penser de.',`
Je pense [à] toi.|I’m thinking of you.
Que penses-tu [de] ce film ?|What do you think of this film?
Elle se souvient [de] ce jour.|She remembers that day.
Je tiens [à] cette photo.|This photo matters to me.
Nous avons besoin [d’] aide.|We need help.
Il aime [] ses amis.|He loves his friends.|Aimer takes a direct object.`)
prep(381,'noun','Nouns & their complements','à|de|d’|en|pour|sur','A noun may name a purpose, subject, material or relationship. Compare accès à, besoin de and an article sur a subject.',`
L’accès [à] Internet est gratuit.|Internet access is free.
J’ai besoin [d’] un câble.|I need a cable.
Voici un article [sur] le numérique.|Here’s an article about digital technology.
C’est un boîtier [en] métal.|It’s a metal case.
La décision [de] fermer le site est prise.|The decision to close the site has been made.
Une application [pour] apprendre le français.|An app for learning French.`)
prep(971,'gerund','Means & manner','en|par|avec|sans|à','Use en with the present participle for a simultaneous action or method. A tool can take avec. Par often introduces a channel.',`
Il apprend [en] lisant.|He learns by reading.
Elle signe [avec] un stylo.|She signs with a pen.
Envoyez la copie [par] courriel.|Send the copy by email.
Il sort [sans] répondre.|He leaves without replying.
Nous mangeons [en] regardant le match.|We eat while watching the match.`)
prep(56,'outdoors','Destinations & activities','au|à la|à l’|du|de la|de l’|des','Use aller à for the place and faire de for the activity. Des can introduce a set of exercises.',`
On va [à la] salle de sport.|We’re going to the gym.
Elle fait [de la] musculation.|She does weight training.
Nous faisons [des] étirements.|We do stretches.
Il fait [de l’] escalade.|He climbs.
Ils vont [au] stade.|They’re going to the stadium.
Je fais [du] ski.|I ski.`)
prep(413,'relative','Relative pronouns','auquel|à laquelle|auxquels|auxquelles|dont','Keep the preposition required by the original verb. Combine à with the appropriate form of lequel. A simple de often becomes dont.',`
Le projet [auquel] je pense avance.|The project I have in mind is progressing.
La lettre [à laquelle] je réponds est longue.|The letter I’m replying to is long.
Les travaux [auxquels] je participe commencent demain.|The work I’m involved in starts tomorrow.
Les mesures [auxquelles] je pense sont simples.|The measures I’m thinking of are simple.
Le logement [dont] je parle est libre.|The accommodation I’m talking about is available.|Parler de becomes dont.`)
prep(425,'logic','Cause, contrast & purpose','malgré|grâce à|faute de|afin de|au lieu de|à cause de','Use a prepositional phrase to show the relationship between ideas. Check whether a noun or an infinitive follows.',`
Il est venu [malgré] la pluie.|He came despite the rain.
Nous avons réussi [grâce à] votre aide.|We succeeded thanks to your help.
Le projet est suspendu [faute de] moyens.|The project is on hold for lack of resources.
Elle écrit [afin de] préciser son avis.|She writes in order to clarify her opinion.
Il marche [au lieu de] conduire.|He walks instead of driving.
Le vol est annulé [à cause de] la tempête.|The flight is cancelled because of the storm.`)
prep(977,'formal','Formal expressions','en vertu de|auprès de|à défaut de|à titre de|en vue de','Notice how the whole group behaves as one preposition. En vertu de cites an authority. Auprès de names a body or person approached.',`
Il agit [en vertu de] ce mandat.|He acts under this mandate.
Renseignez-vous [auprès de] votre mairie.|Enquire with your town hall.
[à défaut de] réponse, le dossier sera clos.|In the absence of a reply the file will be closed.
Ceci est fourni [à titre de] preuve.|This is provided as evidence.
Ils économisent [en vue de] leur départ.|They are saving in preparation for their departure.`)
prep(984,'nuance','Reservations & conditions','sous réserve de|quitte à|en dépit de|à l’insu de|à l’instar de','Learn these expressions as complete units. Quitte à accepts a possible cost, while sous réserve de makes a qualification explicit.',`
Il signe [sous réserve de] ratification.|He signs subject to ratification.
Il insiste, [quitte à] déplaire.|He insists even at the risk of displeasing people.
Elle poursuit [en dépit de] nos objections.|She continues despite our objections.
Il agit [à l’insu de] ses collègues.|He acts without his colleagues’ knowledge.
[à l’instar de] ses voisins, la ville investit.|Like its neighbours, the town is investing.`)
prep(68,'appointments','People & places','chez|à la|au|dans|à l’','Use chez for a person or professional. For a building, use à with its article. Dans puts you inside a space.',`
Je vais [chez] le dentiste.|I’m going to the dentist’s.
Elle va [à la] pharmacie.|She’s going to the pharmacy.
Nous allons [à l’] hôpital.|We’re going to the hospital.
Il travaille [au] centre médical.|He works at the medical centre.
Je suis assise [dans] la salle d’attente.|I’m sitting in the waiting room.`)
prep(80,'adjectives','Adjectives before an infinitive','à|de|pour|','Learn the link as part of the adjective. Prêt à signals readiness. Heureux de and désolé de introduce what prompts a feeling.',`
Elle est prête [à] commencer.|She’s ready to start.
Je suis heureux [de] vous revoir.|I’m happy to see you again.
Nous sommes désolés [de] partir.|We’re sorry to leave.
Il est difficile [de] choisir.|It’s hard to choose.|Impersonal il est + adjective uses de before the infinitive.
Ce livre est facile [à] lire.|This book is easy to read.|The book is what you read. When the subject is the object of the infinitive, use à.`)
prep(77,'workplace','Work & responsibilities','pour|en|de|à|','Travailler pour names an employer. Look for the direct object after chercher and the link de after s’occuper.',`
Je cherche [] un emploi.|I’m looking for a job.
Je travaille [pour] une association.|I work for a charity.
Elle s’occupe [de] la formation.|She handles training.
Nous travaillons [en] équipe.|We work as a team.
Il participe [à] la réunion.|He’s taking part in the meeting.`)
prep(425,'voice','Who did it?','par|de|avec|en|à','Par usually introduces the agent of an action. De is common when describing a state, a feeling or what surrounds something.',`
La lettre a été signée [par] la directrice.|The letter was signed by the director.
Le jardin est entouré [de] murs.|The garden is surrounded by walls.
La réforme a été proposée [par] le ministre.|The reform was proposed by the minister.
Le sol est couvert [de] neige.|The ground is covered in snow.
Le reportage a été réalisé [par] deux journalistes.|The report was produced by two journalists.`)
function shuffledPrep(q){return {...q,choices:shuffle(q.choices)}}
function prepQuestions(group){
 return priority(group.questions,q=>q.id).slice(0,limit()).map(shuffledPrep)
}
function prepReview(level){
 const groups=prepGroups.filter(g=>pathLevel(g.lesson)<=level)
 // One question per pattern, even when the regular session limit is smaller.
 return shuffle(groups.map(g=>shuffledPrep(priority(g.questions,q=>q.id)[0])))
}
