import { isSoundCloud, useSoundCloudStatus } from '../lib/soundcloud'

export type LinkItem = { href: string; label: string }

export const LINKS: LinkItem[] = [
  { href: 'https://www.instagram.com/___3v._/', label: 'instagram.com/___3v._' },
  { href: 'https://soundcloud.com/thr33v33', label: 'soundcloud.com/thr33v33' },
  { href: 'https://www.youtube.com/@thr33v33', label: 'youtube.com/@thr33v33' },
  { href: 'https://3v4n.netlify.app', label: '3v4n.netlify.app' },
]

// The links that currently resolve: a SoundCloud link is shown only once SoundCloud
// confirms the page exists.
export function useLinks(): LinkItem[] {
  const status = useSoundCloudStatus(LINKS.map((l) => l.href))
  return LINKS.filter((l) => !isSoundCloud(l.href) || status[l.href] === 'live')
}
