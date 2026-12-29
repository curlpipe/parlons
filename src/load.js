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
  if (file.endsWith('.json')) {
    const response = await fetch(file, { cache: 'no-store' })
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
loadCourse()
  .then(() => loadScript('exercises.js'))
  .catch(() => {
    document.querySelector('main').textContent = 'Could not load the course. Please reload to try again.'
  })
