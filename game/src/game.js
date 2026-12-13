// Sago Bend Floating Kitchen — a complete fishing game in one canvas.
// You run a lunch boat on a bright mangrove river: read the order tickets
// pinned to the kitchen awning, cast into one of three spots, hook on the
// bite, fight the fish on a tension line, then sell the catch or fill an
// order before the day clock runs out. Coins buy rod, line, bait and creel
// upgrades in the dockside shop; every species lands in the catch log.
//
// Controls: mouse aims, hold + release (or hold Space) casts, click / Space
// hooks and reels, 1/2/3 change spot, B shop, L log, P pause, M mute.
import { SPOTS, SPECIES, ORDERS, UPGRADES, speciesById } from './species.js';
import { RiverAudio } from './audio.js';

export const W = 1280;
export const H = 720;
const WATER_Y = 430;
const BOAT_X = 300;
const ROD_TIP = { x: 470, y: 300 };
const DAY_SECONDS = 170;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

export class Game {
  constructor(canvas, params) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.params = params;
    this.rng = mulberry32(Number(params.get('seed') || 7));
    this.audio = new RiverAudio();
    this.mouse = { x: 900, y: 300, down: false };
    this.keys = new Set();
    this.buttons = [];
    this.time = 0;
    this.resetRun();
    this.state = 'title';
    const shot = params.get('shot');
    if (shot) this.stageShot(shot);
  }

  resetRun() {
    this.day = 1;
    this.coins = 40;
    this.totalEarned = 0;
    this.upgrades = { rod: 0, line: 0, bait: 0, creel: 0 };
    this.journal = {}; // speciesId -> {count, bestKg}
    this.bestDay = Number(localStorage.getItem('sago-bend-best') || 0);
    this.startDay();
  }

  startDay() {
    this.clock = DAY_SECONDS;
    this.dayEarned = 0;
    this.catchCount = 0;
    this.spot = 1;
    this.phase = 'idle'; // idle | charging | flying | waiting | bite | fighting | caught
    this.power = 0;
    this.bobber = null;
    this.fish = null;
    this.shadowFish = [];
    this.particles = [];
    this.ripples = [];
    this.floaters = [];
    this.message = 'Hold to charge a cast, release to throw.';
    this.messageT = 6;
    this.weather = 'sun';
    this.weatherT = 38;
    this.orders = [];
    this.orderSeq = 0;
    for (let i = 0; i < 3; i++) this.addOrder();
    this.held = []; // caught fish not yet sold / served: {species, kg, value}
    this.caughtCard = null;
    this.paused = false;
    this.overlay = null; // 'shop' | 'log' | null
    this.shake = 0;
  }

  addOrder() {
    const pool = ORDERS.filter((o) => !this.orders.some((x) => x.dish === o.dish));
    const base = pool[Math.floor(this.rng() * pool.length)] || ORDERS[0];
    this.orders.push({ ...base, wants: [...base.wants], id: ++this.orderSeq, done: false });
  }

  // ---- deterministic staged scenes for the screenshots -------------------
  stageShot(shot) {
    this.state = 'play';
    this.coins = 186;
    this.upgrades = { rod: 1, line: 1, bait: 1, creel: 1 };
    this.dayEarned = 214;
    this.catchCount = 7;
    this.clock = 96;
    const seedCatch = [
      ['coral', 1.62], ['sardine', 0.28], ['ember', 0.74], ['sun', 2.1],
      ['glassfin', 0.22], ['coral', 1.35], ['ribbon', 1.1],
    ];
    for (const [id, kg] of seedCatch) this.recordCatch(speciesById(id), kg, false);
    this.held = [
      { species: speciesById('coral'), kg: 1.62, value: 55 },
      { species: speciesById('sardine'), kg: 0.28, value: 4 },
      { species: speciesById('sun'), kg: 2.1, value: 122 },
    ];
    this.orders = [
      { ...ORDERS[2], wants: ['coral'], id: 1, done: false },
      { ...ORDERS[3], wants: ['sun', 'coral'], id: 2, done: false },
      { ...ORDERS[5], wants: ['ribbon', 'ribbon', 'ember'], id: 3, done: false },
    ];
    if (shot === 'cover' || shot === 'play') {
      // Mid-fight: a coral snapper on the line, tension in the green.
      this.spot = 1;
      this.phase = 'fighting';
      this.fish = this.makeFish(speciesById('coral'), 1.84);
      this.fish.x = 930; this.fish.y = 545; this.fish.dir = -1;
      this.fish.progress = 0.58; this.fish.tension = 0.62; this.fish.strain = 0.12;
      this.bobber = { x: 930, y: WATER_Y + 4 };
      this.message = 'Coral Snapper on the line — keep the needle in the green!';
      this.messageT = 99;
      this.spawnSplash(930, WATER_Y + 6, 26);
      this.ripples.push({ x: 930, y: WATER_Y + 8, r: 12, a: 0.8 }, { x: 930, y: WATER_Y + 8, r: 34, a: 0.5 });
    } else if (shot === 'bite') {
      this.spot = 0;
      this.phase = 'bite';
      this.bobber = { x: 880, y: WATER_Y + 10 };
      this.biteT = 0.9;
      this.pendingFish = this.makeFish(speciesById('kingfisher'), 1.2);
      this.shadowFish = [
        { x: 820, y: 520, sp: speciesById('ember'), dir: 1, ph: 1 },
        { x: 960, y: 580, sp: speciesById('glassfin'), dir: -1, ph: 3 },
        { x: 760, y: 610, sp: speciesById('mudcat'), dir: 1, ph: 5 },
      ];
      this.message = 'BITE! Click or press Space to hook it!';
      this.messageT = 99;
      this.ripples.push({ x: 880, y: WATER_Y + 8, r: 16, a: 0.9 }, { x: 880, y: WATER_Y + 8, r: 40, a: 0.55 });
    } else if (shot === 'shop') {
      this.spot = 1;
      this.phase = 'idle';
      this.overlay = 'shop';
      this.shadowFish = [
        { x: 820, y: 540, sp: speciesById('coral'), dir: 1, ph: 2 },
        { x: 1020, y: 600, sp: speciesById('sardine'), dir: -1, ph: 4 },
      ];
    } else if (shot === 'ledger') {
      this.state = 'dayEnd';
      this.dayEarned = 342;
      this.bestDay = 342;
      this.catchCount = 11;
    }
    this.frozen = true; // screenshots hold the staged frame; input unfreezes
  }

  makeFish(sp, kg) {
    return {
      sp, kg, x: 900, y: 560, dir: 1, progress: 0, tension: 0.3,
      strain: 0, slack: 0, runT: 0, runDir: 1, ph: this.rng() * 9,
      value: Math.round(sp.value * kg),
    };
  }

  recordCatch(sp, kg, announce = true) {
    const j = this.journal[sp.id] || { count: 0, bestKg: 0 };
    j.count++; j.bestKg = Math.max(j.bestKg, kg);
    this.journal[sp.id] = j;
    if (announce) this.catchCount++;
  }

  // ---- input --------------------------------------------------------------
  pointer(x, y, down) {
    this.mouse.x = x; this.mouse.y = y;
    if (down && !this.mouse.down) this.press();
    if (!down && this.mouse.down) this.release();
    this.mouse.down = down;
  }

  press() {
    this.audio.ensure();
    if (this.frozen) { this.frozen = false; }
    for (const b of this.buttons) {
      if (this.mouse.x >= b.x && this.mouse.x <= b.x + b.w && this.mouse.y >= b.y && this.mouse.y <= b.y + b.h) {
        b.fn(); return;
      }
    }
    if (this.state === 'title') { this.state = 'play'; this.audio.click(); return; }
    if (this.state === 'dayEnd') return;
    if (this.paused || this.overlay) return;
    if (this.phase === 'idle') { this.phase = 'charging'; this.power = 0; }
    else if (this.phase === 'bite') this.hookFish();
    else if (this.phase === 'caught') this.dismissCatch();
  }

  release() {
    if (this.state !== 'play' || this.paused || this.overlay) return;
    if (this.phase === 'charging') this.castLine();
  }

  key(code, down) {
    if (down) this.keys.add(code); else this.keys.delete(code);
    if (!down) {
      if (code === 'Space' && this.phase === 'charging' && this.state === 'play' && !this.overlay && !this.paused) this.castLine();
      return;
    }
    this.audio.ensure();
    if (this.frozen) this.frozen = false;
    if (code === 'KeyM') { this.audio.toggleMute(); return; }
    if (this.state === 'title' && (code === 'Space' || code === 'Enter')) { this.state = 'play'; return; }
    if (code === 'KeyP' || code === 'Escape') {
      if (this.overlay) this.overlay = null;
      else if (this.state === 'play') this.paused = !this.paused;
      return;
    }
    if (this.state !== 'play') return;
    if (code === 'Digit1') this.setSpot(0);
    if (code === 'Digit2') this.setSpot(1);
    if (code === 'Digit3') this.setSpot(2);
    if (code === 'KeyB') this.overlay = this.overlay === 'shop' ? null : 'shop';
    if (code === 'KeyL') this.overlay = this.overlay === 'log' ? null : 'log';
    if (this.paused || this.overlay) return;
    if (code === 'Space') {
      if (this.phase === 'idle') { this.phase = 'charging'; this.power = 0; }
      else if (this.phase === 'bite') this.hookFish();
      else if (this.phase === 'caught') this.dismissCatch();
    }
  }

  setSpot(i) {
    if (this.phase !== 'idle' && this.phase !== 'charging') {
      this.say('Reel in before moving the boat.');
      return;
    }
    if (this.spot !== i) {
      this.spot = i;
      this.phase = 'idle';
      this.shadowFish = [];
      this.audio.splash();
      this.say(`${SPOTS[i].name} — ${SPOTS[i].blurb}`);
    }
    this.overlay = null;
  }

  say(text, t = 4) { this.message = text; this.messageT = t; }

  // ---- fishing loop -------------------------------------------------------
  castLine() {
    const aim = clamp((this.mouse.x - 560) / 620, 0, 1);
    const dist = 0.25 + 0.75 * Math.max(this.power, aim * 0.9);
    const tx = 620 + dist * 560;
    this.phase = 'flying';
    this.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, vx: (tx - ROD_TIP.x) / 0.85, vy: -430, t: 0, tx };
    this.audio.cast();
  }

  landBobber() {
    this.bobber.y = WATER_Y + 4;
    this.phase = 'waiting';
    const bait = this.upgrades.bait;
    this.waitT = (2.2 + this.rng() * 3.4) * (1 - bait * 0.14) * (this.weather === 'squall' ? 0.7 : 1);
    this.nibbleT = this.waitT * (0.45 + this.rng() * 0.3);
    this.pendingFish = this.rollFish();
    this.audio.splash();
    this.spawnSplash(this.bobber.x, WATER_Y + 4, 14);
    this.ripples.push({ x: this.bobber.x, y: WATER_Y + 6, r: 8, a: 0.8 });
    this.say('Bobber down. Watch for the dip, then hook on the BITE.');
  }

  rollFish() {
    const bait = this.upgrades.bait;
    const pool = SPECIES.filter((s) => s.spot === this.spot);
    const weights = pool.map((s) => s.weight * (s.value > 40 ? 1 + bait * 0.55 : 1));
    let total = weights.reduce((a, b) => a + b, 0);
    let roll = this.rng() * total;
    let sp = pool[0];
    for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { sp = pool[i]; break; } }
    const kg = sp.kg[0] + this.rng() * (sp.kg[1] - sp.kg[0]);
    return this.makeFish(sp, Math.round(kg * 100) / 100);
  }

  hookFish() {
    this.fish = this.pendingFish || this.rollFish();
    this.fish.x = this.bobber.x;
    this.fish.y = 540 + this.rng() * 60;
    this.fish.progress = 0.12;
    this.fish.tension = 0.45;
    this.phase = 'fighting';
    this.audio.hook();
    this.spawnSplash(this.fish.x, WATER_Y + 4, 22);
    this.say(`${this.fish.sp.name} hooked! Hold to reel, ease off in the red.`);
  }

  landFish() {
    const f = this.fish;
    this.recordCatch(f.sp, f.kg);
    this.held.push({ species: f.sp, kg: f.kg, value: f.value });
    const rare = f.sp.value >= 44;
    this.caughtCard = { sp: f.sp, kg: f.kg, value: f.value, rare, t: 0 };
    this.phase = 'caught';
    this.fish = null;
    this.audio.catchFish(rare);
    this.spawnSplash(560, WATER_Y - 30, 30);
    this.floaters.push({ x: 560, y: 330, text: `+${f.value} coins of fish`, t: 0, color: '#0d5c46' });
    this.checkOrders();
  }

  dismissCatch() {
    this.caughtCard = null;
    this.phase = 'idle';
    this.bobber = null;
  }

  loseFish(why) {
    if (why === 'snap') { this.audio.snap(); this.say('The line snapped! A stronger line would hold.'); }
    else { this.audio.escape(); this.say('It shook the hook in the slack. Keep some tension on.'); }
    this.shake = 6;
    this.fish = null;
    this.bobber = null;
    this.phase = 'idle';
  }

  checkOrders() {
    for (const order of this.orders) {
      if (order.done) continue;
      const need = [...order.wants];
      const used = [];
      for (const h of this.held) {
        const i = need.indexOf(h.species.id);
        if (i >= 0) { need.splice(i, 1); used.push(h); }
      }
      if (need.length === 0) {
        order.done = true;
        const fishValue = used.reduce((a, h) => a + h.value, 0);
        const tip = Math.round(order.tip * (1 + this.upgrades.creel * 0.25));
        const pay = fishValue + tip;
        this.held = this.held.filter((h) => !used.includes(h));
        this.coins += pay; this.dayEarned += pay; this.totalEarned += pay;
        this.audio.orderDone(); this.audio.coin();
        this.floaters.push({ x: 1080, y: 210, text: `${order.dish} served! +${pay}`, t: 0, color: '#8c3b12' });
        this.say(`${order.cook} pays ${pay} coins for the ${order.dish}. New ticket pinned up.`, 5);
        this.orders = this.orders.filter((o) => o !== order);
        this.addOrder();
        return;
      }
    }
  }

  sellHeld() {
    if (!this.held.length) { this.audio.denied(); this.say('The creel is empty — catch something first.'); return; }
    const pay = this.held.reduce((a, h) => a + h.value, 0);
    this.held = [];
    this.coins += pay; this.dayEarned += pay; this.totalEarned += pay;
    this.audio.coin();
    this.floaters.push({ x: 1080, y: 210, text: `Sold at market +${pay}`, t: 0, color: '#0d5c46' });
    this.say(`Market stall takes the lot for ${pay} coins.`);
  }

  buyUpgrade(id) {
    const up = UPGRADES.find((u) => u.id === id);
    const lvl = this.upgrades[id];
    if (lvl >= 3) { this.audio.denied(); return; }
    const cost = up.costs[lvl + 1];
    if (this.coins < cost) { this.audio.denied(); this.say(`Need ${cost} coins for the ${up.levels[lvl + 1]}.`); return; }
    this.coins -= cost;
    this.upgrades[id]++;
    this.audio.coin();
    this.say(`${up.levels[lvl + 1]} fitted. ${up.blurb}`, 5);
  }

  endDay() {
    // Unsold fish still count at market value in the ledger.
    const leftover = this.held.reduce((a, h) => a + h.value, 0);
    this.coins += leftover; this.dayEarned += leftover; this.totalEarned += leftover;
    this.held = [];
    this.bestDay = Math.max(this.bestDay, this.dayEarned);
    localStorage.setItem('sago-bend-best', String(this.bestDay));
    this.state = 'dayEnd';
    this.audio.dayEnd();
  }

  nextDay() {
    this.day++;
    this.startDay();
    this.state = 'play';
    this.say(`Day ${this.day} on the river. Fresh tickets, fresh fish.`);
  }

  spawnSplash(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y, vx: (this.rng() - 0.5) * 190, vy: -60 - this.rng() * 190,
        r: 1.5 + this.rng() * 3, t: 0, life: 0.5 + this.rng() * 0.5,
      });
    }
  }

  // ---- simulation ---------------------------------------------------------
  update(dt) {
    this.time += dt;
    this.audio.updateMusic(dt, this.phase === 'fighting');
    if (this.frozen) return;
    if (this.state !== 'play' || this.paused) return;
    if (this.overlay) return;

    if (this.messageT > 0) this.messageT -= dt;
    this.shake = Math.max(0, this.shake - dt * 14);

    this.clock -= dt;
    if (this.clock <= 0) { this.clock = 0; this.endDay(); return; }

    this.weatherT -= dt;
    if (this.weatherT <= 0) {
      this.weatherT = 34 + this.rng() * 22;
      const next = ['sun', 'breeze', 'squall'][Math.floor(this.rng() * 3)];
      if (next !== this.weather) {
        this.weather = next;
        this.say(next === 'squall' ? 'A squall rolls in — fish bite fast and fight hard.'
          : next === 'breeze' ? 'A river breeze picks up.' : 'The sun comes back out.', 4);
      }
    }

    // Ambient shadow fish drifting through the spot.
    if (this.rng() < dt * 0.5 && this.shadowFish.length < 5) {
      const pool = SPECIES.filter((s) => s.spot === this.spot);
      const sp = pool[Math.floor(this.rng() * pool.length)];
      const dir = this.rng() < 0.5 ? 1 : -1;
      this.shadowFish.push({ x: dir > 0 ? 600 : 1240, y: 500 + this.rng() * 150, sp, dir, ph: this.rng() * 9 });
    }
    for (const s of this.shadowFish) s.x += s.dir * (26 + s.sp.strength * 22) * dt;
    this.shadowFish = this.shadowFish.filter((s) => s.x > 560 && s.x < 1300);

    for (const p of this.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
    this.particles = this.particles.filter((p) => p.t < p.life);
    for (const r of this.ripples) { r.r += dt * 46; r.a -= dt * 0.55; }
    this.ripples = this.ripples.filter((r) => r.a > 0);
    for (const f of this.floaters) f.t += dt;
    this.floaters = this.floaters.filter((f) => f.t < 2.6);

    const reeling = this.mouse.down || this.keys.has('Space');

    if (this.phase === 'charging') {
      this.power = clamp(this.power + dt * 0.85, 0, 1);
    } else if (this.phase === 'flying') {
      const b = this.bobber;
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 980 * dt;
      if (b.y >= WATER_Y + 4 && b.vy > 0) this.landBobber();
    } else if (this.phase === 'waiting') {
      this.waitT -= dt;
      if (this.nibbleT > 0) {
        this.nibbleT -= dt;
        if (this.nibbleT <= 0) {
          this.audio.nibble();
          this.ripples.push({ x: this.bobber.x, y: WATER_Y + 6, r: 6, a: 0.7 });
          this.say('A nibble… wait for the real bite.', 2.5);
        }
      }
      if (this.waitT <= 0) {
        this.phase = 'bite';
        this.biteT = 1.15;
        this.audio.bite();
        this.spawnSplash(this.bobber.x, WATER_Y + 4, 16);
        this.say('BITE! Click or press Space to hook it!', 2);
      }
    } else if (this.phase === 'bite') {
      this.biteT -= dt;
      if (this.biteT <= 0) {
        this.phase = 'idle'; this.bobber = null;
        this.audio.escape();
        this.say('Too slow — it spat the bait and left.');
      }
    } else if (this.phase === 'fighting') {
      this.updateFight(dt, reeling);
    } else if (this.phase === 'caught') {
      if (this.caughtCard) this.caughtCard.t += dt;
    }
  }

  updateFight(dt, reeling) {
    const f = this.fish;
    const rod = this.upgrades.rod;
    const line = this.upgrades.line;
    f.runT -= dt;
    if (f.runT <= 0) {
      f.runT = 0.7 + this.rng() * (1.6 / f.sp.dash);
      f.runDir = this.rng() < 0.62 ? 1 : -1; // mostly runs away from the boat
    }
    const squall = this.weather === 'squall' ? 1.18 : 1;
    const pull = f.sp.strength * squall * (f.runDir > 0 ? 1 : 0.35);
    if (reeling) {
      f.tension += dt * (0.85 + pull * 0.55);
      if (this.rng() < dt * 14) this.audio.reelTick();
    } else {
      f.tension -= dt * (0.75 - pull * 0.28);
    }
    f.tension = clamp(f.tension, 0, 1.12);

    const greenLo = 0.34 - rod * 0.035;
    const greenHi = 0.78 + rod * 0.04;
    if (f.tension >= greenLo && f.tension <= greenHi) {
      f.progress += dt * (reeling ? 0.16 : 0.07) / f.sp.stamina;
      f.strain = Math.max(0, f.strain - dt * 0.5);
      f.slack = 0;
    } else if (f.tension > greenHi) {
      f.progress += dt * 0.05 / f.sp.stamina;
      f.strain += dt * (0.55 - line * 0.11) * f.sp.strength;
      f.slack = 0;
      if (f.strain >= 1) { this.loseFish('snap'); return; }
    } else {
      f.progress -= dt * 0.045;
      f.slack += dt;
      f.strain = Math.max(0, f.strain - dt * 0.4);
      if (f.slack > 2.6) { this.loseFish('slack'); return; }
    }
    f.progress = clamp(f.progress, 0, 1);

    // The fish is drawn between the bobber splash and the boat by progress.
    const farX = 1010;
    f.x = lerp(farX, 545, f.progress) + Math.sin(this.time * 3.1 + f.ph) * 26 * f.runDir;
    f.y = 545 + Math.sin(this.time * 2.3 + f.ph) * 34;
    f.dir = f.runDir;
    if (this.bobber) { this.bobber.x = f.x; this.bobber.y = WATER_Y + 4 + Math.sin(this.time * 9) * 3; }
    if (this.rng() < dt * 3) this.ripples.push({ x: f.x, y: WATER_Y + 6, r: 8, a: 0.6 });
    if (f.progress >= 1) this.landFish();
  }
}
