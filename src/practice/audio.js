let frenchVoice = null
function loadFrenchVoice() {
  const voices = window.speechSynthesis?.getVoices().filter((v) => /^fr[-_]FR$/i.test(v.lang)) || []
  frenchVoice = voices.find((v) => v.localService) || voices[0] || null
}
loadFrenchVoice()
window.speechSynthesis?.addEventListener('voiceschanged', loadFrenchVoice)
function cancelSpeech() {
  const synth = window.speechSynthesis
  if (synth?.speaking || synth?.pending) synth.cancel()
}
let playback = 0
let recorder,
  clip,
  epoch = 0
function stopSound() {
  playback++
  epoch++
  cancelSpeech()
  $('#listen audio')?.pause()
  if (recorder) {
    recorder.onstop = null
    if (recorder.state === 'recording') recorder.stop()
    recorder.stream.getTracks().forEach((t) => t.stop())
    recorder = null
  }
  if (clip) {
    URL.revokeObjectURL(clip)
    clip = null
  }
}
function speak(fr, after, slow = false) {
  const token = ++playback
  const done = () => {
    if (token === playback) after?.()
  }
  const error = () => {
    if ($('#audioNote'))
      $('#audioNote').textContent = 'Audio unavailable. Install a French voice or reveal the answer.'
    else alert('French audio unavailable. Check your browser voices.')
  }
  function synth() {
    if (token !== playback) return
    if (!window.speechSynthesis) {
      error()
      done()
      return
    }
    const u = new SpeechSynthesisUtterance(fr)
    u.lang = 'fr-FR'
    u.voice = frenchVoice
    u.rate = slow ? 0.6 : 0.85
    u.onend = done
    u.onerror = (e) => {
      if (token === playback && !['canceled', 'interrupted'].includes(e.error)) {
        error()
        done()
      }
    }
    speechSynthesis.speak(u)
  }
  cancelSpeech()
  synth()
}
async function record() {
  const btn = $('#record')
  if (recorder?.state === 'recording') {
    btn.disabled = true
    recorder.stop()
    return
  }
  stopSound()
  const now = epoch
  $('#listen').replaceChildren()
  $('#compare').innerHTML = button('Compare pronunciation', 'compare()', 'link')
  let stream
  try {
    btn.disabled = true
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    if (epoch !== now) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    const rec = (recorder = new MediaRecorder(stream)),
      parts = []
    rec.ondataavailable = (e) => parts.push(e.data)
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      if (now !== epoch) return
      recorder = null
      btn.disabled = false
      if (clip) URL.revokeObjectURL(clip)
      clip = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }))
      $('#listen').innerHTML = '<p>Your recording</p><audio controls src="' + clip + '"></audio>'
      btn.innerHTML = icon('Mic') + 'Record again'
      compare()
    }
    rec.start()
    btn.disabled = false
    btn.innerHTML = icon('Square') + 'Stop recording'
    setTimeout(() => {
      if (rec.state === 'recording') rec.stop()
    }, 15000)
  } catch {
    stream?.getTracks().forEach((t) => t.stop())
    if (now === epoch) {
      btn.disabled = false
      $('#audioNote').textContent = 'Microphone unavailable. Say it aloud, then compare.'
    }
  }
}
function compare() {
  if (recorder?.state === 'recording') {
    recorder.stop()
    return
  }
  const audio = $('#listen audio')
  $('#compare').innerHTML =
    button(icon('Volume2') + (audio ? 'Replay both' : 'Model audio'), 'compare()', 'outline') +
    '<p>How close was your pronunciation?</p><div class="speechRatings">' +
    button('Missed it', 'grade(false)', 'outline') +
    button('Got it', 'grade(true)') +
    '</div>'
  if (!audio) return model()
  cancelSpeech()
  const token = ++playback
  audio.pause()
  audio.currentTime = 0
  audio.onended = () => {
    if (token === playback && audio.isConnected) model()
  }
  audio.play().catch(() => {
    if (token !== playback || !audio.isConnected) return
    $('#audioNote').textContent = 'Press play on your recording to hear it.'
    model()
  })
}
