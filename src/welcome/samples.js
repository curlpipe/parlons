// Keep the welcome exercises independent of the course download and saved progress.
const samples = [
  {
    topic: 'A1 / AT THE CAFÉ',
    prompt: 'Je voudrais ___ eau.',
    hint: 'I’d like some water.',
    choices: ['du', 'de la', 'de l’', 'des'],
    answer: 'de l’',
    hints: [
      'Du goes with masculine nouns such as pain. Eau starts with a vowel sound.',
      'Eau is feminine, but la loses its vowel before eau.',
      '',
      'Des is plural. Here you’re asking for an amount of water.',
    ],
    why: 'De la shortens to de l’ before a vowel sound.',
  },
  {
    topic: 'A1 / GETTING AROUND',
    prompt: 'Où est la gare ?',
    hint: 'What is the speaker looking for?',
    choices: ['The airport', 'The station', 'The town hall'],
    answer: 'The station',
    lang: 'en',
    hints: [
      'The airport is l’aéroport. Think of another place to catch a train or bus.',
      '',
      'The town hall is la mairie. Where would you catch a train?',
    ],
    why: 'Où est la gare ? means “Where is the station?”',
  },
  {
    topic: 'A1 / NUMBERS',
    prompt: 'quatre-vingt-douze',
    hint: 'Write this number in digits.',
    answer: '92',
    type: 'number',
    clue: 'Start with four twenties, then add twelve.',
    why: 'Quatre-vingts is 80. Add douze (12) to get 92.',
  },
  {
    topic: 'A2 / SENTENCE BUILDER',
    prompt: '___',
    hint: 'Tap the words in order to say “We’re going to the market.”',
    choices: ['marché', 'allons', 'Nous', 'au'],
    answer: 'Nous allons au marché',
    type: 'order',
    why: 'Nous goes with allons. À and le combine to make au before marché.',
  },
  {
    topic: 'A2 / VERBS',
    prompt: 'Elles ___ demain.',
    hint: 'They’re coming tomorrow. Complete the sentence with venir.',
    choices: ['venez', 'vient', 'viennent', 'venons'],
    answer: 'viennent',
    hints: ['Venez goes with vous.', '', '', 'Venons goes with nous.'],
    clue: 'Elles is plural. Vient goes with il or elle.',
    why: 'The plural form is elles viennent. The present tense works here because demain tells us when.',
  },
  {
    topic: 'B1 / IDIOMS',
    prompt: 'Aujourd’hui, j’ai le cafard.',
    hint: 'How does the speaker feel today?',
    choices: ['Excited', 'Down', 'Hungry'],
    answer: 'Down',
    lang: 'en',
    hints: ['Think of a less cheerful mood.', '', 'To say “I’m hungry”, you’d use j’ai faim.'],
    why: 'Avoir le cafard means to feel down. The speaker is saying “I’m feeling blue today.”',
  },
]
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
    if (q.type !== 'order')
      prompt.textContent = ok ? q.prompt.replace('___', answer).replace('’ ', '’') : q.prompt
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
  if (q.type === 'number') {
    const field = document.createElement('input')
    field.inputMode = 'numeric'
    field.setAttribute('aria-label', 'Number in digits')
    field.placeholder = 'Your answer'
    field.required = true
    sampleForm.append(field)
    const submit = addButton('Check', null)
    submit.type = 'submit'
    sampleForm.onsubmit = (event) => {
      event.preventDefault()
      check(field.value.trim())
      field.select()
    }
    feedback('Hint: vingt means twenty.')
  } else if (q.type === 'order') {
    const words = q.answer.split(' ')
    let step = 0
    for (const word of q.choices) {
      const button = addButton(word, () => {
        if (word !== words[step]) {
          feedback(
            [
              'Start with the word for “we”.',
              'Choose the form of aller that goes with nous.',
              'Which word means “to the”?',
              'Finish with the noun.',
            ][step],
            true,
          )
          return
        }
        button.disabled = true
        step++
        prompt.textContent = words.slice(0, step).join(' ') + (step === words.length ? '.' : ' ___')
        if (step === words.length) check(q.answer)
        else feedback('That fits. Choose the next word.')
      })
      button.lang = 'fr'
    }
    addButton('Reset', () => showSample(index))
    feedback('Start with the subject.')
  } else {
    q.choices.forEach((choice, i) => {
      const button = addButton(choice, () => {
        for (const option of sampleForm.children)
          option.setAttribute('aria-pressed', String(option === button))
        button.dataset.wrong = choice !== q.answer
        check(choice, q.hints[i])
      })
      button.lang = q.lang || 'fr'
      button.setAttribute('aria-pressed', 'false')
    })
    feedback('Choose an answer to see the explanation.')
  }
  if (focus) prompt.focus({ preventScroll: true })
}
sampleElement('prevSample').onclick = () => showSample(sampleIndex - 1)
sampleElement('nextSample').onclick = () => showSample((sampleIndex + 1) % samples.length)
showSample(0, false)
