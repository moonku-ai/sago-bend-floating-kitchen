// All drawing for Sago Bend Floating Kitchen: a bright noon river, the
// coral lunch boat with its awning of order tickets, mangrove banks, and
// hand-drawn fish. UI panels are paper tickets and painted wood signs so the
// HUD belongs to the same world as the boat.
import { W, H } from './game.js';
import { SPOTS, SPECIES, UPGRADES, speciesById } from './species.js';

const WATER_Y = 430;
const INK = '#173f3a';
const PAPER = '#fff6e0';
const CORAL = '#e4572e';
const TEAL = '#0f766e';
const clamp01 = (v) => Math.max(0, Math.min(1, v));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 600, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function button(g, x, y, w, h, label, fn, opts = {}) {
  const ctx = g.ctx;
  const hover = g.mouse.x >= x && g.mouse.x <= x + w && g.mouse.y >= y && g.mouse.y <= y + h;
  ctx.save();
  ctx.shadowColor = 'rgba(10,50,45,.35)';
  ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = opts.disabled ? '#9db8b0' : hover ? '#ff7a45' : CORAL;
  if (opts.ghost) ctx.fillStyle = hover ? '#e8f4ec' : 'rgba(255,246,224,.92)';
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.ghost ? TEAL : '#9c3418';
  ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 6, opts.size || 17,
    opts.ghost ? TEAL : '#fff8ec', 'center', 700, 'Verdana, sans-serif');
  ctx.restore();
  if (!opts.disabled) g.buttons.push({ x, y, w, h, fn });
}

