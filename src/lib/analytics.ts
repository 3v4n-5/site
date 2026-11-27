// GoatCounter: page views, where visitors came from, and which outbound links they follow.
// No cookies. Dashboard at https://<CODE>.goatcounter.com (private unless made public there).
// Leave CODE empty to switch analytics off. count.js itself skips localhost.
const CODE = '3v4n'

type Vars = { path: string; title?: string; referrer?: string; event?: boolean }
type GC = { no_onload?: boolean; count?: (v: Vars) => void }

declare global {
  interface Window {
    goatcounter?: GC
  }
}

// Where this visit came from, read once before any navigation: a ?ref= or utm tag on the
// first URL (tag bio links, since Instagram's in-app browser often hides the referrer),
// otherwise the browser's referrer.
const landing = new URLSearchParams(window.location.search)
const firstReferrer =
  landing.get('ref') || landing.get('utm_source') || landing.get('utm_campaign') || document.referrer

const queue: Vars[] = []
let ready = false
let first = true

function send(v: Vars) {
  if (ready) window.goatcounter?.count?.(v)
  else queue.push(v)
}

export function initAnalytics() {
  if (!CODE) return
  window.goatcounter = { no_onload: true }   // the router counts each page itself
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://gc.zgo.at/count.js'
  s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`
  s.addEventListener('load', () => {
    ready = true
    for (const v of queue.splice(0)) window.goatcounter?.count?.(v)
  })
  document.head.appendChild(s)
}

// One per route change. Only the first carries the outside referrer; later ones are
// moves within the site.
export function trackPageview(path: string) {
  if (!CODE) return
  send({ path, referrer: first ? firstReferrer : '' })
  first = false
}

// A click on an outbound link, e.g. the links page's Instagram entry.
export function trackOutbound(label: string, href: string, from: string) {
  if (!CODE) return
  send({ path: `out: ${label}`, title: `${href} (from ${from})`, referrer: '', event: true })
}
