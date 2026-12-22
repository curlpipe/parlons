const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.md': 'text/plain',
}
const root = path.resolve(__dirname, '../dist')
function server(importFile) {
  const imports = require('./local-imports.cjs')(importFile)
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname === '/__parlons/imports') return imports(req, res)
    const name =
      url.pathname === '/' ? '/index.html' : path.extname(url.pathname) ? url.pathname : '/app.html'
    const file = path.resolve(root, '.' + name)
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end()
      return
    }
    res.setHeader('Content-Type', (types[path.extname(file)] || 'text/plain') + '; charset=utf-8')
    if (/^\/course-[a-f0-9]{16}\.bin$/.test(name)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      res.setHeader('Content-Type', 'application/octet-stream')
    }
    fs.createReadStream(file).pipe(res)
  })
}
module.exports = server
if (require.main === module) {
  const port = Number(process.env.PORT || 4173)
  server().listen(port, '127.0.0.1', () => console.log('Parlons running at http://127.0.0.1:' + port))
}
