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
      $('#audioNote').textContent = 'Audio unavailable. Check your browser’s French voice settings.'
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
  if (recorder?.state === 'recording') {
    Parlons.updateSpeech({ status: 'pending' })
    recorder.stop()
    return
  }
  stopSound()
  const now = epoch
  Parlons.updateSpeech({ status: 'pending', clip: null, comparing: false })
  let stream
  try {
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
      if (clip) URL.revokeObjectURL(clip)
      clip = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }))
      Parlons.updateSpeech({ status: 'recorded', clip })
      compare()
    }
    rec.start()
    Parlons.updateSpeech({ status: 'recording' })
    setTimeout(() => {
      if (rec.state === 'recording') rec.stop()
    }, 15000)
  } catch (error) {
    stream?.getTracks().forEach((t) => t.stop())
    if (now === epoch) {
      Parlons.updateSpeech({
        status: 'idle',
        unavailable: ['NotAllowedError', 'NotFoundError'].includes(error?.name),
      })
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
  Parlons.updateSpeech({ comparing: true })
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
