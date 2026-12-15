// The twelve dawns. Each scene is one object list painted twice; the second
// painting mutates a handful of objects (see differences.js). Placement is
// seeded, so a scene is identical every visit and the daily seed is shared.

import { rngFor, pick, range, intRange } from './random.js';
import { PANEL } from './config.js';

const W = PANEL.w, H = PANEL.h;

export const SCENE_DEFS = [
  { name: 'Harbor Dawn', place: 'the lighthouse point', diffs: 5, sky: ['#ffd9a0', '#ff9e7d'], far: '#8a6a8f', ground: '#2e6f8e', groundY: 0.68, water: true,
    heroes: [['lighthouse', .16, .62, 150], ['boat', .52, .78, 92], ['boat', .8, .7, 64], ['sun', .82, .2, 74]],
    scatter: [['cloud', 5, .06, .3], ['bird', 6, .12, .42], ['wave', 9, .72, .95], ['lamp', 3, .6, .66], ['rock', 4, .66, .72]] },
  { name: 'Pine Hollow', place: 'the woodcutter cabin', diffs: 5, sky: ['#bfe3ff', '#e8f6ff'], far: '#7fa8c9', ground: '#4e7d4a', groundY: 0.66,
    heroes: [['house', .5, .68, 128], ['pine', .14, .7, 150], ['pine', .86, .72, 132], ['sun', .16, .16, 62]],
    scatter: [['pine', 7, .55, .78], ['cloud', 4, .06, .26], ['mushroom', 6, .8, .95], ['flower', 10, .82, .97], ['bird', 4, .14, .36]] },
  { name: 'Balloon Fair', place: 'the meadow of lifts', diffs: 6, sky: ['#aee2ff', '#fff3c9'], far: '#9db8d2', ground: '#79b657', groundY: 0.74,
    heroes: [['balloon', .24, .3, 118], ['balloon', .68, .22, 92], ['tent', .5, .82, 104]],
    scatter: [['balloon', 5, .12, .45], ['cloud', 5, .05, .3], ['tree', 5, .66, .8], ['flower', 12, .84, .97], ['bird', 5, .1, .34]] },
  { name: 'Night Market', place: 'lantern row', diffs: 6, sky: ['#2b2a55', '#7a4a7e'], far: '#3a3566', ground: '#4a3350', groundY: 0.72, stars: true,
    heroes: [['house', .22, .72, 116], ['house', .78, .72, 116], ['moon', .84, .16, 58]],
    scatter: [['lamp', 8, .5, .74], ['bunting', 4, .3, .44], ['star', 14, .04, .4], ['cat', 4, .82, .94], ['tent', 3, .76, .86]] },
  { name: 'Snow Village', place: 'the quiet roofs', diffs: 6, sky: ['#cfe6ff', '#ffffff'], far: '#a9c6e2', ground: '#eef6ff', groundY: 0.7,
    heroes: [['house', .3, .7, 118], ['snowman', .68, .8, 96], ['pine', .88, .72, 128]],
    scatter: [['pine', 6, .58, .8], ['cloud', 4, .06, .24], ['lamp', 4, .66, .76], ['bird', 4, .12, .3], ['rock', 5, .84, .96]] },
  { name: 'Desert Oasis', place: 'the last well', diffs: 7, sky: ['#ffe3ae', '#ffb37d'], far: '#d99a63', ground: '#edc07c', groundY: 0.66,
    heroes: [['tent', .3, .76, 112], ['cactus', .76, .74, 118], ['sun', .18, .18, 80]],
    scatter: [['cactus', 5, .68, .88], ['rock', 7, .78, .96], ['cloud', 3, .06, .22], ['bird', 5, .14, .38], ['flower', 6, .86, .97]] },
  { name: 'Rainy Rooftops', place: 'chimney street', diffs: 7, sky: ['#8fa8bf', '#c9d6e2'], far: '#6d8299', ground: '#54677c', groundY: 0.78,
    heroes: [['house', .24, .78, 132], ['house', .62, .78, 118], ['cat', .44, .6, 54]],
    scatter: [['cloud', 6, .05, .28], ['lamp', 5, .7, .84], ['cat', 4, .55, .72], ['bird', 6, .16, .4], ['flower', 6, .88, .97]] },
  { name: 'Coral Cove', place: 'the glass shallows', diffs: 7, sky: ['#b8f1e4', '#eafff6'], far: '#6fb7a5', ground: '#2a9db8', groundY: 0.6, water: true,
    heroes: [['boat', .3, .56, 96], ['lighthouse', .86, .58, 120], ['sun', .14, .16, 64]],
    scatter: [['fish', 8, .7, .94], ['wave', 8, .64, .92], ['cloud', 4, .06, .26], ['bird', 5, .12, .34], ['flower', 6, .9, .98]] },
  { name: 'Autumn Orchard', place: 'cider rows', diffs: 8, sky: ['#ffd9b0', '#fff0d6'], far: '#b98a6a', ground: '#8a9a4a', groundY: 0.7,
    heroes: [['tree', .26, .66, 146], ['house', .74, .7, 112], ['cat', .52, .86, 56]],
    scatter: [['tree', 6, .58, .8], ['flower', 10, .84, .97], ['cloud', 4, .06, .26], ['bird', 5, .12, .36], ['mushroom', 5, .84, .95]] },
  { name: 'Star Observatory', place: 'the hill of lenses', diffs: 8, sky: ['#141b3d', '#3d3a6e'], far: '#262a52', ground: '#2e3358', groundY: 0.74, stars: true,
    heroes: [['house', .5, .74, 124], ['moon', .16, .18, 66], ['pine', .86, .76, 118]],
    scatter: [['star', 18, .04, .5], ['pine', 5, .66, .84], ['lamp', 4, .72, .84], ['cat', 3, .84, .94], ['cloud', 3, .1, .3]] },
  { name: 'River Mill', place: 'the turning wheel', diffs: 9, sky: ['#cdeffd', '#fff6d9'], far: '#8fb4a8', ground: '#5d9db8', groundY: 0.72, water: true,
    heroes: [['windmill', .3, .62, 158], ['bridge', .68, .74, 150], ['boat', .82, .86, 72]],
    scatter: [['tree', 6, .6, .78], ['cloud', 5, .06, .28], ['bird', 6, .12, .38], ['wave', 7, .8, .96], ['flower', 8, .8, .95]] },
  { name: 'Festival Pier', place: 'the last dawn', diffs: 10, sky: ['#ffb3c8', '#ffe3b3'], far: '#8a6a9f', ground: '#3a7ca5', groundY: 0.7, water: true,
    heroes: [['lighthouse', .12, .66, 132], ['balloon', .56, .26, 96], ['boat', .78, .8, 88], ['sun', .88, .18, 68]],
    scatter: [['bunting', 5, .34, .5], ['lamp', 6, .62, .74], ['bird', 7, .1, .4], ['wave', 8, .76, .95], ['cloud', 5, .05, .28], ['fish', 5, .84, .96]] },
];