export function drawFish(ctx, sp, x, y, scale, dir, ph, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.globalAlpha = alpha;
  const wig = Math.sin(ph) * 0.16;
  ctx.rotate(wig * 0.4);
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-58, -20 + wig * 30, -62, -26 + wig * 34);
  ctx.quadraticCurveTo(-52, 0, -62, 26 + wig * 34);
  ctx.quadraticCurveTo(-58, 20 + wig * 30, -34, 0);
  ctx.fill();
  ctx.fillStyle = sp.body;
  ctx.beginPath();
  if (sp.shape === 'eel') {
    ctx.moveTo(-40, 4);
    ctx.quadraticCurveTo(-10, -14, 30, -6);
    ctx.quadraticCurveTo(52, -2, 52, 3);
    ctx.quadraticCurveTo(30, 12, -8, 12);
    ctx.quadraticCurveTo(-34, 12, -40, 4);
  } else if (sp.shape === 'ray') {
    ctx.moveTo(-46, 0);
    ctx.quadraticCurveTo(-6, -34, 34, -12);
    ctx.quadraticCurveTo(56, 0, 34, 12);
    ctx.quadraticCurveTo(-6, 34, -46, 0);
  } else if (sp.shape === 'disc') {
    ctx.ellipse(0, 0, 40, 34, 0, 0, Math.PI * 2);
  } else if (sp.shape === 'slim') {
    ctx.moveTo(-42, 0);
    ctx.quadraticCurveTo(-8, -17, 34, -8);
    ctx.quadraticCurveTo(54, 0, 34, 9);
    ctx.quadraticCurveTo(-8, 18, -42, 0);
  } else {
    ctx.moveTo(-40, 0);
    ctx.quadraticCurveTo(-12, -26, 28, -16);
    ctx.quadraticCurveTo(54, -6, 54, 2);
    ctx.quadraticCurveTo(40, 20, 2, 24);
    ctx.quadraticCurveTo(-30, 22, -40, 0);
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(15,60,55,.45)';
  ctx.lineWidth = 2 / scale;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath();
  ctx.ellipse(6, 10, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = sp.stripe;
  ctx.lineWidth = 5;
  ctx.globalAlpha = alpha * 0.75;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-16 + i * 18, -16);
    ctx.quadraticCurveTo(-10 + i * 18, 0, -16 + i * 18, 17);
    ctx.stroke();
  }
  ctx.globalAlpha = alpha;
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-8, -18); ctx.quadraticCurveTo(8, -34, 24, -18); ctx.quadraticCurveTo(8, -12, -8, -18);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, 8); ctx.quadraticCurveTo(30, 22, 18, 28); ctx.quadraticCurveTo(8, 18, 14, 8);
  ctx.fill();
  if (sp.shape === 'cat') {
    ctx.strokeStyle = sp.stripe; ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(48, 4 * s);
      ctx.quadraticCurveTo(66, 8 * s, 78, 16 * s); ctx.stroke();
    }
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(36, -6, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12312c';
  ctx.beginPath(); ctx.arc(38, -6, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(15,60,55,.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(48, 4, 6, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawScenery(g) {
  const ctx = g.ctx;
  const spot = SPOTS[g.spot];
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, spot.sky[0]); sky.addColorStop(1, spot.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y);
  ctx.fillStyle = g.weather === 'squall' ? 'rgba(240,240,220,.5)' : '#fff3b0';
  ctx.beginPath(); ctx.arc(1120, 84, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 310 + g.time * (6 + i * 2)) % 1500) - 120;
    const cy = 56 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 66, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 46, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (g.weather === 'squall') {
    ctx.fillStyle = 'rgba(70,95,105,.35)';
    ctx.fillRect(0, 0, W, WATER_Y);
    ctx.strokeStyle = 'rgba(220,240,245,.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const x = (i * 173 + g.time * 620) % W;
      const y = (i * 97 + g.time * 880) % WATER_Y;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 22); ctx.stroke();
    }
  }
  ctx.fillStyle = '#3d7a52';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 64) {
    ctx.quadraticCurveTo(x + 32, WATER_Y - 74 - Math.sin(x * 0.011 + g.spot) * 26, x + 64, WATER_Y - 34);
  }
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c5f3f';
  for (let i = 0; i < 26; i++) {
    const x = i * 52 + 18;
    const h = 56 + ((i * 37) % 44);
    ctx.beginPath();
    ctx.ellipse(x, WATER_Y - 40 - h / 2, 34, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const hx of [690, 1010]) {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(hx, WATER_Y - 66, 74, 44);
    ctx.fillStyle = '#c94f42';
    ctx.beginPath();
    ctx.moveTo(hx - 10, WATER_Y - 66); ctx.lineTo(hx + 37, WATER_Y - 102); ctx.lineTo(hx + 84, WATER_Y - 66);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(hx + 12, WATER_Y - 54, 16, 18);
    ctx.fillRect(hx + 44, WATER_Y - 54, 16, 18);
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 4;
    for (const px of [hx + 6, hx + 66]) {
      ctx.beginPath(); ctx.moveTo(px, WATER_Y - 22); ctx.lineTo(px, WATER_Y + 8); ctx.stroke();
    }
  }
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, spot.water[0]); water.addColorStop(1, spot.water[1]);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const y = WATER_Y + 14 + i * 8;
    const x = ((i * 211 + Math.sin(g.time * 0.9 + i) * 26) % 1240) + 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 26, y - 4, x + 54, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,246,200,.07)';
  for (let i = 0; i < 5; i++) {
    const x = 640 + i * 140 + Math.sin(g.time * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 54, WATER_Y); ctx.lineTo(x + 130, H); ctx.lineTo(x + 30, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,90,70,.8)';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const x = 590 + i * 40;
    const sway = Math.sin(g.time * 1.4 + i * 1.7) * 12;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + sway, H - 46, x + sway * 1.6, H - 78 - (i % 4) * 16);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(238,220,170,.5)';
  ctx.beginPath();
  ctx.moveTo(560, H);
  ctx.quadraticCurveTo(920, H - 44, W, H - 26);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}

