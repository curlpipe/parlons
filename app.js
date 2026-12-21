const {modules,cards,verbs,idioms}=course
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const $=s=>document.querySelector(s)
const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name].map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const button=(label,action,cls='btn')=>`<button class="${cls}" onclick="${action}">${label}</button>`
const modes=['Read it','Hear it','Write it','Say it'], symbols=['BookOpen','Headphones','PenLine','Mic']
const pages=['Learn','Library','Statistics'], pageIcons=['House','Layers','ChartNoAxesColumn']
const keys=Object.keys(cards).filter(k=>!cards[k].archived), deck=i=>modules[i]?.keys??keys.filter(k=>cards[k].module===i)
const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)
const pick=a=>a[Math.floor(Math.random()*a.length)]
function shuffle(a){
 a=[...a]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
let db={seen:{},reviews:{},log:[],done:[],daily:{}}
try{Object.assign(db,JSON.parse(localStorage.parlons||'{}'))}catch{}
function save(){try{localStorage.parlons=JSON.stringify(db)}catch{if(!$('#warning'))document.body.insertAdjacentHTML('afterbegin','<div id="warning">Storage unavailable. Progress is temporary.</div>')}}
const newLearner=!db.tutorial&&!db.done.length&&!db.log.length&&!db.testScores&&!Object.keys(db.seen).length
migrate()
if(db.placedAt!=null)db.placedAt=modules[db.placedAt]?.alias??db.placedAt
let page=0,level=pathLevel(nextOnPath()),back,queue,pos,score,start,locked,finish,sessionTitle,retry
function view(html){
 stopSound()
 $('nav').innerHTML=pages.map((p,i)=>button(icon(pageIcons[i])+p,'go('+i+')',page===i?'active':'')).join('')
 $('main').innerHTML=html
 window.scrollTo(0,0)
}
function go(i){page=i;[home,decks,stats][i]()}
const nounLabel=c=>withArticle(c)+(c.gender?' ('+c.gender+')':'')
const globalKeys=()=>keys.filter(k=>db.seen[k])
const review=(key,m)=>db.reviews[key+'|'+m]
function streak(){
 const days=new Set(db.log.map(x=>x.day))
 let d=day()-Number(!days.has(day())),n=0
 while(days.has(d--))n++
 return n
}
const meter=p=>`<div class="meter"><i style="width:${p}%"></i></div>`
const badge=(name,i=0)=>`<span class="badge c${i%6}">${icon(name,24)}</span>`
const head=(title,sub='')=>`<h1>${title}</h1><p>${sub}</p>`
function row(name,sub,ico,i,action,end=''){
 return button(badge(ico,i)+'<span class="grow"><b>'+name+'</b><small>'+sub+'</small></span>'+end+icon('ChevronRight',18),action,'row')
}
const previous=action=>button(icon('ArrowLeft',17)+'Back',action,'link')
function home(){
 remember(home)
 const d=day(),{k,id}=dailyPicks(d),w=cards[k],[fr,en]=idioms[id]
 const count=db.daily[d]||0,next=dailyTarget(level)
 const section=path.filter(i=>pathLevel(i)===level)
 const completed=section.filter(finished).length
 view(`<header><div><h1>Bonjour ! 👋</h1><p>Ready for a little French?</p></div><div class="streak">${icon('Flame')} ${streak()} day streak</div></header>
 <div class="grid"><section>
 <article class="hero"><strong>${icon('Sparkles',16)} DAILY PRACTICE</strong>
 <h2>${count?'Encore une fois ?':'Let’s practice!'}</h2>
 <div>Up to 200 questions · ${levels[activeLevel()]}</div>
 ${button((count?'Practice again':'Start practice')+icon('ArrowRight',18),'dailyRun()','dark')}</article>
 <div class="between path"><h2>Learning path</h2>${pendingExam()>=0?button('Take '+levels[activeLevel()]+' exam','examHome('+activeLevel()+')','link'):button('Resume '+levels[activeLevel()]+' '+icon('ArrowRight',16),'lesson('+next+')','link')}</div>
 ${levelTabs()}
 ${placementLink()}
 <div class="between progress"><span>${['Beginner','Elementary','Intermediate','Upper intermediate','Advanced','Mastery'][level]}</span><small>${completed} / ${section.length} lessons</small></div>${meter(completed*100/section.length)}
 <div class="list">${unitList(level)}${examRow(level)}</div></section>
 <section class="rail">
 ${dailyCard('Word of the day','BookMarked',w.fr,w.en[0],w.gender==='m'?'Masculine noun':'Feminine noun',button('Practice writing',`run([{k:'${k}',m:2}],'Word of the day',home)`,'link')+(db.seen[k]?button(icon('Check',17)+'In global deck','go(1)','link'):button(icon('Plus',17)+'Add to deck',`db.seen['${k}']=true;save();home()`,'link')),0,w.gender)}
 ${dailyCard('Idiom of the day','MessagesSquare',fr,en,'',button(icon('PenLine',16)+'Practise in context','idiom('+id+')','link'),1)}
 <article><h3>${icon('Layers')} Global deck</h3><p>${globalKeys().length} cards · ${due().length} reviews ready</p>${button('Review cards '+icon('ArrowRight',16),'openDeck(-1)','link')}</article>
 </section></div>`)
}
function dailyCard(title,ico,fr,en,detail,action,i,gender){
 return `<article class="daily c${i+1}"><h3>${icon(ico)}${title}</h3><div class="between"><h2 lang="fr" id="fr${i}"><span>${fr}</span>${gender?' ('+gender+')':''}</h2>${button(icon('Volume2',19)+'<span class="sr">Listen</span>',"speak($('#fr"+i+" span').textContent)",'sound')}</div><div class="meaning">${en}</div>${detail?'<small>'+detail+'</small>':''}<div class="bottom">${action}</div></article>`
}
function modeButtons(i,kind=''){
 return '<div class="modes">'+modes.map((label,m)=>button(icon(symbols[m])+label,`skill(${i},${m},'${kind}')`,'outline')).join('')+'</div>'
}
function decks(){
 remember(decks)
 view(head('Library','Your collection and the French reference libraries.')+
 row('Global deck',globalKeys().length+' cards · '+due().length+' reviews ready','Layers',0,'openDeck(-1)')+
 row('Word library',libraryKeys.length+' entries · Search words','LibraryBig',1,'library()')+referenceLink()+row('Conjugation',Object.keys(verbs).length+' verbs · Filter by family or tense','PenLine',4,'conjugate(-1)')+
 civicLink()+'<details><summary>Practice settings & help</summary>'+sessionControl()+button('Show tutorial','tutorial(0)','link')+
 '<a class="aboutLink" href="index.html">About Parlons · Learn for free ↗</a></details>')
}
const packCatalog=path.flatMap(i=>{
 const groups=new Map(Object.entries(modules[i].packs||{}))
 for(const j of modules[i].banks||[]){
 const name=modules[j].packTitle
 groups.set(name,[...new Set([...(groups.get(name)||[]),...bankKeys(j)])])
 }
 return [...groups].map(([title,keys])=>({i,title,keys}))
})
const packId=n=>-10000-n
const packFor=i=>packCatalog[-10000-i]
const pool=i=>i<=-10000?packFor(i).keys:i<=-100?unitCards(-100-i):i===-1?globalKeys():i===17?wordSet():studyKeys(i)
function openDeck(i,kind='',restore=false){
 if(i>=0&&![1,17,18,19,20].includes(i)&&!requireLesson(i))return
 if(i<=-10000&&!requireLesson(packFor(i).i))return
 if(!restore)deckBack=origin()
 remember(()=>openDeck(i,kind,true))
 if(kind==='letter')i=18
 const all=pool(i).filter(k=>!kind||cards[k].kind===kind)
 const scope=new Set(all)
 const reviews=due(scope)
 view(previous('deckBack()')+head(kind?kind==='letter'?'Alphabet':'Numbers':i<=-10000?packFor(i).title:i<=-100?unitOf(-100-i).title+' · Unit deck':i<0?'Global deck':i===18?'Alphabet':i===19?'Days & time':modules[i].title,all.length+' cards')+
 (all.length?sessionControl()+modeButtons(i,kind)+(i===-1?row('Masculine or feminine?','Practise noun gender','Languages',1,'gender(-1)'):'')+(reviews.length?button('Review due cards · '+reviews.length,'reviewDue('+i+')'):'')+
 '<article>'+all.map(k=>{
 let c=cards[k]
 return `<div class="entry">${button(icon('Volume2',17)+'<span class="sr">Listen</span>','readCard('+keys.indexOf(k)+')','sound')}<div class="grow"><b>${nounLabel(c)}</b><p>${c.en[0]}</p></div><small>${modes.filter((_,m)=>review(k,m)?.box>0).length}/4 skills passed</small></div>`
 }).join('')+'</article>':'<article>Start a lesson or add today’s word to collect your first card. '+button('Go to Learn','go(0)','link')+'</article>'))
}
function readCard(index){speak(withArticle(cards[keys[index]]))}
function games(i){
 if(isDrill(i)){
 const root=unitOf(i).id
 return numberLinks()+(root===18?'':row('Numbers · Unit deck','All unlocked numbers','Hash',1,'openDeck(-101)'))
 }
 const m=modules[i],games=[]
 if([38,19,42,64].includes(i))games.push(numberLinks())
 
 
 if(lessonVerbs(i).length)games.push(row('Conjugation','Verbs in this lesson','PenLine',4,'conjugate('+i+')'))
 if(lessonGrammar(i).length)games.push(grammarLink(i))
 return games.join('')
}
function words(all,m,n=limit()){
 return priority(all,k=>cardId(k,m)).slice(0,n).map(k=>({k,m}))
}
function skill(i,m,kind){
 if(kind==='letter')i=18
 if(i>=0&&![1,17,18,19,20].includes(i)&&!requireLesson(i))return
 const items=words(pool(i).filter(k=>!kind||cards[k].kind===kind),m)
 const owner=i<=-10000?packFor(i).i:i
 if(modules[owner]?.examples&&available(owner)){
 const activity=['core','dictation','write','say'][m]
 const a=activities(owner).find(a=>a.id===activity)
 for(const q of items){
 q.lesson=owner
 const location=a?.locate(q.k)
 if(location)Object.assign(q,{owner,activity,...location})
 }
 }
 run(items,modes[m],()=>i===17?library():openDeck(i,kind))
}
function reviewDue(i=-1){
 const scope=new Set(pool(i))
 run(due(scope).slice(0,limit()),'Spaced repetition',()=>openDeck(i))
}
function gender(i){
 run(priority((i<0?keys:deck(i)).filter(k=>cards[k].gender),k=>'gender:'+k).slice(0,limit()).map(genderItem),'Noun gender',()=>i<0?decks():lesson(i))
}
function genderItem(k){
 let c=cards[k]
 return {id:'gender:'+k,source:k,prompt:c.fr,answers:[c.gender==='m'?'Masculine':'Feminine'],choices:['Masculine','Feminine'],hint:c.en[0],fr:c.fr,area:'Gender'}

}
