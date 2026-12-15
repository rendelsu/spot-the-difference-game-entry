// SECOND DAWN — one harbor, two mornings.
// A spot-the-difference voyage: 12 scenes, 84 hidden differences, 4 modes.
// Every scene is drawn twice from one object list; the right dawn quietly
// changes a few objects (recolor, vanish, grow, shift, flip, twin).

export const VIEW = { w: 1280, h: 720 };
export const PANEL = { w: 596, h: 452, y: 132, leftX: 28, rightX: 656 };
export const MODES = [
  { id: 'voyage', name: 'VOYAGE', blurb: '12 scenes in order, a tide-clock on each' },
  { id: 'sprint', name: 'SPRINT', blurb: '90 seconds, endless dawns, combo pays' },
  { id: 'zen', name: 'ZEN', blurb: 'no clock, no penalty, just looking' },
  { id: 'daily', name: 'DAILY', blurb: "today's seed, the same dawn for everyone" },
];
export const SCORE = { find: 100, comboStep: 25, hintCost: 60, missCost: 40, missSeconds: 4 };
export const HINTS_PER_SCENE = 3;
