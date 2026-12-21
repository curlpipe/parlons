// A placement grants access, never completion credit. Old completed lessons remain available.
// Definitions run before path.js. Resolve the path lazily on first use.
let cachedBands
function bands(){
 return cachedBands??=levels.map((_,l)=>path.filter(i=>pathLevel(i)===l))
}
function examPassed(l){return db.exams?.[l]>=16}
// A previously completed later lesson keeps the path open across inserted sports lessons.
function traversed(i){
 return finished(i)
}
function examReady(l){
 const start=path.indexOf(db.placedAt)
 return bands()[l].every(i=>traversed(i)||path.indexOf(i)<start)
}
function frontier(){
 const start=Math.max(0,path.indexOf(db.placedAt))
 for(let j=start;j<path.length;j++){
 const i=path[j]
 if(!traversed(i))return j
 if(bands()[pathLevel(i)].at(-1)===i&&!examPassed(pathLevel(i)))return j
 }
 return path.length
}
function pendingExam(){
 const i=path[frontier()]
 return i!==undefined&&finished(i)?pathLevel(i):-1
}
function available(i){
 if(finished(i))return true
 const index=path.indexOf(i)
 if(index>=0)return index<=frontier()
 const u=unitOf(i)
 return !!u&&u.extra.includes(i)&&u.core.every(j=>finished(j)||path.indexOf(j)<frontier())
}
function currentLesson(){return path[Math.min(path.length-1,frontier())]}
function activeLevel(){return pathLevel(currentLesson())}
function levelProgress(l){
 const items=units.filter(u=>u.level===l+1).flatMap(u=>u.core)
 return {total:items.length,done:items.filter(finished).length,locked:!items.some(available)}
}
function levelTabs(){
 return '<div class="levelTabs" role="group" aria-label="Course levels">'+levels.map((label,l)=>{
 const {done,total,locked}=levelProgress(l)
 const caption=locked?'Locked':examPassed(l)?'Passed':pendingExam()===l?'Exam due':done+' / '+total
 return `<button class="${level===l?'selected':''}" aria-pressed="${level===l}" ${locked?'disabled':''} onclick="level=${l};home()"><b>${label} ${locked?icon('Lock',14):examPassed(l)?icon('CircleCheck',14):''}</b><small>${caption}</small></button>`
 }).join('')+'</div>'
}
function pathRow(title,desc,ico,color,action,locked,complete,ratio,current){
 const status=locked?'Locked':complete?'Complete':current?'Up next':''
 return `<button class="row journey ${current?'current':''}" ${locked?'disabled':''} onclick="${action}">
 ${badge(locked?'Lock':complete?'CircleCheck':ico,color)}
 <span class="grow"><b>${title}</b><small>${desc}${status?' · '+status:''}</small>${locked?'':meter(Math.round(100*ratio))}</span>
 ${locked?'':icon('ChevronRight',18)}</button>`
}
function practised(k){
 return modes.some((_,m)=>db.history[cardId(k,m)]||review(k,m))||db.history['gender:'+k]
}
function lessonStatus(i){
 const best=db.best?.[i]||0
 const covered=studyKeys(i).filter(practised).length
 const count=studyKeys(i).length
 const words=count?covered+' / '+count+' practised':lessonLabel(i)
 return {desc:words+(best?' · Best '+best+'%':''),ratio:finished(i)?1:best?best/100:count?covered/count:0}
}
const bankKeys=i=>[...new Set([...deck(i),...Object.values(modules[i].packs||{}).flat()])]
const sourcesFor=i=>[i,...modules[i].banks||[],...modules[i].dialogue!=null?[modules[i].dialogue]:[]]
const studyKeys=i=>[...new Set(sourcesFor(i).flatMap(bankKeys))]
function unitCards(id){
 const u=unitOf(id)
 return [...new Set([...u.core,...u.extra].filter(available).flatMap(studyKeys))]
}
function mergedDeck(id){
 const u=unitOf(id)
 if(!u.core.some(available))return ''
 const count=unitCards(id).length
 return row('Unit deck',count+' unlocked cards · All skills','Layers',1,'openDeck('+(-100-id)+')')
}
function saveBest(i,value){
 db.best??={}
 db.best[i]=Math.max(db.best[i]||0,value)
}
function requireLesson(i){
 if(available(i))return true
 level=activeLevel()
 go(0)
 return false
}