function drawBoat(g) {
  const ctx = g.ctx;
  const bob = Math.sin(g.time * 1.6) * 4;
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.moveTo(66, 452); ctx.lineTo(520, 452); ctx.lineTo(466, 532); ctx.lineTo(140, 532);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b93c1a';
  ctx.beginPath();
  ctx.moveTo(66, 452); ctx.lineTo(520, 452); ctx.lineTo(506, 478); ctx.lineTo(88, 478);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7e3bd';
  ctx.fillRect(84, 436, 420, 18);
  text(ctx, 'SAGO BEND', 150, 516, 25, '#fff6e0', 'left', 800);
  for (const px of [330, 382, 434]) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(px, 508, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8c3b12'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.fillStyle = '#fdf0d2';
  ctx.fillRect(118, 318, 210, 120);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  ctx.strokeRect(118, 318, 210, 120);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(140, 348, 66, 62);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(148, 356, 50, 34);
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath(); ctx.arc(173, 378, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(173, 362, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(160, 362, 26, 7);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const sx = 238 + i * 22;
    const sy = 330 - ((g.time * 26 + i * 18) % 44);
    ctx.beginPath();
    ctx.moveTo(sx, sy + 20);
    ctx.quadraticCurveTo(sx + 7, sy + 10, sx, sy);
    ctx.stroke();
  }
  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.ellipse(258, 352, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#fdf0d2' : TEAL;
    ctx.beginPath();
    ctx.moveTo(104 + i * 32, 318); ctx.lineTo(136 + i * 32, 318);
    ctx.lineTo(146 + i * 32, 282); ctx.lineTo(114 + i * 32, 282);
    ctx.closePath(); ctx.fill();
  }
  for (const lx of [128, 196, 264, 332]) {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, 312); ctx.lineTo(lx, 330); ctx.stroke();
    ctx.fillStyle = '#f6c453';
    ctx.beginPath(); ctx.ellipse(lx, 342, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  const crate = (x, y, color) => {
    ctx.fillStyle = '#a9713d'; ctx.fillRect(x, y, 58, 34);
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 58, 34);
    ctx.fillStyle = color;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 11 + i * 13, y - 2, 7, 0, Math.PI * 2); ctx.fill(); }
  };
  crate(352, 402, '#7fb069');
  crate(416, 402, '#ef7d6b');
  const fx = 452, fy = 436;
  ctx.strokeStyle = '#274156'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - 4, fy - 52); ctx.stroke();
  ctx.fillStyle = '#1d7a8c';
  rr(ctx, fx - 17, fy - 104, 36, 58, 12); ctx.fill();
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath(); ctx.arc(fx + 2, fy - 122, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2d492';
  ctx.beginPath(); ctx.ellipse(fx + 2, fy - 132, 30, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 2, fy - 140, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  const bend = g.phase === 'fighting' ? g.fish.tension * 46 : g.phase === 'charging' ? g.power * 30 : 6;
  const tipX = 470 + bend * 0.4, tipY = 300 + bend;
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(fx + 12, fy - 88); ctx.lineTo(468, 392); ctx.stroke();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(452, 404);
  ctx.quadraticCurveTo(486, 344, tipX, tipY);
  ctx.stroke();
  g.rodTip = { x: tipX, y: tipY + bob };
  ctx.restore();
  ctx.fillStyle = 'rgba(228,87,46,.18)';
  ctx.beginPath();
  ctx.ellipse(295, 552 + bob * 0.4, 225, 20, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
}

function drawLine(g) {
  const ctx = g.ctx;
  const tip = g.rodTip || { x: 470, y: 300 };
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = 1.8;
  if (g.phase === 'flying' && g.bobber) {
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(g.bobber.x, g.bobber.y); ctx.stroke();
    drawBobber(ctx, g.bobber.x, g.bobber.y);
  } else if ((g.phase === 'waiting' || g.phase === 'bite') && g.bobber) {
    const dip = g.phase === 'bite' ? 12 : Math.sin(g.time * 3) * 3;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, Math.min(tip.y, WATER_Y) + 40, g.bobber.x, WATER_Y + dip);
    ctx.stroke();
    drawBobber(ctx, g.bobber.x, WATER_Y + dip);
    if (g.phase === 'bite') {
      text(ctx, 'BITE!', g.bobber.x, WATER_Y - 44, 34, '#c22f1d', 'center', 900, 'Verdana, sans-serif');
    }
  } else if (g.phase === 'fighting' && g.fish) {
    ctx.strokeStyle = g.fish.tension > 0.82 ? '#ffdf6b' : 'rgba(255,255,255,.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.fish.x) / 2, WATER_Y - 26, g.fish.x + 40, g.fish.y - 6);
    ctx.stroke();
  } else if (g.phase === 'charging') {
    ctx.strokeStyle = 'rgba(255,255,255,.65)';
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    const tx = 620 + (0.25 + 0.75 * g.power) * 560;
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + tx) / 2, 150, tx, WATER_Y + 4);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#fff';
    ctx.beginPath(); ctx.arc(tx, WATER_Y + 4, 14 + Math.sin(g.time * 6) * 3, 0, Math.PI * 2); ctx.stroke();
  }
}

function paperPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,50,45,.35)';
  ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = PAPER; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#d9bd85'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function drawHUD(g) {
  const ctx = g.ctx;
  paperPanel(ctx, 18, 16, 300, 92);
  const mins = Math.max(0, Math.ceil(g.clock));
  text(ctx, `Day ${g.day} on the river`, 36, 46, 22, INK, 'left', 800);
  text(ctx, `Sunset in ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`, 36, 72, 16, '#5b6b62', 'left', 600, 'Verdana, sans-serif');
  ctx.strokeStyle = '#d9bd85'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(268, 78, 30, Math.PI, Math.PI * 2); ctx.stroke();
  const frac = 1 - g.clock / 170;
  const ang = Math.PI + frac * Math.PI;
  ctx.fillStyle = '#f6a83c';
  ctx.beginPath(); ctx.arc(268 + Math.cos(ang) * 30, 78 + Math.sin(ang) * 30, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, g.weather === 'squall' ? 'Squall' : g.weather === 'breeze' ? 'River breeze' : 'Bright noon',
    36, 96, 14, TEAL, 'left', 700, 'Verdana, sans-serif');

  paperPanel(ctx, 332, 16, 292, 92);
  ctx.fillStyle = '#f6c453';
  ctx.beginPath(); ctx.arc(362, 46, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b97e14'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, `${g.coins} coins`, 386, 54, 24, INK, 'left', 800);
  text(ctx, `Caught today: ${g.catchCount}   Earned: ${g.dayEarned}`, 350, 84, 15, '#5b6b62', 'left', 600, 'Verdana, sans-serif');
  const heldValue = g.held.reduce((a, h) => a + h.value, 0);
  text(ctx, g.held.length ? `Creel: ${g.held.length} fish worth ${heldValue}` : 'Creel empty',
    350, 102, 14, TEAL, 'left', 700, 'Verdana, sans-serif');

  ctx.save();
  ctx.shadowColor = 'rgba(10,50,45,.55)'; ctx.shadowBlur = 5;
  text(ctx, 'Kitchen orders', 1258, 38, 19, '#ffffff', 'right', 800);
  ctx.restore();
  g.orders.forEach((order, i) => {
    const x = 948, y = 48 + i * 76, w = 314, h = 68;
    paperPanel(ctx, x, y, w, h);
    ctx.fillStyle = CORAL;
    ctx.beginPath(); ctx.arc(x + 16, y + 14, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, order.dish, x + 30, y + 24, order.wants.length >= 3 ? 12.5 : order.wants.length === 2 ? 14 : 16, INK, 'left', 800);
    text(ctx, `${order.cook} · tip ${Math.round(order.tip * (1 + g.upgrades.creel * 0.25))}`,
      x + 30, y + 44, 12, '#5b6b62', 'left', 600, 'Verdana, sans-serif');
    const heldIds = g.held.map((h) => h.species.id);
    order.wants.forEach((id, j) => {
      const sp = speciesById(id);
      const cx = x + w - 34 - j * 62;
      const have = heldIds.includes(id);
      if (have) heldIds.splice(heldIds.indexOf(id), 1);
      rr(ctx, cx - 28, y + 8, 56, 52, 9);
      ctx.fillStyle = have ? '#d9f0dc' : '#f3e8cd';
      ctx.fill();
      ctx.strokeStyle = have ? '#2f7d46' : '#d9bd85'; ctx.lineWidth = 2; ctx.stroke();
      drawFish(ctx, sp, cx, y + 30, 0.42, 1, g.time * 4 + j);
      text(ctx, have ? 'in creel' : sp.name.split(' ')[0], cx, y + 55, 10,
        have ? '#2f7d46' : '#7a6a4a', 'center', 700, 'Verdana, sans-serif');
    });
  });

  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 196, y = 648;
    const active = g.spot === i;
    rr(ctx, x, y, 184, 56, 10);
    ctx.fillStyle = active ? '#fff6e0' : 'rgba(23,63,58,.72)';
    ctx.fill();
    ctx.strokeStyle = active ? CORAL : 'rgba(255,246,224,.5)';
    ctx.lineWidth = active ? 3 : 2; ctx.stroke();
    text(ctx, `${spot.key} · ${spot.name}`, x + 14, y + 24, 16, active ? INK : '#fff6e0', 'left', 800, 'Verdana, sans-serif');
    const here = SPECIES.filter((s) => s.spot === i).map((s) => s.name.split(' ').pop()).join(' · ');
    text(ctx, here, x + 14, y + 44, 10, active ? '#5b6b62' : '#cfe8dd', 'left', 600, 'Verdana, sans-serif');
    g.buttons.push({ x, y, w: 184, h: 56, fn: () => g.setSpot(i) });
  });
  button(g, 618, 648, 128, 56, 'Shop (B)', () => { g.overlay = 'shop'; g.audio.click(); }, { ghost: true });
  button(g, 758, 648, 128, 56, 'Catch log (L)', () => { g.overlay = 'log'; g.audio.click(); }, { ghost: true, size: 15 });
  button(g, 898, 648, 168, 56, 'Sell creel', () => g.sellHeld(), { size: 16 });
  button(g, 1078, 648, 84, 56, g.paused ? 'Resume' : 'Pause', () => { g.paused = !g.paused; }, { ghost: true, size: 15 });
  button(g, 1174, 648, 88, 56, g.audio.muted ? 'Unmute' : 'Mute (M)', () => g.audio.toggleMute(), { ghost: true, size: 14 });

  if (g.messageT > 0 && g.message && g.phase !== 'fighting') {
    ctx.font = '700 19px Verdana, sans-serif';
    const w = ctx.measureText(g.message).width + 44;
    rr(ctx, (W - w) / 2, 118, w, 42, 21);
    ctx.fillStyle = 'rgba(23,63,58,.88)';
    ctx.fill();
    text(ctx, g.message, W / 2, 146, 19, '#fff6e0', 'center', 700, 'Verdana, sans-serif');
  }
}

