// Rows use a bracketed answer. An empty pair means that the verb takes no preposition.
const prepGroups = []
function prep(lesson, id, title, options, rule, body) {
  const choices = options.split('|').map((x) => x || 'No preposition')
  const questions = body
    .trim()
    .split('\n')
    .map((line, n) => {
      const [s, english, why] = line.split('|')
      const [mark, x] = s.match(/\[([^\]]*)\]/)
      const answer = x || 'No preposition'
      if (!choices.includes(answer)) throw Error('Missing choice ' + title + ' ' + answer)
      const fr = s.replace(mark, x).replace(/’ /g, '’').replace(/  +/g, ' ')
      return {
        id: 'prep:' + id + ':' + n,
        lesson,
        area: 'Preposition Buster',
        prompt: s.replace(mark, '___'),
        fr,
        hint: english,
        english,
        choices,
        answers: [answer],
        explain: why || rule,
      }
    })
  prepGroups.push({
    id: 'prep-' + id,
    lesson,
    title: 'Preposition Buster · ' + title,
    choices,
    rule,
    questions,
  })
}
function shuffledPrep(q) {
  return { ...q, choices: shuffle(q.choices) }
}
function prepQuestions(group) {
  return priority(group.questions, (q) => q.id)
    .slice(0, limit())
    .map(shuffledPrep)
}
function prepReview(level) {
  const groups = prepGroups.filter((g) => pathLevel(g.lesson) <= level)
  // One question per pattern, even when the regular session limit is smaller.
  return shuffle(groups.map((g) => shuffledPrep(priority(g.questions, (q) => q.id)[0])))
}
