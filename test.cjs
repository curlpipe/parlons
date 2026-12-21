const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 try{
 const p=await b.newPage({viewport:{width:1360,height:900}})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const base=process.env.PARLONS_URL||require('url').pathToFileURL(__dirname+'/index.html').href
 await p.goto(base)
 await p.getByRole('heading',{level:1,name:/Language/}).waitFor()
 await p.locator('.hero a').click()
 await p.waitForSelector('.levelTabs')
 const click=t=>p.getByText(t,{exact:true}).first().click()
 if(process.env.PREVIEWS)await p.screenshot({path:'desktop.png'})
 await p.setViewportSize({width:390,height:844})
 if(process.env.PREVIEWS)await p.screenshot({path:'mobile.png'})
 assert.equal(await p.locator('.levelTabs button:disabled').count(),5)
 await p.evaluate(()=>{
 const a=dailyPicks()
 const clock=Date.now
 const date=new Date()
 try{
 Date.now=()=>new Date(date.getFullYear(),date.getMonth(),date.getDate(),23,59,59).getTime()
 if(day()!==a.day)throw Error('early rollover')
 Date.now=()=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+1,0,0,0).getTime()
 if(day()!==a.day+1)throw Error('late rollover')
 }finally{Date.now=clock}
 if(recommendation([8,8,0,0,0,0])!==path.find(i=>pathLevel(i)===2))throw Error('partial placement')
 if(available(path[1]))throw Error('future access')
 readCard(0)
 run([{k:keys[0],m:0}],'Browse',home)
 grade(false,false)
 if(globalKeys().length)throw Error('browse saved')
 db.seen[a.k]=true
 if(dailyPicks().k!==a.k||dailyPicks().id!==a.id||dailyPicks(day()+1).id===a.id)throw Error('calendar')
 back()
 })
 const pinned=await p.evaluate(()=>dailyPicks())
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>dailyPicks()),pinned)
 await click('Practise in context')
 await click('Start idiom practice')
 await p.evaluate(()=>{pos=4;showQuestion();submitAnswer('my translation')})
 await click('Meaning matches')
 await click('Learn')
 await click('Level test')
 await click('Begin level test')
 await click('Not sure')
 await p.evaluate(()=>{for(let i=1;i<4;i++)testAnswer(i,0)})
 await p.fill('#answer','Le chat dort')
 await click('Submit')
 await p.evaluate(()=>{for(let i=5;i<50;i++)testAnswer(i,0)})
 assert.deepEqual(await p.evaluate(()=>db.testScores),[7,8,8,9,8,9])
 await click('Review mistakes (1)')
 await click('window')
 await click('Continue')
 await click('Done')
 assert.deepEqual(await p.evaluate(()=>db.testScores),[7,8,8,9,8,9])
 assert.deepEqual(await p.evaluate(()=>dailyPicks()),pinned)
 await click('Start here')
 await click('Sentence builder')
 await p.evaluate(()=>{assembled=question().fr.split(' ').map((w,i,a)=>pieces.map((p,j)=>p===w?j:-1).filter(j=>j>=0)[a.slice(0,i).filter(x=>x===w).length]);renderOrder()})
 await click('Check sentence')
 await p.getByText('Correct!',{exact:true}).waitFor()
 await click('Exit')
 await click('Choose the gap')
 await p.evaluate(()=>submitAnswer(question().answers[0]))
 await click('Exit')
 await click('Learn')
 await click('C2')
 await click('Literary hypotheticals')
 await click('Fill the gap')
 await p.evaluate(()=>submitAnswer(question().answers[0].toUpperCase()))
 await p.getByText('Correct!',{exact:true}).waitFor()
 await click('Exit')
 await p.evaluate(()=>{localStorage.clear()})
 await p.reload()
 await click('Add to deck')
 await click('Start practice')
 assert.equal(await p.evaluate(()=>queue.length),30)
 for(let i=0;i<30;i++){
 await p.evaluate(()=>grade(true))
 await click('Continue')
 }
 await click('Done')
 await p.reload()
 assert.equal(await p.evaluate(()=>db.log.length),30)
 assert.deepEqual(await p.evaluate(()=>db.done),[])
 await p.evaluate(()=>{
 moduleRun(0)
 while(pos<queue.length){grade(true);pos++;showQuestion()}
 if(!available(path[1])||available(path[2]))throw Error('progression')
 go(0)
 })
 assert.deepEqual(await p.evaluate(()=>db.done),[0])
 assert.equal(await p.evaluate(()=>due().length),0)
 await p.evaluate(()=>{db.placedAt=path.at(-1);save();go(0)})
 await click('Greetings & introductions')
 await p.getByRole('heading',{name:'Meeting someone',exact:true}).waitFor()
 await click('Introducing yourself')
 await click('Conjugation')
 assert.equal(await p.getByLabel('Verb family').inputValue(),'Lesson verbs')
 assert.equal(await p.getByLabel('Tense',{exact:true}).inputValue(),'Présent')
 await click('Back')
 await click('At the language school')
 await click('Start lesson')
 await click('Lyon')
 await click('Continue')
 await click('J’habite à Paris')
 await click('Continue')
 await click('Next lesson')
 await p.getByRole('heading',{name:'Alphabet',exact:true}).waitFor()
 await click('Learn')
 await click('Greetings & introductions')
 await click('Start lesson')
 await p.fill('input',await p.evaluate(()=>question().answers[0]))
 await click('Check answer')
 await click('Continue')
 await click('Practice')
 await click('Masculine or feminine?')
 await click('Feminine')
 await click('Continue')
 await click('Learn')
 await click('Practice writing')
 await click('Reveal answer')
 await click('Continue')
 await click('Done')
 await click('Decks')
 await click('Global deck')
 await click('Say it')
 await click('Record')
 await click('Stop recording')
 await p.waitForSelector('audio')
 await click('Got it')
 await click('Statistics')
 await click('Practice')
 await click('Numbers 101–1,000,000')
 await click('Read it')
 assert.equal(await p.evaluate(()=>queue.every(q=>Number(cards[q.k].en[0])>100)),true)
 await click('Practice')
 await click('Listening & numbers')
 await click('Practise email addresses')
 await p.fill('input',await p.evaluate(()=>question().answers[0].toUpperCase()))
 await click('Check answer')
 await p.getByText('Correct!',{exact:true}).waitFor()
 await click('Exit')
 assert.equal(await p.getByLabel('Cards per session').inputValue(),'15')
 await p.getByLabel('Cards per session').selectOption('5')
 await click('Listen & type')
 assert.equal(await p.evaluate(()=>queue.length===5&&queue.every(q=>q.parts.length===5&&/^0[1-9]( [0-9]{2}){4}$/.test(q.answers[0]))),true)
 // Check the actual sequence handed to the voice, without depending on an installed voice.
 assert.deepEqual(await p.evaluate(async()=>{
 const calls=[],original=speechSynthesis.speak
 speechSynthesis.speak=u=>{calls.push([u.lang,u.text]);u.onend()}
 try{
 sequence(['zéro six','quatre-vingt-douze','zéro zéro'],false)
 await new Promise(resolve=>setTimeout(resolve,650))
 }finally{speechSynthesis.speak=original}
 return calls
 }),[['fr-FR','zéro six'],['fr-FR','quatre-vingt-douze'],['fr-FR','zéro zéro']])
 for(let i=0;i<5;i++){
 await p.fill('input',await p.evaluate(()=>question().answers[0].replaceAll(' ','.')))
 await click('Check answer')
 await click('Continue')
 }
 await click('Done')
 await p.getByLabel('Stream length').selectOption('12')
 await click('Start dictation')
 assert.equal(await p.evaluate(()=>question().parts.length),12)
 await p.fill('input',await p.evaluate(()=>question().answers[0].toLowerCase()))
 await click('Check answer')
 await p.getByText('Correct!',{exact:true}).waitFor()
 await click('Exit')
 await click('Say a number')
 await click('Compare pronunciation')
 await click('Got it')
 await click('Exit')
 await p.getByLabel('Number range').selectOption('2')
 await click('Read it')
 assert.equal(await p.evaluate(()=>queue.every(q=>Number(q.answers[0])<=999)),true)
 assert.equal(await p.evaluate(()=>{
 const q=question()
 submitAnswer(q.answers[0])
 return review(q.numberKey,0).box>0&&!!db.seen[q.numberKey]
 }),true)
 await click('Exit')
 await p.reload()
 await click('Practice')
 assert.equal(await p.getByLabel('Cards per session').inputValue(),'5')
 await p.getByLabel('Cards per session').selectOption('15')
 await click('Learn')
 await click('B2')
 await click('Citizenship & elections')
 await click('Vocabulary deck')
 await click('Write it')
 await click('Exit')
 await p.getByText('Read it',{exact:true}).waitFor()
 await click('Back')
 await p.getByText('Start lesson',{exact:true}).waitFor()
 await click('Read it')
 await click('Exit')
 await p.getByText('Start lesson',{exact:true}).waitFor()
 await click('Practice')
 await click('Numbers 0–100')
 await click('Read it')
 assert.equal(await p.evaluate(()=>queue.every(q=>cards[q.k].kind==='number')),true)
 await click('Decks')
 await click('Word library')
 await p.getByLabel('Find a word').fill('argent')
 await click('Write it')
 assert.equal(await p.evaluate(()=>queue.every(q=>cards[q.k].fr.includes('argent')||cards[q.k].en.join(' ').includes('argent'))),true)
 await click('Practice')
 await click('Conjugation')
 await p.getByLabel('Verb family').selectOption({label:'Prendre'})
 await p.getByLabel('Tense',{exact:true}).selectOption({label:'Présent'})
 await click('Practice 15')
 assert.equal(await p.evaluate(()=>queue.every(q=>q.prompt.endsWith('prendre')&&q.area==='Présent')),true)
 await click('Exit')
 await p.getByLabel('Find a verb').fill('comprendre')
 await click('Practice 6')
 assert.deepEqual(await p.evaluate(()=>queue.map(q=>q.answers[0]).sort()),['comprends','comprends','comprend','comprenons','comprenez','comprennent'].sort())
 assert.deepEqual(await p.evaluate(()=>{
 const k='0-bonjour'
 db.reviews={}
 run([{k,m:0},{k,m:2}],'Test',home)
 submitAnswer('hello')
 pos++;showQuestion();submitAnswer('wrong')
 return [review(k,0).box,review(k,2).box,review(k,1)===undefined,globalKeys().includes(k),review(k,0).due>review(k,2).due]
 }),[1,0,true,true,true])
 await p.evaluate(()=>{
 for(let i=0;i<16;i++){
 lesson(i);conjugate(i);openDeck(i);moduleRun(i)
 for(const q of queue){if(!question().answers[0])throw Error('empty');pos++}
 }
 if(libraryKeys.filter(k=>/^\p{L}+$/u.test(cards[k].fr)).length<15000||Object.keys(verbs).length<750)throw Error('library size')
 if(!deck(20).every(k=>frenchNumber(+cards[k].en[0])===cards[k].fr))throw Error('number generator')
 for(let i=0;i<ranges.length;i++)for(let j=0;j<100;j++){
 const n=randomNumber(i)
 if(n<ranges[i][1]||n>ranges[i][2]||frenchNumber(n).includes('undefined'))throw Error('range')
 }
 const now=Date.now()
 db.history.easy={total:10,wrong:0,last:now}
 db.history.hard={total:10,wrong:9,last:now}
 db.history.old={total:10,wrong:9,last:now-864000000}
 if(!(weight('old')>weight('hard')&&weight('hard')>weight('easy')))throw Error('selection priority')
 if(form('se parler','Passé composé',5)!=='se sont parlé'||form('se lever','Plus-que-parfait',5)!=='s’étaient levées')throw Error('reflexive agreement')
 for(const t in tenses)for(const v in verbs)for(const p of verbs[v].persons){
 const f=form(v,t,p)
 if(!f||/undefined|null|NA/.test(f))throw Error([v,t,p,f])
 }
 for(const [v,t,p,f] of [['devenir','Passé composé',5,'sont devenues'],['venir','Futur simple',3,'viendrons'],['se souvenir','Présent',3,'nous souvenons'],['s’habiller','Futur proche',0,'vais m’habiller'],['résoudre','Passé composé',2,'a résolu'],['falloir','Présent',2,'faut']]){
 if(form(v,t,p)!==f)throw Error(v)
 }
 for(const k of deck(18))db.seen[k]=true
 const checkNumbers=()=>{if(queue.length!==15||queue.some(q=>cards[q.k]?.kind!=='number'))throw Error('mixed numbers')}
 for(let m=0;m<4;m++){
 skill(1,m);checkNumbers();retry();checkNumbers()
 skill(18,m);if(queue.some(q=>cards[q.k].kind!=='letter'))throw Error('mixed letters')
 }
 moduleRun(1);checkNumbers()
 for(const k of deck(1).slice(0,25)){db.seen[k]=true;db.reviews[cardId(k,1)]={box:1,due:1}}
 reviewDue(1);checkNumbers()
 const cohort=queue.map(q=>q.k)
 if(new Set(cohort).size!==15)throw Error('duplicate review')
 for(let j=0;j<15;j++){pos=j;locked=false;scheduleReview(queue[j].k,1,true,Date.now())}
 if(due().length)throw Error('daily review budget exceeded')
 db.reviewBudget.day--
 if(!due().length)throw Error('next day missing')
 db.reviewBudget.used=[]
 startVerbs(-1,0,Object.keys(verbs).indexOf('falloir'))
 if(queue.some(q=>!q.prompt.startsWith('il +')))throw Error('impersonal verb')
 for(const l of levels.keys()){
 const id=path.find(j=>pathLevel(j)===l)
 db.placedAt=id
 const daily=dailyItems(id)
 if(daily.length!==30||new Set(daily.map(q=>q.round)).size!==3)throw Error('daily length')
 }
 const originalSpeak=speak,utterances=[]
 speak=x=>utterances.push(x)
 run([{k:'lex-amie',m:1},{k:'lex-amie',m:2},{k:'lex-amie',m:0}],'Dictation',home)
 submitAnswer('friend')
 if(score)throw Error('English accepted for dictation')
 pos++;showQuestion()
 if(!question().prompt.endsWith('(f)'))throw Error('gender hint')
 submitAnswer('AMIE')
 pos++;showQuestion();submitAnswer('FRIEND')
 if(score!==2||utterances.join(',')!=='amie,amie,amie')throw Error('case or automatic audio')
 speak=originalSpeak
 const taught=new Set(),seenVerbs=new Set(),examples=new Set()
 for(let j=0;j<idioms.length;j++){
 const targets=levels.map((_,l)=>idiomItems(j,l).at(-1).fr)
 if(new Set(targets).size!==6)throw Error('idiom progression')
 }
 for(const u of units)for(const i of [...u.core,...u.extra]){
 const m=modules[i]
 const bank=sentenceBank(i)
 for(const x of bank){
 const full=x.prompt.replace('___',x.answer).toLowerCase()
 if(examples.has(full))throw Error('duplicate sentence '+full)
 examples.add(full)
 }
 if(new Set(bank.map(x=>x.prompt.replace('___',x.answer))).size<15||bank.some(x=>!x.prompt.includes('___')||!x.answer||x.prompt.includes('undefined')))throw Error('sentence coverage '+i)
 for(const k of deck(i)){
 if(!cards[k]||!cards[k].en[0])throw Error('Missing translation '+k)
 taught.add(k)
 }
 if(m.type==='verb')m.verbs.forEach(v=>seenVerbs.add(v))
 {
 const items=lessonItems(i)
 if(items.length!==(m.type==='scene'?2:15))throw Error(m.title)
 for(const q of items){
 if(q.k&&(!cards[q.k]||!modes[q.m]))throw Error('invalid card '+m.title)
 if(!q.k&&!q.answers[0])throw Error('missing prompt '+m.title)
 if(isDrill(i)&&(!deck(i).includes(q.k)||cards[q.k].kind!==m.type))throw Error('mixed drill '+m.title)
 if(m.type==='verb'&&q.prompt&&!m.verbs.some(v=>q.prompt.endsWith(' + '+v)))throw Error('mixed verbs')
 }
 }
 }
 if(deck(17).some(k=>!taught.has(k))||Object.keys(verbs).some(v=>!seenVerbs.has(v)))throw Error('unmapped content')
 for(const [n,fr] of [[200,'deux cents'],[201,'deux cent un'],[80000,'quatre-vingt mille'],[200000,'deux cent mille'],[1000000,'un million']]){
 if(cards['num-'+n].fr!==fr)throw Error('number spelling '+n)
 }
 })
 // Desktop alignment, mobile clearance and course-wide reference content.
 await p.setViewportSize({width:1800,height:1000})
 await p.evaluate(()=>{lesson(0)})
 assert.equal(await p.evaluate(()=>{
 if(document.querySelectorAll('.guide').length!==1||document.body.innerText.includes('GRAMMAR BITE'))return false
 const bounds=[...document.querySelectorAll('main .row,.lessonStart,.guide')].map(b=>b.getBoundingClientRect())
 return bounds.every(b=>Math.abs(b.x-bounds[0].x)<1&&Math.abs(b.width-bounds[0].width)<1)
 }),true)
 for(const width of [390,768,980]){
 await p.setViewportSize({width,height:720})
 await p.evaluate(()=>{lesson(0);window.scrollTo(0,document.documentElement.scrollHeight)})
 assert.equal(await p.evaluate(()=>document.querySelector('main').lastElementChild.getBoundingClientRect().bottom<=$('aside').getBoundingClientRect().top),true)
 }
 await click('Decks')
 await click('Word library')
 for(const term of ['t-shirt','tee shirt','tshirt','chemise']){
 await p.getByLabel('Find a word').fill(term)
 await p.getByLabel('Word level').selectOption({label:'A1'})
 await p.getByText(term==='chemise'?'chemise (f)':'tee-shirt (m)',{exact:true}).first().waitFor()
 }
 await p.evaluate(()=>{
 const k='5-la chemise'
 if(keys.some(key=>cards[key].gender&&/^(le |la |les |l['’])/i.test(cards[key].fr)))throw Error('noun article')
 if(genderItem(k).prompt!=='chemise'||genderItem(k).answers[0]!=='Feminine')throw Error('gender game')
 if(!Object.values(cards).some(c=>c.fr==='La soupe est chaude'))throw Error('sentence article')
 if($('#fr0')&&$('#fr0').textContent.includes('undefined'))throw Error('daily label')
 run([{k,m:2},{k,m:2},{k,m:2},{k:'3-l’addition',m:1}],'Nouns',home)
 for(const [text,total] of [['chemise',1],['la chemise',2],['le chemise',2],['addition',3]]){
 submitAnswer(text)
 if(score!==total)throw Error('noun grading '+text)
 pos++;showQuestion()
 }
 back()
 })
 await click('Expressions & sentences')
 await p.getByLabel('Expression type').selectOption({label:'Connectors'})
 await p.getByLabel('Find an expression').fill("c'est pour ca que")
 await p.getByText('c’est pour ça que',{exact:true}).waitFor()
 await p.getByLabel('Expression type').selectOption({label:'Idioms'})
 await p.getByLabel('Find an expression').fill('cafard')
 await click('Practise in context')
 await click('Exit')
 await p.getByLabel('Find an expression').fill('')
 await p.getByLabel('Expression type').selectOption({label:'Sentences'})
 await p.getByLabel('Expression level').selectOption({label:'C2'})
 assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#results .cefr')].every(x=>x.textContent==='C2')),true)
 await p.evaluate(()=>{
 if(entries.filter(x=>x.type==='Sentences').length!==8070)throw Error('missing sentences')
 for(const u of units)if(guideByUnit.get(u.id)?.length!==7)throw Error('guide '+u.id)
 db.done=[];db.exams={};delete db.placedAt;db.size=5;db.log=[]
 for(const l of levels.keys()){
 const ids=bands()[l]
 db.done.push(...ids.slice(0,-1))
 if(examReady(l))throw Error('premature exam '+l)
 db.done.push(ids.at(-1))
 const next=bands()[l+1]?.[0]
 if(pendingExam()!==l||next!=null&&available(next))throw Error('exam bypass '+l)
 for(const target of [15,16]){
 examHome(l);startExam(l)
 if(queue.length!==20)throw Error('exam size')
 while(pos<queue.length){
 const q=question()
 if(!ids.includes(q.lesson)||!q.answers[0])throw Error('exam scope '+l)
 grade(pos<target)
 pos++;showQuestion()
 }
 if(examPassed(l)!==(target===16)||next!=null&&available(next)!==(target===16))throw Error('gate '+l)
 }
 }
 if(frontier()!==path.length)throw Error('course completion')
 db.log=[{lesson:0,ok:false,day:day(),ms:20},{lesson:37,ok:true,day:day(),ms:20}]
 if(lessonResults()[0].i!==0||!dailyItems(currentLesson()).some(q=>q.lesson===0))throw Error('weak lessons')
 stats()
 })
 await click('Weakest lessons')
 await click('Strongest lessons')
 await p.reload()
 assert.equal(await p.evaluate(()=>levels.every((_,l)=>examPassed(l))&&frontier()===path.length),true)
 await p.evaluate(()=>{
 db.done=bands()[0].slice()
 delete db.exams
 delete db.placedAt
 save()
 })
 await p.reload()
 await click('Take A1 exam')
 await click('Start exam')
 assert.equal(await p.evaluate(()=>queue.length===20&&pendingExam()===0&&!available(bands()[1][0])),true)
 await p.evaluate(()=>{
 if(idioms.length!==500||new Set(idioms.map(x=>x[0])).size!==500)throw Error('idiom coverage')
 if(wordBand('lex-maillot')!==0||!deck(53).includes('lex-maillot'))throw Error('early vocabulary')
 for(const e of entries)if(!e.en?.trim()||e.en.includes('▁'))throw Error('missing gloss '+e.fr)
 for(const q of grammarQuestions.flat())if(!q.choices.includes(q.answers[0])||!q.english||q.fr.includes('___'))throw Error('grammar game '+q.id)
 for(const u of units)for(const i of u.core){
 if(workedGuide(i).includes('undefined'))throw Error('guide '+i)
 }
 for(let j=0;j<10;j++){
 const test=examItems(0)
 if(test.some(q=>q.explain&&q.explain===modules[q.lesson].grammar||q.ref||!q.k&&!q.answers?.[0]))throw Error('A1 exam feedback')
 }
 // Fail the exam with a small session limit, then correct every miss in two passes.
 while(pos<queue.length){
 const q=question()
 grade(pos>=7)
 if(q.english&&$('#english').textContent!==q.english)throw Error('feedback')
 pos++;showQuestion()
 }
 })
 await click('Review mistakes (7)')
 await p.evaluate(()=>{
 if(queue.length!==7||db.exams[0]!==13)throw Error('missed set')
 while(pos<queue.length){grade(pos!==0);pos++;showQuestion()}
 })
 await click('Review mistakes (1)')
 await p.evaluate(()=>{grade(true);pos++;showQuestion()})
 assert.equal(await p.evaluate(()=>missed.length===0&&db.exams[0]===13&&pendingExam()===0),true)
 await click('Practice')
 await click('Grammar games')
 await click('Quantities & partitives')
 await p.evaluate(()=>submitAnswer(question().answers[0]))
 await p.getByText('Correct!',{exact:true}).waitFor()
 await click('Exit')
 await click('Back')
 await click('About Parlons · Learn for free ↗')
 for(const width of [1360,390]){
 await p.setViewportSize({width,height:850})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 await click('du')
 await click('de l’')
 assert.equal(await p.locator('.demo b').innerText(),'Je voudrais de l’eau.')
 assert.deepEqual(await p.locator('nav a:visible').allTextContents(),['Get started','FAQ','Open app →'])
 assert.equal(await p.locator('.route').count(),3)
 assert.equal(await p.locator('.features article').count(),6)
 if(process.env.PREVIEWS)await p.screenshot({path:'welcome-'+width+'.png',fullPage:true})
 const next=()=>p.locator('#nextSample').click()
 await next()
 await click('The station')
 assert.match(await p.locator('#reason').innerText(),/^Correct/)
 await next()
 await p.getByLabel('Number in digits').fill('82')
 await click('Check')
 assert.match(await p.locator('#reason').innerText(),/Try again/)
 await p.getByLabel('Number in digits').fill('92')
 await click('Check')
 assert.match(await p.locator('#reason').innerText(),/^Correct/)
 await next()
 for(const word of ['Nous','allons','au','marché'])await click(word)
 assert.equal(await p.locator('#prompt').innerText(),'Nous allons au marché.')
 await next()
 await click('viennent')
 assert.match(await p.locator('#reason').innerText(),/^Correct/)
 await next()
 await click('Down')
 assert.match(await p.locator('#reason').innerText(),/^Correct/)
 await next()
 assert.equal(await p.locator('#counter').innerText(),'1 of 6')
 }
 await p.locator('.hero a').click()
 await p.getByText('Take A1 exam',{exact:true}).waitFor()
 await p.evaluate(()=>{checkedProgress(localStorage.parlons)})
 await p.goto(base)
 for(const [target,selector] of [['first','.guide'],['placement','article'],['practice','.sessionSize'],['decks','details'],['stats','.backup']]){
 await p.goto(new URL('app.html#'+target,base).href)
 await p.waitForSelector(selector)
 await p.goto(base)
 }
 const saved=await p.evaluate(()=>localStorage.parlons)
 if(saved){
 const download=p.waitForEvent('download')
 await p.locator('#previous button').click()
 const file=await (await download).path()
 const fresh=await b.newPage()
 await fresh.goto(new URL('app.html#stats',base).href)
 fresh.on('dialog',dialog=>dialog.accept())
 await fresh.locator('input[type=file]').setInputFiles(file)
 await fresh.waitForSelector('.levelTabs')
 assert.deepEqual(await fresh.evaluate(()=>db.done),JSON.parse(saved).done)
 await fresh.close()
 }
 assert.deepEqual(errors,[])
 console.log('Passed')
 }finally{await b.close()}
})()
