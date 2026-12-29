import { useEffect, useRef, useState } from 'react'
import { registerPlayer } from '../lib/media'
import { Wave } from './Clips'

type Sound = [sec: number, peaks: number[]] // peaks 0 to 99
type Props = { sounds: Sound[]; dir: string; label?: string }

function shuffled(n: number) {
  const d = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

// One button that plays a random sound from a large set, with its waveform.
// Every sound is played once before any repeats. The next one is loaded in
// advance so that it starts at once. Clicking the waveform plays it again.
export default function RandomClip({ sounds, dir, label = 'Random sound' }: Props) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const next = useRef<HTMLAudioElement | null>(null)
  const reg = useRef<ReturnType<typeof registerPlayer> | null>(null)
  const deck = useRef<number[]>([])
  const [current, setCurrent] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  const src = (i: number) => `${dir}/${String(i + 1).padStart(3, '0')}.mp3`

  useEffect(() => {
    const a = new Audio()
    a.preload = 'none'
    audio.current = a
    const stop = () => {
      a.pause()
      setPlaying(false)
      setProgress(0)
    }
    a.addEventListener('ended', stop)
    reg.current = registerPlayer(stop)
    return () => {
      a.pause()
      a.removeEventListener('ended', stop)
      reg.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    let id = 0
    const tick = () => {
      const a = audio.current
      if (a && a.duration) setProgress(a.currentTime / a.duration)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing])

  const play = (i: number) => {
    const a = audio.current
    if (!a) return
    a.src = src(i)
    setProgress(0)
    setPlaying(true)
    reg.current?.started()
    a.play().catch((e: unknown) => {
      // A quick second press interrupts the first; that is not a failure.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setPlaying(false)
    })
  }

  const random = () => {
    if (!deck.current.length) deck.current = shuffled(sounds.length)
    const i = deck.current.pop()!
    setCurrent(i)
    play(i)
    const n = deck.current[deck.current.length - 1]
    if (n !== undefined) {
      const a = new Audio(src(n))
      a.preload = 'auto'
      next.current = a
    }
  }

  const replay = () => {
    if (current === null) return
    if (playing) {
      audio.current?.pause()
      setPlaying(false)
      setProgress(0)
    } else play(current)
  }

  return (
    <div className="my-8 flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={random}
        className="cursor-pointer border border-white/40 px-5 py-3 text-sm uppercase tracking-widest text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:border-white focus-visible:outline-none"
      >
        {label}
      </button>
      <div className="flex min-h-[46px] items-center gap-3">
        {current !== null && (
          <>
            <Wave
              peaks={sounds[current][1].map((p) => p / 99)}
              label="this sound again"
              selected
              progress={playing ? progress : -1}
              onClick={replay}
            />
            <span className="text-[0.8rem] text-white/60">{sounds[current][0]} s</span>
          </>
        )}
      </div>
    </div>
  )
}
