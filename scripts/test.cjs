const { spawn } = require('node:child_process')
const server = require('./serve.cjs')()
const root = require('node:path').resolve(__dirname, '..')
server.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  const test = spawn(process.execPath, ['tests/browser.cjs'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, PARLONS_URL: url },
  })
  test.on('exit', (code) => {
    server.close()
    process.exitCode = code ?? 1
  })
})
