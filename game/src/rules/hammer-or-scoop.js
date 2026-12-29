// Each end one side holds the hammer (the last stone) and the other holds the scoop (one heap of ice, tipped first).
export const holderOfScoop = (hammer) => 1 - hammer;

/** Who throws stone number n (0 to 15)? The side without the hammer always leads. */
export const throwerOf = (n, hammer) => (n % 2 === 0 ? 1 - hammer : hammer);

/** Score and you hand the hammer over, and pick up the scoop. A blank end keeps things as they are. */
export const hammerAfter = (hammer, scorer) => (scorer === null ? hammer : 1 - scorer);

export const isLastStone = (n, stonesAnEnd) => n === stonesAnEnd - 1;
