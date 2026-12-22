const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const validate = require('../src/content/pack-schema.js')

module.exports = function localImports(file = path.resolve(__dirname, '../data/browser/imports.json')) {
  return async function handle(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json')
    const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data))
    const host = req.headers.host
    const local = ['localhost', '127.0.0.1', '[::1]'].some(
      (h) => host === h + ':' + req.socket.localPort,
    )
    if (!local || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress))
      return reply(403, { error: 'Local requests only.' })
    try {
      if (req.method === 'GET') return reply(200, JSON.parse(fs.readFileSync(file, 'utf8')))
      if (req.method !== 'POST') return reply(405, { error: 'Use GET or POST.' })
      if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json')
        return reply(403, { error: 'Use the local developer panel.' })
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 8 * 1024 * 1024) return reply(413, { error: 'Save less than 8 MB at a time.' })
        chunks.push(chunk)
      }
      // No await between reading and replacing the file. Concurrent tabs
      // append to the latest contents, never to an old browser snapshot.
      const existing = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (!Array.isArray(existing)) throw Error('Invalid imports file')
      const course = JSON.parse(
        fs
          .readFileSync(path.resolve(__dirname, '../dist/course.js'), 'utf8')
          .slice('const course = '.length),
      )
      const expressions = fs.readFileSync(
        path.resolve(__dirname, '../data/browser/expressions.js'),
        'utf8',
      )
      const reserved = Array.from(expressions.matchAll(/[ABC][12]\|([^|\r\n]+)\|/g), (m) => m[1])
      let clean
      try {
        clean = validate(
          Buffer.concat(chunks).toString('utf8'),
          course,
          reserved,
          undefined,
          existing,
        ).clean
      } catch (e) {
        return reply(400, { error: e.message })
      }
      if (clean.length) {
        const tmp = file + '.' + randomUUID() + '.tmp'
        try {
          fs.writeFileSync(tmp, JSON.stringify([...existing, ...clean], null, 2) + '\n', { flag: 'wx' })
          fs.renameSync(tmp, file)
        } finally {
          if (fs.existsSync(tmp)) fs.unlinkSync(tmp)
        }
      }
      reply(200, { added: clean.length })
    } catch (e) {
      console.error(e)
      reply(500, { error: 'Could not update imports.json. Check the local server log.' })
    }
  }
}
