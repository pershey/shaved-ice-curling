// Every painted line and ring on the sheet, in metres. x runs from the hack to the back boards, y across the sheet.
export const SHEET = { x0: -0.8, x1: 22.4, half: 2.4 };
export const HACK = 0.4;
export const NEAR_HOG = 3.2;
export const FAR_HOG = 12.8;
export const TEE = 19.4;
export const RINGS = { twelve: 1.83, eight: 1.22, four: 0.61, button: 0.17 };
export const BACK_LINE = TEE + RINGS.twelve;
export const STONES_A_SIDE = 8;

/** Distance from a point to the middle of the button. */
export function toButton(x, y) {
  return Math.hypot(x - TEE, y);
}
