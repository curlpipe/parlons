// The sources are linked from each note so learners can explore in French.
const cultureNotes={
 email:['Dictating an email','Read @ as arobase and . as point. Say tiret for a hyphen and tiret bas for an underscore. In Québec you may also hear a commercial for @.','lou.roy@exemple.fr','lou point roy arobase exemple point effe erre','https://vitrinelinguistique.oqlf.gouv.qc.ca/23538/la-prononciation/prononciation-de-mots-particuliers/prononciation-des-adresses-web-et-des-adresses-de-courriel'],
 phone:['Phone numbers in France','A domestic number usually has ten digits read in five pairs. Keep the leading zero in each pair. With +33, drop the first zero of the national number.','06 04 71 82 09','zéro six, zéro quatre, soixante et onze, quatre-vingt-deux, zéro neuf'],
 quebec:['Québec · La fête nationale','June 24 is Québec’s national holiday. A single calendar date takes le, while en introduces the month by itself.','La fête nationale du Québec a lieu le vingt-quatre juin.','', 'https://www.quebec.ca/culture/fete-nationale'],
 belgium:['Belgium · Binche','In Binche, the Gilles are central figures in the carnival. Notice the plural place description and the name of the day before Lent.','À Binche, les Gilles défilent le mardi gras.','', 'https://ich.unesco.org/fr/RL/le-carnaval-de-binche-00033'],
 senegal:['Senegal · Saint-Louis','Ceebu jën comes from the fishing communities of Saint-Louis. Notice how a description of ingredients uses du and des.','Dans ce plat, il y a du riz, du poisson et des légumes.','', 'https://ich.unesco.org/fr/RL/le-ceebu-jn-art-culinaire-du-sngal-01748'],
 reunion:['La Réunion · Maloya','Maloya brings music, song and dance together. Listen for à La Réunion, where the article is part of the island’s name.','À La Réunion, on chante et on danse le maloya.','', 'https://ich.unesco.org/en/RL/maloya-00249'],
 music:['France · Fête de la musique','The first Fête de la musique took place in France in 1982. Talk about the date with le and the year with en.','Le vingt et un juin, on joue de la musique dans la rue.','', 'https://fetedelamusique.culture.gouv.fr/'],
 niamey:['Niger · A founding date','On 20 March 1970, the agreement founding the agency that became the OIF was signed in Niamey. The date is now celebrated across the Francophonie.','C’est à Niamey que cette histoire a commencé, le vingt mars mille neuf cent soixante-dix.','', 'https://www.francophonie.org/le-20-mars-2026-en-detail-8422'],
 swiss:['Regional numbers','In Belgium and much of French-speaking Switzerland, you can hear septante and nonante for 70 and 90. In parts of Switzerland, huitante also replaces quatre-vingts.','Septante, huitante, nonante.','','https://francaisdenosregions.com/2024/11/16/septante-et-nonante/'],
 meals:['Which meal?','In Québec and parts of Belgium and Switzerland, déjeuner, dîner and souper can name the three meals in order. In France, dîner usually means the evening meal. Confirm the time when making plans.','On se retrouve pour dîner, vers midi ?'],
 greeting:['Starting a conversation','In a shop in France, begin with bonjour before making a request. Use vous until you agree to switch to tu.','Bonjour, je voudrais un café.'],
 address:['Forms of address','Vous can be plural or mark politeness towards one person. The shift to tu is called le tutoiement. The invitation below is itself informal.','On peut se tutoyer ?'],
 transit:['Montréal · Directions','In Montréal, you may hear a metro direction expressed with the name of the terminal station. Ask for the direction as well as the line.','Pour aller à Berri-UQAM, je prends quelle direction ?'],
 market:['At a market','French prices usually use a decimal comma. A price of 3,50 € can be read aloud without saying centimes.','Trois euros cinquante le kilo.'],
 work:['Québec · Work and technology','Courriel is a common word for email in Québec. A pièce jointe is the attachment, and a pourriel is spam.','Je vous envoie le document en pièce jointe.'],
 time:['Reading timetables','A timetable in French often uses the 24-hour clock. In conversation, people also use the 12-hour form and specify the time of day.','Dix-neuf heures trente, autrement dit sept heures et demie du soir.'],
 register:['Making a request','A conditional form often softens a request. In everyday speech, est-ce que keeps the question conversational. Formal correspondence often uses inversion.','Auriez-vous la gentillesse de me répondre ?'],
 history:['France · July 14','France’s national holiday recalls the storming of the Bastille in 1789 and the Fête de la Fédération in 1790. Notice how a date can be the subject of a sentence.','Le quatorze juillet est un jour férié en France.','', 'https://www.elysee.fr/la-presidence/la-fete-nationale-du-14-juillet']
}
const cultureEnglish={
 email:'An email address using a dot, an at sign and a country code.',
 phone:'A French phone number read in pairs.',
 quebec:'Québec’s national holiday is on 24 June.',
 belgium:'In Binche the Gilles parade on Shrove Tuesday.',
 senegal:'This dish contains rice, fish and vegetables.',
 reunion:'On Réunion, people sing and dance maloya.',
 music:'On 21 June people play music in the street.',
 niamey:'This story began in Niamey on 20 March 1970.',
 swiss:'Seventy, eighty, ninety.',
 meals:'Shall we meet for lunch around noon?',
 greeting:'Hello, I’d like a coffee.',
 address:'Can we use tu with each other?',
 transit:'Which direction do I take for Berri-UQAM?',
 market:'Three euros fifty per kilo.',
 work:'I’m sending you the document as an attachment.',
 time:'19:30, or half past seven in the evening.',
 register:'Would you be so kind as to reply?',
 history:'14 July is a public holiday in France.'
}
Object.assign(cultureNotes,{
 1475:['Foot or soccer?', 'In Québec, listen for le soccer. In France, friends arranging a kickabout will often shorten football to foot.', 'On joue au soccer samedi ?'],
 1476:['A game of pétanque', 'In the south of France you may hear someone ask whether to pointer or tirer. The first means placing a ball near the small target, the second means trying to knock another ball away.', 'Tu tires ou tu pointes ?'],
 1477:['A length of the pool', 'At a pool in francophone Canada, look for bain libre on the timetable. It means a public swimming session. Check the price separately.', 'À quelle heure commence le bain libre ?'],
 1478:['A winter invitation', 'In Québec, les raquettes can take you out on a snowy trail. The same word also refers to rackets on a tennis court. The activity gives the clue.', 'On va faire de la raquette en forêt.']
})
Object.assign(cultureEnglish,{1475:'Shall we play football on Saturday?',1476:'Are you shooting or placing?',1477:'What time does the public swim start?',1478:'We’re going snowshoeing in the forest.'})
// Each entry pairs a real-world reading cue with a short sentence learners can replay.
const localCulture=new Map()
for(const line of `60|Catching a TER|SNCF Voyageurs operates regional trains under the TER name. On the departures board, look for the final destination as well as your stop. Voie is the platform track. Listen for a last-minute changement de voie.|Le TER pour Dijon partira voie six.|The regional train to Dijon will leave from track six.|https://www.sncf-voyageurs.com/fr/voyagez-avec-nous/en-france/ter/
58|A lift together|A sign for an aire de covoiturage marks a meeting place for people sharing a car journey. In a message, je te dépose means the driver will drop you off.|Je te dépose à la gare ?|Shall I drop you at the station?
59|Following the Seine|In Paris, riverbanks are named looking downstream. The Louvre is on the rive droite. Cross the Seine towards the Musée d’Orsay and you’re on the rive gauche. Île de la Cité, home to Notre-Dame, sits between the banks.|On traverse le pont pour aller au musée.|We cross the bridge to get to the museum.
38|Reading an address|A département sits between a commune and a région. Paris is 75 and the Gironde is 33. The first two postal digits are often a clue, but Corsica and overseas departments complicate the pattern. Guadeloupe uses 971.|Elle habite en Gironde.|She lives in the Gironde department.
49|Ordering at the bakery|In much of south-western France the pastry sold elsewhere as a pain au chocolat is called a chocolatine. Both names work. Look at the counter labels and try the local one.|Deux chocolatines, s’il vous plaît.|Two chocolate pastries, please.
47|What does terroir taste like?|Terroir brings together soil, climate and the skills of the people who make a food. On a cheese label, AOP means appellation d’origine protégée. A name like Roquefort ties the product to a defined area and production rules.|Ce fromage vient de l’Aveyron.|This cheese comes from Aveyron.
48|Lunch in Québec|In Québec, déjeuner usually means breakfast, dîner lunch and souper the evening meal. In much of France you’ll hear petit déjeuner, déjeuner and dîner. When making plans, agree on a time as well as the meal.|On dîne à midi ?|Shall we have lunch at noon?
53|At the sales|Look for les soldes in shop windows. A réduction de trente pour cent tells you the discount. A sign saying deuxième article à moitié prix concerns only the second item.|Le deuxième est à moitié prix.|The second one is half price.
64|Reading a payslip|The SMIC is France’s statutory minimum hourly wage. A job advert often gives a gross figure, brut. Net is what remains after deductions. Check whether a figure is hourly or monthly before comparing offers.|Le salaire indiqué est brut.|The salary shown is gross.|https://www.service-public.gouv.fr/particuliers/vosdroits/F2300
77|A French job advert|A CDI has no fixed end date. A CDD is for a limited term. Temps plein and temps partiel describe hours. A permanent contract can still be part-time.|Elle cherche un CDI à temps partiel.|She’s looking for a permanent part-time job.
71|Toulouse and Airbus|Airbus assembles the A350 in Toulouse. The phrase chaîne d’assemblage final describes the production line where large aircraft sections come together. In this context appareil is another way of saying aircraft.|Cet appareil a été assemblé à Toulouse.|This aircraft was assembled in Toulouse.|https://www.airbus.com/en/newsroom/news/2016-02-a-major-milestone-for-multi-tasking-a350-1000-final-assembly-begins-on-time
73|Reading the electricity bill|EDF stands for Électricité de France. It operates nuclear power stations, which generate most of France’s electricity. In energy debates, distinguish électricité from the broader énergie, which also includes fuels for transport and heating.|La centrale produit de l’électricité.|The power station generates electricity.|https://www.edf.fr/groupe-edf/produire-durablement/le-nucleaire-en-france
74|Laïcité in the classroom|Article L141-5-1 of the Education Code prohibits pupils in public primary and secondary schools from wearing conspicuous religious signs or clothing. This includes an Islamic headscarf. The rule concerns these pupils in school. It does not impose a general ban on headscarves in French streets.|La règle s’applique aux élèves de ce lycée public.|The rule applies to pupils at this state secondary school.|https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006524456
75|A Caribbean sound|Zouk developed in the French Caribbean. The group Kassav’ helped bring music sung in Antillean Creole to audiences far beyond Guadeloupe and Martinique. Look for the word créole in a festival programme.|Le groupe chante en créole.|The band sings in Creole.
377|From the farm to Brussels|The PAC is the EU’s politique agricole commune. In a report about farming, an exploitation agricole is a farm and an exploitant is its operator. Debates about income and environmental conditions often turn on how aid is distributed.|Les agriculteurs demandent des aides.|The farmers are asking for financial support.|https://european-union.europa.eu/principles-countries-history/history-eu/1960-69_fr
445|Two names on a sign|In Brittany you may see Rennes alongside its Breton name Roazhon. In the French Basque Country, Bayonne is also Baiona. Breton belongs to the Celtic family. Basque, or euskara, has no known living linguistic relatives.|Le panneau indique les deux noms.|The sign shows both names.
397|From the republic to the airport|Charles de Gaulle was the first president of the Fifth Republic, taking office in 1959. His name also appears on Paris airport signs as Charles-de-Gaulle or CDG. In political reporting, l’Élysée can mean the presidency itself.|L’Élysée a publié un communiqué.|The president’s office issued a statement.|https://www.elysee.fr/en/charles-de-gaulle
401|What can a salary buy?|Pouvoir d’achat measures what income can buy. If prices rise faster than wages, people can earn more euros and still lose purchasing power. Listen for the distinction between hausse des prix and niveau de vie.|Les salaires suivent-ils la hausse des prix ?|Are wages keeping up with rising prices?
405|A march or a strike?|A manif, short for manifestation, is a public demonstration. A grève is a stoppage of work. A cortège is the procession, while a préavis de grève gives notice of strike action. These terms often appear together in transport bulletins.|Le cortège se dirige vers la préfecture.|The march is heading towards the prefecture.
409|Reading a headline|A news headline may put an unconfirmed claim in the conditional. The choice of aurait instead of a tells you to look for attribution. Selon une source proche du dossier means the source is described but unnamed.|Le ministre aurait quitté la réunion.|The minister has reportedly left the meeting.
413|Housing in France|A T2 typically has two main rooms, often a living room and one bedroom. The kitchen and bathroom are counted separately. CC stands for charges comprises. Ask which costs that includes.|Le chauffage est-il compris dans les charges ?|Is heating included in the service charges?
417|The energy debate|In a discussion about nuclear generation, prolonger la durée de vie means extending the operating life of an existing reactor. Compare that with construire de nouveaux réacteurs. Speakers may weigh security of supply against cost, waste and construction time.|Le débat porte sur la durée de vie des réacteurs.|The debate concerns the reactors’ operating life.
421|Three cities, one Parliament|The European Parliament holds plenary sessions in Strasbourg. Much committee work takes place in Brussels, and its secretariat is based in Luxembourg. In French, a député européen is an MEP.|Les députés se réunissent à Strasbourg.|The MEPs meet in Strasbourg.
977|Following a French bill|A projet de loi originates with the government. A proposition de loi comes from parliamentarians. The back-and-forth between the Assemblée nationale and the Sénat is called la navette parlementaire.|Le Sénat a amendé le texte.|The Senate amended the text.
980|Who is speaking?|In a Québec news report, Québec can stand for the provincial government and Ottawa for the federal government. La Ville de Québec refers to the municipal authority. The subject matters when tracing a claim.|Ottawa a démenti cette information.|The federal government denied this report.
986|The language of a speech|In France a presidential New Year address is called les vœux. The opening Mes chers compatriotes frames the audience as fellow citizens. Compare its formality with the everyday bonne année.|Je vous adresse mes meilleurs vœux.|I send you my best wishes.`.split('\n')){
 const [id,title,body,fr,en,url]=line.split('|')
 const key='local'+id
 localCulture.set(Number(id),key)
 cultureNotes[key]=[title,body,fr,'',url]
 cultureEnglish[key]=en
}

