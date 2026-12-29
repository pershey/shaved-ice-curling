// Eight stalls along the boardwalk. Each shaves its ice its own way and pours its own house.
// depth, lumpy: the sheet. sticky: how fast stones fatten. slow, curl: the slide. top: ice sprinkled after every stone.
// syrup: twelve-foot, four-foot, button.
export const STALLS = [
  { id: 'soda', name: 'Soda Pier', skip: 'fumi', depth: 1, lumpy: 0.35, sticky: 1, slow: 1, curl: 1, top: 0.3,
    syrup: ['#1f9be6', '#37c871', '#fff2b0'], deck: '#c98d56', cloth: ['#ff5a4f', '#fff6e6'], ice: 'Even ice, honest curl. Learn the two calls here.' },
  { id: 'melon', name: 'Melon Yard', skip: 'dez', depth: 1.05, lumpy: 1.3, sticky: 1, slow: 1, curl: 1, top: 0.3,
    syrup: ['#2fbf74', '#ff8fb0', '#fff7d6'], deck: '#a9764a', cloth: ['#3fae6b', '#f4ffe9'], ice: 'Hand-shaved in heaps. Read the lumps or run into them.' },
  { id: 'kinako', name: 'Kinako Steps', skip: 'rhubarb', depth: 1.25, lumpy: 0.5, sticky: 0.62, slow: 1.05, curl: 0.9, top: 0.35,
    syrup: ['#8a5a2b', '#2fa7c9', '#fff0c2'], deck: '#d8b27a', cloth: ['#b5762f', '#fff3dc'], ice: 'Dry as flour. Stones stay slim, however deep it lies.' },
  { id: 'milk', name: 'Milk Lane', skip: 'nia', depth: 0.95, lumpy: 0.3, sticky: 1.5, slow: 0.97, curl: 1, top: 0.3,
    syrup: ['#ff9ec4', '#58b7f0', '#ffffff'], deck: '#b9c6d6', cloth: ['#6fa8ef', '#ffffff'], ice: 'Condensed milk in the mix. Everything sticks to everything.' },
  { id: 'grape', name: 'Grape Cellar', skip: 'tomasz', depth: 1, lumpy: 0.5, sticky: 1, slow: 1, curl: 1.65, top: 0.28,
    syrup: ['#7b4bd1', '#45c7b2', '#ffe9a8'], deck: '#7f5a3c', cloth: ['#7b4bd1', '#f3eaff'], ice: 'Swingy ice. A stone will walk a metre and a half round a wall.' },
  { id: 'ginger', name: 'Ginger Noon', skip: 'bo', depth: 0.62, lumpy: 0.3, sticky: 1, slow: 0.8, curl: 0.85, top: 0.14,
    syrup: ['#1d7fc4', '#7fd34a', '#fff2b0'], deck: '#e0a765', cloth: ['#ff9a3d', '#fff6e0'], ice: 'Half melted by lunch. Thin, quick, and hard to stop on.' },
  { id: 'plum', name: 'Plum Rain', skip: 'plum', depth: 0.85, lumpy: 0.4, sticky: 1.05, slow: 1, curl: 1.1, top: 0.55,
    syrup: ['#b23a86', '#4cc3e8', '#ffeef6'], deck: '#9a6d58', cloth: ['#c04f9b', '#fff0f8'], ice: 'Fresh ice sifts down after every stone. No lane lasts.' },
  { id: 'crank', name: 'The Big Crank', skip: 'crank', depth: 1.3, lumpy: 0.7, sticky: 1.15, slow: 1, curl: 1.2, top: 0.4,
    syrup: ['#1652a8', '#2fc6a0', '#ffe27a'], deck: '#8d5b3a', cloth: ['#1f3f73', '#ffd34d'], ice: 'The deepest sheet on the boardwalk, straight off the great wheel.' },
];

export const stallById = (id) => STALLS.find((s) => s.id === id);