function drawFightUI(g) {
  const ctx = g.ctx;
  const f = g.fish;
  const x = 390, y = 168, w = 500, h = 30;
  paperPanel(ctx, x - 18, y - 46, w + 36, 118);
  text(ctx, `${f.sp.name} · ${f.kg.toFixed(2)} kg · worth ${f.value}`,
    x, y - 18, 19, INK, 'left', 800);
  const rod = g.upgrades.rod;
  const greenLo = 0.34 - rod * 0.035;
  const greenHi = 0.78 + rod * 0.04;
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#e8ddc2'; ctx.fill();
  ctx.fillStyle = '#f2b04a';
  ctx.fillRect(x, y, w * greenLo, h);
  ctx.fillStyle = '#57a773';
  ctx.fillRect(x + w * greenLo, y, w * (greenHi - greenLo), h);
  ctx.fillStyle = '#d64541';
  ctx.fillRect(x + w * greenHi, y, w * (1 - greenHi), h);
  rr(ctx, x, y, w, h, 8);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'SLACK', x + 10, y + 20, 12, '#7a4a12', 'left', 800, 'Verdana, sans-serif');
  text(ctx, 'HOLD TO REEL — KEEP IT HERE', x + w / 2, y + 20, 13, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  text(ctx, 'SNAP!', x + w - 10, y + 20, 12, '#ffffff', 'right', 800, 'Verdana, sans-serif');
  const nx = x + clamp01(f.tension) * w;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 22); ctx.lineTo(nx + 9, y - 22);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 4, 5, h + 8);
  text(ctx, 'Line strain', x, y + 52, 13, '#5b6b62', 'left', 700, 'Verdana, sans-serif');
  rr(ctx, x + 92, y + 40, 150, 13, 6);
  ctx.fillStyle = '#e8ddc2'; ctx.fill();
  rr(ctx, x + 92, y + 40, 150 * clamp01(f.strain), 13, 6);
  ctx.fillStyle = f.strain > 0.65 ? '#d64541' : '#f2b04a'; ctx.fill();
  text(ctx, 'Reeled in', x + 262, y + 52, 13, '#5b6b62', 'left', 700, 'Verdana, sans-serif');
  rr(ctx, x + 340, y + 40, 160, 13, 6);
  ctx.fillStyle = '#e8ddc2'; ctx.fill();
  rr(ctx, x + 340, y + 40, 160 * clamp01(f.progress), 13, 6);
  ctx.fillStyle = TEAL; ctx.fill();
}