const namedCulture={0:'greeting',37:'address',18:'email',1:'swiss',27:'phone',19:'quebec',40:'time',41:'history',56:'1475',57:'music',7:'transit',9:'market',15:'register',76:'work'}
function cultureKey(i){
 return modules[i].culture?i:localCulture.get(i)??namedCulture[i]
}
function lessonCulture(i){
 const key=cultureKey(i)
 if(modules[i].culture){
 const [title,body,fr,en,url]=modules[i].culture
 return {title,body,fr,en,url}
 }
 const [title,body,fr,spoken,url]=cultureNotes[key]
 return {title,body,fr,en:cultureEnglish[key],spoken,url}
}
function culturalNote(i){
 const {title,body,fr:example,en,url}=lessonCulture(i)
 return `<section class="culture"><small>FRANCOPHONIE</small><h3>${icon('Globe')} ${title}</h3><p>${body}</p>
 <div class="example">${button(icon('Volume2',17)+'<span class="sr">Listen</span>',`cultureAudio(${i})`,'sound')}<div><b lang="fr">${example}</b><small>${en}</small></div></div>
 ${url?'<a href="'+url+'" target="_blank" rel="noopener">Explore the source ↗</a>':''}
 ${['email','phone','swiss'].includes(cultureKey(i))?button('Practise listening','drills()','link'):''}</section>`
}
function cultureAudio(i){
 const {fr:example,spoken}=lessonCulture(i)
 speak(spoken||example)
}
