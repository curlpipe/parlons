// Original practice prompts. IDs link feedback to a specific lesson rather than an unrelated example.
const civicThemes=['Republican values','Public institutions','Rights and duties','History and geography','Everyday life']
const civicQuestions=`5|Sur un drapeau français suspendu verticalement à un mât, quelle couleur touche le mât ?|Le bleu|Le blanc|Le rouge
44|Une mairie expose un buste de Marianne. Que représente cette figure ?|La République|La monarchie|La mairie de Paris
425|Quel mot complète « Liberté, Égalité, … » ?|Fraternité|Prospérité|Autorité
997|Une personne décide de ne pratiquer aucune religion. Quel principe protège ce choix ?|La liberté de conscience|Le secret du vote|Le droit de grève
1009|Dans quelle ville Rouget de Lisle a-t-il composé le chant devenu notre hymne national ?|Strasbourg|Marseille|Bordeaux
74|Dans quel cadre la règle sur les signes religieux ostensibles portés par les élèves s’applique-t-elle ?|Dans un collège public|Dans une rue commerçante|Dans un parc municipal
978|Une liberté peut-elle avoir des limites pour préserver les droits des autres ?|Oui, dans les conditions fixées par la loi|Non, elle est toujours absolue|Oui, selon la seule volonté d’un voisin
41|Que célèbre la France le 14 juillet ?|La fête nationale|La fin de la guerre de 1914-1918|La fête du Travail
414|Une commune vient de renouveler son conseil municipal. Qui élit le maire ?|Les conseillers municipaux|Les sénateurs|Les membres du gouvernement
993|Qui nomme le Premier ministre ?|Le président de la République|Le président du Sénat|Les maires
995|Quelle est la durée normale du mandat d’un député ?|Cinq ans|Trois ans|Sept ans
973|Après combien d’années un mandat présidentiel complet prend-il fin ?|Cinq ans|Quatre ans|Six ans
426|Quelle institution contrôle l’action du gouvernement et vote la loi ?|Le Parlement|Le conseil municipal|La préfecture
393|Lors d’un référendum national, à qui la question est-elle soumise ?|Aux électeurs|Aux ministres seulement|Aux seuls députés
977|Comment appelle-t-on les allers-retours d’un texte entre les deux chambres ?|La navette parlementaire|La campagne électorale|La consultation municipale
397|Qui a été le premier président de la Cinquième République ?|Charles de Gaulle|Louis XVI|François Mitterrand
398|Au bureau de vote, où peut-on préparer son bulletin à l’abri des regards ?|Dans l’isoloir|Dans l’urne|À la table de dépouillement
406|Une personne estime avoir subi une discrimination. À quelle institution indépendante peut-elle s’adresser ?|Au Défenseur des droits|À la Banque de France|À la SNCF
381|Quelle autorité française veille à la protection des données personnelles ?|La CNIL|L’INSEE|La SNCF
1015|Un salarié du secteur privé conteste son licenciement. Quelle juridiction traite en principe ce litige individuel ?|Le conseil de prud’hommes|La cour d’assises|Le tribunal de commerce
369|Des voisins souhaitent créer une association à Lyon. Quelle liberté exercent-ils ?|La liberté d’association|La liberté de la presse|La liberté de circulation
1017|Selon la Déclaration de 1789, comment répartir la contribution commune ?|En fonction des moyens de chacun|En fonction du lieu de naissance|À la seule charge des retraités
996|En 1981, quelle peine la France a-t-elle abolie ?|La peine de mort|La peine de prison|L’amende
405|Des salariés cessent collectivement le travail pour défendre des revendications professionnelles. De quoi s’agit-il ?|D’une grève|D’un référendum|D’une élection
976|Quelle année marque le début de la Révolution française ?|1789|1799|1848
990|Quel événement a précédé la libération de Paris en août 1944 ?|Le débarquement de Normandie|La victoire en Europe de mai 1945|La création de la Cinquième République
992|En quelle année les Françaises ont-elles obtenu le droit de vote ?|1944|1945|1958
59|Quel fleuve traverse Paris ?|La Seine|La Loire|Le Rhône
446|Quel territoire français se trouve en Amérique du Sud ?|La Guyane|La Réunion|La Martinique
55|Dans quel océan se situe La Réunion ?|L’océan Indien|L’océan Arctique|L’océan Atlantique
385|Dans quel domaine Paul Cézanne s’est-il illustré ?|La peinture|La médecine|La composition musicale
422|Quel traité signé en 1992 a institué l’Union européenne ?|Le traité de Maastricht|Le traité de Versailles|Le traité de Lisbonne
69|En France, quel numéro permet de joindre directement la police ou la gendarmerie en urgence ?|Le 17|Le 15|Le 18
68|À quoi sert une mutuelle santé ?|À compléter certains remboursements de soins|À attribuer un logement|À délivrer des ordonnances
64|Une annonce mentionne le SMIC. De quoi parle-t-elle ?|Du salaire minimum|Du prix des transports|D’une aide au logement
77|Un contrat de travail ne prévoit pas de date de fin. De quel contrat s’agit-il ?|Un CDI|Un CDD|Un bail
42|Vous recherchez le service municipal de l’état civil. Où allez-vous ?|À la mairie|Au commissariat|À la bibliothèque
72|À l’entrée dans un logement, quel document décrit son état ?|L’état des lieux|Le bulletin de salaire|Le livret de famille
107|Une administration demande un justificatif de domicile. Que cherche-t-elle à vérifier ?|Votre adresse|Votre diplôme|Votre groupe sanguin
14|Que fait une personne en alternance ?|Elle partage son temps entre formation et travail|Elle change de nationalité|Elle exerce obligatoirement deux emplois`.split('\n').map((line,n)=>{
 const [id,prompt,...choices]=line.split('|')
 const lesson=Number(id),theme=Math.floor(n/8)
 return {id:'civic:'+lesson,lesson,area:'Civic knowledge',hint:civicThemes[theme],prompt,choices,answers:[choices[0]],fr:choices[0]}
})
function civicPractice(){
 const items=shuffle(civicQuestions).map(q=>({...q,choices:shuffle(q.choices),round:'Civic practice',explain:lessonCulture(q.lesson).body}))
 run(items,'Civic practice',decks,()=> 'Practice only · Review the explanations alongside the official naturalisation materials.')
}
function civicLink(){
 return '<details><summary>French civic practice · 40 questions</summary><p>Practise the five civic themes in French, with explanations in English. These original questions are for study. They do not award course credit or predict an official exam result.</p>'+button('Start civic practice','civicPractice()')+'<p><a href="https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html" target="_blank" rel="noopener">Official naturalisation topics ↗</a></p></details>'
}
