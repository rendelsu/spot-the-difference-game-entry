// Frame and screens: the tide-clock bar, the remaining counter, the voyage
// map of twelve dawns, and the clear screen with its stars.

import { VIEW, PANEL, MODES } from './config.js';
import { SCENE_DEFS, TOTAL_DIFFS } from './scenes.js';

export function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#1b2340'); g.addColorStop(0.6, '#232c52'); g.addColorStop(1, '#141a30');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(255,232,163,.8)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173.3) % VIEW.w, y = (i * 97.7) % 150;
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function button(ctx, b, hover) {
  ctx.fillStyle = hover ? '#ffd166' : 'rgba(255,255,255,.1)';
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = hover ? '#ffe8a3' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.size || 17, hover ? '#2a2118' : '#f2ead8');
}

export function drawTopBar(ctx, s) {
  text(ctx, 'SECOND DAWN', 28, 34, 30, '#ffe8a3', 'left');
  text(ctx, `${s.scene.name} — ${s.scene.place}`, 28, 66, 17, '#b9c4e8', 'left', 400);
  const found = s.diffs.filter((d) => d.found).length;
  const remain = s.diffs.length - found;
  ctx.fillStyle = 'rgba(255,255,255,.1)';
  ctx.beginPath(); ctx.roundRect(452, 16, 376, 62, 16); ctx.fill();
  text(ctx, `${found} of ${s.diffs.length} found`, 640, 38, 26, '#ffffff');
  text(ctx, remain === 1 ? '1 difference remains' : `${remain} differences remain`, 640, 64, 16, '#ffd166', 'center', 400);
  for (let i = 0; i < s.diffs.length; i++) {
    ctx.fillStyle = i < found ? '#2ee66b' : 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.arc(640 + (i - (s.diffs.length - 1) / 2) * 22, 96, 7, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, `SCORE ${s.score}`, 1252, 34, 24, '#ffffff', 'right');
  if (s.combo > 1) text(ctx, `combo ×${s.combo}`, 1252, 64, 17, '#ffd166', 'right');
  else text(ctx, s.modeName, 1252, 64, 15, '#b9c4e8', 'right', 400);
  // tide clock
  const frac = s.timeLimit ? Math.max(0, s.timeLeft / s.timeLimit) : 1;
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.beginPath(); ctx.roundRect(28, 104, VIEW.w - 56, 12, 6); ctx.fill();
  ctx.fillStyle = frac < 0.22 ? '#ef476f' : '#ffd166';
  if (frac > 0) { ctx.beginPath(); ctx.roundRect(28, 104, (VIEW.w - 56) * frac, 12, 6); ctx.fill(); }
  if (s.timeLimit) text(ctx, `${Math.ceil(s.timeLeft)}s`, VIEW.w / 2, 110, 13, '#1b2340');
}

export function drawBottomBar(ctx, s, buttons, hoverId) {
  for (const b of buttons) button(ctx, b, b.id === hoverId);
  text(ctx, s.message, VIEW.w / 2, 690, 16, '#b9c4e8', 'center', 400);
}

export function drawMenu(ctx, s, buttons, hoverId) {
  text(ctx, 'SECOND DAWN', VIEW.w / 2, 92, 74, '#ffe8a3');
  text(ctx, 'one harbor, two mornings — spot what the second dawn changed', VIEW.w / 2, 146, 21, '#b9c4e8', 'center', 400);
  text(ctx, `12 scenes · ${TOTAL_DIFFS} hidden differences · 6 kinds of quiet change · 4 modes`, VIEW.w / 2, 182, 18, '#ffd166');
  for (const b of buttons) button(ctx, b, b.id === hoverId);
  MODES.forEach((m, i) => {
    text(ctx, m.blurb, VIEW.w / 2, 300 + i * 76 + 30, 15, '#8fa0cc', 'center', 400);
  });
  text(ctx, 'click either picture to mark a difference · H hint · M magnifier · arrows + Enter work too',
    VIEW.w / 2, 652, 16, '#8fa0cc', 'center', 400);
  if (s.best) text(ctx, `best voyage score ${s.best}`, VIEW.w / 2, 682, 15, '#ffd166', 'center', 400);
}

export function drawMap(ctx, s, buttons, hoverId) {
  text(ctx, 'THE VOYAGE', VIEW.w / 2, 56, 44, '#ffe8a3');
  text(ctx, 'twelve dawns, harder as the light changes', VIEW.w / 2, 96, 18, '#b9c4e8', 'center', 400);
  SCENE_DEFS.forEach((d, i) => {
    const x = 84 + (i % 4) * 288, y = 132 + Math.floor(i / 4) * 148;
    const done = s.stars[i] > 0, current = i === s.sceneIndex;
    ctx.fillStyle = current ? 'rgba(255,209,102,.22)' : 'rgba(255,255,255,.08)';
    ctx.beginPath(); ctx.roundRect(x, y, 256, 124, 16); ctx.fill();
    ctx.strokeStyle = current ? '#ffd166' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, 256, 124, 16); ctx.stroke();
    const g = ctx.createLinearGradient(x, y, x, y + 124);
    g.addColorStop(0, d.sky[0]); g.addColorStop(1, d.sky[1]);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x + 10, y + 10, 236, 58, 10); ctx.fill(); ctx.restore();
    text(ctx, `${i + 1}. ${d.name}`, x + 128, y + 88, 19, '#ffffff');
    text(ctx, `${d.diffs} differences${done ? ' · ' + '★'.repeat(s.stars[i]) : ''}`, x + 128, y + 110, 14, done ? '#ffd166' : '#8fa0cc', 'center', 400);
  });
  for (const b of buttons) button(ctx, b, b.id === hoverId);
}

export function drawClear(ctx, s, buttons, hoverId) {
  ctx.fillStyle = 'rgba(14,18,36,.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#232c52';
  ctx.beginPath(); ctx.roundRect(340, 150, 600, 400, 24); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(340, 150, 600, 400, 24); ctx.stroke();
  text(ctx, 'DAWN READ', VIEW.w / 2, 216, 52, '#ffe8a3');
  text(ctx, `${s.scene.name} — every difference found`, VIEW.w / 2, 262, 19, '#b9c4e8', 'center', 400);
  for (let i = 0; i < 3; i++)
    text(ctx, i < s.lastStars ? '★' : '☆', VIEW.w / 2 + (i - 1) * 74, 330, 62, i < s.lastStars ? '#ffd166' : '#5a6690');
  text(ctx, `time ${s.lastTime.toFixed(1)}s · misses ${s.misses} · hints ${s.hintsUsed}`, VIEW.w / 2, 396, 19, '#ffffff', 'center', 400);
  text(ctx, `score ${s.score}`, VIEW.w / 2, 432, 26, '#ffd166');
  for (const b of buttons) button(ctx, b, b.id === hoverId);
}

export { PANEL };
