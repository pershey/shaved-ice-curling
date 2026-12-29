// Last-stone problems: Cherry throws the final stone of an end. Stones are [side, metres short of the tee, across, coat];
// heaps are [metres short of the tee, across]; lanes are swept strips [across at the hog, across at the tee]. need is what Cherry must count.
const C = 0, L = 1;
export const PROBLEMS = [
  { name: 'Open Door', stall: 'soda', need: 1, stones: [[L, 0.5, 0.6, 0.1]], tip: 'Sweep it all the way.' },
  { name: 'Pudding in the Road', stall: 'soda', need: 1, stones: [[L, 2.74, 0.19, 0.96], [L, 0.51, 0.18, 0.2]], tip: 'Turn the handle and let it walk round.' },
  { name: 'Two Knocks', stall: 'soda', need: 1, stones: [[L, 0.1, 0, 0.8]], tip: 'A slim stone only cracks it. Bring weight.' },
  { name: 'Raise the Roof', stall: 'melon', need: 2, stones: [[C, 1.9, 0.1, 0.2], [L, -0.6, 0.9, 0.1]], tip: 'Your own guard is the second point.' },
  { name: 'Thin Slice', stall: 'melon', need: 1, stones: [[L, 2.6, -0.55, 0.7], [L, 2.6, 0.55, 0.7], [L, 0, 0.5, 0.1]], tip: 'Only a slim stone fits.' },
  { name: 'Wide Load', stall: 'milk', need: 1, stones: [[L, -0.45, -0.47, 0.35], [L, 0, 0.92, 0.15], [L, 3.12, -0.17, 0.75]], tip: 'Fat stones are measured from their edge.' },
  { name: 'Speed Bump', stall: 'soda', need: 1, stones: [[L, 0.16, 0.64, 0.1], [L, 2.42, 0.11, 0.73]], heaps: [[2.13, -0.17]], tip: 'The brush only skims a heap. Go round it.' },
  { name: 'The Long Walk', stall: 'grape', need: 1, stones: [[L, 3.25, 0.34, 1.2], [L, 1.88, 0.1, 0.77], [L, 0.35, 0.53, 0.13]], tip: 'Swingy ice. Aim a metre wide.' },
  { name: 'Shoulder to Shoulder', stall: 'kinako', need: 2, stones: [[C, 0.18, 0.7, 0.2], [L, -0.09, -0.28, 0.06], [L, -0.69, 0.53, 0.1], [L, 2.17, 0.42, 0.9]], tip: 'Tap one, keep the other.' },
  { name: 'Clean Plate', stall: 'ginger', need: 1, stones: [[L, 0, 0, 0], [L, -0.5, 0.1, 0]], tip: 'Bare stones fly.' },
  { name: 'Borrowed Lane', stall: 'soda', need: 1, stones: [[L, -0.25, 0.38, 0.3], [L, 3.32, 0.26, 0.85]], lanes: [[0.5, 0]], tip: 'Somebody already swept it for you.' },
  { name: 'Leave It Be', stall: 'milk', need: 1, stones: [[L, 0.4, 0.7, 0.4], [L, 0.4, -0.7, 0.4]], tip: 'No brooms. Let it eat.' },
  { name: 'Three in the Bowl', stall: 'soda', need: 3, stones: [[C, -0.4, 0.5, 0.1], [C, 0.6, -0.6, 0.2], [L, 0.1, -1.3, 0.2]], tip: 'A plain draw, under pressure.' },
  { name: 'Knock Knock', stall: 'melon', need: 1, stones: [[L, 2.4, 0, 0.1], [L, 0.2, 0.35, 0.3]], tip: 'Through the guard, with weight.' },
  { name: 'Corner Table', stall: 'grape', need: 1, stones: [[L, 1.72, -0.97, 0.6], [L, 0.02, -0.77, 0.03], [L, 2.62, 0.17, 0.97]], tip: 'Come in from the open side.' },
  { name: 'Lumpy Custard', stall: 'melon', need: 1, stones: [[L, 0.3, -0.4, 0.2]], heaps: [[3, -0.5], [2.1, 0.5]], tip: 'Between the heaps.' },
  { name: 'Noon Glare', stall: 'ginger', need: 2, stones: [[C, 0.3, -0.7, 0], [L, -0.3, 0.8, 0]], tip: 'Fast ice. Half the weight you think.' },
  { name: 'Half a Broom', stall: 'soda', need: 1, stones: [[L, 2.7, 0.35, 1], [L, 0.1, 0.45, 0.1]], tip: 'Sweep one side and lean it round.' },
  { name: 'Reef', stall: 'kinako', need: 1, stones: [[L, 2.09, 0.62, 0.55], [L, 2.78, -0.52, 0.63], [L, 0.16, 0.39, 0]], tip: 'Rhubarb left a door on the high side.' },
  { name: 'Four Spoons', stall: 'milk', need: 3, stones: [[C, 0.5, 0.5, 0.2], [C, -0.6, -0.4, 0.2], [L, 0.1, 0, 0.3]], tip: 'Take one, count three.' },
  { name: 'Falling Sugar', stall: 'plum', need: 1, stones: [[L, 2.5, -0.5, 0.6], [L, -0.3, 0.35, 0.1]], tip: 'Fresh ice everywhere. Weight, weight.' },
  { name: 'The Sisters', stall: 'plum', need: 2, stones: [[C, 0.2, 0.6, 0.3], [L, 0.1, -0.1, 0.2]], tip: 'Roll off one, stay by the other.' },
  { name: 'Deep End', stall: 'crank', need: 1, stones: [[L, 1.43, 0.58, 0.8], [L, 0.16, 0.64, 0.1], [L, 2.93, -0.08, 0.72]], heaps: [[3.63, 0.77]], tip: 'Deepest sheet there is.' },
  { name: 'Hammer and Scoop', stall: 'crank', need: 2, stones: [[C, 0.67, 0.46, 0.35], [L, 2.42, 0.94, 0.97], [L, 0.1, -0.43, 0.2], [L, -1.02, -0.5, 0.1]], heaps: [[2.5, -0.82]], tip: 'Everything you know.' },
];
