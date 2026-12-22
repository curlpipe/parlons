const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const file = __dirname + '/imports-' + process.pid + '.tmp'
fs.writeFileSync(file, '[]', { flag: 'wx' })
const server = require('../scripts/serve.cjs')(file)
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
    const old = await browser.newPage()
    await old.goto(base)
    await old.evaluate(() => {
      localStorage.parlons = JSON.stringify({
        tutorial: true,
        seen: {},
        reviews: {},
        done: [],
        daily: {},
        log: [],
        mastery: { 37: { 'extra-core': '01' } },
      })
      localStorage.setItem(
        'parlons-course-packs-v1',
        JSON.stringify([
          {
            lesson: 37,
            level: 'A1',
            words: [
              ['aux', 'bad', 'adj'],
              ['microexemple', 'sample', 'm'],
            ],
          },
        ]),
      )
    })
    await old.goto(base + '/library')
    await old.waitForFunction(() => typeof db !== 'undefined' && db.packFilterVersion === 1)
    assert.equal(await old.evaluate(() => db.mastery[37]['extra-core']), '1')
    await old.close()
    await page.goto(base + '/library')
    const click = (text) => page.getByText(text, { exact: true }).first().click()
    await click('Developer panel')
    await page.locator('.developer select').first().selectOption('2')
    assert.match(await page.getByLabel('AI prompt').inputValue(), /CEFR B1/)
    await page.locator('.developer select').first().selectOption('0')
    assert.match(await page.getByLabel('AI prompt').inputValue(), /200 new words/)
    const prompt = await page.getByLabel('AI prompt').inputValue()
    assert.match(prompt, /Related .*Meeting someone/)
    assert.match(prompt, /boulangerie/)
    assert.match(prompt, /pronouns/)
    assert.match(prompt, /seven strings/)
    await page.evaluate(() => {
      const results = parseCoursePacks(
        JSON.stringify({
          lesson: 0,
          level: 'A1',
          words: [
            ['petit-déjeuner', 'breakfast', 'm'],
            ['Petit‑déjeuner', 'breakfast', 'm'],
          ],
          phrases: [
            ['Un micro-test !', 'test'],
            ['Un micro test', 'test'],
          ],
        }),
        0,
      )
      if (
        results.skipped.length !== 3 ||
        results.clean[0].words.length ||
        results.clean[0].phrases.length !== 1
      )
        throw Error('compound duplicate')
    })
    const pack = {
      level: 'A1',
      lesson: 0,
      words: [
        ['lumière', 'light', 'f'],
        ...['au', 'Aux', 'du', 'des', 'la', 'le', 'les', 'elle', 'chez', 'avec', 'qui', 'leur'].map(
          (fr) => [fr, 'bad', 'adj'],
        ),
        ['bientôtx', 'misc', 'other'],
        ['microbonjour', 'test greeting', 'm'],
        ['Microbonjour', 'test greeting', 'm'],
      ],
      phrases: [['Bonjour, cher voisin !', 'Hello dear neighbour!']],
      sentences: [['Je salue mon voisin Paul.', 'I greet my neighbour Paul.']],
      culture: [
        [
          'At the bakery',
          'A short greeting starts the exchange.',
          'Bonjour, madame la boulangère !',
          'Hello, baker!',
        ],
      ],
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
    assert.match(await page.getByLabel('AI prompt').inputValue(), /code block for easy copying/)
    const draft = structuredClone(pack)
    draft.words.push(['motécarté', 'discard', 'm'])
    draft.phrases.push(['Une phrase à écarter.', 'Discard this'])
    await input.fill('```json\n' + JSON.stringify(draft) + '\n```')
    await click('Validate JSON')
    await page.getByText(/2 duplicates skipped/).waitFor()
    await click('Filtered words · 0 selected of 13')
    await page.getByRole('checkbox', { name: /bientôtx/ }).check()
    await click('Words · 2 selected of 2')
    await page.getByRole('checkbox', { name: /motécarté/ }).uncheck()
    await click('Phrases · 2 selected of 2')
    await page.getByRole('checkbox', { name: /Une phrase à écarter/ }).uncheck()
    await click('Grammar · 1 selected of 1')
    await page.evaluate(() => {
      window.played = []
      speak = (text) => played.push(text)
    })
    const preview = page.locator('.notePreview .clinic')
    await preview.locator('.sound').first().click()
    assert.deepEqual(await page.evaluate(() => window.played), [pack.grammar[0][2]])
    assert.equal(await preview.locator('.example small').first().textContent(), pack.grammar[0][3])
    await click('Sentences · 1 selected of 1')
    const group = page.locator('.reviewGroup').filter({ hasText: 'Sentences ·' })
    await group.getByText('Deselect all').click()
    await group.getByText('Select all').click()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    const [download] = await Promise.all([page.waitForEvent('download'), click('Download clean JSON')])
    const [saved] = JSON.parse(fs.readFileSync(await download.path()))
    assert.deepEqual(saved.keepWords, ['bientôtx'])
    assert.deepEqual(
      saved.words.map((row) => row[0]),
      ['microbonjour', 'bientôtx'],
    )
    assert.deepEqual(saved.phrases, pack.phrases)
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
      if (
        localPacks[0].words.length !== 2 ||
        !libraryKeys.includes('extra-bient%C3%B4tx') ||
        !culturalNote(0).includes('At the bakery')
      )
        throw Error('word or culture filter')
      for (const [fr, en] of [
        ...pack.sentences,
        pack.culture[0].slice(2),
        pack.grammar[0].slice(2, 4),
      ]) {
        const tasks = rows.filter((q) => q.fr === fr)
        for (const activity of ['examples', 'gap', 'order', 'sentences', 'reading', 'listening']) {
          const q = tasks.find((q) => q.activity === activity)
          if (!q || q.english !== en) throw Error('Missing ' + activity + ' for ' + fr)
          if (activity === 'gap' && q.prompt.replace('___', q.answers[0]) !== fr) throw Error('cloze')
          if (activity === 'reading' && (!q.choices.includes(en) || q.answers[0] !== en))
            throw Error('reading')
          if (activity === 'listening' && (q.m !== 1 || q.prompt || q.answers[0] !== fr))
            throw Error('listening')
          if (activity === 'order' && !q.order) throw Error('order')
        }
      }
      if (parseCoursePacks(JSON.stringify(pack), 0).clean.length) throw Error('duplicate pack')
    }, pack)
    await click('Developer panel')
    const second = { level: 'B1', lesson: 365, words: [['microdiplôme', 'test diploma', 'm']] }
    await page.locator('.developer input[type=file]').setInputFiles({
      name: 'imports.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify([pack, second])),
    })
    await page.getByText('Words · 1 selected of 1', { exact: true }).waitFor()
    await click('Save to repository')
    await page.getByText(/Saved to data/).waitFor()
    assert.equal(JSON.parse(fs.readFileSync(file))[0].lesson, 365)
    const post = (data, origin = base) =>
      fetch(base + '/__parlons/imports', {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
    assert.equal((await post(pack, 'http://example.org')).status, 403)
    assert.equal((await post({ ...pack, lesson: -1 })).status, 400)
    assert.equal((await (await post(second)).json()).added, 0)
    assert.equal(
      (
        await (
          await post({
            ...second,
            words: [
              ['aux', 'to the', 'adj'],
              ['elle', 'she', 'other'],
            ],
          })
        ).json()
      ).added,
      0,
    )
    await click('Save all local packs to repository')
    await page
      .getByText(/Saved to data/)
      .nth(1)
      .waitFor()
    assert.deepEqual(
      JSON.parse(fs.readFileSync(file)).map((p) => p.lesson),
      [365, 0],
    )
    await page.evaluate(() => localStorage.removeItem(importStorage))
    await Promise.all([page.waitForEvent('load'), click('Reload course')])
    await page.waitForFunction(
      () => typeof localPacks !== 'undefined' && localPacks.length === 0 && course.imports.length === 2,
    )
    await page.getByText('Developer panel', { exact: true }).waitFor()
    await page.evaluate(() => {
      if (
        !studyKeys(0).some((k) => cards[k].fr === 'bientôtx') ||
        libraryKeys.some((k) => cards[k].fr === 'motécarté')
      )
        throw Error('review selection')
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
    await page.locator('.cultureCard .supplement').getByText('At the bakery').waitFor()
    await page.evaluate(() => {
      const note = lessonCulture(0)
      const text = document.querySelector('.cultureCard').textContent
      if (!text.includes(note.title) || text.indexOf(note.title) >= text.indexOf('At the bakery'))
        throw Error('culture append order')
      if (!workedGuide(0).includes(modules[0].clinic[0])) throw Error('original grammar missing')
    })
    // Simulate the static deployment on another host without leaving the test server.
    await page.route('http://parlons.test/**', async (route) => {
      const url = new URL(route.request().url())
      const response = await page.request.get(base + url.pathname)
      await route.fulfill({ response })
    })
    await page.addInitScript(() => {
      localStorage.parlons = JSON.stringify({
        tutorial: true,
        done: [],
        seen: {},
        log: [],
        daily: {},
        reviews: {},
      })
    })
    await page.goto('http://parlons.test/library')
    await page.getByText('Word library', { exact: true }).waitFor()
    assert.equal(await page.getByText('Developer panel', { exact: true }).count(), 0)
    const shared = JSON.parse(fs.readFileSync(require.resolve('../data/browser/imports.json')))
    assert.equal(await page.evaluate(() => course.imports.length), shared.length)
    for (const pack of shared.filter((p) => p.culture?.length)) {
      await page.evaluate((i) => {
        db.placedAt = i
        lesson(i)
      }, pack.lesson)
      await page
        .locator('.cultureCard .supplement')
        .getByText(pack.culture[0][0], { exact: true })
        .first()
        .waitFor()
      await page.evaluate((i) => {
        if (!document.querySelector('.cultureCard').textContent.includes(lessonCulture(i).title))
          throw Error('original culture missing')
      }, pack.lesson)
    }
    console.log('Local panel, file saves, validation, reload, exercises and deployed visibility passed')
  } finally {
    await browser.close()
    server.close()
    fs.unlinkSync(file)
  }
})
