// The sources are linked from each note so learners can explore in French.
const cultureNotes={
 email:['Dictating an email','Read @ as arobase and . as point. Say tiret for a hyphen and tiret bas for an underscore. In Québec you may also hear a commercial for @.','lou.roy@exemple.fr','lou point roy arobase exemple point effe erre','https://vitrinelinguistique.oqlf.gouv.qc.ca/23538/la-prononciation/prononciation-de-mots-particuliers/prononciation-des-adresses-web-et-des-adresses-de-courriel'],
 phone:['Phone numbers in France','A domestic number usually has ten digits read in five pairs. Keep the leading zero in each pair. With +33, drop the first zero of the national number.','06 04 71 82 09','zéro six, zéro quatre, soixante et onze, quatre-vingt-deux, zéro neuf'],
 quebec:['Québec · La fête nationale','June 24 is Québec’s national holiday. A single calendar date takes le, while en introduces the month by itself.','La fête nationale du Québec a lieu le vingt-quatre juin.','', 'https://www.fetenationale.quebec/'],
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
function cultureKey(i){
 const m=modules[i],u=unitOf(i)
 if(m.title==='Your contact details'||u.id===18)return 'email'
 if(u.id===1)return 'phone'
 if(u.id===20)return 'swiss'
 if(u.id===19)return m.title==='Days & time'?'quebec':'time'
 const assigned={0:'greeting',2:'address',3:'senegal',5:'belgium',6:'music',7:'transit',8:'meals',9:'market',13:'reunion',14:'work',15:'register',365:'niamey',381:'work',397:'history',405:'niamey',421:'register',origin:'niamey',narrative:'history'}
 const more={4:'address',10:'register',11:'transit',12:'address',967:'quebec',968:'address',969:'time',970:'register',369:'work',373:'address',377:'transit',385:'reunion',389:'register',401:'market',409:'history',413:'transit',425:'register',972:'work',975:'time',976:'quebec',977:'niamey',978:'register',979:'history',980:'work',981:'history',982:'register',983:'address',984:'register',985:'niamey',986:'register'}
 return assigned[u.id]||more[u.id]
}
function culturalNote(i){
 const key=cultureKey(i)
 if(!key)return ''
 const [title,body,example,,url]=cultureNotes[key]
 return `<section class="culture"><small>FRANCOPHONIE</small><h3>${icon('Globe')} ${title}</h3><p>${body}</p>
 <div class="example">${button(icon('Volume2',17)+'<span class="sr">Listen</span>',`cultureAudio(${i})`,'sound')}<div><b lang="fr">${example}</b><small>${cultureEnglish[key]}</small></div></div>
 ${url?'<a href="'+url+'" target="_blank" rel="noopener">Explore the source ↗</a>':''}
 ${['email','phone','swiss'].includes(cultureKey(i))?button('Practise listening','drills()','link'):''}</section>`
}
function cultureAudio(i){
 const [,,example,spoken]=cultureNotes[cultureKey(i)]
 speak(spoken||example)
}
