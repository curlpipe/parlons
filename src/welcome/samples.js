// The build supplies a small selection from the same course as the lesson screens.
const sampleElement = (id) => document.getElementById(id)
const sampleForm = document.querySelector('.answers')
let sampleIndex = 0
function showSample(index, focus = true) {
  sampleIndex = index
  const q = samples[index],
    prompt = sampleElement('prompt'),
    reason = sampleElement('reason')
  sampleElement('topic').textContent = q.topic
  sampleElement('counter').textContent = index + 1 + ' of ' + samples.length
  prompt.textContent = q.prompt
  sampleElement('hint').textContent = q.hint
  sampleElement('prevSample').disabled = index === 0
  sampleElement('nextSample').textContent =
    index === samples.length - 1 ? 'Start again ↻' : 'Next exercise →'
  sampleForm.replaceChildren()
  sampleForm.onsubmit = (event) => event.preventDefault()
  const feedback = (message, wrong = false) => {
    reason.dataset.wrong = wrong
    reason.textContent = message
  }
  const check = (answer, clue) => {
    const ok = answer === q.answer
    feedback(ok ? 'Correct! ' + q.why : (clue || q.clue) + ' Try again.', !ok)
  }
  function addButton(label, action) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.onclick = action
    sampleForm.append(button)
    return button
  }
  q.choices.forEach((choice, i) => {
    const button = addButton(choice, () => {
      for (const option of sampleForm.children)
        option.setAttribute('aria-pressed', String(option === button))
      button.dataset.wrong = choice !== q.answer
      check(choice)
    })
    button.lang = q.lang || 'fr'
    button.setAttribute('aria-pressed', 'false')
  })
  feedback('Choose an answer to see the explanation.')
  if (focus) prompt.focus({ preventScroll: true })
}
sampleElement('prevSample').onclick = () => showSample(sampleIndex - 1)
sampleElement('nextSample').onclick = () => showSample((sampleIndex + 1) % samples.length)
if (samples.length) showSample(0, false)
