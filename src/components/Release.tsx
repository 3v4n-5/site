import { useEffect, useRef, useState } from 'react'
import { registerPlayer } from '../lib/media'
import { useSoundCloudStatus } from '../lib/soundcloud'
import YouTube from './YouTube'

type Props = {
  sc: string // SoundCloud track URL
  yt: string // YouTube video id
  title?: string
  vertical?: boolean
}

const SC_ORIGIN = 'https://w.soundcloud.com'

// SoundCloud player with the YouTube video folded under it. It takes part in the
// site-wide one-player rule; SoundCloud starting also folds the video away.
// If SoundCloud reports the track missing, the video stands alone.
export default function Release({ sc, yt, title = 'Release', vertical = false }: Props) {
  const status = useSoundCloudStatus([sc])[sc]
  if (status === 'missing') return <YouTube id={yt} title={`${title} on YouTube`} vertical={vertical} />
  if (status === 'checking') return <div className="my-6 h-[300px]" />
  return <SoundCloudRelease sc={sc} yt={yt} title={title} vertical={vertical} />
}

function SoundCloudRelease({ sc, yt, title, vertical }: Required<Props>) {
  const scRef = useRef<HTMLIFrameElement>(null)
  const [open, setOpen] = useState(false)

  const post = (method: string, value?: string) =>
    scRef.current?.contentWindow?.postMessage(JSON.stringify({ method, value }), SC_ORIGIN)

  useEffect(() => {
    const reg = registerPlayer(() => post('pause'))
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== SC_ORIGIN || e.source !== scRef.current?.contentWindow) return
      let msg: { method?: string }
      try {
        msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
      } catch {
        return
      }
      if (msg.method === 'ready') post('addEventListener', 'play')
      if (msg.method === 'play') {
        reg.started()
        setOpen(false)
      }
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
      reg.dispose()
    }
  }, [])

  const toggle = () => setOpen(!open)

  const params = new URLSearchParams({
    url: sc,
    color: '#E60012',
    inverse: 'true',
    auto_play: 'false',
    hide_related: 'true',
    show_comments: 'false',
    show_user: 'true',
    show_reposts: 'false',
    show_teaser: 'false',
    visual: 'true',
  })

  return (
    <div className="my-6">
      <iframe
        ref={scRef}
        title={`${title} on SoundCloud`}
        src={`${SC_ORIGIN}/player/?${params.toString()}`}
        width="100%"
        height={300}
        scrolling="no"
        frameBorder="no"
        allow="autoplay"
        className="block border border-white/10"
      />
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="mt-3 text-sm text-white/60 hover:text-white"
      >
        {open ? '▾ video' : '▸ video'}
      </button>
      {open && <YouTube id={yt} title={`${title} on YouTube`} vertical={vertical} autoPlay spacing="mt-3" />}
    </div>
  )
}
