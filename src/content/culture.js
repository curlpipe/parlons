function cultureKey(i) {
  return modules[i].culture ? i : (localCulture.get(i) ?? namedCulture[i])
}
function lessonCulture(i) {
  const key = cultureKey(i)
  const context = modules[i].cultureContext
  if (modules[i].culture) {
    const [title, body, fr, en, url] = modules[i].culture
    return { title, body, context, fr, en, url }
  }
  const [title, body, fr, spoken, url] = cultureNotes[key]
  return { title, body, context, fr, en: cultureEnglish[key], spoken, url }
}
function cultureTerms(i) {
  const terms = modules[i].terms
  if (!terms) return ''
  return (
    '<dl class="cultureTerms">' +
    terms
      .map(
        ({ name, explanation, url }) =>
          `<dt>${escapeText(name)}</dt><dd>${escapeText(explanation)} ${url ? '<a href="' + escapeText(url) + '" target="_blank" rel="noopener">Source ↗</a>' : ''}</dd>`,
      )
      .join('') +
    '</dl>'
  )
}
function culturalNote(i) {
  const { title, body, context, fr: example, en, url } = lessonCulture(i)
  return `<section class="culture"><small>FRANCOPHONIE</small><h3>${icon('Globe')} ${title}</h3><p>${body}</p>${cultureTerms(i)}<p>${escapeText(context)}</p>
 <div class="example">${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', `cultureAudio(${i})`, 'sound')}<div><b lang="fr">${example}</b><small>${en}</small></div></div>
 ${url ? '<a href="' + url + '" target="_blank" rel="noopener">Explore the source ↗</a>' : ''}
 ${['email', 'phone', 'swiss'].includes(cultureKey(i)) ? button('Practise listening', 'drills()', 'link') : ''}</section>`
}
function cultureAudio(i) {
  const { fr: example, spoken } = lessonCulture(i)
  speak(spoken || example)
}
