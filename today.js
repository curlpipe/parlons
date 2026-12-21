// Store IDs independently of vocabulary ordering, additions to the global deck and progress.
function dailyPicks(date=day()){
 const key='parlons-picks-'+date
 let saved=db.picks
 try{saved=JSON.parse(localStorage.getItem(key))||saved}catch{}
 if(saved?.day===date&&cards[saved.k]?.gender&&idioms[saved.id])return saved
 const band=activeLevel()
 const unitsAtLevel=units.filter(u=>u.level===band+1)
 const nouns=ids=>[...new Set(ids.flatMap(deck))].filter(k=>cards[k].gender)
 let options=nouns(unitsAtLevel.flatMap(u=>u.core))
 if(options.length<30)options=nouns(unitsAtLevel.flatMap(u=>[...u.core,...u.extra]))
 if(!options.length)options=nouns([16,17])
 const picks={day:date,k:options[date%options.length],id:date%idioms.length}
 db.picks=picks
 try{localStorage.setItem(key,JSON.stringify(picks));localStorage.removeItem('parlons-picks-'+(date-2))}catch{}
 save()
 return picks
}
let lastCalendarDay=day()
function checkDate(){
 const today=day()
 if(lastCalendarDay!==today){
 lastCalendarDay=today
 if(renderer===home&&!$('.session')&&!$('.quiz'))home()
 }
}
window.addEventListener('focus',checkDate)
document.addEventListener('visibilitychange',checkDate)
setInterval(checkDate,30000)

