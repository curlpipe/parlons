const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const start = require('../scripts/serve.cjs')

async function verify(url) {
  const browser = await chromium.launch({ channel: 'chrome' })
  const errors = []
  try {
    const p = await browser.newPage()
    p.setDefaultTimeout(5000)
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e)
    })
    await p.goto(url)
    // Start with a legacy browser, including attempts kept under the older stable card IDs.
    const old = {
      tutorial: true,
      done: [0],
      daily: {},
      reviews: { '0-bonjour|0': { box: 1, due: 12345 }, 'lex-oncle|1': { box: 3, due: 123 } },
      seen: { '0-bonjour': true, 'lex-oncle': true },
      log: [{ day: 123, k: '0-bonjour', lesson: 0, ok: true, area: 'Read it', ms: 500 }],
      size: 10,
    }
    await p.evaluate((data) => (localStorage.parlons = JSON.stringify(data)), old)
    await p.goto(url + 'lessons/37')
    await p.waitForSelector('.guide')
    assert.equal(await p.evaluate(() => db.log.length), 1)
    await p.evaluate(async () => {
      run([{ k: 'lex-carte', m: 0 }], 'Migration check', home)
      grade(true)
      await Parlons.flushProgress()
    })
    await p.reload()
    await p.waitForSelector('.guide')
    const saved = await p.evaluate(async () => {
      await Parlons.flushProgress()
      return Parlons.readProgress()
    })
    assert.equal(saved.log.length, 2)
    assert.deepEqual(saved.log[0], old.log[0])
    assert.equal(saved.history['0-bonjour|0'].total, 1)
    assert.equal(saved.history['lex-carte|0'].total, 1)
    assert.equal(saved.seen['lex-carte'], true)
    assert.equal(saved.reviews['lex-carte|0'].box, 1)
    assert.equal(saved.seen['lex-oncle'], undefined)
    assert.equal(saved.seen['2-mon oncle'], true)
    assert.deepEqual(saved.reviews['2-mon oncle|1'], { box: 3, due: 123 })
    assert.equal(saved.size, 10)
    await p.locator('nav a[href="/library"]').click()
    await p.getByText('Word library', { exact: true }).click()
    await p.waitForURL(url + 'library/words')
    await p.goBack()
    await p.getByText('Word library', { exact: true }).waitFor()
    await p.goForward()
    await p.getByLabel('Find a word').waitFor()
    await p.goto(url + 'lessons/1022')
    await p.waitForSelector('.levelTabs')
    assert.equal(await p.locator('.guide').count(), 0, 'Locked deep link opened')
    await p.goto(url + 'app.html#stats')
    await p.waitForURL(url + 'statistics')
    p.once('dialog', (d) => d.accept())
    await p.locator('input[type=file]').setInputFiles(path.resolve('parlons-debug-unlocked.json'))
    await p.waitForSelector('.levelTabs')
    assert.deepEqual(
      await p.evaluate(() => [
        path.filter(available).length,
        levels.filter((_, l) => examReady(l)).length,
        db.log.length,
        Object.keys(db.reviews).length,
      ]),
      [178, 6, 0, 0],
    )
    await p.goto(url + 'lessons/1022')
    await p.waitForSelector('.guide')
    await p.goto(url + 'library/verbs')
    await p.getByLabel('Verb family').waitFor()
    await p.goto(url + 'library/expressions')
    await p.getByLabel('Expression level').waitFor()
    await p.goto(url + 'lessons/64')
    await p.locator('.guide .clinic').waitFor()
    assert.equal(
      await p
        .locator('.clinic strong')
        .first()
        .evaluate((el) => getComputedStyle(el).display),
      'inline',
    )
    await p.locator('.guide > summary').click()
    await p.waitForFunction(() => db.collapsedGuides?.includes(64))
    await p.evaluate(() => Parlons.flushProgress())
    await p.reload()
    await p.locator('.guide:not([open])').waitFor()
    await p.getByRole('button', { name: 'Next lesson →' }).click()
    await p.waitForURL(url + 'lessons/65')
    await p.locator('.guide[open]').waitFor()
    await p.getByRole('button', { name: '← Previous lesson' }).click()
    await p.waitForURL(url + 'lessons/64')
    await p.locator('.guide:not([open])').waitFor()
    await p.getByRole('button', { name: 'Grammar', exact: true }).click()
    await p.locator('.guide .clinic').waitFor()
    await p.getByRole('button', { name: 'Next lesson →' }).click()
    await p.waitForURL(url + 'lessons/65')
    await p.getByRole('button', { name: '← Previous lesson' }).click()
    await p.waitForURL(url + 'lessons/64')
    await p.locator('.guide[open]').waitFor()
    assert.deepEqual(await p.evaluate(() => [49, 64].map((i) => lessonCard('lex-carte', i).en[0])), [
      'menu',
      'card',
    ])
    await p.goto(url + 'statistics')
    await p.locator('.backup summary').click()
    const reset = p.getByRole('button', { name: 'Reset all progress' })
    p.once('dialog', (d) => d.dismiss())
    await reset.click()
    assert.equal(await p.evaluate(() => db.placedAt), 1022)
    p.once('dialog', (d) => d.accept())
    await reset.click()
    await p.waitForURL(url + 'learn*')
    await p.waitForSelector('.levelTabs', { state: 'attached' })
    await p.reload()
    await p.waitForSelector('.levelTabs', { state: 'attached' })
    assert.deepEqual(
      await p.evaluate(() => [
        db.done.length,
        db.log.length,
        available(1022),
        localStorage.getItem('parlons'),
      ]),
      [0, 0, false, null],
    )
    assert.deepEqual(errors, [])
    console.log('Migration, backup, history and deep links passed')
  } finally {
    await browser.close()
  }
}
const server = start()
server.listen(0, '127.0.0.1', () => {
  verify('http://127.0.0.1:' + server.address().port + '/')
    .catch((e) => {
      console.error(e)
      process.exitCode = 1
    })
    .finally(() => server.close())
})