function drawPower(g) {
  const ctx = g.ctx;
  const x = 490, y = 560, w = 300, h = 24;
  paperPanel(ctx, x - 16, y - 40, w + 32, 84);
  text(ctx, 'Cast power — release to throw', x, y - 14, 16, INK, 'left', 800);
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#e8ddc2'; ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57a773'); grad.addColorStop(0.7, '#f2b04a'); grad.addColorStop(1, '#e4572e');
  rr(ctx, x, y, w * g.power, h, 8);
  ctx.fillStyle = grad; ctx.fill();
}

function drawCaught(g) {
  const ctx = g.ctx;
  const c = g.caughtCard;
  const pop = Math.min(1, c.t * 3);
  const scale = 0.7 + 0.3 * (1 - Math.pow(1 - pop, 3));
  ctx.save();
  ctx.translate(W / 2, 330);
  ctx.scale(scale, scale);
  paperPanel(ctx, -250, -150, 500, 300);
  text(ctx, c.rare ? 'A rare catch!' : 'Caught!', 0, -104, 34, c.rare ? '#b97e14' : TEAL, 'center', 900);
  drawFish(ctx, c.sp, 0, -18, 2.1, 1, g.time * 5);
  text(ctx, c.sp.name, 0, 62, 30, INK, 'center', 800);
  text(ctx, `${c.kg.toFixed(2)} kg · worth ${c.value} coins · logged in the catch book`,
    0, 94, 16, '#5b6b62', 'center', 600, 'Verdana, sans-serif');
  text(ctx, 'Click or press Space to cast again', 0, 126, 15, CORAL, 'center', 700, 'Verdana, sans-serif');
  ctx.restore();
}

