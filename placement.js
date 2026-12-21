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
const testItems=placementBank.flatMap((bank,l)=>[
 ...bank.map(([prompt,...choices],j)=>({l,prompt,choices,task:j<2?'Choose the meaning':'Grammar in context'})),
 ...production[l].map((row,j)=>{
 const [prompt,...answers]=row.split('|')
 return {l,prompt,answers:j?answers:[prompt],listen:j===0,task:['Write what you hear','Translate into French','Conjugate the verb','Complete the sentence','Complete the sentence'][j]}
 })
])
const totals=levels.map((_,l)=>testItems.filter(q=>q.l===l).length)
let assessment
function recommendation(scores,counts=totals){
 const gap=scores.findIndex((v,l)=>v/counts[l]<.75)
 if(gap<0)return path.at(-1)
 const band=units.filter(u=>u.level===gap+1)
 // Partial scores advance within the band while leaving room to practise.
 const ratio=scores[gap]/counts[gap]
 return band[ratio<.375?0:Math.floor(ratio*band.length)].core[0]
}
if(db.placement&&!db.testScores&&db.placedAt===undefined){
 const gap=db.placement.findIndex(([v,g])=>v+g<3)
 db.placedAt=units.find(u=>u.level===(gap<0?6:gap+1)).core[0]
 level=activeLevel()
 save()
}
function testHome(){
 remember(testHome)
 view(previous('go(page)')+head('Find your starting level','50 questions · A1 to C2')+
 '<article><h3>Vocabulary, listening and grammar</h3><p>Start easy and work up to advanced French. Use headphones for dictation and include accents when typing.</p><p><b>Please don’t guess.</b> Choose “Not sure” whenever you need to. Guessing can put you in lessons that are too difficult.</p><p>This estimate unlocks lessons through your suggested starting point. Your completed lessons and previous access are safe.</p>'+
 button('Begin level test','beginTest()')+'</article>'+(db.testScores?placementResult():'')) 
}
function beginTest(){
 assessment={index:0,misses:[],scores:levels.map(()=>0)}
 testQuestion()
}
function testQuestion(){
 const n=assessment.index,q=testItems[n]
 if(!q){
 db.testScores=assessment.scores
 const id=recommendation(db.testScores)
 if(pendingExam()<0&&path.indexOf(id)>path.indexOf(db.placedAt))db.placedAt=id
 level=activeLevel()
 save()
 remember(testHome)
 view(previous('go(page)')+placementResult()+(assessment.misses.length?button('Review mistakes ('+assessment.misses.length+')','reviewPlacement()'):'')+button('Try again','beginTest()','outline'))
 return
 }
 const input=q.choices?shuffle(q.choices.map((label,i)=>button(label,'testAnswer('+n+','+i+')','outline'))).join(''):
 `<form onsubmit="testTyped(${n});return false"><input id="answer" aria-label="Your answer" autocomplete="off" spellcheck="false" required><div class="accents">${[...'àâçéèêëîïôœùûü'].map(c=>`<button type="button" onclick="accent('${c}')">${c}</button>`).join('')}</div><button class="btn">Submit</button></form>`
 view(`<div class="session"><div class="between">${previous('testHome()')}<b>Level test · ${levels[q.l]}</b><small>${n+1} / 50</small></div>${meter(n*2)}
 <article class="quiz dialogue"><strong>${q.task}</strong><h1>${q.listen?button('Play audio','speak(testItems[assessment.index].prompt)','outline'):q.prompt}</h1><small id="audioNote"></small>
 ${input}<p>Unsure? Please don’t guess.</p>${button('Not sure','testAnswer('+n+',-1)','outline')}</article></div>`)
 $('#answer')?.focus()
}
function testTyped(n){
 const value=$('#answer').value.trim()
 if(value)testAnswer(n,testItems[n].answers.some(a=>norm(a)===norm(value))?0:1)
}
function placementAudio(q){
 const answer=q.answers?.[0]||q.choices?.[0]
 if(q.listen||q.task==='Choose the meaning')return q.prompt
 return q.prompt.includes('___')?q.prompt.split(' (')[0].replace('___',answer):answer
}
function testAnswer(n,i){
 if(n!==assessment.index)return
 if(i===0)assessment.scores[testItems[n].l]++
 else assessment.misses.push(testItems[n])
 assessment.index++
 testQuestion()
 speak(placementAudio(testItems[n]))
}
function reviewPlacement(){
 const questions=assessment.misses.map(q=>({
 placement:true,area:levels[q.l]+' · Placement review',hint:q.task,
 prompt:q.listen?'':q.prompt,m:q.listen?1:undefined,fr:placementAudio(q),
 choices:q.choices?shuffle(q.choices):undefined,answers:q.answers||[q.choices[0]]
 }))
 run(questions,'Placement review',testHome)
}
function placementResult(){
 const i=recommendation(db.testScores),l=pathLevel(i)
 return `<article><h3>Suggested starting point · ${levels[l]}</h3><h2>${modules[i].title}</h2>
 <p>75% advances you to the next band. Partial scores help choose a unit within the first band below 75%.</p>
 ${db.testScores.map((v,j)=>`<div class="between"><b>${levels[j]}</b><small>${v} / ${totals[j]}</small></div>${meter(100*v/totals[j])}`).join('')}
 ${!available(i)?'<p>Pass your current final exam before advancing.</p>'+button('Go to exam','examHome('+pendingExam()+')'):'<p>Lessons through this point are unlocked. Only completed lessons count toward progress.</p>'+button('Start here '+icon('ArrowRight'),'page=0;level='+l+';lesson('+i+')')}</article>`
}
function placementLink(){
 return row('Level test',db.testScores?'Suggested start · '+levels[pathLevel(recommendation(db.testScores))]:'Unlock later lessons · 50 questions','GraduationCap',0,'testHome()')
}
