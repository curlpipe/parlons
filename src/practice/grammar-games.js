const grammarQuestions = grammarSets.map(([title, options, l, rows], g) =>
  rows.split('\n').map((line, n) => {
    const [prompt, answer, english, explain] = line.split('|')
    const sentence = prompt.replace('___', answer).replace(/’ /g, '’')
    return {
      id: 'grammar:' + g + ':' + n,
      area: title,
      hint: english,
      prompt,
      answers: [answer],
      english,
      explain,
      fr: sentence[0].toUpperCase() + sentence.slice(1),
      choices: options.split(' ').map((x) => x.replace('_', ' ')),
    }
  }),
)
function grammarLink(i = -1) {
  return row(
    'Grammar games',
    'Articles, quantities, prepositions and pronouns',
    'Target',
    2,
    'grammarMenu(' + i + ')',
  )
}
let grammarBack
function grammarMenu(i, restore = false) {
  if (!restore) grammarBack = origin()
  remember(() => grammarMenu(i, true), '/lessons/' + i + '/grammar')
  const unit = i < 0 ? null : unitOf(i)?.id
  const focus = { 3: 1, 7: 2, 967: 2, 9: 3, 10: 2, 389: 3 }[unit] ?? 0
  view(
    previous('grammarBack()') +
      head(
        'Grammar games',
        'Choose the missing form. Each answer includes a reason and a translation.',
      ) +
      grammarSets
        .map(([title, options, l], g) =>
          !lessonGrammar(i).includes(g)
            ? ''
            : row(
                title,
                levels[l] +
                  ' · ' +
                  options
                    .split(' ')
                    .map((x) => x.replace('_', ' '))
                    .join(' / ') +
                  (i >= 0 && g === focus ? ' · Suggested' : ' '),
                'PenLine',
                g,
                'grammarRun(' + g + ')',
              ),
        )
        .join(''),
  )
}
function grammarRun(g) {
  run(
    priority(grammarQuestions[g], (q) => q.id).map((q) => ({ ...q, choices: shuffle(q.choices) })),
    grammarSets[g][0],
    home,
  )
}