const PALETTES = {
  boat: ['#e4572e', '#2e86ab', '#f2b134', '#7fb069', '#bc4b51'],
  house: ['#f4e1c1', '#e8b4b8', '#a8dadc', '#f1fa8c', '#e0aaff'],
  balloon: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5'],
  lamp: ['#ffd166', '#ff9e6d', '#ffe8a3'],
  flower: ['#ef476f', '#ffd166', '#ffffff', '#c77dff', '#ff8fa3'],
  tent: ['#e4572e', '#2a9d8f', '#e9c46a', '#9b5de5'],
  cat: ['#3a3a4a', '#e07a3f', '#f2ede4', '#8a8a9a'],
  fish: ['#ff9e6d', '#ffd166', '#6dd3ff', '#ff6d9e'],
  tree: ['#e07a3f', '#c94f30', '#e9b44c', '#7fb069'],
  pine: ['#2d6a4f', '#1b4332', '#40916c'],
  bird: ['#3a4a6a', '#6a4a7a', '#2a6a7a'],
  mushroom: ['#e4572e', '#bc4b51', '#e9c46a'],
  bunting: ['#ef476f', '#ffd166', '#06d6a0'],
};

export function paletteFor(kind) { return PALETTES[kind] || ['#ffffff']; }

export function buildScene(index, seedLabel) {
  const def = SCENE_DEFS[index % SCENE_DEFS.length];
  const rng = rngFor(seedLabel + ':' + index + ':' + def.name);
  const objects = [];
  let id = 0;
  const add = (kind, x, y, s) => {
    objects.push({
      id: id++, kind, x: x * W, y: y * H, s,
      c: pick(rng, paletteFor(kind)), flip: rng() < 0.5 ? -1 : 1,
      seed: Math.floor(rng() * 1e9), r: Math.max(16, s * 0.42),
    });
  };
  for (const [kind, x, y, s] of def.heroes) add(kind, x + range(rng, -.015, .015), y, s * range(rng, .94, 1.06));
  for (const [kind, count, yLo, yHi] of def.scatter) {
    const n = intRange(rng, count, count + 2);
    for (let i = 0; i < n; i++) {
      const base = { cloud: 74, bird: 30, wave: 52, lamp: 52, rock: 40, pine: 92, mushroom: 34,
        flower: 30, balloon: 74, tree: 96, star: 22, cat: 46, tent: 84, cactus: 78, fish: 44, bunting: 96 }[kind] || 56;
      add(kind, range(rng, .05, .95), range(rng, yLo, yHi), base * range(rng, .7, 1.25));
    }
  }
  objects.sort((a, b) => a.y - b.y);
  return { index, name: def.name, place: def.place, def, objects, diffCount: def.diffs };
}

export const TOTAL_DIFFS = SCENE_DEFS.reduce((sum, d) => sum + d.diffs, 0);
