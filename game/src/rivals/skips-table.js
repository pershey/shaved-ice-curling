// Eight rival skips. aim and hand are the spread of their line (radians) and weight; the rest is what they like.
// fat: taste for walls. slim: taste for running stones. hit: taste for take-outs. mound: where the scoop goes [metres short of the tee, across].
export const SKIPS = [
  { id: 'fumi', name: 'Auntie Fumi', from: 'Soda Pier', aim: 0.0108, hand: 0.034, fat: 0.4, slim: 0, hit: 0, mound: [1.6, 0], hat: '#f2c14e',
    says: { scoop: 'Mind the heap, dear.', fat: 'Leave it be. It wants to eat.', slim: 'Brooms! Keep it trim!', hit: 'Shoo.', good: 'Tidy. Very tidy.', bad: 'Oh, crumbs.' } },
  { id: 'dez', name: 'Dez Okoro', from: 'Melon Yard', aim: 0.009, hand: 0.0306, fat: 0, slim: 0.4, hit: 0.5, mound: [1.3, 0.4], hat: '#46b06a',
    says: { scoop: 'Speed bump.', fat: 'Big one. Watch it roll.', slim: 'Clean lane, clean shot!', hit: 'Lights out!', good: 'Too easy.', bad: 'Ice bit me.' } },
  { id: 'rhubarb', name: 'Captain Rhubarb', from: 'Kinako Steps', aim: 0.0086, hand: 0.0289, fat: 0.8, slim: -0.2, hit: 0.2, mound: [1.7, -0.3], hat: '#d95d72',
    says: { scoop: 'A reef, right there.', fat: 'Hands off! Let her swell!', slim: 'Scrape the hull!', hit: 'Ram them!', good: 'Harbour made.', bad: 'Man overboard.' } },
  { id: 'nia', name: 'Nia Quill', from: 'Milk Lane', aim: 0.0065, hand: 0.0255, fat: 0, slim: 0.6, hit: -0.2, mound: [1.2, 0.15], hat: '#6d8fe8',
    says: { scoop: 'Exactly there.', fat: 'Forty more centimetres of it.', slim: 'Skin and bone, please.', hit: 'Regrettable, but yes.', good: 'As drawn.', bad: 'I will redo the sum.' } },
  { id: 'tomasz', name: 'Old Tomasz', from: 'Grape Cellar', aim: 0.0058, hand: 0.0238, fat: 0.6, slim: 0, hit: 0, mound: [1.5, 0.45], hat: '#8a62c4',
    says: { scoop: 'You will want to go round.', fat: 'Patience makes the wall.', slim: 'Sweep, children, sweep.', hit: 'Out of my cellar.', good: 'Hm. Drinkable.', bad: 'Corked.' } },
  { id: 'bo', name: 'Bo Lantz', from: 'Ginger Noon', aim: 0.0054, hand: 0.0221, fat: -0.3, slim: 0.3, hit: 0.9, mound: [1.4, -0.4], hat: '#ef8a3c',
    says: { scoop: 'Eat this.', fat: 'Wrecking ball. Stand back.', slim: 'Fast and mean!', hit: 'Crack the coat off it!', good: 'Ha!', bad: 'Who moved that?' } },
  { id: 'plum', name: 'The Plum Sisters', from: 'Plum Rain', aim: 0.0043, hand: 0.0187, fat: 0.3, slim: 0.3, hit: 0.1, mound: [1.7, 0.1], hat: '#c04f9b',
    says: { scoop: 'One lump, or this one?', fat: 'Grow, little pudding.', slim: 'Sweep left! No, both!', hit: 'After you. No, really.', good: 'We told you so.', bad: 'That was her idea.' } },
  { id: 'crank', name: 'Grandmaster Crank', from: 'The Big Crank', aim: 0.0029, hand: 0.0136, fat: 0.4, slim: 0.4, hit: 0.3, mound: [1.2, 0], hat: '#2f3e55',
    says: { scoop: 'I shaved this sheet. I know where it aches.', fat: 'Let the ice decide.', slim: 'Not one flake.', hit: 'Remove that.', good: 'Naturally.', bad: 'Interesting.' } },
];

export const skipById = (id) => SKIPS.find((s) => s.id === id);
