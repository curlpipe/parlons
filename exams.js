function examRow(l){
 const best=db.exams?.[l],ready=examReady(l)
 return pathRow(levels[l]+' final exam','20 questions · Pass with 16'+(best!=null?' · Best '+best+'/20':''),'GraduationCap',4,'examHome('+l+')',!ready,examPassed(l),(best||0)/20,pendingExam()===l)
}
function examHome(l){
 if(!examReady(l))return
 remember(()=>examHome(l))
 const best=db.exams?.[l]
 view(previous('go(0)')+head(levels[l]+' final exam','20 questions · 16 correct to pass')+
 '<article><h3>Check your readiness</h3><p>Translate words, transcribe audio, complete sentences, practise grammar and respond to conversations. Revealing an answer scores zero. Finish all 20 questions to record a result.</p>'+
 (best!=null?'<p>Best score '+best+'/20 · '+(examPassed(l)?'Passed':'Try again after reviewing your weaker lessons.')+'</p>':'')+
 button('Start exam','startExam('+l+')')+'</article>')
}
function examItems(l){
 const ids=bands()[l]
 const topics=shuffle(ids.filter(i=>!isDrill(i)&&modules[i].type!=='scene'))
 const pool=new Map()
 for(const i of topics)for(const k of deck(i))if(cards[k].kind==='word')pool.set(k,i)
 const items=shuffle([...pool.keys()]).slice(0,6).map((k,n)=>({k,m:[0,2,1,0,2,1][n],lesson:pool.get(k)}))
 const grammar=topics.filter(i=>modules[i].type==='grammar')
 const verbsHere=topics.filter(i=>modules[i].type==='verb')
 // At entry level use controlled examples rather than drawing from open-ended corpus matches.
 const chosen=l===0?[0,967,968,5,3,7]:[...grammar.slice(0,2),...topics.filter(i=>!grammar.slice(0,2).includes(i))]
 for(const [j,i] of chosen.slice(0,6).entries()){
 if(l===0&&j>=3){
 const g=j-3
 const game=pick(grammarQuestions[g])
 items.push({...game,lesson:[5,3,7][g],choices:shuffle(game.choices)})
 }else{
 const bank=sentenceQuestions(i,15,j%2?'order':'choice')
 const q=l===0?bank.find(x=>!x.ref):bank[0]
 items.push({...q,lesson:i})
 }
 }
 for(let n=0;n<4;n++){
 const i=verbsHere[n]??grammar[n+2]
 const q=verbsHere.length?verbQuiz(i,focusedTense(i),1,modules[i].verbs)[0]:sentenceQuestions(i,6,'gap').find(x=>!items.some(y=>y.id===x.id))
 items.push({...q,lesson:i})
 }
 for(const i of shuffle(ids.filter(i=>modules[i].dialogue!=null)).slice(0,4)){
 items.push({...pick(scenario(modules[i].dialogue)),lesson:i})
 }
 return items.map(q=>({...q,exam:l}))
}
function startExam(l){
 if(!examReady(l))return
 run(examItems(l),levels[l]+' final exam',home,()=>{
 db.exams??={}
 db.exams[l]=Math.max(db.exams[l]||0,score)
 level=activeLevel()
 if(score<16)return 'You need 16 correct answers. Review your lesson results in Statistics and try again.'
 return levels[l]+' passed! '+(levels[l+1]?levels[l+1]+' is open.':'You’ve passed the final C2 exam.')
 })
}
function lessonResults(){
 const summary=new Map()
 for(const e of db.log){
 const raw=e.lesson??wordLesson.get(e.k),i=modules[raw]?.alias??raw
 if(i==null||!path.includes(i)||!available(i))continue
 const item=summary.get(i)||{i,right:0,total:0}
 item.right+=Number(e.ok)
 item.total++
 summary.set(i,item)
 }
 return [...summary.values()].map(x=>({...x,p:Math.round(100*x.right/x.total)})).sort((a,b)=>a.p-b.p||b.total-a.total)
}
function lessonRanks(){
 const results=lessonResults()
 function panel(title,list){
 return '<article><h3>'+title+'</h3>'+ (list.slice(0,5).map(({i,p,right,total})=>{
 const sub=levels[pathLevel(i)]+' · '+unitOf(i).title+' · '+right+'/'+total+' correct · '+p+'%'
 return pathRow(modules[i].title,sub,'BookOpen',pathLevel(i),'page=0;lesson('+i+')',!available(i),false,p/100,false)
 }).join('')||'<p>Answer lesson questions to see your results.</p>')+'</article>'
 }
 return '<div class="pair">'+panel('Weakest lessons',results)+panel('Strongest lessons',[...results].sort((a,b)=>b.p-a.p||b.total-a.total))+'</div>'
}
