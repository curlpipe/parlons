const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { gzipSync } = require('node:zlib')
const { createHash } = require('node:crypto')
const splitCourse = require('./course-parts.cjs')
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg',
  '.md': 'text/plain',
}
const root = path.resolve(__dirname, '../dist')
const fingerprinted =
  /^\/(?:course-[a-f0-9]{16}\.bin|(?:application|exercises|load)-[a-f0-9]{16}\.js|style-[a-f0-9]{16}\.css)$/
const acceptsGzip = (req) =>
  req.headers['accept-encoding']?.split(',').some((value) => value.trim() === 'gzip')
function fresh(req, res, tag, cacheControl) {
  res.setHeader('Cache-Control', cacheControl)
  res.setHeader('ETag', tag)
  if (req.headers['if-none-match']?.split(',').some((value) => value.trim() === tag)) {
    res.writeHead(304).end()
    return true
  }
  return false
}
// Re-project edited JSON on reload, without shipping the author's source folder.
function server() {
  const envFile = path.resolve(__dirname, '../.env')
  if (fs.existsSync(envFile)) process.loadEnvFile?.(envFile)
  const verify = require('../api/verify.js')
  const project = require('./course.cjs')
  const files = Object.values(project.files).map((file) => path.resolve(__dirname, '..', file))
  let cached,
    version,
    samples,
    parts = new Map(),
    previousParts = new Map()
  const compressedAssets = new Map()
  function jsonAsset(data) {
    const json = JSON.stringify(data)
    const hash = createHash('sha256').update(json).digest('hex').slice(0, 16)
    return { json, hash }
  }
  function liveCourse() {
    const next = files.map((f) => fs.statSync(f, { bigint: true }).mtimeNs).join(':')
    if (version !== next) {
      const data = project((f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8'))
      samples =
        'const samples=' +
        JSON.stringify(project.samples(data)) +
        ';\n' +
        fs.readFileSync(path.resolve(__dirname, '../src/welcome/samples.js'), 'utf8')
      const nextParts = new Map()
      cached = jsonAsset(
        splitCourse(data, (value) => {
          const part = jsonAsset(value)
          const url = '/__parlons/part-' + part.hash + '.json'
          nextParts.set(url, parts.get(url) || part)
          return url
        }),
      )
      previousParts = parts
      parts = nextParts
      version = next
    }
    return cached
  }
  function sendJSON(req, res, asset, cacheControl) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Vary', 'Accept-Encoding')
    if (fresh(req, res, 'W/"' + asset.hash + '"', cacheControl)) return
    if (acceptsGzip(req)) {
      asset.compressed ??= gzipSync(asset.json, { level: 3 })
      res.setHeader('Content-Encoding', 'gzip')
      res.end(asset.compressed)
    } else res.end(asset.json)
  }
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname === '/api/verify') return verify(req,res)
    if (url.pathname === '/__parlons/course.json') {
      try {
        sendJSON(req, res, liveCourse(), 'no-cache')
      } catch (error) {
        console.error(error)
        res.writeHead(500).end()
      }
      return
    }
    if (url.pathname.startsWith('/__parlons/part-')) {
      const part = parts.get(url.pathname) || previousParts.get(url.pathname)
      if (!part) return res.writeHead(404).end()
      return sendJSON(req, res, part, 'public, max-age=31536000, immutable')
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
    if (name === '/sw.js') res.setHeader('Cache-Control', 'no-cache')
    if (name === '/app.html') {
      res.setHeader('Cache-Control', 'no-store')
      const html = fs.readFileSync(file, 'utf8')
      // The offline shell uses the built course. Online development uses live edits.
      return res.end(
        url.pathname === '/app.html' && url.searchParams.has('pwa-shell')
          ? html
          : html.replace(/data-course="[^"]+"/, 'data-course="/__parlons/course.json"'),
      )
    }
    if (fingerprinted.test(name)) {
      const course = name.endsWith('.bin')
      if (course) res.setHeader('Content-Type', 'application/octet-stream')
      else res.setHeader('Vary', 'Accept-Encoding')
      if (fresh(req, res, 'W/"' + name.slice(1) + '"', 'public, max-age=31536000, immutable')) return
      if (!course && acceptsGzip(req)) {
        if (!compressedAssets.has(name))
          compressedAssets.set(name, gzipSync(fs.readFileSync(file), { level: 3 }))
        res.setHeader('Content-Encoding', 'gzip')
        return res.end(compressedAssets.get(name))
      }
    }
    fs.createReadStream(file).pipe(res)
  })
}
module.exports = server
if (require.main === module) {
  const port = Number(process.env.PORT || 4173)
  server().listen(port, '127.0.0.1', () => console.log('Parlons running at http://127.0.0.1:' + port))
}
