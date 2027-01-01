# shaved-ice-curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/pershey/shaved-ice-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/pershey/shaved-ice-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**HAMMER & SCOOP** is a curling game on a giant shaved ice at the seaside, seen from above and played with a mouse
in a desktop browser. It is plain static files with three.js (MIT) vendored beside them and no network request;
every sound is made with Web Audio.

The one rule: **a stone you sweep stays slim and runs far. A stone you leave alone rolls itself fat**, up to twice as
wide and twice the weight. So every call is a choice between a 40 cm stone that slips through a gap and a 75 cm one
that fills it.

- One side holds the hammer and throws last. The other holds the scoop, and tips one heap of ice wherever it wants a
  wall before the first stone. A draw dies in the heap and a hit limps out of it, and no knock can clear it away
- Point at a mark and three calls are played out on the real sheet. Sweep it: slim and straight. Hook it: sweep one
  half of the path, and the ice left on the other half drags the stone a metre round a guard. Leave it: fat and heavy
- Each call says what it would score, how many times in ten it comes off, and what a miss usually leaves. The odds are
  ten real throws on the real sheet, each with a slightly different slip of the hand
- While the stone runs, the ice shows both endings: where it stops swept, where it stops left alone, and the score of
  each. Stones that count wear their number
- A hard knock cracks about half a fat stone's coat off and hardly moves it. The next one does
- Eight stalls, each shaving its ice its own way and pouring its own syrup house, and eight skips with their own habits
- 24 last-stone problems, matches of 4 to 10 ends with the five-rock rule, and two players on one mouse

Play it: `node serve.ts`, then open http://localhost:8080. Point at a mark, F goes round SWEEP, HOOK and LEAVE, the wheel or
1 to 4 sets the weight, Q and E turn the handle. Hold the button and let go on the mark, then hold to sweep. Above or
below the stone sweeps one half. Shift hurries, Esc pauses.

Hand it in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. three.js is MIT licensed, copyright its authors.
