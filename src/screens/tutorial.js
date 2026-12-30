// Preview the real screens without changing browser history, placement or lesson progress.
const tourSteps = [
  [
    'learn',
    null,
    'Welcome to Parlons',
    'Learn French with short lessons, everyday conversations and pronunciation practice. Parlons remembers what you find difficult and brings it back for review.',
  ],
  [
    'learn',
    '[data-tour=test]',
    'Coming back to French?',
    'Take the level test if you’ve studied French before. It suggests where to pick up. New to French? Start with A1.',
  ],
  [
    'learn',
    '.levelTabs',
    'Your levels',
    'The CEFR is a scale for language skills. A1 is for beginners and C2 is the most advanced level. More advanced lessons are locked until you pass the previous level or take the level test.',
  ],
  [
    'learn',
    '.unit > .row',
    'Open a unit',
    'A unit brings together lessons on one topic. Open the first unit to see its lessons.',
    'Expand unit',
  ],
  [
    'unit',
    '.branch .row',
    'Open your first lesson',
    'Open the first lesson. The percentage tells you how much of the lesson you’ve mastered.',
    'Open lesson',
  ],
  [
    'lesson',
    '.cultureCard',
    'Francophonie',
    'Francophonie means the French-speaking world. Here you’ll find stories about local customs and everyday life. In a lesson, tap a highlighted phrase to hear it.',
  ],
  [
    'lesson',
    '.grammarNotes',
    'Lesson notes',
    'Read the grammar explanations and compare the French examples with their English translations.',
  ],
  [
    'lesson',
    '.expressions',
    'Expressions',
    'These short phrases are useful in conversation. Try saying each one aloud.',
  ],
  [
    'lesson',
    '.verbList',
    'Conjugations',
    'Notice how the verb changes with the subject. Listen to the forms you’ll practise in this lesson.',
  ],
  [
    'lesson',
    '.lessonIdioms',
    'Idioms',
    'Idioms can mean something quite different from their individual words. For example, « ça roule » can mean “all good”.',
  ],
  [
    'lesson',
    '[data-tour=sentence]',
    'Sentences',
    'Practise vocabulary in context here. To read the full list first, turn on “Show example sentences in lessons” in Settings.',
  ],
  [
    'lesson',
    '.lessonWords',
    'Vocabulary packs',
    'Pick a topic here for a focused session. The number of questions is set in Settings.',
  ],
  [
    'lesson',
    '[data-tour=verb]',
    'Practise conjugations',
    'Fill in the French forms in ConjiTable, then give their English meanings. You’ll practise pronunciation separately in Say it.',
  ],
  [
    'lesson',
    '[data-tour=idiom]',
    'Practise idioms',
    'Try recognising, writing and saying each idiom. You’ll also see multiple-choice questions.',
  ],
  [
    'lesson',
    '[data-tour=sentence]',
    'Practise sentences and expressions',
    'Use these two activities to work on longer sentences or shorter expressions.',
  ],
  [
    'lesson',
    '.lessonActions .btn',
    'Study the whole lesson',
    'Choose Start session to practise several parts of this lesson together. Each question gives you one attempt.',
  ],
  [
    'learn',
    '[data-tour=word]',
    'Word of the day',
    'Listen to today’s word, practise writing it or add it to your Global deck.',
  ],
  [
    'learn',
    '[data-tour=idiom]',
    'Idiom of the day',
    'Try a new turn of phrase each day. Use the speaker to hear how it sounds.',
  ],
  [
    'learn',
    '[data-tour=global]',
    'Global deck',
    'Your Global deck keeps the words, phrases and verb forms you’ve studied. You’ll review tricky ones more often. You can set a daily limit in Settings.',
  ],
  [
    'learn',
    '.hero',
    'Start practice',
    'Continue your latest lesson and review older material before you forget it. When enough reviews are due, they make up about two thirds of your daily session.',
  ],
  [
    'library',
    '[data-tour=words]',
    'Library · Vocabulary',
    'Look up words in French or English, listen to them and save the ones you want to revisit.',
  ],
  [
    'library',
    '[data-tour=sentences]',
    'Library · Sentences',
    'Search expressions, idioms and full sentences here when you need an example.',
  ],
  [
    'settings',
    '.backup',
    'Settings · Back up progress',
    'Your progress lives in this browser. Download a backup before switching devices or clearing browser data. You can load it here and replay this tour under Help.',
  ],
  [
    'learn',
    null,
    'Happy learning!',
    'You’re ready to start. Pick a lesson or take the level test whenever you like. Bonne chance !',
  ],
]
function tutorial() {
  if ($('#tour')) return
  const first = path[0],
    unit = unitOf(first),
    wasOpen = expandedUnits.has(unit.id)
  const restore = origin(),
    oldLevel = level,
    oldPage = page
  const overlay = document.createElement('div')
  overlay.id = 'tour'
  overlay.innerHTML = `<div class="spot"></div>
 <svg class="pointer" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L10 6L1 11" fill="none" stroke="currentColor" stroke-width="2"/></marker></defs><path class="curl" marker-end="url(#tip)"/></svg>
 <section role="dialog" aria-labelledby="tourTitle" aria-describedby="tourText">
 <small></small><h2 id="tourTitle"></h2><p id="tourText"></p>
 <div class="tourControls"><button class="link skip">Skip tutorial</button><button class="outline prev">Back</button><button class="btn advance">Next</button></div></section>`
  document.body.append(overlay)
  const panel = $('#tour section'),
    spot = $('#tour .spot'),
    next = $('#tour .advance'),
    prev = $('#tour .prev')
  let index = 0,
    target,
    screen,
    frame
  const events = new AbortController()
  function resetTarget() {
    target?.classList.remove('tourRegion')
    target?.style.removeProperty('--tourRoom')
  }
  function position() {
    const w = innerWidth,
      h = innerHeight,
      ph = panel.offsetHeight,
      pw = panel.offsetWidth
    overlay.classList.toggle('intro', !target)
    if (!target) {
      window.scrollTo(0, 0)
      Object.assign(panel.style, { left: (w - pw) / 2 + 'px', top: (h - ph) / 2 + 'px' })
      return
    }
    const gap = Math.min(102, Math.max(38, h * 0.12))
    const room = Math.max(74, h - ph - gap - 48)
    target.classList.add('tourRegion')
    target.style.setProperty('--tourRoom', room + 'px')
    target.scrollTop = 0
    const rect = target.getBoundingClientRect()
    const desired = Math.max(18, (h - ph - gap - rect.height) / 2)
    window.scrollTo({ top: scrollY + rect.top - desired, behavior: 'instant' })
    const b = target.getBoundingClientRect()
    const x = b.left + b.width / 2
    const y = b.bottom + gap
    const left = Math.max(12, Math.min(w - pw - 12, x - pw / 2))
    Object.assign(panel.style, { left: left + 'px', top: y + 'px' })
    Object.assign(spot.style, {
      left: b.left - 5 + 'px',
      top: b.top - 5 + 'px',
      width: b.width + 10 + 'px',
      height: b.height + 10 + 'px',
    })
    const bend = x > w / 2 ? -1 : 1
    const sx = left + pw / 2 + bend * Math.min(62, pw * 0.17)
    const ey = b.bottom + 11,
      dy = y - ey
    // Monotonic control points keep the curve open even in a shallow gap.
    $('#tour .curl').setAttribute(
      'd',
      `M${sx} ${y} C${sx + bend * 36} ${y - dy * 0.43},${x - bend * 30} ${ey + dy * 0.72},${x} ${ey}`,
    )
  }
  function render() {
    resetTarget()
    if (index >= tourSteps.length) return close(true)
    const [view, selector, title, copy, action] = tourSteps[index]
    if (screen !== view) {
      screen = view
      level = 0
      page = view === 'settings' ? 3 : view === 'library' ? 1 : 0
      if (view === 'learn' || view === 'unit') {
        if (view === 'unit') expandedUnits.add(unit.id)
        else expandedUnits.delete(unit.id)
        Parlons.showHome()
      } else if (view === 'lesson') Parlons.showLesson(first)
      else if (view === 'library') Parlons.showLibrary()
      else Parlons.showSettings()
    }
    target = selector ? $(selector) : null
    if (selector && !target) {
      index++
      return render()
    }
    $('#tour small').textContent = 'Getting started · ' + (index + 1) + ' / ' + tourSteps.length
    $('#tourTitle').textContent = title
    $('#tourText').textContent = copy
    next.textContent = action || (index === tourSteps.length - 1 ? 'Finish' : 'Next')
    prev.hidden = index === 0
    $('#tour .skip').hidden = index === tourSteps.length - 1
    panel.scrollTop = 0
    next.focus({ preventScroll: true })
    position()
  }
  function close(finish = false) {
    resetTarget()
    events.abort()
    cancelAnimationFrame(frame)
    overlay.remove()
    if (wasOpen) expandedUnits.add(unit.id)
    else expandedUnits.delete(unit.id)
    db.tutorial = 2
    save()
    level = oldLevel
    page = oldPage
    if (finish === true) home()
    else restore()
  }
  function move(step) {
    index += step
    render()
  }
  next.onclick = () => move(1)
  prev.onclick = () => move(-1)
  $('#tour .skip').onclick = close
  function listen(event, handler) {
    window.addEventListener(event, handler, { capture: true, signal: events.signal })
  }
  listen('click', (e) => {
    if (panel.contains(e.target)) return
    e.preventDefault()
    e.stopPropagation()
    if (target?.contains(e.target) && tourSteps[index][4]) move(1)
  })
  listen('keydown', (e) => {
    if (e.key === 'Escape') return close()
    if (e.key === 'Tab') {
      const choices = [...panel.querySelectorAll('button:not([hidden])')]
      const i = choices.indexOf(document.activeElement)
      e.preventDefault()
      choices[(i + (e.shiftKey ? -1 : 1) + choices.length) % choices.length].focus()
    }
  })
  listen('resize', () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (overlay.isConnected) render()
    })
  })
  listen('popstate', close)
  render()
}
