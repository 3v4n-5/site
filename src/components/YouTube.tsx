import { useEffect, useRef } from 'react'
import { registerPlayer } from '../lib/media'

type Props = {
  id: string
  title?: string
  vertical?: boolean
  autoPlay?: boolean
  spacing?: string
}

const YT_ORIGIN = 'https://www.youtube-nocookie.com'
const PLAYING = 1

export default function YouTube({
  id,
  title = 'YouTube video',
  vertical = false,
  autoPlay = false,
  spacing = 'my-6',
}: Props) {
  const ref = useRef<HTMLIFrameElement>(null)

  // YouTube's embed message protocol: once subscribed ("listening"), the player posts
  // its state; starting this video pauses every other player on the page, and vice versa.
  useEffect(() => {
    const send = (msg: object) => ref.current?.contentWindow?.postMessage(JSON.stringify(msg), YT_ORIGIN)
    const reg = registerPlayer(() => send({ event: 'command', func: 'pauseVideo', args: [] }))
    const subscribe = () => send({ event: 'listening', id, channel: 'widget' })
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== YT_ORIGIN || e.source !== ref.current?.contentWindow) return
      let msg: { event?: string; info?: number | { playerState?: number } }
      try {
        msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
      } catch {
        return
      }
      const state =
        msg.event === 'onStateChange' ? msg.info : typeof msg.info === 'object' ? msg.info?.playerState : undefined
      if (state === PLAYING) reg.started()
    }
    window.addEventListener('message', onMessage)
    const el = ref.current
    el?.addEventListener('load', subscribe)
    subscribe()
    return () => {
      window.removeEventListener('message', onMessage)
      el?.removeEventListener('load', subscribe)
      reg.dispose()
    }
  }, [id])

  const params = new URLSearchParams({ rel: '0', enablejsapi: '1', origin: window.location.origin })
  if (autoPlay) params.set('autoplay', '1')

  return (
    <div className={vertical ? `${spacing} mx-auto w-full max-w-[360px]` : `${spacing} w-full`}>
      <iframe
        ref={ref}
        title={title}
        src={`${YT_ORIGIN}/embed/${id}?${params.toString()}`}
        className={`block w-full border border-white/10 bg-black ${vertical ? 'aspect-[9/16]' : 'aspect-video'}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  )
}
