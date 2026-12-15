// Painting a dawn. Flat shapes, soft shadows, one warm light from the left —
// every object kind is drawn from primitives, no image files anywhere.

import { PANEL } from './config.js';
import { mulberry32 } from './random.js';

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(20,24,48,.18)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill();
}
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }

const PAINTERS = {
  sun(ctx, o) {
    const g = ctx.createRadialGradient(o.x, o.y, 4, o.x, o.y, o.s * 0.75);
    g.addColorStop(0, 'rgba(255,236,170,.95)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    circle(ctx, o.x, o.y, o.s * 0.75, g);
    ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(o.x + Math.cos(a) * o.s * 0.36, o.y + Math.sin(a) * o.s * 0.36);
      ctx.lineTo(o.x + Math.cos(a) * o.s * 0.52, o.y + Math.sin(a) * o.s * 0.52);
      ctx.stroke();
    }
    circle(ctx, o.x, o.y, o.s * 0.32, '#ffd166'); circle(ctx, o.x, o.y, o.s * 0.26, '#ffe8a3');
  },
  moon(ctx, o) {
    ctx.fillStyle = '#f6ecd2'; ctx.beginPath();
    ctx.arc(o.x, o.y, o.s * 0.34, Math.PI * 0.42, Math.PI * 1.58, o.flip < 0);
    ctx.quadraticCurveTo(o.x + o.flip * o.s * 0.3, o.y, o.x + Math.cos(Math.PI * 0.42) * o.s * 0.34 * o.flip,
      o.y + Math.sin(Math.PI * 0.42) * o.s * 0.34);
    ctx.closePath(); ctx.fill();
    circle(ctx, o.x - o.flip * o.s * 0.14, o.y + o.s * 0.1, o.s * 0.05, '#e2d3ac');
  },
  cloud(ctx, o) {
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    for (const [dx, dy, r] of [[-0.3, 0.05, 0.26], [0, -0.08, 0.34], [0.3, 0.05, 0.27], [0.05, 0.1, 0.3]])
      circle(ctx, o.x + dx * o.s, o.y + dy * o.s, r * o.s, ctx.fillStyle);
    rect(ctx, o.x - o.s * 0.42, o.y, o.s * 0.84, o.s * 0.16, 'rgba(255,255,255,.92)');
  },
  star(ctx, o) {
    ctx.fillStyle = '#ffeeb0'; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? o.s * 0.18 : o.s * 0.42;
      const px = o.x + Math.cos(a) * r, py = o.y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  },
  bird(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = Math.max(2, o.s * 0.09); ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.quadraticCurveTo(o.x + dir * o.s * 0.28, o.y - o.s * 0.3, o.x + dir * o.s * 0.52, o.y - o.s * 0.05);
      ctx.stroke();
    }
  },
  pine(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.3);
    rect(ctx, o.x - o.s * 0.045, o.y + o.s * 0.28, o.s * 0.09, o.s * 0.24, '#6b4632');
    for (let i = 0; i < 3; i++) {
      const w = o.s * (0.46 - i * 0.11), top = o.y - o.s * (0.5 - i * 0.26);
      tri(ctx, o.x - w, top + o.s * 0.42, o.x + w, top + o.s * 0.42, o.x, top, o.c);
    }
  },
  tree(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.34);
    ctx.strokeStyle = '#6b4632'; ctx.lineWidth = o.s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.5);
    ctx.quadraticCurveTo(o.x + o.flip * o.s * 0.06, o.y + o.s * 0.1, o.x, o.y - o.s * 0.12); ctx.stroke();
    const rng = mulberry32(o.seed);
    for (let i = 0; i < 7; i++)
      circle(ctx, o.x + (rng() - 0.5) * o.s * 0.66, o.y - o.s * 0.22 + (rng() - 0.5) * o.s * 0.4,
        o.s * (0.2 + rng() * 0.13), o.c);
    for (let i = 0; i < 9; i++)
      circle(ctx, o.x + (rng() - 0.5) * o.s * 0.7, o.y - o.s * 0.22 + (rng() - 0.5) * o.s * 0.42, 3.4, '#c1272d');
  },
  house(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.44);
    rect(ctx, o.x - o.s * 0.36, o.y - o.s * 0.05, o.s * 0.72, o.s * 0.55, o.c);
    tri(ctx, o.x - o.s * 0.46, o.y - o.s * 0.05, o.x + o.s * 0.46, o.y - o.s * 0.05, o.x, o.y - o.s * 0.48, '#8a4a3a');
    rect(ctx, o.x + o.flip * o.s * 0.2, o.y - o.s * 0.42, o.s * 0.11, o.s * 0.22, '#a9715a');
    rect(ctx, o.x - o.s * 0.09, o.y + o.s * 0.16, o.s * 0.18, o.s * 0.34, '#5a3a2a');
    circle(ctx, o.x + o.s * 0.05, o.y + o.s * 0.33, 2.6, '#ffd166');
    for (const dx of [-0.24, 0.24]) {
      rect(ctx, o.x + dx * o.s - o.s * 0.08, o.y + o.s * 0.08, o.s * 0.16, o.s * 0.18, '#ffe8a3');
      ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 2;
      ctx.strokeRect(o.x + dx * o.s - o.s * 0.08, o.y + o.s * 0.08, o.s * 0.16, o.s * 0.18);
    }
  },
  lighthouse(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.3);
    const g = ctx.createLinearGradient(o.x, o.y - o.s * 0.42, o.x + o.flip * o.s * 1.5, o.y - o.s * 0.2);
    g.addColorStop(0, 'rgba(255,240,180,.5)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    tri(ctx, o.x, o.y - o.s * 0.42, o.x + o.flip * o.s * 1.5, o.y - o.s * 0.62, o.x + o.flip * o.s * 1.5, o.y - o.s * 0.08, g);
    for (let i = 0; i < 4; i++) {
      const wTop = o.s * (0.13 + i * 0.025), wBot = o.s * (0.155 + i * 0.025);
      const yTop = o.y - o.s * 0.34 + i * o.s * 0.21, yBot = yTop + o.s * 0.21;
      ctx.fillStyle = i % 2 ? '#f6f1e7' : '#d64541';
      ctx.beginPath();
      ctx.moveTo(o.x - wTop, yTop); ctx.lineTo(o.x + wTop, yTop);
      ctx.lineTo(o.x + wBot, yBot); ctx.lineTo(o.x - wBot, yBot); ctx.closePath(); ctx.fill();
    }
    rect(ctx, o.x - o.s * 0.13, o.y - o.s * 0.47, o.s * 0.26, o.s * 0.14, '#ffe8a3');
    tri(ctx, o.x - o.s * 0.18, o.y - o.s * 0.47, o.x + o.s * 0.18, o.y - o.s * 0.47, o.x, o.y - o.s * 0.62, '#3a3a4a');
    rect(ctx, o.x - o.s * 0.06, o.y + o.s * 0.3, o.s * 0.12, o.s * 0.2, '#3a3a4a');
  },
  boat(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.34, o.s * 0.42);
    ctx.strokeStyle = '#6b4632'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.12); ctx.lineTo(o.x, o.y - o.s * 0.52); ctx.stroke();
    tri(ctx, o.x + 3, o.y - o.s * 0.5, o.x + 3, o.y + o.s * 0.08, o.x + o.flip * o.s * 0.42, o.y + o.s * 0.08, '#fff7e6');
    tri(ctx, o.x - 3, o.y - o.s * 0.42, o.x - 3, o.y + o.s * 0.08, o.x - o.flip * o.s * 0.3, o.y + o.s * 0.08, o.c);
    tri(ctx, o.x, o.y - o.s * 0.52, o.x, o.y - o.s * 0.4, o.x + o.flip * o.s * 0.2, o.y - o.s * 0.46, '#ef476f');
    ctx.fillStyle = o.c; ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.48, o.y + o.s * 0.12); ctx.lineTo(o.x + o.s * 0.48, o.y + o.s * 0.12);
    ctx.lineTo(o.x + o.s * 0.32, o.y + o.s * 0.34); ctx.lineTo(o.x - o.s * 0.32, o.y + o.s * 0.34);
    ctx.closePath(); ctx.fill();
    rect(ctx, o.x - o.s * 0.48, o.y + o.s * 0.12, o.s * 0.96, o.s * 0.07, 'rgba(0,0,0,.22)');
  },
  wave(ctx, o) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.5, o.y);
    ctx.quadraticCurveTo(o.x - o.s * 0.25, o.y - o.s * 0.22, o.x, o.y);
    ctx.quadraticCurveTo(o.x + o.s * 0.25, o.y - o.s * 0.22, o.x + o.s * 0.5, o.y);
    ctx.stroke();
  },
  lamp(ctx, o) {
    const g = ctx.createRadialGradient(o.x, o.y - o.s * 0.34, 2, o.x, o.y - o.s * 0.34, o.s * 0.62);
    g.addColorStop(0, 'rgba(255,220,140,.75)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    circle(ctx, o.x, o.y - o.s * 0.34, o.s * 0.62, g);
    ctx.strokeStyle = '#33334a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.5); ctx.lineTo(o.x, o.y - o.s * 0.3); ctx.stroke();
    circle(ctx, o.x, o.y - o.s * 0.38, o.s * 0.15, o.c);
    tri(ctx, o.x - o.s * 0.2, o.y - o.s * 0.48, o.x + o.s * 0.2, o.y - o.s * 0.48, o.x, o.y - o.s * 0.66, '#33334a');
  },
  balloon(ctx, o) {
    const g = ctx.createRadialGradient(o.x - o.s * 0.14, o.y - o.s * 0.3, 4, o.x, o.y - o.s * 0.12, o.s * 0.5);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, o.c); g.addColorStop(1, o.c);
    ctx.fillStyle = g; ctx.beginPath();
    ctx.ellipse(o.x, o.y - o.s * 0.12, o.s * 0.36, o.s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    for (const dx of [-0.18, 0, 0.18]) {
      ctx.beginPath(); ctx.moveTo(o.x + dx * o.s, o.y - o.s * 0.5);
      ctx.quadraticCurveTo(o.x + dx * o.s * 1.7, o.y - o.s * 0.1, o.x + dx * o.s * 0.5, o.y + o.s * 0.26); ctx.stroke();
    }
    ctx.strokeStyle = '#6b4632'; ctx.lineWidth = 2;
    for (const dx of [-0.13, 0.13]) {
      ctx.beginPath(); ctx.moveTo(o.x + dx * o.s, o.y + o.s * 0.26); ctx.lineTo(o.x + dx * o.s * 0.7, o.y + o.s * 0.42); ctx.stroke();
    }
    rect(ctx, o.x - o.s * 0.13, o.y + o.s * 0.42, o.s * 0.26, o.s * 0.18, '#a9715a');
  },
  tent(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.46);
    tri(ctx, o.x - o.s * 0.5, o.y + o.s * 0.5, o.x + o.s * 0.5, o.y + o.s * 0.5, o.x, o.y - o.s * 0.42, o.c);
    tri(ctx, o.x - o.s * 0.16, o.y + o.s * 0.5, o.x + o.s * 0.16, o.y + o.s * 0.5, o.x, o.y + o.s * 0.02, '#3a2a3a');
    tri(ctx, o.x, o.y - o.s * 0.42, o.x, o.y - o.s * 0.3, o.x + o.flip * o.s * 0.22, o.y - o.s * 0.36, '#ffd166');
  },
  snowman(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.34);
    circle(ctx, o.x, o.y + o.s * 0.26, o.s * 0.3, '#ffffff');
    circle(ctx, o.x, o.y - o.s * 0.14, o.s * 0.22, '#ffffff');
    circle(ctx, o.x, o.y - o.s * 0.44, o.s * 0.16, '#ffffff');
    tri(ctx, o.x, o.y - o.s * 0.44, o.x, o.y - o.s * 0.38, o.x + o.flip * o.s * 0.24, o.y - o.s * 0.41, '#e07a3f');
    circle(ctx, o.x - o.s * 0.06, o.y - o.s * 0.48, 2.6, '#222'); circle(ctx, o.x + o.s * 0.06, o.y - o.s * 0.48, 2.6, '#222');
    rect(ctx, o.x - o.s * 0.17, o.y - o.s * 0.32, o.s * 0.34, o.s * 0.09, '#d64541');
    ctx.strokeStyle = '#6b4632'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(o.x + dir * o.s * 0.18, o.y - o.s * 0.16);
      ctx.lineTo(o.x + dir * o.s * 0.44, o.y - o.s * 0.34); ctx.stroke();
    }
  },
  cactus(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.26);
    ctx.fillStyle = '#3d9970';
    const arm = (x, y, w, h) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, w / 2); ctx.fill(); };
    arm(o.x - o.s * 0.11, o.y - o.s * 0.5, o.s * 0.22, o.s);
    arm(o.x - o.s * 0.34, o.y - o.s * 0.3, o.s * 0.15, o.s * 0.42);
    arm(o.x + o.s * 0.19, o.y - o.s * 0.42, o.s * 0.15, o.s * 0.5);
    circle(ctx, o.x, o.y - o.s * 0.54, o.s * 0.09, '#ef476f');
  },
  cat(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.42, o.s * 0.3);
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.14, o.s * 0.3, o.s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, o.x + o.flip * o.s * 0.12, o.y - o.s * 0.24, o.s * 0.21, o.c);
    for (const dx of [-0.1, 0.14])
      tri(ctx, o.x + o.flip * o.s * 0.12 + dx * o.s - 5, o.y - o.s * 0.38,
        o.x + o.flip * o.s * 0.12 + dx * o.s + 5, o.y - o.s * 0.38,
        o.x + o.flip * o.s * 0.12 + dx * o.s, o.y - o.s * 0.56, o.c);
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.flip * o.s * 0.26, o.y + o.s * 0.34);
    ctx.quadraticCurveTo(o.x - o.flip * o.s * 0.52, o.y + o.s * 0.1, o.x - o.flip * o.s * 0.44, o.y - o.s * 0.24); ctx.stroke();
    circle(ctx, o.x + o.flip * o.s * 0.2, o.y - o.s * 0.26, 2.4, '#ffd166');
  },
  fish(ctx, o) {
    ctx.fillStyle = o.c; ctx.beginPath();
    ctx.ellipse(o.x, o.y, o.s * 0.42, o.s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, o.x - o.flip * o.s * 0.36, o.y, o.x - o.flip * o.s * 0.62, o.y - o.s * 0.24,
      o.x - o.flip * o.s * 0.62, o.y + o.s * 0.24, o.c);
    circle(ctx, o.x + o.flip * o.s * 0.24, o.y - o.s * 0.05, 3, '#14304a');
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(o.x + o.flip * o.s * 0.08, o.y, o.s * 0.14, -1.1, 1.1); ctx.stroke();
  },
  flower(ctx, o) {
    ctx.strokeStyle = '#3d7a44'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.5);
    ctx.quadraticCurveTo(o.x + o.flip * 4, o.y + o.s * 0.1, o.x, o.y - o.s * 0.14); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, o.x + Math.cos(a) * o.s * 0.2, o.y - o.s * 0.22 + Math.sin(a) * o.s * 0.2, o.s * 0.16, o.c);
    }
    circle(ctx, o.x, o.y - o.s * 0.22, o.s * 0.14, '#ffd166');
  },
  mushroom(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.44, o.s * 0.3);
    rect(ctx, o.x - o.s * 0.13, o.y, o.s * 0.26, o.s * 0.44, '#f6ecd2');
    ctx.fillStyle = o.c; ctx.beginPath();
    ctx.arc(o.x, o.y + o.s * 0.04, o.s * 0.42, Math.PI, 0); ctx.closePath(); ctx.fill();
    for (const [dx, dy] of [[-0.18, -0.16], [0.05, -0.3], [0.22, -0.12]])
      circle(ctx, o.x + dx * o.s, o.y + dy * o.s, o.s * 0.07, '#fff7e6');
  },
  rock(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.34, o.s * 0.36);
    ctx.fillStyle = '#8a93a6'; ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.44, o.y + o.s * 0.34);
    ctx.lineTo(o.x - o.s * 0.26, o.y - o.s * 0.18); ctx.lineTo(o.x + o.s * 0.08, o.y - o.s * 0.36);
    ctx.lineTo(o.x + o.s * 0.4, o.y - o.s * 0.05); ctx.lineTo(o.x + o.s * 0.46, o.y + o.s * 0.34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.26, o.y - o.s * 0.18); ctx.lineTo(o.x + o.s * 0.08, o.y - o.s * 0.36);
    ctx.lineTo(o.x + o.s * 0.12, o.y + o.s * 0.05); ctx.lineTo(o.x - o.s * 0.1, o.y + o.s * 0.12);
    ctx.closePath(); ctx.fill();
  },
  windmill(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.5, o.s * 0.3);
    ctx.fillStyle = '#f4e1c1'; ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.2, o.y + o.s * 0.5); ctx.lineTo(o.x - o.s * 0.11, o.y - o.s * 0.2);
    ctx.lineTo(o.x + o.s * 0.11, o.y - o.s * 0.2); ctx.lineTo(o.x + o.s * 0.2, o.y + o.s * 0.5);
    ctx.closePath(); ctx.fill();
    tri(ctx, o.x - o.s * 0.16, o.y - o.s * 0.2, o.x + o.s * 0.16, o.y - o.s * 0.2, o.x, o.y - o.s * 0.38, '#8a4a3a');
    rect(ctx, o.x - o.s * 0.06, o.y + o.s * 0.24, o.s * 0.12, o.s * 0.26, '#5a3a2a');
    const hx = o.x, hy = o.y - o.s * 0.26;
    ctx.strokeStyle = '#6b4632'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = 0.6 + (i * Math.PI) / 2;
      const ex = hx + Math.cos(a) * o.s * 0.44, ey = hy + Math.sin(a) * o.s * 0.44;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke();
      tri(ctx, hx + Math.cos(a) * o.s * 0.2, hy + Math.sin(a) * o.s * 0.2, ex, ey,
        ex + Math.cos(a + 1.57) * o.s * 0.13, ey + Math.sin(a + 1.57) * o.s * 0.13, '#fff7e6');
    }
    circle(ctx, hx, hy, 5, '#8a4a3a');
  },
  bridge(ctx, o) {
    ctx.strokeStyle = '#a9715a'; ctx.lineWidth = o.s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.34, o.s * 0.5, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.lineWidth = 3.4;
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (1.14 + i * 0.12);
      const px = o.x + Math.cos(a) * o.s * 0.5, py = o.y + o.s * 0.34 + Math.sin(a) * o.s * 0.5;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - o.s * 0.16); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.34, o.s * 0.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.save(); ctx.translate(0, -o.s * 0.16); ctx.stroke(); ctx.restore();
  },
  bunting(ctx, o) {
    const rng = mulberry32(o.seed);
    ctx.strokeStyle = 'rgba(40,36,60,.7)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.55, o.y - o.s * 0.2);
    ctx.quadraticCurveTo(o.x, o.y + o.s * 0.12, o.x + o.s * 0.55, o.y - o.s * 0.2); ctx.stroke();
    const cols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ff9e6d'];
    for (let i = 0; i < 7; i++) {
      const t = 0.08 + i * 0.14;
      const px = o.x - o.s * 0.55 + t * o.s * 1.1;
      const py = o.y - o.s * 0.2 + Math.sin(t * Math.PI) * o.s * 0.17;
      tri(ctx, px - 8, py, px + 8, py, px, py + o.s * 0.24, cols[Math.floor(rng() * cols.length)]);
    }
  },
};

