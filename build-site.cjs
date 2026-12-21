// The release uses the committed course. No build-time downloads or model inference.
const fs=require('node:fs')
const path=require('node:path')
const dest=path.join(__dirname,'dist')
const files=new Set(['index.html','app.html','welcome.html','style.css','paris.svg','lucide-LICENSE.txt',
 'sources/README.md','sources/GPL-2.txt','sources/LGPL-LR.txt','sources/WordNet-LICENSE.txt'])
for(const page of ['index.html','app.html']){
 const html=fs.readFileSync(path.join(__dirname,page),'utf8')
 for(const [,name] of html.matchAll(/<script src="([a-z-]+\.js)"/g))files.add(name)
}
if(!files.has('course.js'))throw Error('Missing course script')
const prefix='const course = '
const source=fs.readFileSync(path.join(__dirname,'course.js'),'utf8')
if(!source.startsWith(prefix))throw Error('Rebuild course.js with build.py')
const data=JSON.parse(source.slice(prefix.length))
for(const card of Object.values(data.cards)){
 if(!card.audio)continue
 if(!/^audio\/[a-f0-9]+\.mp3$/.test(card.audio))throw Error('Unexpected audio path')
 files.add(card.audio)
}
let size=0
for(const name of files){
 const output=path.join(dest,name)
 fs.mkdirSync(path.dirname(output),{recursive:true})
 if(name==='course.js')fs.writeFileSync(output,prefix+JSON.stringify(data))
 else fs.copyFileSync(path.join(__dirname,name),output)
 size+=fs.statSync(output).size
}
console.log('Static site ready in dist with '+files.size+' files, '+(size/1e6).toFixed(2)+' MB')
