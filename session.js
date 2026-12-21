let recorder,clip,player,epoch=0
function stopSound(){
 playback++
 epoch++
 window.speechSynthesis?.cancel()
 player?.pause()
 if(recorder){
 recorder.onstop=null
 if(recorder.state==='recording')recorder.stop()
 recorder.stream.getTracks().forEach(t=>t.stop())
 recorder=null
 }
 if(clip){URL.revokeObjectURL(clip);clip=null}
}
function speak(fr){
 const file=cards[keys.find(k=>cards[k].fr===fr)]?.audio
 const error=()=>{if($('#audioNote'))$('#audioNote').textContent='Audio unavailable. Install a French voice or reveal the answer.';else alert('French audio unavailable. Check your browser voices.')}
 function synth(){
 if(!window.speechSynthesis)return error()
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(fr)
 u.lang='fr-FR'
 u.voice=speechSynthesis.getVoices().find(v=>v.lang==='fr-FR')||null
 u.rate=.85
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))error()}
 speechSynthesis.speak(u)
 }
 player?.pause()
 if(file){player=new Audio(file);player.play().catch(synth)}else synth()
}
async function record(){
 const btn=$('#record'),now=epoch
 if(recorder?.state==='recording'){recorder.stop();return}
 let stream
 try{
 btn.disabled=true
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(epoch!==now){stream.getTracks().forEach(t=>t.stop());return}
 const rec=recorder=new MediaRecorder(stream),parts=[]
 rec.ondataavailable=e=>parts.push(e.data)
 rec.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop())
 if(now!==epoch)return
 if(clip)URL.revokeObjectURL(clip)
 clip=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}))
 $('#listen').innerHTML='<p>Your recording</p><audio controls src="'+clip+'"></audio>'
 btn.innerHTML=icon('Mic')+'Record again'
 compare()
 }
 rec.start()
 btn.disabled=false
 btn.innerHTML=icon('Square')+'Stop recording'
 setTimeout(()=>{if(rec.state==='recording')rec.stop()},15000)
 }catch{
 stream?.getTracks().forEach(t=>t.stop())
 if(now===epoch){btn.disabled=false;$('#audioNote').textContent='Microphone unavailable. Say it aloud, then compare.'}
 }
}
function compare(){
 if(recorder?.state==='recording'){recorder.stop();return}
 $('#compare').innerHTML='<p>How close was your pronunciation?</p>'+button(icon('Volume2')+'Model audio','model()','outline')+' '+button('Try again','grade(false)','outline')+' '+button('Got it','grade(true)')
 model()
}
let activeLesson,missed=[]
function reviewMisses(){
 const items=missed
 if(!items.length)return
 // Keep the original questions, including recordings, generated numbers and order puzzles.
 // A correction pass has no exam, lesson or daily completion callback.
 queue=items
 activeLesson=undefined
 finish=undefined
 missed=[]
 score=pos=0
 sessionTitle='Review mistakes'
 showQuestion()
}
function run(items,title,returnTo,complete,lessonId,restore){
 missed=[]
 activeLesson=lessonId
 queue=items[0]?.round||items[0]?.placement||items[0]?.exam!=null?items:items.slice(0,limit());sessionTitle=title;back=restore||origin();finish=complete;score=pos=0
 retry=()=>items[0]?.exam!=null?startExam(items[0].exam):run(items[0]?.round?dailyItems(currentLesson()):items[0]?.area==="Idioms"?items:shuffle(items),title,returnTo,complete,lessonId,back)
 showQuestion()
}
function question(){
 const q=queue[pos]
 if(!q.k)return q
 const c=cards[q.k],m=q.m,num=c.kind==='number',letter=c.kind==='letter'
 const dictation=m===1&&!num&&!letter
 return {...q,fr:c.fr,area:modes[m],prompt:m===1?'':m===2?(letter?'Letter '+c.en[0]:c.en[0]+(c.gender?' ('+c.gender+')':'')):nounLabel(c),
 answers:dictation||m===2||m===3?[c.fr]:c.en,hint:dictation?'Write what you hear in French':m===3?'Say this aloud in French':m===2?'Write in French':num?'Answer in digits':letter?'Type the letter':'Translate into English'}
}
function model(slow=false){const q=question();if(q.parts||slow)sequence(q.parts||[q.fr],slow);else speak(q.fr)}
function showQuestion(){
 if(pos===queue.length){
 const message=finish?.()||(sessionTitle==='Review mistakes'&&!missed.length?'You’ve corrected every mistake.':'Practice complete!')
 save()
 view(`<article class="quiz">${badge('Trophy',2)}<h1>${score} / ${pos}</h1><p>${message}</p>${missed.length?button('Review mistakes ('+missed.length+')','reviewMisses()'):''} ${button('Practice again','retry()','outline')} ${button('Done',queue[0]?.exam!=null?'go(0)':'back()')} ${remainingPractice(activeLesson)} ${activeLesson!==undefined&&finished(activeLesson)?continuePath(activeLesson):''}</article>`)
 return
 }
 locked=false
 const q=question()
 const input=q.m===3?`<button class="btn" id="record" onclick="record()">${icon('Mic')}Record</button><div id="listen"></div><div id="compare">${button('Compare pronunciation','compare()','link')}</div>`:
 q.choices?q.choices.map((c,i)=>button(c,'submitAnswer(question().choices['+i+'])','outline')).join(' '):
 `<form onsubmit="submitAnswer($('#answer').value);return false"><input id="answer" aria-label="Your answer" placeholder="Your answer" autocomplete="off" spellcheck="false" required>
 ${q.m===2||q.m===undefined||q.m===1&&q.k&&cards[q.k].kind==='word'?'<div class="accents">'+[...'àâçéèêëîïôœùûü'].map(c=>`<button type="button" onclick="accent('${c}')">${c}</button>`).join('')+'</div>':''}
 <button class="btn">Check answer</button></form>`
 view(`<div class="session"><div class="between">${button(icon('X')+'<span class="sr">Exit</span>','back()','link')}<b>${sessionTitle==='Review mistakes'?sessionTitle:q.round||sessionTitle}</b><small>${pos+1}/${queue.length}</small></div>${meter(pos*100/queue.length)}
 <article class="quiz ${q.scene?'dialogue':''}"><strong>${icon(symbols[q.m]||'PenLine')}${q.area}</strong><p>${q.hint}</p><h1 lang="fr">${q.m===1?button(icon('Volume2',32)+'Replay','model()','outline'):q.prompt}</h1>${q.m===1?button('Slower replay','model(true)','link'):q.scene?button(icon('Volume2')+'Listen','model()','link'):''}<small id="audioNote"></small>
 <div id="controls">${input}<div>${button('Reveal answer','grade(false,false)','link')}</div></div><div id="feedback" aria-live="polite"></div></article></div>`)
 if(q.order)initOrder(q)
 $('#answer')?.focus()
 start=Date.now()
 if(q.m===1)model()
}
function accent(c){const el=$('#answer');el.setRangeText(c,el.selectionStart,el.selectionEnd,'end');el.focus()}
const norm=x=>x.toLowerCase().normalize('NFC').replace(/[’‘]/g,"'").replace(/œ/g,'oe').replace(/[.!?,…«»“”"]/g,'').replace(/[- ]+/g,' ').trim()
function submitAnswer(value){
 const q=question()
 if(!value.trim())return
 if(q.translation&&!q.answers.some(a=>norm(a)===norm(value))){
 $('#controls').hidden=true
 $('#feedback').innerHTML='<p id="attempt"></p><b>Model translation</b><p lang="fr">'+q.fr+'</p>'+button('Try again','grade(false)','outline')+button('Meaning matches','grade(true)')
 $('#attempt').textContent='You wrote “'+value+'”'
 return
 }
 if(q.format==='email')return grade(value.trim().toLowerCase()===q.answers[0])
 if(q.format==='phone')return grade(value.replace(/[ .-]/g,'')===q.answers[0].replaceAll(' ',''))
 if(q.format==='letters')return grade(value.toUpperCase().replace(/[ -]/g,'')===q.answers[0])
 if(q.format==='digits')return grade(value.replace(/[ , ]/g,'')===q.answers[0])
 const clean=s=>q.m===0&&cards[q.k]?.kind==='word'?norm(s).replace(/^(the|an|a) /,'').replace(/^to /,'').replace(/i'm\b/,'i am').replace(/it's\b/,'it is'):norm(s)
 const c=cards[q.k]
 const attempt=c?.kind==='number'&&q.m!==2?value.trim().replace(/[ , ]/g,''):clean(value)
 const alternatives=q.answers.map(clean)
 if(c?.fr==='tee-shirt'&&[1,2].includes(q.m)&&/^(le)?tshirt$/.test(lookupText(value)))return grade(true)
 if(q.m===2&&c?.gender){
 if(c.originalFr)alternatives.push(norm(c.originalFr))
 if(c.plural)alternatives.push(norm('les '+c.fr),norm('des '+c.fr))
 else{
 const aspirated=/^(héros|hasard|hâte|hauteur|hache|hangar|homard|hanche|hausse|hiérarchie|hibou|hurlement|haricot|hutte|haie|hareng)$/.test(c.fr)
 const article=/^[aeiouéèêœâîôh]/i.test(c.fr)&&!aspirated?"l’":c.gender==='f'?'la ':'le '
 alternatives.push(norm(article+c.fr),norm((c.gender==='f'?'une ':'un ')+c.fr))
 }
 }
 grade(!!attempt&&alternatives.includes(attempt))
}
function grade(ok,attempted=true){
 if(locked)return
 locked=true
 const q=question(),now=Date.now()
 if(ok)score++
 else missed.push({...queue[pos],lesson:q.lesson??activeLesson})
 const k=q.k||q.numberKey||q.source
 if(attempted&&k)db.seen[k]=true
 if(attempted){
 track(q.k?cardId(q.k,q.m):q.id,ok,now)
 const reviewed=q.k||q.numberKey
 if(reviewed)scheduleReview(reviewed,q.m,ok,now)
 db.log.push({day:day(),k,lesson:q.lesson??activeLesson??wordLesson.get(k),area:q.area,ok,ms:now-start})
 }
 save()
 stopSound()
 const answer=$('#answer')?.value
 const displayed=cards[k]?.gender?nounLabel(cards[k]):q.fr
 $('#controls').hidden=true
 $('#feedback').innerHTML=`<h2 class="${ok?'good':'bad'}">${ok?'Correct!':'Keep practicing'}</h2><small id="response"></small><p>${q.fr&&!q.scene&&q.fr!==q.answers[0]&&!q.english?displayed+' · ':''}${q.fr===q.answers[0]||q.english&&!q.scene?displayed:q.answers[0]} ${q.m===1&&q.k&&cards[q.k].kind==='word'?' · '+cards[q.k].en[0]:''} ${q.fr?button(icon('Volume2')+'<span class="sr">Listen</span>','model()','sound'):''}</p><p id="english" hidden></p>${q.explain?'<p>'+q.explain+'</p>':''}${attribution(q)}<button id="next"  class="btn" onclick="pos++;showQuestion()">Continue ${icon('ArrowRight')}</button>`
 const meaning=q.english||(q.k&&[2,3].includes(q.m)?cards[q.k].en[0]:'')
 if(meaning){
 $('#english').textContent=meaning
 $('#english').hidden=false
 }
 if(answer&&!ok)$('#response').textContent='Your answer · '+answer
 $('#next').focus()
 if(q.fr&&(q.m===0||q.m===2))model()
}
function stats(){
 remember(stats)
 const a=db.log,n=a.length,right=a.filter(x=>x.ok).length
 const groups=field=>{
 const data=new Map()
 for(const x of a)if(x[field]){
 const k=x[field],v=data.get(k)||[0,0]
 v[0]+=+x.ok;v[1]++;data.set(k,v)
 }
 return [...data].map(([k,[r,total]])=>({name:field==='k'?nounLabel(cards[k]):k,r,total,p:Math.round(r*100/total)})).sort((a,b)=>a.p-b.p||b.total-a.total)
 }
 function rank(title,data){
 return '<article><h3>'+title+'</h3>'+ (data.slice(0,5).map(x=>`<div class="between"><p>${escapeText(x.name)}</p><small>${x.r}/${x.total} · ${x.p}%</small></div>${meter(x.p)}`).join('')||'<p>Complete questions to see your results.</p>')+'</article>'
 }
 const week=Array.from({length:7},(_,i)=>a.filter(x=>x.day===day()-6+i).length)
 view(head('Statistics','Your progress on this device')+backupPanel()+'<div class="modes">'+
 [[right,'Correct'],[n-right,'Incorrect'],[n?Math.round(right*100/n)+'%':'—','Accuracy'],[n?(a.reduce((s,x)=>s+x.ms,0)/n/1000).toFixed(1)+'s':'—','Avg. answer']].map(([v,l])=>'<article><h2>'+v+'</h2><small>'+l+'</small></article>').join('')+
 '</div><article><h3>Questions answered · last 7 days</h3><div class="chart">'+week.map((v,i)=>`<div>${v}<i style="height:${3+95*v/Math.max(...week,1)}px"></i>${new Date((day()-6+i)*86400000).toLocaleDateString('en',{weekday:'short',timeZone:'UTC'})}</div>`).join('')+'</div></article>'+lessonRanks()+'<div class="pair">'+rank('Weakest areas',groups('area'))+rank('Strongest areas',groups('area').reverse())+rank('Weakest vocabulary',groups('k'))+rank('Strongest vocabulary',groups('k').reverse())+'</div>')
}
function openStartPage(){
 switch(location.hash){
 case '#placement':testHome();break
 case '#first':lesson(path[0]);break
 case '#practice':go(1);break
 case '#decks':go(2);break
 case '#stats':go(3);break
 default:home()
 }
}
openStartPage()
