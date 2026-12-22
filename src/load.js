// Start the two independent reads together. Only the classic exercise engine needs both.
const initialProgress = Parlons.readProgress()
const loader = document.currentScript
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
// A local server reads the tracked packs on each reload. Static builds ship
// the same content inside the compressed course and require no API.
const localEditor = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const livePacks = localEditor
  ? fetch('/__parlons/imports', { cache: 'no-store' })
      .then((res) =>
        res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null,
      )
      .catch(() => null)
  : null
Promise.all([loadCourse(), livePacks])
  .then(([, packs]) => {
    if (Array.isArray(packs)) {
      course.imports = packs
      window.parlonsLocalWriter = true
    }
  })
  .then(() => loadScript('exercises.js'))
  .catch(() => {
    document.querySelector('main').textContent = 'Could not load the course. Please reload to try again.'
  })
