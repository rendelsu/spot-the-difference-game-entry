// The quiet changes. Six mutation kinds, chosen on well-spaced objects so a
// scene reads fair: every difference is findable, none hides behind another.

import { rngFor, pick, range } from './random.js';
import { paletteFor } from './scenes.js';

export const MUTATIONS = ['recolor', 'vanish', 'grow', 'shift', 'flip', 'twin'];
const MUTATABLE = new Set(['boat', 'house', 'balloon', 'lamp', 'flower', 'tent', 'cat',
  'fish', 'tree', 'pine', 'bird', 'mushroom', 'cactus', 'snowman', 'lighthouse',
  'windmill', 'sun', 'moon', 'cloud', 'bunting', 'rock', 'wave', 'star', 'bridge']);

export function makeDifferences(scene, seedLabel) {
  const rng = rngFor(seedLabel + ':diffs:' + scene.index);
  const candidates = scene.objects
    .filter((o) => MUTATABLE.has(o.kind) && o.s >= 26)
    .map((o) => ({ o, w: o.s * (0.6 + rng() * 0.8) }))
    .sort((a, b) => b.w - a.w).map((e) => e.o);
  const chosen = [];
  for (const o of candidates) {
    if (chosen.length >= scene.diffCount) break;
    if (chosen.some((c) => Math.hypot(c.x - o.x, c.y - o.y) < 108)) continue;
    if (chosen.filter((c) => c.kind === o.kind).length >= 2) continue;
    chosen.push(o);
  }
  for (const o of candidates) { // relax spacing only if the scene is crowded
    if (chosen.length >= scene.diffCount) break;
    if (!chosen.includes(o)) chosen.push(o);
  }
  const kinds = [...MUTATIONS].sort(() => rng() - 0.5);
  const diffs = chosen.map((o, i) => {
    let kind = kinds[i % kinds.length];
    if (kind === 'flip' && ['sun', 'moon', 'star', 'flower', 'lamp'].includes(o.kind)) kind = 'grow';
    if (kind === 'twin' && o.s > 110) kind = 'recolor';
    return { id: i, objectId: o.id, kind, x: o.x, y: o.y, r: Math.max(26, o.r + 8), found: false, hinted: false };
  });
  return diffs;
}

// Paint list for the right-hand dawn: same objects, mutations applied.
export function mutatedObjects(scene, diffs, seedLabel) {
  const rng = rngFor(seedLabel + ':mutate:' + scene.index);
  const byId = new Map(diffs.map((d) => [d.objectId, d]));
  const out = [];
  for (const o of scene.objects) {
    const d = byId.get(o.id);
    if (!d) { out.push(o); continue; }
    const m = { ...o };
    if (d.kind === 'vanish') { d.x = o.x; d.y = o.y; continue; }
    if (d.kind === 'recolor') {
      const options = paletteFor(o.kind).filter((c) => c !== o.c);
      m.c = options.length ? pick(rng, options) : '#ff2e88';
    } else if (d.kind === 'grow') { m.s = o.s * (rng() < 0.5 ? 0.58 : 1.5); }
    else if (d.kind === 'shift') { m.x = o.x + range(rng, 34, 52) * (o.x > 300 ? -1 : 1); d.x = (o.x + m.x) / 2; }
    else if (d.kind === 'flip') { m.flip = -o.flip; }
    else if (d.kind === 'twin') {
      out.push(o);
      const twin = { ...o, id: o.id + 10000, x: o.x + o.s * 0.85, s: o.s * 0.82, seed: o.seed + 7 };
      d.x = twin.x; d.y = twin.y;
      out.push(twin);
      continue;
    }
    out.push(m);
  }
  out.sort((a, b) => a.y - b.y);
  return out;
}
