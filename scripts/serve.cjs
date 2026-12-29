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
// Re-project edited JSON on reload, without shipping the author's source folder.
function server() {
  const project = require('./course.cjs')
  const files = Object.values(project.files).map((file) => path.resolve(__dirname, '..', file))
  let cached, version, samples
  function liveCourse() {
    const next = files.map((f) => fs.statSync(f, { bigint: true }).mtimeNs).join(':')
    if (version !== next) {
      const data = project((f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8'))
      samples =
        'const samples=' +
        JSON.stringify(project.samples(data)) +
        ';\n' +
        fs.readFileSync(path.resolve(__dirname, '../src/welcome/samples.js'), 'utf8')
      cached = JSON.stringify(data)
      version = next
    }
    return cached
  }
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname === '/__parlons/course.json') {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      try {
        res.end(liveCourse())
      } catch (error) {
        console.error(error)
        res.writeHead(500).end()
      }
      return
    }
    if (url.pathname === '/samples.js') {
      res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      try {
        liveCourse()
        res.end(samples)
      } catch (error) {
        console.error(error)
        res.writeHead(500).end()
      }
      return
    }
    if (url.pathname === '/favicon.ico') return res.writeHead(204).end()
    const name =
      url.pathname === '/' ? '/index.html' : path.extname(url.pathname) ? url.pathname : '/app.html'
    const file = path.resolve(root, '.' + name)
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end()
      return
    }
    res.setHeader('Content-Type', (types[path.extname(file)] || 'text/plain') + '; charset=utf-8')
    if (name === '/app.html') {
      res.setHeader('Cache-Control', 'no-store')
      return res.end(
        fs
          .readFileSync(file, 'utf8')
          .replace(/data-course="[^"]+"/, 'data-course="/__parlons/course.json"'),
      )
    }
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
