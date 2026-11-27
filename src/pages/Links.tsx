import { useLinks } from '../data/links'
import { trackOutbound } from '../lib/analytics'

export default function Links() {
  const links = useLinks()
  return (
    <main className="min-h-screen bg-black text-white p-8">
      <div className="w-fit">
        <h2 className="font-mono text-sm text-white uppercase tracking-widest mb-6">Links</h2>
        <ul className="font-mono text-sm space-y-1">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackOutbound(l.label, l.href, 'links page')}
                className="text-[var(--accent)] hover:text-white/60 transition-colors"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
