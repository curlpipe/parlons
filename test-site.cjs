// Serve only the generated site to exercise the same URLs as a static host.
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {spawn}=require('node:child_process')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.mp3':'audio/mpeg'}
const root=path.join(__dirname,'dist')
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name))
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
 res.writeHead(404).end();return
 }
 res.setHeader('Content-Type',(types[path.extname(file)]||'text/plain')+'; charset=utf-8')
 fs.createReadStream(file).pipe(res)
})
server.listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/'
 const test=spawn(process.execPath,['test.cjs'],{cwd:__dirname,stdio:'inherit',env:{...process.env,PARLONS_URL:url}})
 test.on('exit',code=>{server.close();process.exitCode=code??1})
})
