// Original practice prompts. IDs link feedback to a specific lesson rather than an unrelated example.
const civicThemes = [
  'Republican values',
  'Public institutions',
  'Rights and duties',
  'History and geography',
  'Everyday life',
]
const civicQuestions = civicLines.split('\n').map((line, n) => {
  const [id, prompt, ...choices] = line.split('|')
  const lesson = Number(id),
    theme = Math.floor(n / 8)
  return {
    id: 'civic:' + lesson,
    lesson,
    area: 'Civic knowledge',
    hint: civicThemes[theme],
    prompt,
    choices,
    answers: [choices[0]],
    fr: choices[0],
  }
})
function civicPractice() {
  const items = shuffle(civicQuestions).map((q) => ({
    ...q,
    choices: shuffle(q.choices),
    round: 'Civic practice',
    explain: lessonCulture(q.lesson).body,
  }))
  run(
    items,
    'Civic practice',
    decks,
    () => 'Practice only · Review the explanations alongside the official naturalisation materials.',
  )
}
