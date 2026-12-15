// SECOND DAWN — game loop and state. Two paintings of one dawn, side by side;
// click what changed. Hints ring a quadrant, the magnifier mirrors both
// panels, misses cost tide-time, combos pay.

import { VIEW, PANEL, MODES, SCORE, HINTS_PER_SCENE } from './config.js';
import { buildScene, SCENE_DEFS } from './scenes.js';
import { makeDifferences, mutatedObjects } from './differences.js';
import { paintPanel, paintFoundMarker } from './render.js';
import { drawBackdrop, drawTopBar, drawBottomBar, drawMenu, drawMap, drawClear, text } from './hud.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

const state = {
  screen: 'menu', mode: 'voyage', modeName: 'VOYAGE', seedLabel: 'second-dawn',
  sceneIndex: 0, scene: null, rightObjects: [], diffs: [],
  score: 0, combo: 0, misses: 0, hintsLeft: HINTS_PER_SCENE, hintsUsed: 0,
  timeLeft: 0, timeLimit: 0, elapsed: 0, message: '', paused: false,
  stars: Array(12).fill(0), lastStars: 0, lastTime: 0,
  mouse: { x: -99, y: -99 }, reticle: { x: PANEL.w / 2, y: PANEL.h / 2, on: false },
  magnifier: false, effects: [], hintRing: null, shake: 0,
  best: Number(localStorage.getItem('second-dawn-best') || 0),
};

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
addEventListener('resize', fitCanvas); fitCanvas();

function startScene(index) {
  state.sceneIndex = index;
  state.scene = buildScene(index, state.seedLabel);
  state.diffs = makeDifferences(state.scene, state.seedLabel);
  state.rightObjects = mutatedObjects(state.scene, state.diffs, state.seedLabel);
  state.misses = 0; state.hintsLeft = HINTS_PER_SCENE; state.hintsUsed = 0;
  state.combo = 0; state.elapsed = 0; state.effects = []; state.hintRing = null; state.paused = false;
  if (state.mode === 'voyage' || state.mode === 'daily') {
    state.timeLimit = 55 + state.diffs.length * 14;
    state.timeLeft = state.timeLimit;
  } else if (state.mode === 'zen') { state.timeLimit = 0; state.timeLeft = 0; }
  state.message = `find ${state.diffs.length} differences — click either picture`;
  state.screen = 'play';
}

function startMode(modeId) {
  state.mode = modeId;
  state.modeName = MODES.find((m) => m.id === modeId).name;
  state.score = 0;
  const today = new Date().toISOString().slice(0, 10);
  state.seedLabel = modeId === 'daily' ? `daily-${today}` : `second-dawn-${Math.floor(Math.random() * 1e9)}`;
  if (modeId === 'sprint') { state.timeLimit = 90; state.timeLeft = 90; }
  startScene(modeId === 'daily' ? (new Date().getDate() % 12) : 0);
  if (modeId === 'sprint') { state.timeLimit = 90; state.timeLeft = 90; }
}

function buttons() {
  if (state.screen === 'menu')
    return MODES.map((m, i) => ({ id: 'mode:' + m.id, label: m.name, x: 490, y: 262 + i * 76, w: 300, h: 52, size: 22 }));
  if (state.screen === 'map')
    return [{ id: 'back', label: '← menu', x: 540, y: 606, w: 200, h: 48 }];
  if (state.screen === 'clear')
    return [
      { id: 'next', label: state.sceneIndex >= 11 ? 'voyage complete → map' : 'next dawn →', x: 440, y: 462, w: 400, h: 54, size: 21 },
      { id: 'menu', label: 'menu', x: 565, y: 528, w: 150, h: 40, size: 16 },
    ];
  return [
    { id: 'hint', label: `hint (H) · ${state.hintsLeft}`, x: 28, y: 600, w: 168, h: 48 },
    { id: 'lens', label: state.magnifier ? 'lens on (M)' : 'lens (M)', x: 212, y: 600, w: 150, h: 48 },
    { id: 'pause', label: state.paused ? 'resume (P)' : 'pause (P)', x: 918, y: 600, w: 150, h: 48 },
    { id: 'map', label: 'voyage map', x: 1084, y: 600, w: 168, h: 48 },
  ];
}

