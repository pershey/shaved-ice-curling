// What the boardwalk remembers between visits: stalls beaten, problems solved, sound and match length.
const KEY = 'hammer-and-scoop';
const fresh = { stalls: [], solved: [], loud: true, ends: 6, stones: 8 };

export function loadProgress() {
  try { return { ...fresh, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...fresh }; }
}

export function saveProgress(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private window: play on without a memory */ }
}

export function mark(list, item) {
  if (!list.includes(item)) list.push(item);
}
