// Lantern League match constants: one floodlit pitch, two invented clubs.
export const W = 1280, H = 800;
export const PITCH = { x: 92, y: 118, w: 1096, h: 574 };
export const GOAL_H = 150;
export const MATCH_SECONDS = 150; // shown as a full 90-minute clock
export const TEAMS = [
  { id: 0, name: 'EMBER CITY', short: 'EMB', shirt: '#12b5a5', trim: '#e8fff9', shorts: '#073b4c', dir: 1 },
  { id: 1, name: 'VELVET ROVERS', short: 'VEL', shirt: '#e63973', trim: '#ffe3ee', shorts: '#2b1035', dir: -1 },
];
// Six-a-side shapes: keeper, two defenders, two midfielders, one striker.
export const FORMATION = [
  { role: 'GK', x: 0.045, y: 0.50, name: 'Noor' },
  { role: 'DF', x: 0.20, y: 0.28, name: 'Bram' },
  { role: 'DF', x: 0.20, y: 0.72, name: 'Sinta' },
  { role: 'MF', x: 0.38, y: 0.36, name: 'Kiko' },
  { role: 'MF', x: 0.38, y: 0.64, name: 'Rafi' },
  { role: 'ST', x: 0.47, y: 0.50, name: 'Laras' },
];
export const ROVER_NAMES = ['Mira', 'Dario', 'Pia', 'Tomas', 'June', 'Vega'];
export const COMMENTARY = {
  kickoff: 'Under the lanterns, the Night Final is under way!',
  pass: 'Ember City move it crisply through midfield.',
  tackle: 'A crunching tackle wins it back!',
  save: 'What a save! The keeper read it all the way.',
  goalHome: 'GOAL! Ember City light up the night!',
  goalAway: 'Goal for Velvet Rovers against the run of play.',
  post: 'Off the woodwork! So close!',
  fulltime: 'The final whistle echoes around the ground.',
};
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