function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) return { side: 'left', lx: x - PANEL.leftX, ly: y - PANEL.y };
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) return { side: 'right', lx: x - PANEL.rightX, ly: y - PANEL.y };
  return null;
}

function markAt(lx, ly) {
  if (state.screen !== 'play' || state.paused) return;
  const hit = state.diffs.find((d) => !d.found && Math.hypot(d.x - lx, d.y - ly) <= d.r + 14);
  if (hit) {
    hit.found = true;
    state.combo += 1;
    const gained = SCORE.find + (state.combo - 1) * SCORE.comboStep;
    state.score += gained;
    state.effects.push({ kind: 'ring', x: hit.x, y: hit.y, r: hit.r, t: 0 });
    state.effects.push({ kind: 'float', x: hit.x, y: hit.y - hit.r - 8, t: 0, label: `+${gained}` });
    sfx.find(state.combo);
    const remain = state.diffs.filter((d) => !d.found).length;
    state.message = remain ? `found one — ${remain} to go` : 'that was the last one';
    if (remain === 0) sceneClear();
  } else {
    state.combo = 0; state.misses += 1;
    state.effects.push({ kind: 'miss', x: lx, y: ly, t: 0 });
    state.shake = 0.25;
    sfx.miss();
    if (state.mode !== 'zen') {
      state.score = Math.max(0, state.score - SCORE.missCost);
      if (state.timeLimit) state.timeLeft = Math.max(0, state.timeLeft - SCORE.missSeconds);
      state.message = `not there — −${SCORE.missSeconds}s of tide`;
    } else state.message = 'not there — keep looking';
  }
}

function sceneClear() {
  state.lastTime = state.elapsed;
  const par = 26 + state.diffs.length * 7;
  state.lastStars = state.misses === 0 && state.hintsUsed === 0 && state.elapsed < par ? 3
    : state.misses <= 2 && state.hintsUsed <= 1 ? 2 : 1;
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], state.lastStars);
  if (state.mode === 'sprint') {
    state.score += 250;
    state.timeLeft += 12;
    state.message = 'dawn read — +12s, next dawn';
    startScene((state.sceneIndex + 1) % 12);
    state.timeLimit = 90; // sprint clock keeps running across dawns
    return;
  }
  if (state.mode === 'voyage' && state.sceneIndex === 11 && state.score > state.best) {
    state.best = state.score;
    localStorage.setItem('second-dawn-best', String(state.best));
  }
  sfx.clear();
  state.screen = 'clear';
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  const left = state.diffs.filter((d) => !d.found);
  if (!left.length || state.hintsLeft <= 0) { state.message = 'no hints left in this dawn'; return; }
  state.hintsLeft -= 1; state.hintsUsed += 1;
  state.score = Math.max(0, state.score - SCORE.hintCost);
  const d = left[Math.floor(Math.random() * left.length)];
  d.hinted = true;
  state.hintRing = { x: d.x, y: d.y, t: 0 };
  state.message = 'the bell rings somewhere in that ring';
  sfx.hint();
}

function act(id) {
  ensureAudio(); sfx.click();
  if (id.startsWith('mode:')) startMode(id.slice(5));
  else if (id === 'hint') useHint();
  else if (id === 'lens') state.magnifier = !state.magnifier;
  else if (id === 'pause') state.paused = !state.paused;
  else if (id === 'map') state.screen = 'map';
  else if (id === 'back' || id === 'menu') state.screen = 'menu';
  else if (id === 'next') {
    if (state.sceneIndex >= 11) state.screen = 'map';
    else startScene(state.sceneIndex + 1);
  }
}

canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  state.mouse.x = (e.clientX - r.left) * (VIEW.w / r.width);
  state.mouse.y = (e.clientY - r.top) * (VIEW.h / r.height);
  const p = panelAt(state.mouse.x, state.mouse.y);
  if (p) { state.reticle.x = p.lx; state.reticle.y = p.ly; }
});
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (VIEW.w / r.width);
  const y = (e.clientY - r.top) * (VIEW.h / r.height);
  const b = buttons().find((bb) => x >= bb.x && x <= bb.x + bb.w && y >= bb.y && y <= bb.y + bb.h);
  if (b) { act(b.id); return; }
  const p = panelAt(x, y);
  if (p) markAt(p.lx, p.ly);
});
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'm') state.magnifier = !state.magnifier;
  else if (k === 'p') state.paused = !state.paused;
  else if (k === 'escape') state.screen = 'menu';
  else if (k.startsWith('arrow')) {
    state.reticle.on = true;
    const step = e.shiftKey ? 26 : 9;
    if (k === 'arrowleft') state.reticle.x -= step;
    if (k === 'arrowright') state.reticle.x += step;
    if (k === 'arrowup') state.reticle.y -= step;
    if (k === 'arrowdown') state.reticle.y += step;
    state.reticle.x = Math.max(0, Math.min(PANEL.w, state.reticle.x));
    state.reticle.y = Math.max(0, Math.min(PANEL.h, state.reticle.y));
    e.preventDefault();
  } else if (k === 'enter' || k === ' ') {
    if (state.screen === 'play') markAt(state.reticle.x, state.reticle.y);
    else if (state.screen === 'clear') act('next');
    e.preventDefault();
  }
});

function drawPlay(t) {
  const shakeX = state.shake > 0 ? (Math.random() - 0.5) * 7 : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  paintPanel(ctx, state.scene, state.scene.objects, PANEL.leftX, PANEL.y, 'FIRST DAWN');
  paintPanel(ctx, state.scene, state.rightObjects, PANEL.rightX, PANEL.y, 'SECOND DAWN');
  for (const d of state.diffs) {
    if (!d.found) continue;
    paintFoundMarker(ctx, PANEL.leftX + d.x, PANEL.y + d.y, d.r, t);
    paintFoundMarker(ctx, PANEL.rightX + d.x, PANEL.y + d.y, d.r, t);
  }
  if (state.hintRing) {
    const a = Math.max(0, 1 - state.hintRing.t / 2.6);
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      ctx.strokeStyle = `rgba(255,209,102,${a})`; ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(px + state.hintRing.x, PANEL.y + state.hintRing.y, 92 + Math.sin(t * 5) * 6, 0, Math.PI * 2);
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
  for (const fx of state.effects) {
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      if (fx.kind === 'miss') {
        ctx.strokeStyle = `rgba(239,71,111,${Math.max(0, 1 - fx.t)})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
        const x = px + fx.x, y = PANEL.y + fx.y, r = 13;
        ctx.beginPath();
        ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
        ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke();
      } else if (fx.kind === 'ring') {
        ctx.strokeStyle = `rgba(46,230,107,${Math.max(0, 0.8 - fx.t)})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(px + fx.x, PANEL.y + fx.y, fx.r + fx.t * 46, 0, Math.PI * 2); ctx.stroke();
      } else if (fx.kind === 'float' && px === PANEL.rightX) {
        text(ctx, fx.label, px + fx.x, PANEL.y + fx.y - fx.t * 34, 22, '#2ee66b');
      }
    }
  }
  if (state.reticle.on && state.screen === 'play') {
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px + state.reticle.x, PANEL.y + state.reticle.y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px + state.reticle.x - 24, PANEL.y + state.reticle.y);
      ctx.lineTo(px + state.reticle.x - 10, PANEL.y + state.reticle.y);
      ctx.moveTo(px + state.reticle.x + 10, PANEL.y + state.reticle.y);
      ctx.lineTo(px + state.reticle.x + 24, PANEL.y + state.reticle.y); ctx.stroke();
    }
  }
  ctx.restore();
  if (state.magnifier) drawMagnifier();
  if (state.paused) {
    ctx.fillStyle = 'rgba(14,18,36,.66)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, 'PAUSED', VIEW.w / 2, VIEW.h / 2 - 16, 54, '#ffe8a3');
    text(ctx, 'the tide waits — press P to resume', VIEW.w / 2, VIEW.h / 2 + 30, 18, '#b9c4e8', 'center', 400);
  }
}

