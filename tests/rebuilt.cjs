const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const server = require('../scripts/serve.cjs')()
async function test() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const base = 'http://127.0.0.1:' + server.address().port
    const p = await browser.newPage()
    // Tests never spend a real API request, even if a developer has a local key.
    await p.route('**/api/verify', (route) => route.abort())
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.stack)
    })
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    p.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text())
    })
    p.setDefaultTimeout(4000)
    await p.goto(base + '/')
    await p.waitForSelector('.answers button')
    await p.locator('#nextSample').click()
    await p.goto(base + '/learn')
    await p.waitForSelector('.levelTabs')
    assert.equal(await p.locator('#tourTitle').innerText(), 'Welcome to Parlons')
    assert.equal(await p.locator('#tour .pointer').isVisible(), false)
    await p.locator('#tour .advance').click()
    await p.getByText('Next', { exact: true }).click()
    await p.getByText('Next', { exact: true }).click()
    await p.locator('.unit > .row').first().click()
    await p.locator('.branch .row').first().click()
    await p.waitForSelector('.guide')
    const titles = []
    while (await p.locator('#tour').count()) {
      titles.push(await p.locator('#tourTitle').innerText())
      await p.evaluate(() => {
        const target = document.querySelector('.tourRegion')
        if (!target) return
        const b = target.getBoundingClientRect(),
          spot = $('#tour .spot').getBoundingClientRect(),
          card = $('#tour section').getBoundingClientRect()
        if (
          b.top < 0 ||
          b.top < spot.top ||
          b.bottom > spot.bottom + 1 ||
          spot.bottom > card.top ||
          card.bottom > innerHeight + 1
        )
          throw Error('tour clipping ' + $('#tourTitle').textContent)
      })
      if (titles.length > 30) throw Error('tour loop')
      await p.locator('#tour .advance').click()
    }
    for (const title of [
      'Francophonie',
      'Expressions',
      'Lesson notes',
      'Conjugations',
      'Idioms',
      'Sentences',
      'Global deck',
      'Word of the day',
      'Idiom of the day',
      'Library · Vocabulary',
      'Library · Sentences',
      'Settings · Back up progress',
    ])
      assert(titles.includes(title), title)
    await p.evaluate(() => Parlons.flushProgress())
    await p.reload()
    await p.waitForSelector('.levelTabs')
    assert.equal(await p.locator('#tour').count(), 0)
    await p.setViewportSize({ width: 390, height: 844 })
    await p.getByText('Resume A1').click()
    await p.waitForSelector('.guide')
    console.log(await p.locator('h1').innerText())
    await p.waitForSelector('.verbList section')
    const optionalPacks = p.locator('.optionalVocabulary')
    assert.equal(await optionalPacks.locator('button').first().isVisible(), false)
    await optionalPacks.locator('summary').click()
    assert(await optionalPacks.getByRole('button', { name: /spelling and punctuation/i }).isVisible())
    assert(await p.locator('.example .cardContext').filter({ hasText: 'Greetings' }).first().isVisible())
    await optionalPacks.locator('summary').click()
    await p.locator('.lessonWords button').first().click()
    await p.waitForSelector('.session')
    await p.evaluate(() => {
      if (question().m === 3) grade(true)
      else submitAnswer(question().answers[0])
    })
    await p.evaluate(async () => {
      await Parlons.flushProgress()
      const saved = await Parlons.readProgress()
      if (Object.keys(saved.seen).length < 1 || saved.log.length !== 1 || !saved.log[0].ok)
        throw Error('progress')
      checkedProgress(JSON.stringify(saved))
    })
    async function checkLayout(container) {
      for (const width of [360, 1024, 1780]) {
        await p.setViewportSize({ width, height: 820 })
        await p.evaluate((selector) => {
          const box = (s) => document.querySelector(s).getBoundingClientRect()
          const panel = box(selector)
          const near = (a, b) => Math.abs(a - b) < 2
          const aligned =
            selector === '.guide' ? ['main h1', '.lessonActions', '.lessonActions .btn'] : ['main h1']
          for (const s of aligned) {
            if (!near(box(s).left, panel.left))
              throw Error('Column misaligned: ' + s + ' at ' + innerWidth)
          }
          if (document.documentElement.scrollWidth > innerWidth) throw Error('Overflow at ' + innerWidth)
          if (selector === '.guide') {
            const next = box('.lessonLinks button'),
              start = box('.lessonActions .btn')
            if (innerWidth > 1000 && (!near(start.top, next.top) || !near(start.height, next.height)))
              throw Error('lesson actions')
            if (!near(box('.cultureCard p').width, box('.cultureCard').width))
              throw Error('Francophonie width')
            if (!near(box('.grammarNotes > h2').top, box('.grammarNotes').top))
              throw Error('Unexpected space above Lesson notes')
            if (box('.cultureCard > h2').top - box('.grammarNotes').bottom < 24)
              throw Error('Francophonie needs room above its heading')
          }
        }, container)
      }
    }
    await p.goto(base + '/library/global')
    await p.waitForSelector('.entry')
    await checkLayout('.deckList')
    await p.goto(base + '/lessons/0')
    await p.waitForSelector('.guide')
    await checkLayout('.guide')
    assert.equal(await p.locator('.lessonSentences').count(), 0)
    const figure = p.locator('.grammarNotes .lessonFigure img')
    await figure.scrollIntoViewIfNeeded()
    await p.waitForFunction(() => $('.grammarNotes .lessonFigure img')?.naturalWidth > 0)
    assert.match(await figure.getAttribute('alt'), /Ça va/)
    assert.equal(await p.getByRole('button', { name: 'Listen to Je ne fais pas la bise' }).count(), 1)
    const tablePage = await browser.newPage({ viewport: { width: 360, height: 820 } })
    await tablePage.goto(base + '/learn')
    await tablePage.waitForSelector('.levelTabs')
    await tablePage.getByText('Skip tutorial').click()
    await tablePage.evaluate(async () => {
      await loadCoursePart('level-1')
      Parlons.showLesson(300)
    })
    const cafeMenu = tablePage.locator('.cultureCard table')
    await cafeMenu.waitFor()
    assert.equal(await cafeMenu.locator('thead th').count(), 2)
    assert.match(await cafeMenu.locator('tbody').innerText(), /Allongé/)
    assert.equal(await tablePage.locator('.cultureCard a[href*="youtube.com"]').count(), 1)
    await tablePage.evaluate(() => Parlons.showLesson(200))
    const notes = tablePage.locator('.grammarNotes')
    const preference = notes.locator('> .lessonExample').first()
    assert.equal(
      await preference
        .getByRole('button', { name: 'Listen to J’aime le thé. J’aime aussi préparer le dîner.' })
        .count(),
      1,
    )
    assert.equal(
      await preference.locator('figcaption').innerText(),
      'I like tea. I also like making dinner.',
    )
    const model = notes.locator('.lessonCheck')
    assert.equal(await model.locator('figcaption').isVisible(), false)
    await model.getByText('Show model answer').click()
    await model.locator('figcaption').waitFor()
    assert.match(await model.locator('figcaption').innerText(), /^Me neither/)
    await tablePage.evaluate(() => Parlons.showLesson(102))
    const verbParadigm = notes.locator('table').first()
    assert.equal(await verbParadigm.locator('tbody tr').count(), 6)
    assert.match(await verbParadigm.innerText(), /nous parlons/)
    await tablePage.close()
    await p.waitForSelector('.verbList table tr')
    assert.equal(await p.locator('.activityPanel h2').textContent(), 'Lesson activities')
    assert.equal(await p.locator('.lessonPart h3').textContent(), 'Other activities')
    assert.equal(await p.locator('.lessonWords [data-tour]:not([data-tour="word"])').count(), 0)
    assert.equal(
      await p
        .locator('.verbList th')
        .first()
        .evaluate((th) => getComputedStyle(th).textAlign),
      'right',
    )
    assert(
      await p
        .locator('.verbList tr')
        .first()
        .evaluate((row) => {
          const baseline = (element) => {
            const marker = document.createElement('span')
            marker.style.display = 'inline-block'
            element.prepend(marker)
            const { top } = marker.getBoundingClientRect()
            marker.remove()
            return top
          }
          return Math.abs(baseline(row.querySelector('th')) - baseline(row.querySelector('button'))) < 1
        }),
    )
    assert(
      await p.evaluate(
        () => $('.activityPanel').getBoundingClientRect().top < $('.guide').getBoundingClientRect().top,
      ),
    )
    await p.setViewportSize({ width: 1366, height: 900 })
    assert.equal(await p.locator('.lessonActions select').count(), 0)
    assert(
      await p.evaluate(() => {
        const rows = document.querySelectorAll('.lessonWords .row')
        return rows[0].offsetTop === rows[1].offsetTop
      }),
    )
    await p.setViewportSize({ width: 390, height: 844 })
    assert.equal(await p.locator('.lessonActions select').count(), 0)
    await p.evaluate(() => {
      for (const section of document.querySelectorAll('.activityPanel section')) {
        const edges = section.getBoundingClientRect()
        const rows = new Map()
        for (const card of section.querySelectorAll('.row')) {
          const rect = card.getBoundingClientRect()
          const row = rows.get(rect.top) || []
          row.push(rect)
          rows.set(rect.top, row)
        }
        for (const row of rows.values()) {
          if (Math.abs(edges.right - row.at(-1).right) > 1)
            throw Error('Lesson activity row leaves unused space')
          if (row.some((rect) => Math.abs(rect.width - row[0].width) > 1))
            throw Error('Lesson activity row has different card widths')
        }
      }
    })
    await p.waitForSelector('.guide section.expressions')
    await p.waitForSelector('.guide .cultureCard .spokenExample')
    await p.evaluate(() => {
      if (document.documentElement.scrollWidth > innerWidth) throw Error('mobile overflow')
    })
    await p.setViewportSize({ width: 1280, height: 820 })
    for (const [url, selector] of [
      ['library/words', '.entry'],
      ['library/expressions', '.entry'],
      ['library/verbs', '#results details'],
      ['statistics', 'h1'],
      ['placement', 'h1'],
    ]) {
      await p.goto(base + '/' + url)
      await p.waitForSelector(selector)
      if (url.startsWith('library/')) {
        const kind = url.split('/')[1]
        const sort = p.getByLabel('Sort ' + kind)
        assert.equal(await sort.inputValue(), 'lesson')
        assert.equal(await sort.locator('option[value="default"]').count(), 0)
        assert.equal(await p.locator('#results .wordHeading .cefr').first().textContent(), 'A1')
      }
      if (url === 'library/words' || url === 'library/expressions') {
        const kind = url.split('/')[1]
        const control = p.getByLabel('Sort ' + kind)
        await p.setViewportSize({ width: 390, height: 844 })
        await p.locator('.courseFilters summary').click()
        const scope = (field) => p.getByLabel('Filter ' + kind + ' by ' + field, { exact: true })
        await scope('unit').selectOption('0')
        await scope('lesson').selectOption('0')
        await scope('vocabulary pack').selectOption('Greetings & Farewells 1')
        const matches = await p.evaluate((kind) => [...scopedCards(kind)], kind)
        assert(matches.length > 0)
        assert.equal(await p.locator('.libraryList .entry').count(), matches.length)
        assert.equal(await p.locator('.libraryActions button').count(), 0)
        const search = p.locator('.libraryFilters input[type=search]')
        await search.fill('bonjour')
        await p.waitForURL((url) => url.searchParams.get('q') === 'bonjour')
        const sharedLibrary = p.url()
        await p.goto(sharedLibrary)
        assert.equal(await search.inputValue(), 'bonjour')
        assert.equal(await scope('vocabulary pack').inputValue(), 'Greetings & Farewells 1')
        await search.clear()
        await p.getByText('Clear course filters', { exact: true }).click()
        await control.selectOption('french')
        await p.evaluate((kind) => {
          const isWord = kind === 'words'
          const items = isWord ? selection() : expressionIndex()
          const key = (x) => (isWord ? x : x.key)
          const initial = items.slice(0, 3)
          const first = () => document.querySelector('#results .entry .grow b').textContent
          const expected = items
            .map((x) => cards[key(x)].fr)
            .sort(new Intl.Collator('fr', { numeric: true, ignorePunctuation: true }).compare)
          if (!first().startsWith(expected[0])) throw Error('Alphabetical order')
          if (document.documentElement.scrollWidth > innerWidth) throw Error('Library overflow')
          const old = db.history
          try {
            const [a, b] = initial.map(key)
            db.history = {
              [cardId(a, 0)]: { total: 4, wrong: 4 },
              [cardId(b, 0)]: { total: 3, wrong: 0 },
              [cardId(b, 1)]: { total: 1, wrong: 1 },
            }
            for (const [order, k] of [
              ['confidence', a],
              ['-confidence', b],
            ]) {
              setLibrarySort(kind, order)
              if (!first().startsWith(cards[k].fr)) throw Error('Confidence ordering ' + order)
              if (
                order === '-confidence' &&
                !document.querySelector('#results .accuracyBars').title.includes('75%')
              )
                throw Error('Confidence aggregation')
            }
            for (const order of ['lesson', '-lesson', 'level', '-level']) {
              setLibrarySort(kind, order)
              const values = sortedLibrary(items, kind)
                .map((item) => cards[key(item)])
                .map((c) => (order.endsWith('level') ? levels.indexOf(c.level) : path.indexOf(c.module)))
                .filter((v) => v >= 0)
              if (
                values.some(
                  (v, i) => i && (order.startsWith('-') ? v > values[i - 1] : v < values[i - 1]),
                )
              )
                throw Error('Library order ' + order)
            }
            {
              const rect = (selector) => document.querySelector(selector).getBoundingClientRect()
              const tag = rect('.libraryMeta .cefr'),
                bars = rect('.libraryMeta .accuracyBars')
              const lesson = rect('.libraryEntry .librarySource'),
                action = document.querySelector('.libraryEntry .libraryAction')?.getBoundingClientRect()
              if (
                Math.abs(tag.y + tag.height / 2 - bars.y - bars.height / 2) > 1 ||
                (action && action.top < lesson.bottom + 7)
              )
                throw Error('Mobile phrase layout')
            }
            if (initial.some((x, i) => x !== items[i])) throw Error('Changed original indices')
          } finally {
            db.history = old
            setLibrarySort(kind, 'lesson')
          }
        }, kind)
        await p.locator('#results > button:last-child').scrollIntoViewIfNeeded()
        await p.waitForFunction(() => document.querySelectorAll('.libraryList .entry').length >= 100)
        await p.evaluate((kind) => {
          const keys = kind === 'words' ? selection() : expressionIndex().map((e) => e.key)
          window.savedHistory = db.history
          db.history = {
            [cardId(keys[0], 0)]: { total: 5, wrong: 0 },
            [cardId(keys[90], 0)]: { total: 5, wrong: 3 },
            [cardId(keys[91], 0)]: { total: 5, wrong: 5 },
            [cardId(keys[92], 0)]: { total: 5, wrong: 2 },
          }
        }, kind)
        const filter = p.getByLabel('Filter ' + kind + ' by confidence')
        await filter.selectOption({ label: 'Known' })
        assert.equal(await p.locator('.libraryList .entry').count(), 2)
        await filter.selectOption({ label: 'Strong' })
        assert.equal(await p.locator('.libraryList .entry').count(), 1)
        await filter.selectOption({ label: 'Unknown' })
        const unknown = p.locator('.accuracyBars').first()
        assert.equal(await unknown.getAttribute('data-confidence'), 'unknown')
        assert.equal(await unknown.textContent(), '')
        assert.equal(await unknown.locator('i').count(), 3)
        await filter.selectOption({ label: 'Weak' })
        assert.equal(await p.locator('.libraryList .entry').count(), 1)
        await p.evaluate(() => {
          db.history = window.savedHistory
        })
        assert.equal(await filter.inputValue(), 'weak')
        await filter.selectOption('all')
        await control.selectOption('-french')
        await p.setViewportSize({ width: 1280, height: 820 })
      }
      if (url === 'library/words') {
        await p.locator('[aria-label="Word level"]').selectOption('A2')
        await p.locator('#results > button:last-child').scrollIntoViewIfNeeded()
        await p.waitForFunction(() => document.querySelectorAll('.entry').length >= 100)
        assert(
          await p.evaluate(
            () => pool(-2).length > 100 && pool(-2).every((k) => cards[k].level === 'A2'),
          ),
        )
        await p.locator('#results .accuracyBars').first().waitFor()
      }
      if (url === 'library/expressions') await p.locator('.entry .accuracyBars').first().waitFor()
      if (url === 'statistics') {
        await p.evaluate(() => {
          window.savedStatsDb = db
          db = {
            ...db,
            log: [0, 8].map((age) => ({
              day: day() - age,
              ok: age === 0,
              ms: 500,
              area: 'Read it',
              lesson: 0,
            })),
          }
          stats()
        })
        const metrics = p.locator('.metricGrid b')
        await p.waitForFunction(() => document.querySelector('.metricGrid b')?.textContent === '2')
        assert.equal(await metrics.nth(1).textContent(), '50%')
        await p.getByRole('button', { name: '7 days', exact: true }).click()
        await p.waitForSelector('.columns button:nth-child(7):last-child')
        assert.equal(await metrics.nth(1).textContent(), '100%')
        await p.getByRole('button', { name: '90 days', exact: true }).click()
        await p.waitForSelector('.columns button:nth-child(13):last-child')
        await p.evaluate(() => {
          db = window.savedStatsDb
        })
      }
      console.log(url)
    }
    await p.evaluate(async () => {
      if (coursePartReady('verbs') || coursePartReady('phrases'))
        throw Error('Placement opening loaded practice data')
      await Promise.all(['verbs', 'phrases'].map(loadCoursePart))
      const saved = db,
        oldLevel = level
      try {
        for (let band = 0; band < 6; band++) {
          db = { ...saved, done: [], placedAt: bands()[band][0] }
          level = (band + 1) % 6
          const a = dailyPicks(20555)
          db = { ...db, seen: { [a.k]: true }, history: {} }
          level = band
          const b = dailyPicks(20555),
            c = dailyPicks(20556)
          if (
            activeLevel() !== band ||
            !a.k ||
            a.id == null ||
            wordBand(a.k) > band ||
            course.idiomBands[a.id] > band ||
            a.k !== b.k ||
            a.id !== b.id ||
            a.k === c.k ||
            a.id === c.id
          )
            throw Error('daily picks ' + band)
        }
        if (dailyPicks().day !== Math.floor(Date.now() / 86400000)) throw Error('UTC rotation')
      } finally {
        db = saved
        level = oldLevel
      }
      beginTest()
      if (testItems.length !== 60) throw Error('placement')
      $('.session .answerChoice').click()
      if (assessment.index !== 1) throw Error('Placement choice did not advance')
      ;[...document.querySelectorAll('.session button')]
        .find((button) => button.textContent === 'Not sure')
        .click()
      if (assessment.index !== 2 || !$('#answer')) throw Error('Placement typing screen')
      for (const i of path) {
        for (const a of activities(i)) {
          if (!buildSession([a], null, 1).length) throw Error(i + ': ' + a.id)
        }
      }
      for (const l of levels.keys()) if (examItems(l).length !== 20) throw Error('exam')
    })
    await p.evaluate(async () => {
      await Promise.all(levels.map((_, index) => loadCoursePart('level-' + (index + 1))))
      for (const i of path) {
        db.done.push(i)
        Parlons.showLesson(i)
        if (!document.querySelector('.guide')) throw Error('missing ' + i)
      }
      for (let i = 0; i < 6; i++) {
        level = i
        Parlons.showHome()
      }
      for (let l = 0; l < 6; l++) {
        if (placementRound(l).length !== 10) throw Error('placement band')
      }
      dailyRun()
      idiom(0)
      conjugate(-1)
    })
    await p.locator('#results details summary').first().click()
    await p.locator('#results .verbConfidenceForm .accuracyBars').first().waitFor()
    assert.equal(await p.getByRole('button', { name: /Practise/ }).count(), 0)
    const ending = p.getByLabel('Verb ending')
    assert.equal(await ending.locator('option[value="-oir"]').count(), 0)
    await ending.selectOption('-ir')
    assert(await p.evaluate(() => verbSelection().some(({ verb }) => verb.endsWith('oir'))))
    await p.getByLabel('Tense', { exact: true }).selectOption('imparfait')
    await p.getByLabel('Verb level').selectOption('A1')
    await p.getByLabel('Sort verbs').selectOption('-french')
    await p.getByRole('searchbox', { name: 'Find a verb' }).fill('voir')
    await p.waitForURL((url) => url.searchParams.get('q') === 'voir')
    await p.goto(p.url())
    assert.equal(await p.getByRole('searchbox', { name: 'Find a verb' }).inputValue(), 'voir')
    assert.equal(await p.getByLabel('Tense', { exact: true }).inputValue(), 'imparfait')
    assert.equal(await p.getByLabel('Verb level').inputValue(), 'A1')
    assert.equal(await p.getByLabel('Sort verbs').inputValue(), '-french')
    assert.equal(await ending.inputValue(), '-ir')
    await p.goto(base + '/practice/custom')
    assert(await p.getByRole('button', { name: 'Continue' }).isDisabled())
    await p.getByRole('checkbox', { name: 'Conjugations', exact: true }).check()
    await p.getByRole('button', { name: 'Continue' }).click()
    assert.equal(await p.getByLabel('Choose conjugations by').inputValue(), 'tables')
    assert.equal(await p.getByLabel('Verb', { exact: true }).inputValue(), 'all')
    assert.equal(await p.getByLabel('Verb', { exact: true }).locator('option[value=""]').count(), 0)
    await p.getByLabel('Verb', { exact: true }).selectOption({ label: 'être' })
    await p.getByLabel('Tense', { exact: true }).selectOption('imparfait')
    await p.getByRole('button', { name: 'Continue' }).click()
    assert.equal(await p.locator('.options input').count(), 6)
    await p.getByRole('button', { name: 'Clear question types' }).click()
    await p
      .locator('.options')
      .getByRole('checkbox', { name: /Write it/ })
      .check()
    await p.getByRole('button', { name: 'Continue' }).click()
    const sessionLength = p.getByLabel('Session length')
    assert.equal(Number(await sessionLength.inputValue()), await p.evaluate(() => limit()))
    await sessionLength.selectOption('5')
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await p.getByRole('button', { name: 'Copy link' }).click()
    await p.getByRole('button', { name: 'Link copied' }).waitFor()
    const verbShare = await p.evaluate(() => navigator.clipboard.readText())
    await p.goto(verbShare)
    await p.getByRole('heading', { name: 'Review session' }).waitFor()
    await p.getByText('être · imparfait', { exact: true }).waitFor()
    assert.equal(await p.getByLabel('Session length').inputValue(), '5')
    assert(await p.getByText('Write it', { exact: true }).isVisible())
    await p.getByRole('button', { name: 'Start custom lesson' }).click()
    await p.waitForSelector('#answer')
    assert(
      await p.evaluate(
        () =>
          queue.length === 5 &&
          queue.every((q) => q.m === 2 && q.form.verb === 'être' && q.form.tense === 'imparfait'),
      ),
    )
    await p.evaluate(() => back())
    await p.getByRole('button', { name: 'Back', exact: true }).click()
    await p.getByRole('button', { name: 'Clear question types' }).click()
    await p
      .locator('.options')
      .getByRole('checkbox', { name: /ConjiTable/ })
      .check()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByRole('button', { name: 'Start custom lesson' }).click()
    await p.waitForSelector('.conji')
    assert(
      await p.evaluate(
        () =>
          queue.length === 1 && question().form.verb === 'être' && question().form.tense === 'imparfait',
      ),
    )
    await p.goto(base + '/practice/custom')
    for (const area of ['Conjugations', 'Sentences'])
      await p.getByRole('checkbox', { name: area, exact: true }).check()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByLabel('Verb', { exact: true }).selectOption({ label: 'être' })
    await p.getByLabel('Tense', { exact: true }).selectOption('plus-que-parfait')
    await p.getByRole('searchbox', { name: 'Find lesson content' }).fill('Lesson 1.1')
    await p.getByRole('checkbox', { name: 'Sentences', exact: true }).check()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByLabel('Session length').selectOption('5')
    await p.getByRole('button', { name: 'Copy link' }).click()
    await p.getByRole('button', { name: 'Link copied' }).waitFor()
    await p.goto(await p.evaluate(() => navigator.clipboard.readText()))
    await p.getByRole('button', { name: 'Start custom lesson' }).click()
    await p.waitForSelector('.session')
    assert(
      await p.evaluate(
        () =>
          queue.some((q) => q.form?.tense === 'plus-que-parfait') &&
          queue.some((q) => q.item?.kind === 'sentence' && q.lesson === 0),
      ),
    )
    await p.goto(base + '/practice/settings')
    await p.getByLabel('Daily practice', { exact: true }).waitFor()
    assert.equal(
      await p.getByLabel('Daily practice', { exact: true }).locator('option[value="180"]').count(),
      1,
    )
    await p.locator('.preferences select').first().selectOption('10')
    await p.getByLabel('Show French accent keys when typing').uncheck()
    const showExamples = p.getByLabel('Show example sentences in lessons')
    assert.equal(await showExamples.isChecked(), false)
    await showExamples.check()
    await p.evaluate(() => Parlons.flushProgress())
    await p.reload()
    await p.waitForSelector('.preferences')
    await p.evaluate(() => {
      if (limit() !== 10 || db.accents !== false || db.showLessonSentences !== true)
        throw Error('settings persistence')
      checkedProgress(JSON.stringify(db))
      let requests = 0,
        cancels = 0
      const speech = window.speechSynthesis
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speak(u) {
            if (u.lang !== 'fr-FR') throw Error('language')
            requests++
          },
          cancel() {
            cancels++
          },
        },
      })
      speak('Bonjour')
      if (requests !== 1 || cancels !== 0) throw Error('delayed speech dispatch')
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: speech })
    })
    await p.goto(base + '/lessons/0')
    await p.waitForSelector('.lessonSentences .spokenExample')
    await p.goto(base + '/practice/settings')
    await p.locator('.backup summary').click()
    await p.evaluate(() => {
      window.importedWithoutReload = true
    })
    p.once('dialog', (d) => d.accept())
    const finalLesson = await p.evaluate(() => path.at(-1))
    await p.locator('input[type=file]').setInputFiles({
      name: 'progress.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({
          done: [finalLesson],
          placedAt: finalLesson,
          seen: {},
          daily: {},
          reviews: {},
          log: [],
          tutorial: true,
        }),
      ),
    })
    await p.waitForURL(base + '/learn/c2')
    assert(await p.evaluate(() => window.importedWithoutReload))
    await p.waitForFunction(() => typeof db !== 'undefined' && db.placedAt === path.at(-1))
    await p.evaluate(() => {
      if (
        !path.every(available) ||
        !levels.every((_, i) => examReady(i)) ||
        db.done.length !== 1 ||
        db.log.length
      )
        throw Error('unlock')
    })
    await p.getByText('Skip tutorial').click()
    await p.getByText('Backup loaded', { exact: false }).waitFor()
    await p.evaluate(() => Parlons.flushProgress())
    await p.evaluate(async () => {
      await Promise.all(['verbs', 'phrases'].map(loadCoursePart))
      const saved = db
      db = {
        ...db,
        history: {},
        seen: {},
        reviews: {},
        mastery: {},
        globalLimit: 5,
        reviewBudget: { day: day(), used: [] },
      }
      const last = path.at(-1)
      if (!dailyItems().every((q) => q.owner === last && !q.globalKey)) throw Error('empty fallback')
      const groups = activities(0)
      const example = (kind) => groups.find((a) => a.kind === kind).items[0]
      const targets = [
        ['word', 0],
        ['sentence', 6],
        ['idiom', 4],
        ['expression', 3],
        ['verb', 5],
      ]
      for (const [kind, m] of targets) {
        const t = example(kind)
        db.reviews[cardId(t.id, m)] = { due: Date.now() - 100, box: 0 }
      }
      const contextKey = libraryKeys.find((k) => cards[k].context && cards[k].kind === 'word')
      run([makeQuestion(cards[contextKey].module, cardItem(contextKey), 1)], 'Test', home)
      if (
        !$('.formCue').textContent.includes('Context') ||
        $('.quiz p').textContent.includes(cards[contextKey].context)
      )
        throw Error('Listening context')
      run([makeQuestion(0, example('idiom'), 2)], 'Test', home)
      if (!$('.quiz p').textContent.includes('French idiom')) throw Error('Missing idiom cue')
      db.seen = {}
      db.mastery = {}
      const plan = dailyItems().filter((q) => q.globalKey)
      if (
        plan.length !== 5 ||
        !targets.every(([kind, m]) => plan.some((q) => q.item.kind === kind && q.m === m))
      )
        throw Error('mixed review modes')
      if (plan.find((q) => q.m === 5).rows.length !== 1) throw Error('unseen forms')
      for (const entry of plan) expose(entry)
      if (globalPlan().chosen.length || dailyItems().some((q) => q.owner !== last || q.globalKey))
        throw Error('limit fallback')
      checkedProgress(JSON.stringify(db))
      const prior = db
      db = { ...db, globalLimit: undefined, reviewBudget: undefined, dailySize: 50, reviews: {} }
      for (const k of studyKeys(0).slice(0, 45))
        db.reviews[cardId(k, 0)] = { due: Date.now() - 2000, box: 1 }
      const mix = dailyItems()
      if (
        mix.length !== 50 ||
        mix.filter((q) => q.globalKey).length !== 33 ||
        mix.filter((q) => q.owner === last).length !== 17
      )
        throw Error('daily mix')
      db = prior
      db.reviewBudget.day--
      if (globalPlan(true).chosen.length !== 5) throw Error('daily reset')
      for (const r of Object.values(db.reviews)) r.due = Date.now() + reviewDay
      if (dailyItems().some((q) => q.globalKey || q.owner !== last))
        throw Error('future review fallback')
      if (globalPlan().chosen.length !== 5) throw Error('manual deck')
      db = saved
      await Parlons.saveProgress(db, true)
      run([makeQuestion(0, example('verb'), 2)], 'Verbs', home)
      if (
        document.querySelectorAll('.formCue dd').length !== 2 ||
        $('.formCue').textContent.includes('Infinitive') ||
        !document.querySelector('.quiz p').textContent.startsWith('Write the full French form')
      )
        throw Error('form cue')
    })
    await p.goto(base + '/practice/custom')
    await p.waitForSelector('.builder')
    for (const width of [360, 1280]) {
      await p.setViewportSize({ width, height: 820 })
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      assert.equal(
        await p
          .locator('.activityChoices label')
          .first()
          .evaluate((label) => getComputedStyle(label).textAlign),
        'left',
      )
    }
    assert.equal(await p.locator('.activityChoices input:checked').count(), 0)
    for (const area of ['Vocabulary', 'Conjugations', 'Idioms', 'Sentences', 'Expressions'])
      await p.getByRole('checkbox', { name: area, exact: true }).check()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByLabel('Choose conjugations by').selectOption('lessons')
    const locked = p.getByRole('checkbox', { name: 'Include locked lessons' })
    assert.equal(await locked.isChecked(), false)
    assert.equal(await p.locator('.packPicker input:checked').count(), 0)
    assert.equal(await p.locator('.packPicker [aria-expanded="true"]').count(), 0)
    assert(await p.getByRole('button', { name: 'Continue' }).isDisabled())
    await locked.check()
    assert.equal(await p.locator('.packPicker > li').count(), 6)
    await locked.uncheck()
    const search = p.getByRole('searchbox', { name: 'Find lesson content' })
    await search.fill('Lesson 1.1')
    const lessonCheckbox = p.getByRole('checkbox', { name: /Lesson 1\.1 ·/ })
    await lessonCheckbox.check()
    await lessonCheckbox.uncheck()
    assert.equal(await p.locator('.lessonChoices input:checked').count(), 0)
    await lessonCheckbox.check()
    const firstLesson = p
      .locator('.packPicker .contentBranch')
      .filter({ has: p.getByRole('checkbox', { name: 'Conjugations', exact: true }) })
    assert((await firstLesson.count()) > 0)
    await search.clear()
    await p.getByRole('button', { name: 'Back', exact: true }).click()
    const conjugations = p.getByRole('checkbox', { name: 'Conjugations', exact: true })
    await conjugations.uncheck()
    await p.getByRole('button', { name: 'Continue' }).click()
    assert.equal(
      await p.locator('.lessonChoices').getByRole('checkbox', { name: 'Conjugations' }).count(),
      0,
    )
    await p.getByRole('button', { name: 'Continue' }).click()
    assert.equal(
      await p
        .locator('.options')
        .getByRole('checkbox', { name: /ConjiTable/ })
        .count(),
      0,
    )
    await p.getByRole('button', { name: 'Back', exact: true }).click()
    await p.getByRole('button', { name: 'Back', exact: true }).click()
    await conjugations.check()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByRole('button', { name: 'Clear question types' }).click()
    await p
      .locator('.options')
      .getByRole('checkbox', { name: /ConjiTable/ })
      .check()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.getByRole('button', { name: 'Copy link' }).click()
    await p.getByRole('button', { name: 'Link copied' }).waitFor()
    const courseShare = await p.evaluate(() => navigator.clipboard.readText())
    await p.goto(courseShare)
    await p.getByRole('heading', { name: 'Review session' }).waitFor()
    assert(await p.getByText('ConjiTable', { exact: true }).isVisible())
    await p.getByRole('button', { name: 'Start custom lesson' }).click()
    await p.waitForSelector('.conji')
    await p.setViewportSize({ width: 360, height: 800 })
    await p.evaluate(() => {
      for (const th of document.querySelectorAll('.conji thead th')) {
        const range = document.createRange()
        range.selectNodeContents(th)
        if (range.getClientRects().length !== 1 || th.scrollWidth > th.clientWidth)
          throw Error('Table heading: ' + th.textContent)
      }
      if (document.documentElement.scrollWidth > innerWidth) throw Error('Table overflow')
    })
    const formCount = await p.evaluate(() => question().rows.length)
    for (const column of ['fr', 'en']) {
      assert.equal(await p.locator('.conji input:enabled').count(), formCount)
      const values = await p.evaluate(
        (col) => question().rows.map((f) => (col === 'fr' ? f.answer : englishForm(f).answers[0])),
        column,
      )
      for (const [i, v] of values.entries()) {
        assert.equal(await p.evaluate(() => document.activeElement.id), column + i)
        await p.keyboard.insertText(column === 'en' && i === 0 ? 'wrong' : v)
        await p.keyboard.press(i === formCount - 1 ? 'Enter' : 'Tab')
      }
      if (column === 'fr') assert.equal(await p.evaluate(() => db.log.length), 0)
    }
    await p.evaluate(async () => {
      const total = question().rows.length * 2
      if (db.log.length !== total || score !== total - 1 || db.log.filter((x) => !x.ok).length !== 1)
        throw Error('table points')
      const first = question().rows[0]
      if (!db.history[cardId(first.id, '5:fr')] || db.history[cardId(first.id, '5:en')].wrong !== 1)
        throw Error('table subject confidence')
      checkedProgress(JSON.stringify(db))
      if (
        !tableAnswers(
          { person: 'il', verb: 'être', answers: ['est', 'il est'], fr: 'il est', tense: 'présent' },
          true,
        ).includes('elle est')
      )
        throw Error('elle')
      if (
        !tableAnswers(
          {
            person: 'ils',
            verb: 'être',
            answers: ['sont', 'ils sont'],
            fr: 'ils sont',
            tense: 'présent',
          },
          true,
        ).includes('elles sont')
      )
        throw Error('elles')
      if (!rules.verb.required.includes(3)) throw Error('Say it required')
      if (
        $('.conji input[type=checkbox]') ||
        $('.conji th[scope=row]:nth-child(1)') == null ||
        !$('.conji table').textContent.includes('il / elle / on')
      )
        throw Error('pronouns')
      const groups = activities(0)
      for (const m of [4, 6]) {
        const items = buildSession(groups, [m], 1)
        run(items, 'Check', home)
        const q = question()
        if (m === 4) {
          if (q.choices.length !== 4) throw Error('choices')
          submitAnswer(q.answers[0])
        } else {
          for (const word of q.fr.split(/\s+/)) {
            Array.from(document.querySelectorAll('.unusedTile'))
              .find((b) => b.textContent === word)
              .click()
            await Promise.resolve()
          }
          $('#tiles .btn').click()
        }
        if (score !== 1) throw Error('mode ' + m)
      }
      const a = groups[0],
        item = a.items[0],
        q = makeQuestion(0, item, 0)
      run([q], 'Check', home)
      grade(false, false)
      grade(true)
      if (marksFor(0, item, 0)) throw Error('correction credit')
      const sample = {
        fr: "C'est facile.",
        prompt: "C'est facile.",
        answers: ["It's easy."],
        phrase: true,
        m: 0,
        area: 'Phrases',
        id: 'feedback-example',
      }
      run([sample], 'Check', home)
      $('#answer').value = 'This is easy.'
      submitAnswer($('#answer').value)
      if (
        score !== 1 ||
        !$('#response').textContent.includes('This is easy.') ||
        !$('#english').textContent.includes("It's easy.")
      )
        throw Error('Alternative translation feedback')
      run(
        [
          {
            phrase: true,
            area: 'Phrases',
            id: 'diff-example',
            fr: 'Le chat dort.',
            answers: ['Le chat dort.'],
            m: 2,
            prompt: 'The cat sleeps.',
          },
        ],
        'Check',
        home,
      )
      $('#answer').value = 'La chat dort!'
      submitAnswer($('#answer').value)
      const lines = document.querySelectorAll('#response .spelling > span')
      if (
        lines.length !== 2 ||
        !lines[0].textContent.endsWith('Le chat dort.') ||
        !lines[1].textContent.endsWith('La chat dort!') ||
        lines[0].querySelectorAll('ins').length !== 2 ||
        lines[1].querySelectorAll('del').length !== 2
      )
        throw Error('Separate corrections ' + $('#feedback').innerHTML.slice(0, 650))
      const pending = db.log.length
      if (!$('#acceptTranslation')) throw Error('No self assessment')
      $('#acceptTranslation').click()
      if (score !== 1 || db.log.length !== pending + 1 || !db.log.at(-1).ok)
        throw Error('Incorrect review score')
      const before = db.log.length
      run(
        [{ fr: 'bonjour', answers: ['bonjour'], m: 1, area: 'Hear it', id: 'single-attempt' }],
        'Check',
        home,
      )
      $('#answer').value = 'bonjor'
      submitAnswer('bonjor')
      if (!$('#response ins') || $('#response ins').textContent !== 'u') throw Error('spelling feedback')
      if (!$('#controls').hidden || !$('#next')) throw Error('Spelling retry offered')
      submitAnswer('bonjour')
      if (db.log.length !== before + 1 || db.log.at(-1).ok || score)
        throw Error('Second submission counted')
      credit(q, true)
      credit(q, true)
      if (passes(0, item, 0)) throw Error('minimum')
      if (result(0, { ...a, items: [item], total: 1 }).ratio !== 0)
        throw Error('Partial work counted as mastery')
      credit(q, false)
      if (!passes(0, item, 0)) throw Error('threshold')
      for (let n = 0; n < 20; n++) credit(q, false)
      if (marksFor(0, item, 0) !== '0'.repeat(20)) throw Error('rolling')
      for (const [fr, en, answer, m, ok] of [
        ["Moi, c'est Liam.", "Hi, I'm Liam.", 'I am Liam', 0, true],
        ["Moi, c'est Liam.", "Hi, I'm Liam.", 'I am Louise', 0, false],
        ['Ça va bien ?', 'Are you doing well?', 'Are you OK?', 0, true],
        ['Où vas-tu ?', 'Where are you going?', 'Où est-ce que tu vas ?', 2, true],
        ['Demain, je pars.', 'I leave tomorrow.', 'Tomorrow I leave', 0, true],
        ['Demain, je pars.', 'I leave tomorrow.', 'Yesterday I leave', 0, false],
        [
          'Pouvez-vous répéter, s’il vous plaît ?',
          'Can you repeat please?',
          'Could you please repeat?',
          0,
          true,
        ],
        ['Ça va bien ?', 'Are you doing well?', 'Are you not OK?', 0, false],
        ['Ça va bien ?', 'Are you doing well?', 'Comment ça va ?', 2, true],
        ['Ça va bien ?', 'Are you doing well?', 'Comment ça va ?', 1, false],
        ['Salut, ça va ?', 'Hi, how are you?', 'Ça va ?', 2, true],
      ])
        if (evaluateAnswer({ phrase: true, fr, m, answers: [m === 0 ? en : fr] }, answer).ok !== ok)
          throw Error('translation: ' + answer)
      const prompt = { phrase: true, m: 2, fr: 'Tu viens demain ?', answers: ['Tu viens demain ?'] }
      for (const value of ['Viens-tu demain ?', 'Est-ce que tu viens demain ?'])
        if (!evaluateAnswer(prompt, value).ok) throw Error('alternative')
      if (
        evaluateAnswer({ ...prompt, m: 1 }, 'Viens-tu demain ?').ok ||
        evaluateAnswer(prompt, 'Tu ne viens pas demain ?').ok
      )
        throw Error('meaning')
      const nouns = path
        .flatMap(activities)
        .find((a) => a.kind === 'word' && a.items.filter((t) => cards[t.k].gender).length >= 6)
      const six = { ...nouns, items: nouns.items.filter((t) => cards[t.k].gender).slice(0, 6), total: 6 }
      const mixed = buildSession([six], null, 30)
      if (mixed.length !== 30 || new Set(mixed.map((q) => q.id)).size !== 30)
        throw Error('mode capacity')
      if (buildSession([six], [7], 30).length !== 6 || rules.word.required.includes(7))
        throw Error('gender')
      for (const reverse of [true, false]) {
        const model = makeQuestion(nouns.i, six.items[0], 4)
        run([{ ...model, reverse }], 'Choice', home)
        const c = question()
        if (
          c.answers[0] !== (reverse ? c.fr : cards[c.k].en[0]) ||
          c.choices.filter((v) => evaluateAnswer(c, v).ok).length !== 1
        )
          throw Error('choice direction ' + JSON.stringify(c))
      }
      for (const [v, a] of [
        ["I'm travelling", 'I am traveling'],
        ['colour', 'color'],
        ['grey', 'gray'],
      ]) {
        if (!evaluateAnswer({ m: 0, answers: [a] }, v).ok) throw Error('English ' + v)
      }
      if (
        evaluateAnswer({ ...prompt, target: 'inversion' }, 'Tu viens demain ?').verdict !==
        'missed target'
      )
        throw Error('target')
      if (evaluateAnswer({ ...prompt, target: 'inversion' }, 'Viens tu demain ?').ok)
        throw Error('inversion punctuation')
      if (evaluateAnswer({ m: 1, answers: ['où'] }, 'ou').ok) throw Error('accents')
      const original = db
      db = { done: [], mastery: {}, log: [], reviews: {}, history: {}, seen: {} }
      const core = requiredActivities(0)
      const optional = groups.find((g) => g.optional)
      const optionalKeys = new Set(optional.items.map((item) => item.k))
      if (studyKeys(0).some((k) => optionalKeys.has(k))) throw Error('optional cards in core deck')
      if (!buildSession([optional], [1], 1).some((q) => optionalKeys.has(q.k)))
        throw Error('cannot practise an optional pack')
      const cue = makeQuestion(0, cardItem('s0'), 1)
      if (
        cue.context ||
        !questionCues(cue).some(([label, value]) => label === 'Context' && value === 'Greetings')
      )
        throw Error('descriptive context cue')
      const last = core.find((g) => g.kind === 'word' && g.items.length >= 5).items.at(-1)
      for (const g of core)
        for (const entry of g.items.filter((t) => t.id !== last.id))
          for (const mode of rules[entry.kind].required) {
            for (let attempt = 0; attempt < 3; attempt++)
              credit({ owner: 0, item: entry, m: mode }, true)
          }
      if (finished(0)) throw Error('unseen vocabulary')
      expose({ owner: 0, item: last })
      if (!finished(0) || !available(path[1]) || available(path[2])) throw Error('unlock progression')
      if (result(0, optional).seen) throw Error('optional credit required for unlock')
      if (activityRatio(0) >= 1) throw Error('Unlock should not imply 100% mastery')
      db = original
      for (const i of path)
        for (const f of verbTasks(i)) {
          const en = englishForm(f)
          if (!en.label || !en.answers[0] || en.answers[0].includes('undefined'))
            throw Error('English cue ' + f.id)
        }
    })
    for (const key of ['Space', 'Enter']) {
      await p.evaluate(() => {
        const verb = activities(0).find((a) => a.kind === 'verb').items[0]
        const ask = (m) => makeQuestion(0, verb, m)
        const cueLabels = (q) =>
          questionCues(q)
            .filter(([, value]) => value)
            .map(([label]) => label)
        if (
          cueLabels(ask(3)).length ||
          cueLabels(ask(1)).includes('Tense / mood') ||
          cueLabels(ask(0)).includes('Pronoun')
        )
          throw Error('Unexpected conjugation hints')
        run([ask(3)], 'Say it', home)
      })
      await p.keyboard.press(key)
      await p.waitForSelector('.speechRatings')
      await p.getByRole('button', { name: 'Got it' }).focus()
      await p.keyboard.press(key)
      assert(await p.locator('#english').textContent())
      await p.locator('#next').click()
      assert.equal(await p.locator('.quiz h1').innerText(), '1 / 1')
    }
    await p.evaluate(() => {
      const getUserMedia = navigator.mediaDevices.getUserMedia
      const queryPermission = navigator.permissions.query
      navigator.permissions.query = async () => null
      const enumerateDevices = navigator.mediaDevices.enumerateDevices
      navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'audioinput' }]
      const Recorder = window.MediaRecorder
      const play = HTMLMediaElement.prototype.play
      navigator.mediaDevices.getUserMedia = async () => ({
        getTracks: () => [{ stop: () => {} }],
      })
      window.MediaRecorder = class {
        constructor(stream) {
          this.stream = stream
          this.mimeType = 'audio/wav'
        }
        start() {
          this.state = 'recording'
        }
        stop() {
          this.state = 'inactive'
          const header = [
            82, 73, 70, 70, 38, 0, 0, 0, 87, 65, 86, 69, 102, 109, 116, 32, 16, 0, 0, 0, 1, 0, 1, 0, 64,
            31, 0, 0, 128, 62, 0, 0, 2, 0, 16, 0, 100, 97, 116, 97, 2, 0, 0, 0, 0, 0,
          ]
          this.ondataavailable?.({ data: new Blob([new Uint8Array(header)], { type: 'audio/wav' }) })
          this.onstop?.()
        }
      }
      HTMLMediaElement.prototype.play = async () => {}
      window.restoreRecording = () => {
        navigator.mediaDevices.getUserMedia = getUserMedia
        navigator.mediaDevices.enumerateDevices = enumerateDevices
        navigator.permissions.query = queryPermission
        window.MediaRecorder = Recorder
        HTMLMediaElement.prototype.play = play
      }
      const item = activities(0).find((a) => a.kind === 'verb').items[0]
      run([makeQuestion(0, item, 3)], 'Record', home)
    })
    await p.getByRole('button', { name: 'Record', exact: true }).click()
    await p.getByRole('button', { name: 'Stop recording' }).click()
    await p.waitForSelector('#listen audio')
    await p.getByRole('button', { name: 'Got it' }).click()
    await p.locator('#next').click()
    assert.equal(await p.locator('.quiz h1').innerText(), '1 / 1')
    await p.evaluate(() => window.restoreRecording())
    await p.evaluate(() => {
      const item = path.flatMap(activities).find((a) => a.kind === 'sentence').items[0]
      run(
        Array.from({ length: 5 }, () => makeQuestion(0, item, 0)),
        'Score',
        home,
      )
      for (let i = 0; i < 5; i++) {
        submitAnswer(i === 4 ? 'wrong unrelated translation' : question().answers[0])
        $('#next').click()
      }
      if ($('.quiz h1').textContent !== '4 / 5') throw Error('Dropped incorrect translation')
      const retry = () =>
        [...document.querySelectorAll('.quiz button')].find(
          (button) => button.textContent.trim() === 'Practice missed questions',
        )
      retry().click()
      if (queue.length !== 1) throw Error('Retry should contain only the missed question')
      submitAnswer('wrong unrelated translation')
      $('#next').click()
      retry().click()
      submitAnswer(question().answers[0])
      $('#next').click()
      if (retry() || !$('.quiz').textContent.includes('All missed questions answered correctly'))
        throw Error('Missed-question retry did not finish')

      run([{ k: 'v430', m: 2 }], 'Greetings', home)
      if (!$('.formCue').textContent.includes('phone') || !evaluateAnswer(question(), 'bonjour').ok)
        throw Error('Missing greeting context or accepted greeting')
      run([{ k: 'v20', m: 2 }], 'Vocabulary', home)
      if ($('.quiz h1').textContent !== 'to be' || $('.wordType').textContent !== 'verb')
        throw Error('Verb infinitive vocabulary prompt')
      run([{ k: 'v0', m: 1 }], 'Listening', home)
      if ($('.listeningActions').children.length !== 2 || $('#english'))
        throw Error('Listening controls or answer leakage')
      submitAnswer('bonjour')
      if ($('#english').textContent !== 'hello' || !$('.answerPair [lang="fr"]'))
        throw Error('Missing bilingual listening feedback')
    })
    for (const key of [1, 2, 3, 4]) {
      await p.evaluate((n) => {
        const card = activities(0)[0].items[0]
        run([makeQuestion(0, card, 4)], 'Keyboard', home)
        const q = question()
        window.expected = q.choices[n - 1] === q.answers[0]
      }, key)
      await p.keyboard.press(String(key))
      await p.waitForSelector('#next')
      assert(await p.evaluate(() => !!score === window.expected && document.activeElement.id === 'next'))
    }
    await p.goto(base + '/statistics')
    await p.waitForSelector('.lessonConfidence')
    await p.evaluate(async () => {
      await loadCoursePart('verbs')
      const old = db
      const make = (lesson, area, values) =>
        values.map((ok) => ({ lesson, area, kind: 'word', ok, day: day(), ms: 1000 }))
      const form = verbTasks(0)[0]
      const imperfect = conjugated({ ...form, tense: 'imparfait', persons: [form.person] })[0]
      db = {
        ...old,
        done: [],
        exams: {},
        dailySize: 50,
        placedAt: undefined,
        log: [
          ...make(path[0], 'Read it', [false, false]),
          ...make(path[1], 'Hear it', [true, false]),
          ...make(path[2], 'Write it', [true, true]),
        ],
        history: {
          [cardId(form.id, '5:fr')]: { total: 1, wrong: 0, last: Date.now() },
          [cardId(imperfect.id, 2)]: { total: 3, wrong: 3, last: Date.now() },
        },
      }
      window.restoreStats = () => {
        db = old
      }
      Parlons.showStatistics()
    })
    assert.equal(await p.locator('.confidenceBand').count(), 6)
    assert.equal(await p.locator('.lessonSquares button').count(), await p.evaluate(() => path.length))
    await p.locator('.lessonSquares button').first().click()
    assert.equal(await p.locator('.confidenceAreas dt').count(), 5)
    assert.equal(await p.locator('.finishEstimates [data-scope]').count(), 4)
    const estimate = p.locator('.finishEstimates [data-scope="course"] strong')
    const calendarEstimate = p.locator('.finishEstimates [data-scope="course"] small')
    const studyTime = await estimate.textContent()
    const slow = await calendarEstimate.textContent()
    assert.match(studyTime, /^About .* hours/)
    await p.evaluate(() => {
      db.dailySize = 120
      Parlons.showStatistics()
    })
    assert.equal(await estimate.textContent(), studyTime)
    assert.notEqual(await calendarEstimate.textContent(), slow)
    await p.evaluate(() => {
      db.done = path.slice(0, 40)
      db.completedOn = Object.fromEntries(db.done.map((id, i) => [id, day() - (39 - i) * 3]))
      Parlons.showStatistics()
    })
    assert.notEqual(await estimate.textContent(), studyTime)
    await p.evaluate(() => {
      db.placedAt = path.at(-1)
      db.log.push({ day: day() - 400, area: 'Read it', ok: true, ms: 1000 })
      Parlons.showStatistics()
    })
    assert.equal(await estimate.textContent(), 'About 9 hours 3 minutes')
    assert.match(await calendarEstimate.textContent(), /20 min\/day.*28 days/)
    assert.equal(
      await p.locator('.finishEstimates [data-scope="lesson"] strong').textContent(),
      'About 9 hours',
    )
    for (const label of ['6 months', '1 year']) {
      await p.getByRole('button', { name: label, exact: true }).click()
      assert.equal(await p.locator('.metricGrid article').first().locator('b').textContent(), '6')
    }
    await p.getByRole('button', { name: 'All time', exact: true }).click()
    assert.equal(await p.locator('.metricGrid article').first().locator('b').textContent(), '7')

    assert.deepEqual(
      await p
        .locator('.lessonSquares button')
        .evaluateAll((buttons) => buttons.slice(0, 4).map((button) => button.dataset.confidence)),
      ['unknown', 'unknown', 'unknown', 'unknown'],
    )
    assert.deepEqual(await p.locator('.skillBar span').allTextContents(), [
      'Read it',
      'Hear it',
      'Write it',
    ])
    const tense = p.getByLabel('Conjugation confidence tense')
    assert.equal(await p.locator('.conjugationStats li').count(), 2)
    await tense.selectOption('imparfait')
    assert.match(
      await p.locator('.conjugationConfidenceRow').textContent(),
      /imparfait.*je \+ .* = .*0\/3.*0%/,
    )
    await p.getByLabel('Conjugation confidence pronoun').selectOption('je')
    assert.equal(
      await p.locator('.conjugationStats li .accuracyBars').getAttribute('data-confidence'),
      'weak',
    )
    await p.evaluate(() => {
      const recent = confidenceFromHistory([
        { total: 12, wrong: 12, recent: Array.from({ length: 10 }, (_, i) => [i, false]) },
        { total: 7, wrong: 0, recent: Array.from({ length: 7 }, (_, i) => [10 + i, true]) },
      ])
      if (
        recent.right !== 7 ||
        recent.total !== 10 ||
        recent.level !== 'known' ||
        confidenceScore(4, 10).level !== 'known' ||
        confidenceScore(8, 10).level !== 'strong'
      )
        throw Error('Confidence window or boundary')
      db.log.push({ day: day(), lesson: 0, kind: 'idiom', area: 'Read it', ok: true, ms: 1000 })
      Parlons.showStatistics()
    })
    await p.locator('.lessonSquares button').first().click()
    const idiom = p
      .locator('.confidenceAreas > div')
      .filter({ has: p.getByText('Idioms', { exact: true }) })
    assert.equal(await idiom.locator('small').textContent(), 'Unknown · 1/3 recent answers')
    await p.evaluate(() => {
      for (const ok of [...Array(5).fill(false), ...Array(10).fill(true)])
        db.log.push({ day: day(), lesson: 0, kind: 'idiom', area: 'Read it', ok, ms: 1000 })
      Parlons.showStatistics()
    })
    await p.locator('.lessonSquares button').first().click()
    assert.equal(await idiom.locator('small').textContent(), 'Strong · 100% correct')
    assert.equal(await idiom.getByRole('img').getAttribute('data-confidence'), 'strong')
    await p.setViewportSize({ width: 360, height: 820 })
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.evaluate(() => window.restoreStats())
    await p.goto(base + '/learn')
    const builderLink = p.getByRole('button', { name: 'Choose decks and question types' })
    assert.equal(await builderLink.evaluate((link) => getComputedStyle(link).textAlign), 'left')
    const stored = await p.evaluate(async () => {
      const record = { day: day(), lesson: 0, area: 'Read it', ok: true, ms: 4321 }
      const key = cardId(studyKeys(0)[0], 0)
      const snapshot = {
        ...db,
        log: [record],
        history: { [key]: { total: 1, wrong: 0, last: Date.now() } },
      }
      await Parlons.saveProgress(snapshot, true)
      snapshot.log.push({ ...record, ms: 4322 })
      snapshot.history[key].total++
      Parlons.changed('history', key)
      await Parlons.saveProgress(snapshot)
      return key
    })
    await p.reload()
    await p.waitForSelector('.hero')
    assert.deepEqual(
      await p.evaluate(
        (key) => ({
          times: db.log.map((entry) => entry.ms),
          total: db.history[key].total,
        }),
        stored,
      ),
      { times: [4321, 4322], total: 2 },
    )
    const manifestUrl = await p.locator('link[rel="manifest"]').getAttribute('href')
    const manifestResponse = await p.request.get(base + manifestUrl)
    assert.match(manifestResponse.headers()['content-type'], /^application\/manifest\+json/)
    const manifest = await manifestResponse.json()
    assert.equal(manifest.display, 'standalone')
    assert.equal(manifest.start_url, '/learn')
    const iconSizes = await p.evaluate(
      (icons) =>
        Promise.all(
          icons.map(async ({ src }) => {
            const image = new Image()
            image.src = src
            await image.decode()
            return [image.naturalWidth, image.naturalHeight]
          }),
        ),
      manifest.icons,
    )
    assert.deepEqual(iconSizes, [
      [192, 192],
      [512, 512],
      [512, 512],
    ])
    await p.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated')
    const protocol = await p.context().newCDPSession(p)
    const { installabilityErrors } = await protocol.send('Page.getInstallabilityErrors')
    assert.deepEqual(
      installabilityErrors.filter(({ errorId }) => errorId !== 'in-incognito'),
      [],
    )
    await protocol.detach()
    await p.context().setOffline(true)
    await p.goto(base + manifest.start_url)
    await p.waitForSelector('.levelTabs')
    await p.goto(base + '/lessons/0')
    await p.waitForSelector('.guide')
    await p.locator('.grammarNotes .lessonFigure img').scrollIntoViewIfNeeded()
    await p.waitForFunction(() => $('.grammarNotes .lessonFigure img')?.naturalWidth > 0)
    assert.match(await p.evaluate(() => course.parts['level-6']), /^course-.*\.bin$/)
    await p.goto(
      require('node:url').pathToFileURL(require('node:path').resolve('dist/app.html')).href + '#first',
    )
    await p.getByText('Skip tutorial').click()
    await p.waitForSelector('.guide')
    await p.locator('.grammarNotes .lessonFigure img').scrollIntoViewIfNeeded()
    await p.waitForFunction(() => $('.grammarNotes .lessonFigure img')?.naturalWidth > 0)
    await p.evaluate(() => {
      const q = {
        phrase: true,
        m: 2,
        fr: 'Je dois partir.',
        prompt: 'I have to leave.',
        answers: ['Je dois partir.'],
      }
      if (!evaluateAnswer(q, 'Il faut que je parte.').ok || evaluateAnswer(q, 'Il faut que je pars.').ok)
        throw Error('Offline mood')
      if (!course.language?.patterns.length) throw Error('Missing offline patterns')
    })
    await p.evaluate(async () => {
      await withPracticeContent(() => {})
      db = { ...emptyProgress(), history: {} }
      const core = requiredActivities(0)
      const last = core.find((group) => group.kind === 'word' && group.items.length >= 5).items.at(-1)
      for (const group of core)
        for (const item of group.items.filter((entry) => entry.id !== last.id))
          for (const mode of rules[item.kind].required)
            for (let attempt = 0; attempt < 3; attempt++) credit({ owner: 0, item, m: mode }, true)
      run([makeQuestion(0, last, 0)], 'Daily practice', origin(), undefined, undefined, undefined, {
        daily: true,
      })
      submitAnswer(question().answers[0])
      $('#next').click()
    })
    await p.locator('.unlockConfetti').waitFor()
    await p.getByRole('button', { name: 'Open lesson', exact: true }).click()
    await p.getByRole('heading', { name: 'Lesson notes' }).waitFor()
    await p.getByRole('heading', { name: 'Francophonie' }).waitFor()
    await p.evaluate(() => {
      db.done = [...bands()[0]]
      startExam(0)
      while (pos < queue.length) {
        submitAnswer(question().answers[0])
        $('#next').click()
      }
    })
    await p.locator('.levelConfetti').waitFor()
    assert.match(await p.locator('.unlockMessage').textContent(), /A2 unlocked/)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
    server.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
