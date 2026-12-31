const loader = document.currentScript
const initialProgress = applicationReady.then(async () => {
  openingProgress('Saved progress · Checking this browser', 'openingSaved')
  const progress = await Parlons.readProgress((stage) => openingProgress(stage, 'openingSaved'))
  openingProgress('Saved progress · Ready', 'openingSaved')
  return progress
})
initialProgress.catch(() => {})
function loadScript(name) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = new URL(name, loader.src)
    script.onload = resolve
    script.onerror = reject
    document.head.append(script)
  })
}
async function loadCourse() {
  const file = loader.dataset.course
  if (file.endsWith('.json')) {
    const response = await fetch(file, { cache: 'no-cache' })
    if (!response.ok) throw Error('Invalid course data')
    window.course = await response.json()
    return
  }
  if (location.protocol !== 'file:' && file.endsWith('.bin') && window.DecompressionStream) {
    try {
      const response = await fetch(new URL(file, loader.src))
      if (!response.ok) throw Error(response.status)
      const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
      window.course = await new Response(stream).json()
      return
    } catch (error) {
      console.warn('Using offline course bundle', error)
    }
  }
  await loadScript('course.js')
}
const loadedCourseParts = new Set()
const pendingCourseParts = new Map()
function coursePartReady(name) {
  return !course.parts?.[name] || loadedCourseParts.has(name)
}
function loadCoursePart(name) {
  if (coursePartReady(name)) return Promise.resolve()
  if (!pendingCourseParts.has(name)) {
    const request = (async () => {
      const url = new URL(course.parts[name], loader.src)
      const response = await fetch(url)
      if (!response.ok) throw Error('Could not download course content')
      // DecompressionStream is also required by the core loader. Browsers
      // without it use the complete bundled course and never request parts.
      const part = url.pathname.endsWith('.bin')
        ? await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
        : await response.json()
      if (part.verbs) Object.assign(course.verbs, part.verbs)
      if (part.cards) Object.assign(course.cards, part.cards)
      if (part.modules) {
        for (const [id, reading] of Object.entries(part.modules))
          Object.assign(course.modules[id], reading)
      }
      loadedCourseParts.add(name)
    })().finally(() => pendingCourseParts.delete(name))
    pendingCourseParts.set(name, request)
  }
  return pendingCourseParts.get(name)
}
let currentContentRequest
function withCoursePart(name, action) {
  const parts = (Array.isArray(name) ? name : [name]).filter((part) => !coursePartReady(part))
  if (!parts.length) return action()
  const main = document.querySelector('main')
  const request = (currentContentRequest = {})
  const notice = document.getElementById('coursePartNotice')
  const message = notice.querySelector('span')
  const bar = notice.querySelector('progress')
  const retry = notice.querySelector('button')
  notice.hidden = false
  bar.hidden = false
  message.classList.add('sr')
  retry.hidden = true
  message.textContent = name === 'verbs' ? 'Loading conjugation tables…' : 'Loading course content…'
  return Promise.all(parts.map(loadCoursePart)).then(
    () => {
      if (currentContentRequest !== request) return
      notice.hidden = true
      if (main.isConnected) action()
    },
    () => {
      if (currentContentRequest !== request) return
      if (!main.isConnected) {
        notice.hidden = true
        return
      }
      message.textContent = 'Could not load this content. Check your connection and try again.'
      message.classList.remove('sr')
      bar.hidden = true
      retry.hidden = false
      retry.onclick = () => withCoursePart(name, action)
    },
  )
}
function practiceContentReady() {
  return coursePartReady('verbs') && coursePartReady('phrases')
}
function withPracticeContent(action) {
  return withCoursePart(['verbs', 'phrases'], action)
}
openingProgress('Preparing your course and progress…')
openingProgress('Course content · Loading', 'openingCourse')
const courseReady = loadCourse().then(() => openingProgress('Course content · Ready', 'openingCourse'))
Promise.all([courseReady, applicationReady])
  .then(() => loadScript(loader.dataset.exercises))
  .catch(() => {
    openingFailure('Could not prepare the course. Reload to try again.')
  })