function drawMagnifier() {
  const p = panelAt(state.mouse.x, state.mouse.y);
  const lx = p ? p.lx : state.reticle.x, ly = p ? p.ly : state.reticle.y;
  for (const [px, objects] of [[PANEL.leftX, state.scene.objects], [PANEL.rightX, state.rightObjects]]) {
    const cx = px + lx, cy = PANEL.y + ly, R = 92;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, cy); ctx.scale(2, 2); ctx.translate(-cx, -cy);
    paintPanel(ctx, state.scene, objects, px, PANEL.y, '');
    ctx.restore();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  }
}

// Screenshot staging: ?shot=cover|play|map|clear renders a fixed, honest
// mid-game state (real scene, real markers) for the dossier.
function stageShot(name) {
  state.seedLabel = 'second-dawn-cover';
  state.mode = 'voyage'; state.modeName = 'VOYAGE';
  if (name === 'map') {
    state.stars = [3, 3, 2, 3, 2, 0, 0, 0, 0, 0, 0, 0];
    state.sceneIndex = 5; state.screen = 'map';
    return;
  }
  const index = name === 'play' ? 10 : 2;
  startScene(index);
  state.score = name === 'cover' ? 475 : 1325;
  state.combo = 3;
  const foundCount = name === 'clear' ? state.diffs.length : Math.min(3, state.diffs.length - 3);
  state.diffs.slice(0, foundCount).forEach((d) => { d.found = true; });
  state.elapsed = 38.4;
  state.timeLeft = state.timeLimit * 0.62;
  if (name === 'cover') {
    const d = state.diffs.find((dd) => !dd.found);
    state.hintRing = { x: d.x, y: d.y, t: 0.4 };
    state.hintsLeft = 2; state.hintsUsed = 1;
    state.message = 'found one — the bell rings near another';
    state.mouse = { x: PANEL.rightX + state.diffs[1].x, y: PANEL.y + state.diffs[1].y };
  }
  if (name === 'play') {
    state.magnifier = true;
    const d = state.diffs.filter((dd) => !dd.found).sort((a, b) => b.y - a.y)[0];
    state.mouse = { x: PANEL.leftX + d.x, y: PANEL.y + d.y };
    state.message = 'lens on — both dawns magnified together';
  }
  if (name === 'clear') { state.lastStars = 3; state.lastTime = 41.2; state.screen = 'clear'; }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (state.screen === 'play' && !state.paused && !params.has('shot')) {
    state.elapsed += dt;
    if (state.timeLimit) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        if (state.mode === 'sprint') { state.screen = 'map'; state.message = 'the tide took the clock'; }
        else { state.message = 'the tide came in — this dawn restarts'; startScene(state.sceneIndex); }
      }
    }
  }
  state.shake = Math.max(0, state.shake - dt);
  state.effects = state.effects.filter((fx) => (fx.t += dt) < 1.1);
  if (state.hintRing && (state.hintRing.t += dt) > 2.6) state.hintRing = null;

  drawBackdrop(ctx, t);
  const hover = buttons().find((b) => state.mouse.x >= b.x && state.mouse.x <= b.x + b.w &&
    state.mouse.y >= b.y && state.mouse.y <= b.y + b.h);
  if (state.screen === 'menu') drawMenu(ctx, state, buttons(), hover && hover.id);
  else if (state.screen === 'map') drawMap(ctx, state, buttons(), hover && hover.id);
  else {
    drawTopBar(ctx, state);
    drawPlay(t);
    drawBottomBar(ctx, state, buttons(), hover && hover.id);
    if (state.screen === 'clear') drawClear(ctx, state, buttons(), hover && hover.id);
  }
  requestAnimationFrame(frame);
}

if (params.has('shot')) stageShot(params.get('shot'));
else if (params.has('scene')) { state.seedLabel = 'second-dawn-cover'; startScene(Number(params.get('scene')) || 0); }
requestAnimationFrame(frame);
