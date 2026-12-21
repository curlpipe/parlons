// Two vocabulary and two grammar decisions at each band. Independent of review stats.
const placementBank=[
 [
 ['la fenêtre','window','roof','garden','wall'],
 ['le petit déjeuner','breakfast','dinner','dessert','lunch'],
 ['J’___ vingt ans.','ai','suis','as','est'],
 ['Elle va ___ Canada.','au','à la','aux','en']
 ],[
 ['une ordonnance médicale','a prescription','a waiting room','a health card','a checkup'],
 ['rater son train','miss the train','catch the train','change trains','cancel a train'],
 ['Marie et Anne sont ___ hier.','parties','parti','partis','partir'],
 ['Des pommes ? Oui, j’___ prends deux.','en','y','ai','eux']
 ],[
 ['une embauche','a hiring','a resignation','a strike','a pension'],
 ['à contrecœur','reluctantly','in secret','frequently','with enthusiasm'],
 ['Si tu avais le temps, tu ___ venir.','pourrais','pourras','puisses','avais pu'],
 ['Voici la collègue ___ je t’ai parlé.','dont','que','laquelle','où']
 ],[
 ['remettre en cause','call into question','put back in place','make up for','set a deadline'],
 ['un enjeu','something at stake','a game rule','an allegation','a loan'],
 ['La lettre que nous avons ___ est ici.','écrite','écrit','écrits','écrites'],
 ['Je doute qu’il ___ déjà signé.','ait','a','avait','aura']
 ],[
 ['une mesure dissuasive','a deterrent','a concession','a safety margin','a precautionary estimate'],
 ['corroborer un témoignage','support an account with evidence','withdraw a statement','cross-examine a witness','contradict a witness'],
 ['Au cas où vous ___ amené à témoigner…','seriez','serez','soyez','êtes'],
 ['Dans « avant qu’il ne parte », que fait ne ?','It is expletive','It negates partir','It restricts the subject','It marks a question']
 ],[
 ['une fin de non-recevoir','a categorical refusal','a missed delivery','an open invitation','a conditional truce'],
 ['prendre ombrage de','take offence at','seek shelter from','cast doubt on','draw inspiration from'],
 ['À peine ___-elle fini que le jury protesta.','avait','aurait','ait','eût'],
 ['« Sans vous, il eût échoué. » Quel équivalent moderne ?','Il aurait échoué','Il avait échoué','Il aura échoué','Il échouerait']
 ]]
// Each band adds dictation, recall, conjugation and sentence completion.
const production=[
 ['Le chat dort','tomorrow|demain','Nous ___ ici. (habiter, présent)|habitons','Tu ___ quel âge ? (avoir)|as'],
 ['Je rentre à pied','yesterday|hier','Elles ___ le bus hier. (prendre, passé composé)|ont pris','Je vais à Lyon. → J’___ vais.|y'],
 ['Il faudrait les prévenir','in spite of (one word)|malgré','À ta place, je ___ plus tôt. (partir, conditionnel présent)|partirais','La ville ___ je suis né est loin. (where)|où'],
 ['Quoi qu’il arrive, je resterai','from now on (one word beginning with d)|désormais','Il faut que vous ___ prêts. (être)|soyez','Ces décisions, je les ai ___. (prendre)|prises','Si je l’avais su, je ___ chez moi. (rester, masculine)|serais resté'],
 ['Encore aurait-il fallu nous le dire','reluctantly (à c…)|à contrecœur|à contre cœur','Bien qu’ils ___ tort, ils persistent. (avoir, subjonctif passé)|aient eu','La clause en vertu ___ il agit (relative pronoun)|de laquelle'],
 ['Quelque difficiles que soient ces épreuves','without his knowledge (à son …)|à son insu','Il souhaitait que nous le ___. (savoir, subjonctif imparfait)|sussions','___ soient leurs raisons, je refuse. (whatever)|quelles que','Il eût fallu qu’elle ___ avant midi. (partir, subjonctif plus-que-parfait)|fût partie']
]