function drawShop(g) {
  const ctx = g.ctx;
  ctx.fillStyle = 'rgba(13,45,42,.55)';
  ctx.fillRect(0, 0, W, H);
  paperPanel(ctx, 190, 84, 900, 552);
  text(ctx, 'Dockside shop', 240, 140, 36, INK, 'left', 900);
  text(ctx, `You have ${g.coins} coins. Gear is fitted on the spot and lasts all season.`,
    240, 170, 16, '#5b6b62', 'left', 600, 'Verdana, sans-serif');
  UPGRADES.forEach((up, i) => {
    const y = 196 + i * 96;
    const lvl = g.upgrades[up.id];
    rr(ctx, 240, y, 800, 84, 12);
    ctx.fillStyle = '#fdf0d2'; ctx.fill();
    ctx.strokeStyle = '#d9bd85'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, up.name, 266, y + 32, 21, INK, 'left', 800);
    text(ctx, `Now: ${up.levels[lvl]}`, 266, y + 58, 15, TEAL, 'left', 700, 'Verdana, sans-serif');
    text(ctx, up.blurb, 560, y + 58, 14, '#5b6b62', 'left', 600, 'Verdana, sans-serif');
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < lvl ? TEAL : '#e0d2ae';
      ctx.beginPath(); ctx.arc(560 + p * 26, y + 28, 9, 0, Math.PI * 2); ctx.fill();
    }
    if (lvl >= 3) {
      text(ctx, 'Best fitted', 1000, y + 50, 17, TEAL, 'right', 800, 'Verdana, sans-serif');
    } else {
      const cost = up.costs[lvl + 1];
      button(g, 852, y + 16, 164, 52, `Buy · ${cost}`, () => g.buyUpgrade(up.id),
        { disabled: g.coins < cost, size: 16 });
      text(ctx, `Next: ${up.levels[lvl + 1]}`, 836, y + 28, 14, '#5b6b62', 'right', 600, 'Verdana, sans-serif');
    }
  });
  button(g, 520, 588, 240, 40, 'Back to fishing (B)', () => { g.overlay = null; }, { ghost: true, size: 15 });
}

function drawLog(g) {
  const ctx = g.ctx;
  ctx.fillStyle = 'rgba(13,45,42,.55)';
  ctx.fillRect(0, 0, W, H);
  paperPanel(ctx, 150, 70, 980, 580);
  const found = SPECIES.filter((s) => g.journal[s.id]).length;
  text(ctx, 'Catch log', 200, 126, 36, INK, 'left', 900);
  text(ctx, `${found} of ${SPECIES.length} river species recorded. Best weights are kept for the season.`,
    200, 156, 16, '#5b6b62', 'left', 600, 'Verdana, sans-serif');
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 200 + col * 232, y = 180 + row * 140;
    const j = g.journal[sp.id];
    rr(ctx, x, y, 216, 126, 12);
    ctx.fillStyle = j ? '#fdf0d2' : '#e9e2cf'; ctx.fill();
    ctx.strokeStyle = '#d9bd85'; ctx.lineWidth = 2; ctx.stroke();
    drawFish(ctx, sp, x + 108, y + 46, 0.95, 1, g.time * 3 + i, j ? 1 : 0.28);
    text(ctx, j ? sp.name : 'Not yet caught', x + 108, y + 92, 15, INK, 'center', 800);
    text(ctx, j ? `${j.count} caught · best ${j.bestKg.toFixed(2)} kg`
      : `${SPOTS[sp.spot].name}`, x + 108, y + 114, 12.5, '#5b6b62', 'center', 600, 'Verdana, sans-serif');
  });
  button(g, 520, 600, 240, 40, 'Back to fishing (L)', () => { g.overlay = null; }, { ghost: true, size: 15 });
}

function drawTitle(g) {
  const ctx = g.ctx;
  ctx.fillStyle = 'rgba(13,45,42,.38)';
  ctx.fillRect(0, 0, W, H);
  paperPanel(ctx, 330, 96, 620, 470);
  text(ctx, 'SAGO BEND', W / 2, 176, 58, TEAL, 'center', 900);
  text(ctx, 'Floating Kitchen', W / 2, 228, 44, CORAL, 'center', 900);
  const lines = [
    'The lunch boat is moored and the tickets are pinned up.',
    'Cast into the mangroves, the sandbar or the deep channel,',
    'hook on the bite, and fight each fish on the tension line.',
    'Fill the kitchen orders before sunset, sell the rest,',
    'and spend the coins on better gear.',
  ];
  lines.forEach((l, i) => text(ctx, l, W / 2, 272 + i * 27, 17, INK, 'center', 600, 'Verdana, sans-serif'));
  text(ctx, 'Mouse aims · hold + release casts · hold reels · 1/2/3 spots · B shop · L log',
    W / 2, 436, 14.5, '#5b6b62', 'center', 700, 'Verdana, sans-serif');
  if (g.bestDay) text(ctx, `Best day so far: ${g.bestDay} coins`, W / 2, 464, 15, TEAL, 'center', 700, 'Verdana, sans-serif');
  button(g, 490, 486, 300, 58, 'Start fishing', () => { g.state = 'play'; g.audio.ensure(); g.audio.click(); });
}

