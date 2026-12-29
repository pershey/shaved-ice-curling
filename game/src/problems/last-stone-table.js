// Last-stone problems: Cherry throws the final stone of an end. Stones are [side, metres short of the tee, across, coat];
// heaps are [metres short of the tee, across]; lanes are swept strips [across at the hog, across at the tee]. need is what Cherry must count.
const C = 0, L = 1;
export const PROBLEMS = [
  { name: 'Open Door', stall: 'soda', need: 1, stones: [[L, 0.5, 0.6, 0.1]], tip: 'Sweep it all the way.' },
  { name: 'Pudding in the Road', stall: 'soda', need: 1, stones: [[L, 3, 0.35, 0.9], [L, 0.3, 0.5, 0.05]], tip: 'Turn the handle and let it walk round.' },
  { name: 'Two Knocks', stall: 'soda', need: 1, stones: [[L, 0.1, 0, 0.8]], tip: 'A slim stone only cracks it. Bring weight.' },
  { name: 'Raise the Roof', stall: 'melon', need: 2, stones: [[C, 1.9, 0.1, 0.2], [L, -0.6, 0.9, 0.1]], tip: 'Your own guard is the second point.' },
  { name: 'Thin Slice', stall: 'melon', need: 1, stones: [[L, 2.6, -0.55, 0.7], [L, 2.6, 0.55, 0.7], [L, 0, 0.5, 0.1]], tip: 'Only a slim stone fits.' },
  { name: 'Wide Load', stall: 'milk', need: 1, stones: [[L, -0.1, -0.75, 0.2], [L, 0.1, 0.8, 0.2]], tip: 'Fat stones are measured from their edge.' },
  { name: 'Speed Bump', stall: 'soda', need: 1, stones: [[L, 0, 0.55, 0.1]], heaps: [[2.4, 0]], tip: 'Round it, or sweep a gap through it.' },
  { name: 'The Long Walk', stall: 'grape', need: 1, stones: [[L, 3.2, 0.5, 1], [L, 1.9, 0.35, 0.8], [L, 0.1, 0.45, 0.1]], tip: 'Swingy ice. Aim a metre wide.' },
  { name: 'Shoulder to Shoulder', stall: 'kinako', need: 2, stones: [[C, 0.3, 0.45, 0.1], [L, 0.2, -0.5, 0.1], [L, -0.7, 0.3, 0.1]], tip: 'Tap one, keep the other.' },
  { name: 'Clean Plate', stall: 'ginger', need: 1, stones: [[L, 0, 0, 0], [L, -0.5, 0.1, 0]], tip: 'Bare stones fly.' },
  { name: 'Borrowed Lane', stall: 'soda', need: 1, stones: [[L, 0.1, 0.35, 0.2]], lanes: [[0.5, 0]], tip: 'Somebody already swept it for you.' },
  { name: 'Leave It Be', stall: 'milk', need: 1, stones: [[L, 0.4, 0.7, 0.4], [L, 0.4, -0.7, 0.4]], tip: 'No brooms. Let it eat.' },
  { name: 'Three in the Bowl', stall: 'soda', need: 3, stones: [[C, -0.4, 0.5, 0.1], [C, 0.6, -0.6, 0.2], [L, 0.1, -1.3, 0.2]], tip: 'A plain draw, under pressure.' },
  { name: 'Knock Knock', stall: 'melon', need: 1, stones: [[L, 2.4, 0, 0.1], [L, 0.2, 0.35, 0.3]], tip: 'Through the guard, with weight.' },
  { name: 'Corner Table', stall: 'grape', need: 1, stones: [[L, 1.9, -0.9, 0.8], [L, 0.3, -0.9, 0.1]], tip: 'Come in from the open side.' },
  { name: 'Lumpy Custard', stall: 'melon', need: 1, stones: [[L, 0.3, -0.4, 0.2]], heaps: [[3, -0.5], [2.1, 0.5]], tip: 'Between the heaps.' },
  { name: 'Noon Glare', stall: 'ginger', need: 2, stones: [[C, 0.3, -0.7, 0], [L, -0.3, 0.8, 0]], tip: 'Fast ice. Half the weight you think.' },
  { name: 'Half a Broom', stall: 'soda', need: 1, stones: [[L, 2.7, 0.35, 1], [L, 0.1, 0.45, 0.1]], tip: 'Sweep one side and lean it round.' },
  { name: 'Reef', stall: 'kinako', need: 1, stones: [[L, 2.3, 0.45, 0.7], [L, 2.9, -0.75, 0.7], [L, 0.1, 0.4, 0.1]], tip: 'Rhubarb left a door on the high side.' },
  { name: 'Four Spoons', stall: 'milk', need: 3, stones: [[C, 0.5, 0.5, 0.2], [C, -0.6, -0.4, 0.2], [L, 0.1, 0, 0.3]], tip: 'Take one, count three.' },
  { name: 'Falling Sugar', stall: 'plum', need: 1, stones: [[L, 2.5, -0.5, 0.6], [L, -0.3, 0.35, 0.1]], tip: 'Fresh ice everywhere. Weight, weight.' },
  { name: 'The Sisters', stall: 'plum', need: 2, stones: [[C, 0.2, 0.6, 0.3], [L, 0.1, -0.1, 0.2]], tip: 'Roll off one, stay by the other.' },
  { name: 'Deep End', stall: 'crank', need: 1, stones: [[L, 1.5, 0.6, 0.9], [L, 0, 0.55, 0.2]], heaps: [[3.4, 0.4]], tip: 'Deepest sheet there is.' },
  { name: 'Hammer and Scoop', stall: 'crank', need: 2, stones: [[C, 0.4, 0.6, 0.4], [L, 2.7, 0.75, 1], [L, 0.2, -0.65, 0.3], [L, -0.9, -0.6, 0.1]], heaps: [[2.2, -0.9]], tip: 'Everything you know.' },
];
