const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const server = require('../scripts/serve.cjs')()
server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    page.setDefaultTimeout(5000)
    page.on('pageerror', (e) => console.error(e.message))

    const base = 'http://127.0.0.1:' + server.address().port
    await page.goto(base)
    await page.evaluate(
      () =>
        (localStorage.parlons = JSON.stringify({
          tutorial: true,
          done: [],
          seen: {},
          log: [],
          daily: {},
          reviews: {},
        })),
    )
    await page.goto(base + '/library')
    const click = (text) => page.getByText(text, { exact: true }).first().click()
    await click('Developer panel')
    await page.locator('.developer select').first().selectOption('2')
    assert.match(await page.getByLabel('AI prompt').inputValue(), /CEFR B1/)
    await page.locator('.developer select').first().selectOption('0')
    assert.match(await page.getByLabel('AI prompt').inputValue(), /200 new words/)
    const pack = {
      level: 'A1',
      lesson: 0,
      words: [
        ['lumière', 'light', 'f'],
        ['microbonjour', 'test greeting', 'm'],
        ['Microbonjour', 'test greeting', 'm'],
      ],
      phrases: [['Bonjour, cher voisin !', 'Hello dear neighbour!']],
      sentences: [['Je salue mon voisin Paul.', 'I greet my neighbour Paul.']],
      grammar: [
        [
          'Greetings at the door',
          'Use a greeting before a question.',
          'Bonjour, Paul, ça va ?',
          'Hello Paul, how are you?',
          'Bonsoir, Nina !',
          'Good evening Nina!',
          'Names follow the greeting.',
        ],
      ],
      idioms: [
        [
          'Passer le bonjour à Nina',
          'Send regards to Nina',
          'Je passe le bonjour à Nina',
          'I send Nina my regards',
          'You see Nina',
          'You greet Nina',
          'You say hi to Nina',
        ],
      ],
    }
    const input = page.getByLabel('AI response')
    await input.fill(JSON.stringify({ ...pack, phrases: [['<img>', 'bad']] }))
    await click('Validate JSON')
    await page.getByRole('alert').waitFor()
    await input.fill(JSON.stringify(pack))
    await click('Validate JSON')
    await page.getByText(/2 duplicates skipped/).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    await Promise.all([page.waitForEvent('download'), click('Download clean JSON')])
    await Promise.all([page.waitForEvent('load'), click('Add to this browser')])
    await page.waitForFunction(() => typeof localPacks !== 'undefined' && localPacks.length === 1)
    await page.evaluate((pack) => {
      const word = libraryKeys.find((k) => cards[k].fr === 'microbonjour')
      const rows = activities(0).flatMap((a) => a.items(Infinity))
      if (
        !word ||
        wordLesson.get(word) !== 0 ||
        !rows.some((q) => q.k === word) ||
        !studyKeys(0).includes(word)
      )
        throw Error('word')
      if (
        !rows.some((q) => q.phrase && q.fr === pack.phrases[0][0]) ||
        !rows.some((q) => q.fr === pack.sentences[0][0])
      )
        throw Error('activities')
      if (
        !workedGuide(0).includes(pack.grammar[0][0]) ||
        !expressionIndex().some((e) => e.i === 0 && e.fr === pack.idioms[0][0])
      )
        throw Error('guide')
      if (parseCoursePacks(JSON.stringify(pack), 0).clean.length) throw Error('duplicate pack')
    }, pack)
    await click('Developer panel')
    const second = { level: 'B1', lesson: 365, words: [['microdiplôme', 'test diploma', 'm']] }
    await page
      .locator('.developer input[type=file]')
      .setInputFiles({
        name: 'imports.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify([pack, second])),
      })
    await page.getByText('1 words', { exact: true }).waitFor()
    await Promise.all([page.waitForEvent('load'), click('Add to this browser')])
    await page.waitForFunction(() => typeof localPacks !== 'undefined' && localPacks.length === 2)
    await page.evaluate(() => {
      if (!studyKeys(365).some((k) => cards[k].fr === 'microdiplôme')) throw Error('restore')
      lesson(0)
    })
    await page.locator('.skillsHeading').waitFor()
    await page.evaluate(() => {
      const heading = document.querySelector('.skillsHeading')
      const before = getComputedStyle(heading)
      if (
        before.marginTop !== getComputedStyle(document.querySelector('.lessonPhrases')).marginTop ||
        before.borderTopWidth !== '0px'
      )
        throw Error('section spacing')
    })
    console.log('Developer panel, validation, export, reload and lesson exercises passed')
  } finally {
    await browser.close()
    server.close()
  }
})