function drawDayEnd(g) {
  const ctx = g.ctx;
  ctx.fillStyle = 'rgba(20,40,60,.45)';
  ctx.fillRect(0, 0, W, H);
  paperPanel(ctx, 340, 92, 600, 520);
  text(ctx, `Day ${g.day} ledger`, W / 2, 162, 40, INK, 'center', 900);
  text(ctx, 'The kitchen shutters come down over Sago Bend.', W / 2, 196, 16, '#5b6b62', 'center', 600, 'Verdana, sans-serif');
  const rows = [
    ['Fish caught', `${g.catchCount}`],
    ['Coins earned today', `${g.dayEarned}`],
    ['Coins in the tin', `${g.coins}`],
    ['Species in the log', `${SPECIES.filter((s) => g.journal[s.id]).length} of ${SPECIES.length}`],
    ['Best day', `${g.bestDay} coins`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 248 + i * 46;
    text(ctx, k, 420, y, 19, INK, 'left', 600, 'Verdana, sans-serif');
    text(ctx, v, 860, y, 19, TEAL, 'right', 800, 'Verdana, sans-serif');
    ctx.strokeStyle = '#e3d3a8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(420, y + 14); ctx.lineTo(860, y + 14); ctx.stroke();
  });
  const caught = SPECIES.filter((s) => g.journal[s.id]);
  caught.slice(0, 7).forEach((sp, i) => {
    drawFish(ctx, sp, 440 + i * 68, 502, 0.62, 1, g.time * 4 + i);
  });
  button(g, 490, 532, 300, 56, `Start day ${g.day + 1}`, () => g.nextDay());
}

export function render(g) {
  const ctx = g.ctx;
  g.buttons = [];
  ctx.save();
  if (g.shake > 0) ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  drawScenery(g);
  for (const s of g.shadowFish) {
    drawFish(ctx, s.sp, s.x, s.y + Math.sin(g.time * 2 + s.ph) * 8, 0.85, s.dir, g.time * 5 + s.ph, 0.4);
  }
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawBoat(g);
  drawLine(g);
  if (g.phase === 'fighting' && g.fish) {
    const f = g.fish;
    const leap = f.progress > 0.72 ? Math.abs(Math.sin(g.time * 4.2)) * 46 : 0;
    drawFish(ctx, f.sp, f.x, f.y - leap, 1.25, f.dir, g.time * 9 + f.ph, 0.96);
    if (leap > 20 && Math.random() < 0.3) g.spawnSplash(f.x, WATER_Y + 4, 3);
  }
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (const p of g.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 2.6);
    text(ctx, f.text, f.x, f.y - f.t * 34, 21, f.color, 'center', 900, 'Verdana, sans-serif');
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (g.state === 'title') { drawTitle(g); return; }
  drawHUD(g);
  if (g.phase === 'fighting' && g.fish) drawFightUI(g);
  if (g.phase === 'charging') drawPower(g);
  if (g.phase === 'caught' && g.caughtCard) drawCaught(g);
  if (g.overlay === 'shop') drawShop(g);
  if (g.overlay === 'log') drawLog(g);
  if (g.paused) {
    ctx.fillStyle = 'rgba(13,45,42,.5)';
    ctx.fillRect(0, 0, W, H);
    paperPanel(ctx, 440, 250, 400, 220);
    text(ctx, 'Paused', W / 2, 330, 40, INK, 'center', 900);
    text(ctx, 'The river waits. Press P to keep fishing.', W / 2, 368, 16, '#5b6b62', 'center', 600, 'Verdana, sans-serif');
    button(g, 520, 392, 240, 52, 'Resume', () => { g.paused = false; });
  }
  if (g.state === 'dayEnd') drawDayEnd(g);
}
