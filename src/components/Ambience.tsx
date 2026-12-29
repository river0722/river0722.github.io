import { useEffect, useRef, useState } from 'react'
import { Icon } from './PixelIcon'
import type { Weather } from '../scene/weather'

// A local soundscape built from filtered noise and short, irregular bird calls.
// Audio is constructed synchronously in the user's click, never on page load.
function makeRiverAudio() {
  let chirps = true
  const audio = new AudioContext()
  const master = audio.createGain()
  master.gain.value = 0
  master.connect(audio.destination)

  function stream(frequency: number, level: number, cycle: number) {
    const wave = audio.createBuffer(2, audio.sampleRate * 7, audio.sampleRate)
    for (let i = 0; i < 2; i++) {
      const data = wave.getChannelData(i)
      for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
    }
    const source = audio.createBufferSource()
    source.buffer = wave
    source.loop = true
    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = 0.73
    const gain = audio.createGain()
    gain.gain.value = level
    const wind = audio.createOscillator()
    wind.frequency.value = 1 / cycle
    const depth = audio.createGain()
    depth.gain.value = level * 0.32
    wind.connect(depth).connect(gain.gain)
    source.connect(filter).connect(gain).connect(master)
    wind.start()
    source.start()
    return (next: number) => {
      gain.gain.setTargetAtTime(next, audio.currentTime, 0.27)
      depth.gain.setTargetAtTime(next * 0.32, audio.currentTime, 0.27)
    }
  }
  const current = stream(275, 0.165, 8.2)
  const breeze = stream(1240, 0.048, 3.9)
  const leaves = stream(3700, 0.017, 2.2)

  // A field of individually tapered droplets. The stereo buffer loops locally.
  const showers = audio.createBuffer(2, audio.sampleRate * 11, audio.sampleRate)
  for (let side = 0; side < 2; side++) {
    const wave = showers.getChannelData(side)
    for (let i = 0; i < 490; i++) {
      const offset = Math.floor(Math.random() * wave.length)
      const seconds = 0.009 + Math.random() * 0.038
      const size = Math.floor(audio.sampleRate * seconds)
      const amplitude = 0.08 + Math.random() ** 3 * 0.52
      const resonance = Math.random() * 3300 + 1100
      for (let k = 0; k < size; k++) {
        const s = k / size
        const env = Math.min(1, s * 27) * Math.exp(-6 * s)
        wave[(offset + k) % wave.length] +=
          amplitude *
          env *
          (0.64 * (Math.random() - 0.5) +
            0.36 * Math.sin((2 * Math.PI * k * (resonance + 120 * s)) / audio.sampleRate))
      }
    }
  }
  const drops = audio.createBufferSource()
  drops.buffer = showers
  drops.loop = true
  const rain = audio.createGain()
  rain.gain.value = 0
  drops.connect(rain).connect(master)
  drops.start()
  function tune(condition: Weather, night: boolean) {
    chirps = condition === 'wind' && !night
    const snowing = condition === 'snow',
      raining = condition === 'rain'
    current(raining ? 0.132 : snowing ? 0.107 : 0.165)
    breeze(raining ? 0.104 : snowing ? 0.019 : night ? 0.036 : 0.048)
    leaves(raining ? 0.055 : snowing ? 0.003 : night ? 0.011 : 0.017)
    rain.gain.setTargetAtTime(raining ? 0.11 : 0, audio.currentTime, 0.26)
  }
  let timer = 0
  function birds() {
    if (audio.state === 'closed') return
    if (!chirps) {
      timer = window.setTimeout(birds, 2300)
      return
    }
    const start = audio.currentTime
    const length = 2 + Math.random() * 3
    const pan = audio.createStereoPanner()
    pan.pan.value = Math.random() * 1.7 - 0.85
    pan.connect(master)
    const pitch = 2200 + Math.random() * 1600
    for (let j = 0; j < length; j++) {
      const t = start + j * 0.19
      const tone = audio.createOscillator()
      const gain = audio.createGain()
      tone.frequency.setValueAtTime(pitch * (1 + j * 0.04), t)
      tone.frequency.exponentialRampToValueAtTime(pitch * (1.27 + Math.random() * 0.16), t + 0.04)
      tone.frequency.exponentialRampToValueAtTime(pitch * (0.78 + Math.random() * 0.28), t + 0.115)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.008, t + 0.016)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.134)
      tone.connect(gain).connect(pan)
      tone.start(t)
      tone.stop(t + 0.14)
    }
    timer = window.setTimeout(birds, 4200 + Math.random() * 12500)
  }
  timer = window.setTimeout(birds, 750)
  return {
    tune,
    async start() {
      await audio.resume()
      master.gain.setTargetAtTime(0.86, audio.currentTime, 0.18)
    },
    stop() {
      clearTimeout(timer)
      master.gain.setTargetAtTime(0, audio.currentTime, 0.05)
      setTimeout(() => {
        void audio.close()
      }, 320)
    },
  }
}

export function Ambience({ weather, night }: { weather: Weather; night: boolean }) {
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const audio = useRef<ReturnType<typeof makeRiverAudio> | null>(null)
  const label = playing ? '关闭河谷环境音' : '开启河谷环境音'
  async function toggle() {
    if (audio.current) {
      audio.current.stop()
      audio.current = null
      setPlaying(false)
      return
    }
    try {
      setError(false)
      const river = makeRiverAudio()
      audio.current = river
      river.tune(weather, night)
      await river.start()
      if (audio.current === river) setPlaying(true)
    } catch {
      audio.current?.stop()
      audio.current = null
      setError(true)
    }
  }
  useEffect(() => {
    audio.current?.tune(weather, night)
  }, [weather, night])
  useEffect(() => () => audio.current?.stop(), [])
  return (
    <>
      <button
        className="icon-key audio"
        aria-label={label}
        title={label}
        aria-pressed={playing}
        onClick={toggle}
      >
        <Icon name={playing ? 'sound' : 'silent'} size={22} />
      </button>
      {error && (
        <p className="audio-error" role="alert">
          浏览器未能播放环境音
        </p>
      )}
    </>
  )
}
