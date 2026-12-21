const units=course.units
const path=units.flatMap(u=>u.core)
const unitOf=i=>units.find(u=>u.id===modules[i].unit)
const pathLevel=i=>unitOf(i).level-1
const finished=i=>db.done.includes(i)
const nextLesson=u=>u.core.includes(currentLesson())?currentLesson():u.core.find(i=>available(i)&&!finished(i))??u.core.find(available)??u.core[0]
const nextOnPath=currentLesson
function dailyTarget(){return currentLesson()}
const focusedTense=i=>Object.keys(tenses).filter(t=>tenses[t]<=modules[i].stage).at(-1)
const isDrill=i=>['letter','number'].includes(modules[i]?.type)
const lessonLabel=i=>{
 const m=modules[i]
 if(m.type==='scene')return 'Conversation · 2 questions'
 if(m.type==='verb')return m.verbs.length+' verbs · '+focusedTense(i)
 return deck(i).length+' cards'+(m.type==='extension'?' · Extra practice':'')
}

function unitList(l,asDeck=false){
 return units.filter(u=>u.level===l+1).map((u,n)=>{
 const m=modules[u.id],done=u.core.filter(finished).length
 const target=nextLesson(u),locked=!available(target)
 const desc=asDeck&&!locked?unitCards(u.id).length+' unlocked cards':'Unit '+(n+1)+' · '+done+' / '+u.core.length+' lessons'
 return pathRow(m.title,desc,m.icon,n,asDeck?'unitDecks('+u.id+')':'lesson('+target+')',locked,done===u.core.length,done/u.core.length,target===currentLesson()&&!finished(target))
 }).join('')
}
function outline(u,current,asDeck=false){
 const list=items=>items.filter(i=>!asDeck||modules[i].type!=='scene').map(i=>{
 const m=modules[i],status=lessonStatus(i)
 return pathRow(m.title,status.desc,m.icon,i,(asDeck?'openDeck':'lesson')+'('+i+')',!available(i),finished(i),status.ratio,i===currentLesson()&&!finished(i))
 }).join('')
 return '<div class="list">'+list(u.core)+'</div>'+(u.extra.length?
 `<details class="extras" ${u.extra.includes(current)?'open':''}><summary>Extra practice · ${u.extra.length} larger decks</summary>
 <p>Finish this unit to unlock extra practice. These decks are optional.</p>${list(u.extra)}</details>`:'')
}
function unitDecks(id){
 if(!unitOf(id).core.some(available))return
 remember(()=>unitDecks(id))
 const u=unitOf(id)
 view(previous('decks()')+head(modules[id].title,levels[u.level-1]+' · Themed decks')+mergedDeck(id)+'<details><summary>Individual lessons</summary>'+outline(u,null,true)+'</details>')
}
function lesson(i){
 if(!requireLesson(i))return
 level=pathLevel(i)
 remember(()=>lesson(i))
 const m=modules[i],u=unitOf(i),index=u.core.indexOf(i)
 const checkpoint=m.type==='scene'
 const goal=checkpoint?'Read or listen, then answer both questions.':'Score at least 80% to complete this lesson.'
 const intro=checkpoint?`<h3>${icon('MessagesSquare')}Conversation</h3><p lang="fr" id="speech">${m.text}</p>${button(icon('Volume2')+'Listen','speak(modules['+i+'].text)','outline')}`:''
 view(previous('go(0)')+head(m.title,levels[u.level-1]+' · '+modules[u.id].title+' · '+(index<0?'Extra practice':'Lesson '+(index+1)+' of '+u.core.length))+
 `<article class="lessonStart">${intro}<div><p>${goal}</p><small>${finished(i)?'Completed · ':''}${lessonStatus(i).desc}</small></div>
 ${button('Start lesson '+icon('ArrowRight'),'moduleRun('+i+')')}</article>
 ${workedGuide(i)}
 ${checkpoint?'':'<h2>Practice by skill</h2>'+modeButtons(i)+'<div class="list">'+row('Vocabulary deck',deck(i).length+' cards','Layers',0,'openDeck('+i+')')+games(i)+'</div>'}
 ${mergedDeck(u.id)}${!isDrill(i)?grammarLink(i):''}${sentenceLinks(i)}
 <div class="between"><h2>In this unit</h2>${u.extra.length?button('Extra decks ('+u.extra.length+')',"$('.extras').open=true;$('.extras').scrollIntoView()",'link'):''}</div>${outline(u,i)}`)
}
function example(k){
 const c=cards[k]
 return `<div class="example">${button(icon('Volume2',17)+'<span class="sr">Listen</span>','readCard('+keys.indexOf(k)+')','sound')}<div><b>${nounLabel(c)}</b><small>${c.en[0]}</small></div></div>`
}
function scenario(i){
 const m=modules[i]
 return m.checks.map(([hint,answer,...others],j)=>({
 lesson:i,prompt:m.text,fr:m.text,hint,answers:[answer],choices:shuffle([answer,...others]),
 area:j?'Responding':'Comprehension',english:j?course.english[answer]:undefined,scene:true
 }))
}
function continuePath(i){
 if(pendingExam()===pathLevel(i))return button('Take final exam','examHome('+pathLevel(i)+')')
 const u=unitOf(i)
 if(u.extra.includes(i))return button('Back to unit','lesson('+nextLesson(u)+')')
 const next=path.slice(path.indexOf(i)+1).find(j=>!finished(j)&&available(j))??path.find(j=>!finished(j)&&available(j))
 return next===undefined?'':button('Next lesson '+icon('ArrowRight',16),'level='+pathLevel(next)+';lesson('+next+')')
}
function remainingPractice(i){
 if(i===undefined)return ''
 const count=deck(i).filter(k=>!practised(k)).length
 return count?button('Practise unattempted cards ('+count+')','unseenRun('+i+')','outline'):''
}
function unseenRun(i){
 if(!requireLesson(i))return
 const items=shuffle(deck(i).filter(k=>!practised(k))).slice(0,limit()).map((k,j)=>({k,m:j%4}))
 if(items.length)run(items,modules[i].title,()=>lesson(i),undefined,i)
}

