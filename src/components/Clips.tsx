import { useEffect, useId, useRef, useState } from 'react'
import { registerPlayer } from '../lib/media'

type Clip = { src: string; peaks: number[] }
type Cell = Clip & { near: string; err: number }
type Row = { name: string; sec: number; original: Clip; cells: Cell[] }
type Props = { steps: number[]; rows: Row[]; pass?: number }

const RED = '#E60012'
const W = 96
const H = 36

// Table of short clips: each clip is a waveform that plays when clicked, with
// the last clip clicked drawn in red and its playhead shown while it plays.
// One clip at a time, and it joins the site-wide one-player rule.
export default function Clips({ steps, rows, pass = -10 }: Props) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const reg = useRef<ReturnType<typeof registerPlayer> | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const a = new Audio()
    a.preload = 'none'
    audio.current = a
    const stop = () => {
      a.pause()
      setPlaying(null)
      setProgress(0)
    }
    a.addEventListener('ended', stop)
    reg.current = registerPlayer(() => {
      stop()
      setSelected(null)
    })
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

  const toggle = (src: string) => {
    const a = audio.current
    if (!a) return
    if (playing === src) {
      a.pause()
      setPlaying(null)
      setProgress(0)
      return
    }
    a.src = src
    a.currentTime = 0
    setProgress(0)
    setPlaying(src)
    setSelected(src)
    reg.current?.started()
    void a.play().catch(() => setPlaying(null))
  }

  const wave = (clip: Clip, label: string, strong: boolean) => (
    <Wave
      peaks={clip.peaks}
      label={label}
      strong={strong}
      selected={selected === clip.src}
      progress={playing === clip.src ? progress : -1}
      onClick={() => toggle(clip.src)}
    />
  )

  const head = 'text-[0.7rem] font-normal uppercase tracking-[0.15em] text-white'
  const sub = 'text-[0.8rem] font-normal text-white/60'

  return (
    <div className="my-8 overflow-x-auto">
      <table style={{ width: 'auto', fontSize: '0.8rem' }}>
        <thead>
          <tr>
            <th rowSpan={2} className={head} style={{ verticalAlign: 'bottom' }}>Length of</th>
            <th colSpan={steps.length} className={head} style={{ textAlign: 'center' }}>Generated, at training step</th>
            <th rowSpan={2} className={head} style={{ verticalAlign: 'bottom' }}>Training file</th>
          </tr>
          <tr>
            {steps.map((s) => (
              <th key={s} className={sub}>{s.toLocaleString('en')}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td style={{ verticalAlign: 'middle' }}>
                <div className="text-white">{r.name}</div>
                <div className="text-white/50">{r.sec} s</div>
              </td>
              {r.cells.map((c, i) => {
                const ok = c.err <= pass
                return (
                  <td key={i}>
                    {wave(c, `${r.name}, step ${steps[i]}`, ok)}
                    <div className={ok ? 'mt-1 font-semibold text-white' : 'mt-1 text-white/45'}>
                      <div>{c.near}</div>
                      <div>{c.err} dB</div>
                    </div>
                  </td>
                )
              })}
              <td>
                {wave(r.original, `${r.name}, training file`, true)}
                <div className="mt-1 text-white/45">{r.name}</div>
                <div className="text-white/45">&nbsp;</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

type WaveProps = {
  peaks: number[]
  label: string
  strong: boolean
  selected: boolean
  progress: number // -1 when not playing
  onClick: () => void
}

function Wave({ peaks, label, strong, selected, progress, onClick }: WaveProps) {
  const id = 'wave' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const n = peaks.length
  const step = W / n
  const bar = step * 0.6
  const on = progress >= 0
  const bars = peaks.map((p, i) => {
    const h = Math.max(1, p * (H - 4))
    return <rect key={i} x={i * step + (step - bar) / 2} y={(H - h) / 2} width={bar} height={h} />
  })
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${on ? 'Stop' : 'Play'} ${label}`}
      aria-pressed={on}
      className="group block cursor-pointer border border-white/20 bg-white/[0.03] p-1 transition-colors hover:border-white/60 focus-visible:border-white focus-visible:outline-none"
      style={selected ? { borderColor: RED } : undefined}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="block">
        {selected ? (
          <g fill={RED} opacity={on ? 0.4 : 1}>{bars}</g>
        ) : (
          <g
            fill="#fff"
            className={strong ? 'opacity-80 group-hover:opacity-100' : 'opacity-35 group-hover:opacity-70'}
          >
            {bars}
          </g>
        )}
        {on && (
          <>
            <clipPath id={id}>
              <rect x={0} y={0} width={progress * W} height={H} />
            </clipPath>
            <g fill={RED} clipPath={`url(#${id})`}>{bars}</g>
          </>
        )}
      </svg>
    </button>
  )
}
