// The skip shouting down the ice: which way to brush, and only when it changes what the house would count.
const HOLD = 0.5;

/** Two words worth shouting, or null when both ways count the same. */
function wordsFor({ swept, left }, sweeping) {
  const gain = (swept.out ? -9 : swept.lies) - (left.out ? -9 : left.lies);
  if (gain > 0) return ['sweep', sweeping ? 'HURRY HARD!' : 'SWEEP!'];
  if (gain < 0) return ['lift', sweeping ? 'BROOMS UP!' : 'LEAVE IT!'];
  return null;
}

export function buildShout(box) {
  let was = '', since = 0;
  return (g, dt) => {
    const { turn, phase } = g;
    const mine = turn && phase === 'run' && turn.ahead && !g.sides[turn.team].skip;
    const words = mine ? wordsFor(turn.ahead, turn.offset !== null) : null;
    const now = words ? words.join('|') : '';
    // Forecasts flicker while a stone is far off. A skip who changes the call ten times a second is no help.
    since = now === was ? 0 : since + dt;
    if (now === was || (phase === 'run' && was && since < HOLD)) return;
    was = now;
    since = 0;
    box.className = words ? `up ${words[0]}` : '';
    if (words) box.textContent = words[1];
  };
}
