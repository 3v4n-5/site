import { useEffect, useRef, useState } from 'react'

type Props = {
  sc: string // SoundCloud track URL
  yt: string // YouTube video id
  title?: string
  vertical?: boolean
}

const SC_ORIGIN = 'https://w.soundcloud.com'

// SoundCloud player with the YouTube video folded under it. Only one plays:
// opening the video pauses SoundCloud, and SoundCloud starting closes the video.
export default function Release({ sc, yt, title = 'Release', vertical = false }: Props) {
  const scRef = useRef<HTMLIFrameElement>(null)
  const [open, setOpen] = useState(false)

  const post = (method: string, value?: string) =>
    scRef.current?.contentWindow?.postMessage(JSON.stringify({ method, value }), SC_ORIGIN)

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== SC_ORIGIN || e.source !== scRef.current?.contentWindow) return
      let msg: { method?: string }
      try {
        msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
      } catch {
        return
      }
      if (msg.method === 'ready') post('addEventListener', 'play')
      if (msg.method === 'play') setOpen(false)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const toggle = () => {
    if (!open) post('pause')
    setOpen(!open)
  }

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
      {open && (
        <div className={vertical ? 'mt-3 mx-auto w-full max-w-[360px]' : 'mt-3 w-full'}>
          <iframe
            title={`${title} on YouTube`}
            src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0&autoplay=1`}
            className={`block w-full border border-white/10 bg-black ${vertical ? 'aspect-[9/16]' : 'aspect-video'}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </div>
  )
}
