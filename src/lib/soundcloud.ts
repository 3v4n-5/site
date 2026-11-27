import { useEffect, useState } from 'react'

// Whether a SoundCloud profile or track currently exists. SoundCloud's oEmbed endpoint
// answers 404 for a removed or private one and allows cross-origin requests, so the
// site can drop dead links and players and bring them back once the page returns.
// Only a 404 counts as missing; a network failure leaves the link shown.

export type Status = 'checking' | 'live' | 'missing'

const checks = new Map<string, Promise<Status>>()

function check(url: string): Promise<Status> {
  let p = checks.get(url)
  if (!p) {
    p = fetch(`https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(url)}`)
      .then((r) => (r.status === 404 ? 'missing' : 'live') as Status)
      .catch(() => 'live' as Status)
    checks.set(url, p)
  }
  return p
}

export const isSoundCloud = (url: string) => new URL(url).hostname.endsWith('soundcloud.com')

// Status of each SoundCloud URL in the list; other URLs are left out.
export function useSoundCloudStatus(urls: string[]): Record<string, Status> {
  const sc = urls.filter(isSoundCloud)
  const key = sc.join(' ')
  const [status, setStatus] = useState<Record<string, Status>>(() =>
    Object.fromEntries(sc.map((u) => [u, 'checking' as Status])),
  )
  useEffect(() => {
    let alive = true
    for (const u of sc) check(u).then((s) => alive && setStatus((prev) => ({ ...prev, [u]: s })))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return status
}
