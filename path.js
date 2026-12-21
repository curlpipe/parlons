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
 return deck(i).length+' cards'+(m.type==='extension'?' · Vocabulary':'')
}

const expandedUnits=new Set()
function toggleUnit(id){
 const open=!expandedUnits.has(id)
 if(open)expandedUnits.add(id)
 else expandedUnits.delete(id)
 const group=$('#unit-'+id)
 group.hidden=!open
 group.previousElementSibling.setAttribute('aria-expanded',String(open))
 if(open)group.innerHTML=unitContents(id)
}
function unitList(l){
 return units.filter(u=>u.level===l+1).map((u,n)=>{
 const m=modules[u.id],done=u.core.filter(finished).length
 const target=nextLesson(u),locked=!available(target)
 const open=!locked&&expandedUnits.has(u.id)
 const desc='Unit '+(n+1)+' · '+done+' / '+u.core.length+' lessons'
 const trigger=pathRow(u.title,desc,m.icon,n,'toggleUnit('+u.id+')',locked,done===u.core.length,done/u.core.length,target===currentLesson()&&!finished(target))
 return '<section class="unit">'+trigger.replace('<button ',`<button aria-controls="unit-${u.id}" aria-expanded="${open}" `)+
 `<div class="branch" id="unit-${u.id}" ${open?'':'hidden'}>${open?unitContents(u.id):''}</div></section>`
 }).join('')
}
function unitContents(id){
 const u=unitOf(id)
 const list=items=>items.map((i,n)=>{
 const status=lessonStatus(i),done=activityCount(i)
 const label=u.core.includes(i)?'Lesson '+(n+1)+' · ':''
 return pathRow(modules[i].title+(reviewLesson(pathLevel(i))===i?' · Preposition Buster review':''),label+done+' · '+status.desc,modules[i].icon,n,'enterLesson('+i+')',!available(i),finished(i),activityRatio(i),i===currentLesson()&&!finished(i))
 }).join('')
 return list(u.core)+mergedDeck(id)+(u.extra.length?'<details><summary>Vocabulary · '+u.extra.length+'</summary>'+list(u.extra)+'</details>':'')
}
let learnBack
function enterLesson(i){
 learnBack=origin()
 lesson(i,true)
}
function lesson(i,restore=false){
 if(!restore)learnBack=null
 if(!requireLesson(i))return
 level=pathLevel(i)
 remember(()=>lesson(i,true))
 const m=modules[i],u=unitOf(i),index=u.core.indexOf(i)
 const checkpoint=m.dialogue!=null
 const links=[['Activities','activityPanel'],['Grammar','guide'],['Culture','cultureCard'],['Vocabulary','lessonWords']]
 if(checkpoint)links.push(['Conversation','conversationCard'])
 const intro=checkpoint?`<h3>${icon('MessagesSquare')}Conversation</h3><p lang="fr" id="speech">${modules[m.dialogue].text}</p>${button(icon('Volume2')+'Listen','speak(modules['+m.dialogue+'].text)','outline')}`:''
 view(previous('returnToPath('+i+')')+head(m.title,levels[u.level-1]+' · '+u.title+' · '+(index<0?'Vocabulary':'Lesson '+(index+1)+' of '+u.core.length))+
 `<div class="lessonLinks" role="group" aria-label="Jump to lesson section">${links.map(([text,target])=>button(text,"jumpToLessonSection('"+target+"')",'outline')).join('')}</div>
 ${activityPanel(i)}
 ${workedGuide(i)}
 <article class="cultureCard">${culturalNote(i)}</article>
 ${checkpoint?'<article class="conversationCard">'+intro+'</article>':''}
 <details class="morePractice"><summary>Study tools & session length</summary>${sessionControl()}
 ${modeButtons(i)+'<div class="list">'+games(i)+'</div>'}
 ${sentenceLinks(i)}</details>`)
}
function jumpToLessonSection(target){
 const section=$('.'+target)
 section.tabIndex=-1
 section.focus({preventScroll:true})
 section.scrollIntoView({block:'start'})
}
function returnToPath(i){
 if(learnBack){learnBack();return}
 page=0
 level=pathLevel(i)
 expandedUnits.add(unitOf(i).id)
 home()
 $('#unit-'+unitOf(i).id)?.previousElementSibling.scrollIntoView({block:'start'})
}
function lessonPacks(i){
 const packs=packCatalog.map((p,n)=>({...p,n})).filter(p=>p.i===i)
 const all=studyKeys(i)
 const entry=(title,items,id,n)=>{
 const practiced=items.filter(practised).length
 return row(title,practiced+' / '+items.length+' cards practised','Layers',n,'openDeck('+id+')')
 }
 return '<div class="lessonWords"><h3>Vocabulary</h3>'+
 packs.map(p=>entry(p.title,p.keys,packId(p.n),p.n)).join('')+
 entry('Vocabulary deck',all,i,0)+'</div>'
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
