// What the boardwalk remembers between visits: stalls beaten, problems solved, sound and match length.
const KEY = 'hammer-and-scoop';
const fresh = { stalls: [], solved: [], loud: true, ends: 6, stones: 8 };

export function loadProgress() {
  const clean = { ...fresh, stalls: [], solved: [] };
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) || '{}');
    // Take back only what still has the right shape: a damaged save costs a line of it, not the game.
    for (const k of Object.keys(fresh)) if (typeof kept[k] === typeof fresh[k] && Array.isArray(kept[k]) === Array.isArray(fresh[k])) clean[k] = kept[k];
  } catch { /* unreadable: start afresh */ }
  return clean;
}

export function saveProgress(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private window: play on without a memory */ }
}

export function mark(list, item) {
  if (!list.includes(item)) list.push(item);
}