export function paintBackdrop(ctx, scene, px, py) {
  const d = scene.def;
  const sky = ctx.createLinearGradient(0, py, 0, py + PANEL.h);
  sky.addColorStop(0, d.sky[0]); sky.addColorStop(1, d.sky[1]);
  rect(ctx, px, py, PANEL.w, PANEL.h, sky);
  const rng = mulberry32(scene.index * 977 + 13);
  ctx.fillStyle = d.far;
  ctx.beginPath(); ctx.moveTo(px, py + PANEL.h * d.groundY);
  for (let i = 0; i <= 6; i++) {
    const x = px + (i / 6) * PANEL.w;
    const y = py + PANEL.h * (d.groundY - 0.1 - rng() * 0.13);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(px + PANEL.w, py + PANEL.h * d.groundY); ctx.closePath();
  ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  const gy = py + PANEL.h * d.groundY;
  const g = ctx.createLinearGradient(0, gy, 0, py + PANEL.h);
  g.addColorStop(0, d.ground); g.addColorStop(1, shade(d.ground, -34));
  rect(ctx, px, gy, PANEL.w, py + PANEL.h - gy, g);
  if (d.water) {
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    for (let i = 0; i < 26; i++)
      ctx.fillRect(px + rng() * PANEL.w, gy + 8 + rng() * (PANEL.h * (1 - d.groundY) - 16), 14 + rng() * 30, 2.4);
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export function paintPanel(ctx, scene, objects, px, py, label) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(px, py, PANEL.w, PANEL.h, 14); ctx.clip();
  paintBackdrop(ctx, scene, px, py);
  for (const o of objects) {
    const painter = PAINTERS[o.kind];
    if (painter) painter(ctx, { ...o, x: o.x + px, y: o.y + py });
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(px, py, PANEL.w, PANEL.h, 14); ctx.stroke();
  ctx.fillStyle = 'rgba(16,20,38,.78)';
  ctx.beginPath(); ctx.roundRect(px + 14, py + 12, 118, 30, 15); ctx.fill();
  ctx.fillStyle = '#ffe8a3'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, px + 73, py + 32);
}

export function paintFoundMarker(ctx, x, y, r, t) {
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, r * pulse + 4, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x + r * 0.72, y - r * 0.72, 11, '#2ee66b');
  ctx.strokeStyle = '#0c2a16'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72); ctx.lineTo(x + r * 0.72 - 1, y - r * 0.72 + 4);
  ctx.lineTo(x + r * 0.72 + 6, y - r * 0.72 - 4); ctx.stroke();
}
