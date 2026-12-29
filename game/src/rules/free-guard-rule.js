// Five-rock rule: until five stones have been thrown, nobody may knock the other side's guards out of play.
import { FAR_HOG, TEE } from './sheet-lines.js';
import { inHouse } from './count-the-house.js';

export const PROTECTED_THROWS = 5;

export const isGuard = (s) => s.x > FAR_HOG && s.x < TEE && !inHouse(s);

export function guardsUnderRule(stones, thrower, throwNo) {
  return throwNo < PROTECTED_THROWS ? stones.filter((s) => s.team !== thrower && isGuard(s)).map((s) => s.id) : [];
}

/** True when a protected guard was among the stones that left the sheet. */
export function guardWasTaken(protectedIds, gone) {
  return gone.some((g) => protectedIds.includes(g.stone.id));
}
