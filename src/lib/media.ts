// One player at a time, site-wide. Each embed registers a pause function; when one
// reports that it started, every other registered player is paused.

type Entry = { pause: () => void }

const players = new Set<Entry>()

export function registerPlayer(pause: () => void) {
  const entry: Entry = { pause }
  players.add(entry)
  return {
    started() {
      for (const p of players) if (p !== entry) p.pause()
    },
    dispose() {
      players.delete(entry)
    },
  }
}
