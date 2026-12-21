// File URLs, localhost, preview URLs and the production domain can all have separate stores.
function downloadProgress(){
 const raw=localStorage.getItem('parlons')
 if(!raw)return
 const link=document.createElement('a')
 link.download='parlons-progress.json'
 link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
function backupPanel(){
 return `<details class="backup"><summary>Move or back up progress</summary>
 <p>Save your lessons, scores and reviews to a file. On another device or site, open Statistics and load that file. Only use a backup you created.</p>
 ${button('Download progress','downloadProgress()','outline')}
 <label>Load a backup <input type="file" accept=".json" onchange="loadProgress(this)"></label>
 <p id="importStatus" role="status"></p></details>`
}
function checkedProgress(text){
 const data=JSON.parse(text,(key,value)=>{
 if(['__proto__','constructor','prototype'].includes(key))throw Error()
 return value
 })
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const integer=x=>Number.isSafeInteger(x)&&x>=0
 const bag=(value,check)=>record(value)&&Object.values(value).every(check)
 const lesson=i=>integer(i)&&!!modules[i]
 const card=k=>typeof k==='string'&&Object.hasOwn(cards,k)
 const scores=s=>Array.isArray(s)&&s.length===6&&s.every(integer)
 if(!record(data)||!Array.isArray(data.done)||!data.done.every(lesson)||
 !bag(data.seen,x=>typeof x==='boolean')||!bag(data.daily,integer)||
 !bag(data.reviews,r=>record(r)&&integer(r.box)&&Number.isFinite(r.due))||
 !Array.isArray(data.log)||!data.log.every(e=>record(e)&&integer(e.day)&&typeof e.ok==='boolean'&&Number.isFinite(e.ms)&&
 typeof e.area==='string'&&(e.k==null||card(e.k))&&(e.lesson==null||lesson(e.lesson))))throw Error()
 if(data.mastery&&!bag(data.mastery,x=>bag(x,s=>typeof s==='string'&&/^[01-]+$/.test(s))))throw Error()
 if(data.placedAt!=null)data.placedAt=modules[data.placedAt]?.alias??data.placedAt
 if(data.activities&&!bag(data.activities,x=>bag(x,integer)))throw Error()
 if(data.history&&!bag(data.history,h=>record(h)&&integer(h.total)&&integer(h.wrong)&&Number.isFinite(h.last)))throw Error()
 if(data.size!=null&&![5,10,15,20,30,50].includes(data.size))throw Error()
 if(data.placedAt!=null&&!path.includes(data.placedAt))throw Error()
 if(data.testScores&&!scores(data.testScores))throw Error()
 if(data.placement&&(!Array.isArray(data.placement)||data.placement.length!==6||!data.placement.every(x=>Array.isArray(x)&&x.length===2&&x.every(integer))))throw Error()
 if(data.reviewBudget&&(!integer(data.reviewBudget.day)||!Array.isArray(data.reviewBudget.used)||!data.reviewBudget.used.every(card)))throw Error()
 for(const key of ['best','exams'])if(data[key]&&!bag(data[key],integer))throw Error()
 if(data.picks&&(!integer(data.picks.day)||!integer(data.picks.id)||!card(data.picks.k)))delete data.picks
 return Object.fromEntries('seen reviews log done daily history size best exams activities mastery tutorial placement placedAt testScores reviewBudget picks'.split(' ').filter(k=>Object.hasOwn(data,k)).map(k=>[k,data[k]]))
}
async function loadProgress(input){
 const file=input.files[0]
 if(!file)return
 const status=$('#importStatus')
 input.value=''
 let next
 try{next=checkedProgress(await file.text())}
 catch{status.textContent='This file isn’t a valid Parlons backup. Your progress is unchanged.';return}
 if(!confirm('Replace progress in this browser with '+next.done.length+' completed lessons and '+next.log.length+' answers? Download your current progress first if you want to keep it.'))return
 try{localStorage.setItem('parlons',JSON.stringify(next))}
 catch{status.textContent='Your browser could not store this backup. Your progress is unchanged.';return}
 location.replace('app.html')
}
