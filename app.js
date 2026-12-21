const {modules,cards,verbs,idioms}=course
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const $=s=>document.querySelector(s)
const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name].map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const button=(label,action,cls='btn')=>`<button class="${cls}" onclick="${action}">${label}</button>`
const modes=['Read it','Hear it','Write it','Say it'], symbols=['BookOpen','Headphones','PenLine','Mic']
const pages=['Learn','Practice','Decks','Statistics'], pageIcons=['House','Dumbbell','Layers','ChartNoAxesColumn']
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
migrate()
let page=0,level=pathLevel(nextOnPath()),back,queue,pos,score,start,locked,finish,sessionTitle,retry
function view(html){
 stopSound()
 $('nav').innerHTML=pages.map((p,i)=>button(icon(pageIcons[i])+p,'go('+i+')',page===i?'active':'')).join('')
 $('main').innerHTML=html
 window.scrollTo(0,0)
}
function go(i){page=i;[home,practice,decks,stats][i]()}
const nounLabel=c=>c.fr+(c.gender?' ('+c.gender+')':'')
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
 <div>30 questions · ${levels[activeLevel()]} · 3 rounds</div>
 ${button((count?'Practice again':'Start practice')+icon('ArrowRight',18),'dailyRun()','dark')}</article>
 <div class="between path"><h2>Learning path</h2>${pendingExam()>=0?button('Take '+levels[activeLevel()]+' exam','examHome('+activeLevel()+')','link'):button('Resume '+levels[activeLevel()]+' '+icon('ArrowRight',16),'lesson('+next+')','link')}</div>
 ${levelTabs()}
 ${placementLink()}
 <div class="between progress"><span>${['Beginner','Elementary','Intermediate','Upper intermediate','Advanced','Mastery'][level]}</span><small>${completed} / ${section.length} lessons</small></div>${meter(completed*100/section.length)}
 <div class="list">${unitList(level)}${examRow(level)}</div></section>
 <section class="rail">
 ${dailyCard('Word of the day','BookMarked',w.fr,w.en[0],w.gender==='m'?'Masculine noun':'Feminine noun',button('Practice writing',`run([{k:'${k}',m:2}],'Word of the day',home)`,'link')+(db.seen[k]?button(icon('Check',17)+'In global deck','go(2)','link'):button(icon('Plus',17)+'Add to deck',`db.seen['${k}']=true;save();home()`,'link')),0,w.gender)}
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
function extraDecks(){
 return row('Word library',libraryKeys.length+' words · Search and practice','LibraryBig',1,'library()')+referenceLink()+
 row('Alphabet','26 letters','Languages',2,'openDeck(18)')+
 row('Days & time',deck(19).length+' cards','Clock',4,'openDeck(19)')
}
function decks(){
 remember(decks)
 view(head('Decks','One review history across all your decks.')+row('Global deck',globalKeys().length+' seen · '+due().length+' reviews ready','Layers',0,'openDeck(-1)')+extraDecks()+
 levels.map((label,l)=>'<details '+(l===activeLevel()?'open':'')+'><summary>'+label+' · '+levelProgress(l).done+' lessons complete</summary><div class="list">'+unitList(l,true)+'</div></details>').join(''))
}
const pool=i=>i<=-100?unitCards(-100-i):i===-1?globalKeys():i===17?wordSet():deck(i)
function openDeck(i,kind='',restore=false){
 if(i>=0&&![1,17,18,19,20].includes(i)&&!requireLesson(i))return
 if(!restore)deckBack=origin()
 remember(()=>openDeck(i,kind,true))
 if(kind==='letter')i=18
 const all=pool(i).filter(k=>!kind||cards[k].kind===kind)
 const scope=new Set(all)
 const reviews=due(scope)
 view(previous('deckBack()')+head(kind?kind==='letter'?'Alphabet':'Numbers':i<=-100?modules[-100-i].title+' · Unit deck':i<0?'Global deck':i===18?'Alphabet':i===19?'Days & time':modules[i].title,all.length+' cards')+
 (all.length?modeButtons(i,kind)+(reviews.length?button('Review due cards · '+reviews.length,'reviewDue('+i+')'):'')+
 '<article>'+all.map(k=>{
 let c=cards[k]
 return `<div class="entry">${button(icon('Volume2',17)+'<span class="sr">Listen</span>','readCard('+keys.indexOf(k)+')','sound')}<div class="grow"><b>${nounLabel(c)}</b><p>${c.en[0]}</p></div><small>${modes.filter((_,m)=>review(k,m)?.box>0).length}/4 skills passed</small></div>`
 }).join('')+'</article>':'<article>Start a lesson or add today’s word to collect your first card. '+button('Go to Learn','go(0)','link')+'</article>'))
}
function readCard(index){speak(cards[keys[index]].fr)}
function games(i){
 const games=[]
 if(i<0||deck(i).some(k=>cards[k].gender))games.push(row('Masculine or feminine?','Choose the gender','Languages',1,'gender('+i+')'))
 if(isDrill(i))return numberLinks()
 if(i<0)games.push(row('Numbers 0–100','Numbers only · All four skills','Hash',2,'openDeck(1)'),row(modules[20].title,'Hundreds, thousands and millions','Hash',3,'openDeck(20)'),extraDecks())
 if(i<0||modules[i].stage>=11)games.push(row('Passé composé','Auxiliaries, participles and agreement','History',3,'past('+i+')'))
 if(i>=0)games.push(row('Conjugation',modules[i].type==='verb'?'Practise these verbs':'Verbs through this lesson','PenLine',4,'conjugate('+i+')'))
 return games.join('')
}
function practice(){
 remember(practice)
 view(head('Practice','Choose a workout or revisit your cards.')+sessionControl()+placementLink()+grammarLink()+numberLinks()+'<div class="list">'+
 row('Spaced repetition',due().length+' reviews ready','Repeat',0,due().length?'reviewDue()':'openDeck(-1)')+
 row('Conjugation',Object.keys(verbs).length+' verbs · Filter by family and tense','PenLine',4,'conjugate(-1)')+games(-1)+'</div><a class="aboutLink" href="index.html">About Parlons · Learn for free ↗</a>')
}
function words(all,m,n=limit()){
 return priority(all,k=>cardId(k,m)).slice(0,n).map(k=>({k,m}))
}
function skill(i,m,kind){
 if(kind==='letter')i=18
 if(i>=0&&![1,17,18,19,20].includes(i)&&!requireLesson(i))return
 const items=words(pool(i).filter(k=>!kind||cards[k].kind===kind),m)
 if(modules[i]?.examples)for(const q of items)q.lesson=i
 run(items,modes[m],()=>i===17?library():openDeck(i,kind))
}
function reviewDue(i=-1){
 const scope=new Set(pool(i))
 run(due(scope).slice(0,limit()),'Spaced repetition',()=>openDeck(i))
}
function gender(i){
 run(priority((i<0?keys:deck(i)).filter(k=>cards[k].gender),k=>'gender:'+k).slice(0,limit()).map(genderItem),'Noun gender',()=>i<0?practice():lesson(i))
}
function genderItem(k){
 let c=cards[k]
 return {id:'gender:'+k,source:k,prompt:c.fr,answers:[c.gender==='m'?'Masculine':'Feminine'],choices:['Masculine','Feminine'],hint:c.en[0],fr:c.fr,area:'Gender'}

}
