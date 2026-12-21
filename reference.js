// CEFR tags are suggested study bands. Lesson examples inherit the unit's band.
const expressions=`A1|et|and
A1|mais|but
A1|ou|or
A1|parce que|because
A1|alors|so / then
A1|aussi|also
A1|puis|then
A1|d’abord|first
A1|ensuite|next
A1|enfin|finally
A2|c’est pour ça que|that’s why / that is why
A2|c’est pourquoi|that is why
A2|ni … ni|neither … nor
A2|donc|therefore / so
A2|car|because / for
A2|quand|when
A2|pendant que|while
A2|si|if
A2|grâce à|thanks to
A2|à cause de|because of
A2|par exemple|for example
A2|en plus|in addition
A2|pourtant|yet / however
B1|en revanche|on the other hand
B1|au lieu de|instead of
B1|même si|even if / even though
B1|puisque|since / given that
B1|alors que|whereas / while
B1|en effet|indeed / in fact
B1|par conséquent|consequently
B1|d’ailleurs|besides / incidentally
B1|bien que|although (+ subjunctive)
B1|afin que|so that (+ subjunctive)
B1|dès que|as soon as
B1|malgré|despite (+ noun)
B2|cependant|however
B2|néanmoins|nevertheless
B2|en outre|moreover
B2|à condition que|provided that (+ subjunctive)
B2|à moins que|unless (+ subjunctive)
B2|d’une part … d’autre part|on the one hand … on the other hand
B2|en ce qui concerne|as far as … is concerned
B2|autrement dit|in other words
B2|certes … mais|admittedly … but
C1|pour autant|for all that
C1|dans la mesure où|insofar as
C1|quitte à|even if it means
C1|en dépit de|in spite of
C1|cela étant|that said
C2|encore faut-il que|even so, it is necessary that
C2|toujours est-il que|the fact remains that
C2|à ceci près que|with the one difference that`
const turns=`A1|ça marche|that works / okay
A1|ce n’est pas grave|it’s no big deal
A1|je n’ai pas compris|I didn’t understand
A1|vous pouvez répéter ?|could you repeat that?
A1|ça dépend|it depends
A1|ça me plaît|I like it
A2|ça me va|that suits me
A2|j’ai hâte de|I’m looking forward to
A2|je suis en train de|I’m in the middle of
A2|ça fait longtemps|it’s been a long time
A2|je viens de|I’ve just
B1|à mon avis|in my opinion
B1|il vaut mieux|it’s better to
B1|il s’agit de|it’s a matter of
B1|ça vaut le coup|it’s worth it
B2|il va de soi que|it goes without saying that
B2|il n’empêche que|the fact remains that
C1|il y a lieu de|there are grounds to
C1|force est de constater que|we must acknowledge that
C2|qu’à cela ne tienne|never mind that
C2|il n’en demeure pas moins que|the fact nevertheless remains that`
const idiomBands=course.idiomBands
const entries=[]
function addEntry(type,l,fr,en,extra={}){
 entries.push({type,l,fr,en,index:entries.length,search:lookupText([fr,en,extra.example||'',extra.title||''].join('|')), ...extra})
}
idioms.forEach(([fr,en],id)=>addEntry('Idioms',idiomBands[id],fr,en,{id,example:course.idiomExamples[id].length>2?course.idiomExamples[id].slice(0,2).join(' · '):''}))
for(const [type,rows] of [['Connectors',expressions],['Phrases',turns]]){
 for(const line of rows.split('\n')){
 const [band,fr,en]=line.split('|')
 addEntry(type,levels.indexOf(band),fr,en)
 }
}
const knownTurns=new Set(entries.map(x=>lookupText(x.fr)))
const singleWords=new Set(libraryKeys)
for(const k of vocabularyKeys){
 const c=cards[k]
 if(c.originalEn)addEntry('Phrases',wordBand(k),c.originalFr,c.originalEn.join(' · '))
 if(singleWords.has(k)||knownTurns.has(lookupText(c.fr)))continue
 addEntry('Phrases',wordBand(k),c.fr,c.en.join(' · '))
 knownTurns.add(lookupText(c.fr))
}
for(const u of units)for(const i of [...u.core,...u.extra]){
 for(const q of sourcesFor(i).flatMap(sentenceBank)){
 addEntry('Sentences',u.level-1,q.prompt.replace('___',q.answer),q.english,{...q,i,title:modules[i].title})
 }
}
const referenceLink=()=>row('Expressions & sentences','Idioms, phrases, connectors and lesson examples','Quote',3,'browseExpressions()')
let refGroup='All types',refBand='All levels',refQuery='',refPage=0,refBack
function browseExpressions(restore=false){
 if(!restore)refBack=origin()
 remember(()=>browseExpressions(true))
 view(previous('refBack()')+head('Expressions & sentences','Search French text, English meanings or lesson titles. Levels are suggested study bands.')+
 `<div class="filters">
 <select aria-label="Expression type" onchange="refGroup=this.value;filterEntries()">${options(['All types','Idioms','Phrases','Connectors','Sentences'],refGroup)}</select>
 <select aria-label="Expression level" onchange="refBand=this.value;filterEntries()">${options(['All levels',...levels],refBand)}</select>
 <input type="search" aria-label="Find an expression" placeholder="Search the collection" oninput="refQuery=this.value;filterEntries()"></div><section id="results"></section>`)
 $('.filters input').value=refQuery
 renderEntries()
}
function filterEntries(){refPage=0;renderEntries()}
function renderEntries(){
 const term=lookupText(refQuery.trim())
 const filtered=entries.filter(e=>(refGroup==='All types'||refGroup===e.type)&&(refBand==='All levels'||levels[e.l]===refBand)&&e.search.includes(term))
 const pages=Math.ceil(filtered.length/25)
 $('#results').innerHTML=filtered.length?`<div class="between"><small aria-live="polite">${filtered.length} results · Page ${refPage+1} of ${pages}</small>
 <div>${refPage?button('Previous','refPage--;renderEntries()','link'):''}
 ${refPage+1<pages?button('Next','refPage++;renderEntries()','link'):''}</div></div>
 <article>${filtered.slice(refPage*25,refPage*25+25).map(e=>`<div class="entry">
 ${button(icon('Volume2',17)+'<span class="sr">Listen</span>','speak(entries['+e.index+'].fr)','sound')}
 <div class="grow"><small>${levelBadge(e.l)} · ${e.type}</small><br><b lang="fr">${e.fr}</b>
 <p>${escapeText(e.en)}</p>${e.title?'<small>'+e.title+'</small>':''}${e.example?'<p>'+e.example+'</p>':''}${e.id!=null?button('Practise in context','practiceExpression('+e.id+')','link'):''}
 ${attribution(e)}</div></div>`).join('')}</article>`:'<p>No matches. Try a different level or search term.</p>'
}

function practiceExpression(id){run(idiomItems(id),'Idiom practice',home)}