function idiomItems(id,l=activeLevel()){
 const [phrase,meaning]=idioms[id]
 const [fr,en,context,translation]=course.idiomExamples[id]
 const lower=(s='')=>s.charAt(0).toLowerCase()+s.slice(1)
 const eng=(s='')=>/^I( |’)/.test(s)?s:lower(s)
 const examples=[
 ['Aujourd’hui, '+lower(fr),'Today, '+eng(en)],
 [context+'. '+fr,translation+'. '+en],
 [context+' et '+lower(fr),translation+' and '+eng(en)],
 ['Comme tu le vois, '+lower(fr)+' — '+lower(context),'As you can see, '+eng(en)+' — '+eng(translation)],
 ['Pour être tout à fait honnête, '+lower(fr)+'. '+context,'To be perfectly honest, '+eng(en)+'. '+translation],
 ['À vrai dire, '+lower(fr)+'. '+context+', voilà tout','To tell the truth, '+eng(en)+'. '+translation+', that’s all']
 ]
 // Standalone turns of speech are quoted verbatim, including questions and proverbs.
 const frames=[
 ['Léa dit','Léa says'],['À la fin, Léa dit','At the end, Léa says'],
 ['Quand je lui demande son avis, Léa répond','When I ask her opinion, Léa replies'],
 ['Après avoir réfléchi un moment, Léa ajoute','After thinking for a moment, Léa adds'],
 ['Avant de nous quitter, Léa se contente de dire','Before leaving us, Léa simply says'],
 ['En guise de conclusion, Léa glisse ces quelques mots','By way of conclusion, Léa slips in these few words']
 ]
 const [f,e]=frames[l]
 const [target,source]=context?examples[l]:[f+' « '+fr+' »',e+' “'+en+'”']
 const last=fr.replace(/[ !?]+$/,'').split(' ').at(-1)
 const item=(prompt,answer,hint,more={})=>({prompt,fr:answer,answers:[answer],hint,area:'Idioms',...more})
 return [
 item(meaning,phrase,'Recall the expression',{english:meaning}),
 item(fr.slice(0,fr.lastIndexOf(last))+'___',last,en,{fr,english:en}),
 item(fr,en,'Choose the meaning in context',{fr,choices:shuffle([en,...shuffle(course.idiomExamples.filter(r=>r[1]!==en)).slice(0,3).map(r=>r[1])])}),
 item('',fr,'Build the sentence · '+en,{order:true,english:en}),
 item(source,target,(context?'Translate using “'+phrase+'”':'Translate the quotation and its introduction')+' · '+levels[l],{translation:true,english:source})
 ]
}
function idiom(id){
 const [phrase,meaning]=idioms[id]
 const [fr,en]=course.idiomExamples[id]
 remember(()=>idiom(id))
 view(previous('home()')+head(phrase,'Idiom of the day · '+levels[activeLevel()])+
 `<article><h3>${meaning}</h3><p>Listen to the expression, then try using it in context.</p>
 <div class="example">${button(icon('Volume2')+'<span class="sr">Listen</span>',"speak($('#idiomSample').textContent)",'sound')}<div><b id="idiomSample" lang="fr">${fr}</b><small>${en}</small></div></div>
 <p>Recall the expression, complete it, build a sentence and translate a new prompt. Compare your own wording with the model.</p>
 ${button('Start idiom practice',`run(idiomItems(${id}),'Idiom of the day',home)`)}</article>`)
}
function dailyItems(i){
 const allowed=path.slice(0,frontier()+1)
 const weak=lessonResults().filter(r=>r.p<80&&allowed.includes(r.i)).slice(0,3).map(r=>r.i)
 const recent=[...new Set([...allowed.filter(j=>finished(j)||j===i).slice(-10),...weak])]
 const scope=new Set(allowed.flatMap(deck))
 const pool=[...new Set([...deck(i),...recent.flatMap(deck),...allowed.slice(-4).flatMap(deck)])]
 const vocab=due(scope).slice(0,6)
 // Give due reviews their scheduled skill. Mix recall, writing, dictation and speech for the rest.
 const sequence=[0,0,0,2,1,3,2,1,0,3,2,1]
 for(const m of sequence){
 if(vocab.length===12)break
 const eligible=pool.filter(k=>!vocab.some(q=>q.k===k))
 const candidates=eligible.length?eligible:pool.filter(k=>!vocab.some(q=>q.k===k&&q.m===m))
 const k=priority(candidates,k=>cardId(k,m))[0]
 if(k)vocab.push({k,m})
 }
 vocab.sort((a,b)=>Number(b.m===0)-Number(a.m===0))
 const lessons=[...new Set([i,...recent.reverse()])]
 const sentences=lessons.flatMap(j=>sentenceQuestions(j,15,'choice'))
 const focus=weak.map(id=>priority(sentences.filter(q=>q.lesson===id),q=>q.id)[0])
 const mixed=priority(sentences.filter(q=>!focus.includes(q)),q=>q.id)
 const round2=[...focus,...mixed].slice(0,10).map((q,j)=>{
 if(j%3===1)return {...q,choices:null,area:'Sentence builder',hint:'Rebuild the sentence',prompt:'',order:true,answers:[q.fr]}
 if(j%3===2)return {...q,choices:null,area:'Fill the gap',hint:q.hint+' · '+q.answers[0][0]+'…'}
 return q
 })
 const games=[]
 const groups=grammarQuestions.filter((_,g)=>grammarSets[g][2]<=pathLevel(i))
 games.push(...priority(groups.flat(),q=>q.id).slice(0,2).map(q=>({...q,choices:shuffle(q.choices)})))
 const nouns=priority(pool.filter(k=>cards[k].gender),k=>'gender:'+k)
 for(const k of nouns.slice(0,3))games.push(genderItem(k))
 const scene=lessons.find(j=>modules[j].type==='scene')
 if(scene!==undefined)games.push(...scenario(scene))
 if(modules[i].stage>=11)games.push(...pastQuiz(i).slice(0,2))
 if(games.length<8)games.push(...verbQuiz(i,'',8-games.length))
 games.length=Math.min(games.length,8)
 return [vocab,round2,games].flatMap((items,j)=>items.map(q=>({...q,round:['1/3 · Word practice','2/3 · Sentences','3/3 · Grammar & games'][j]})))
}
function dailyRun(){
 const items=dailyItems(currentLesson())
 run(items,'Daily practice',home,()=>{
 db.daily[day()]=(db.daily[day()]||0)+1
 return 'Three rounds complete. Continue your learning path when you’re ready.'
 })
}
