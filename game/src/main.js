// Boot + input glue for Sago Bend Floating Kitchen. The canvas is a fixed
// 1280x720 logical stage scaled to fit the window while keeping its shape,
// so screenshots and play look identical at any desktop size.
import { Game, W, H } from './game.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const game = new Game(canvas, params);
window.__sago = game; // handy for play-testing in the console

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
addEventListener('resize', resize);
resize();

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('pointermove', (e) => {
  const p = toStage(e);
  game.mouse.x = p.x; game.mouse.y = p.y;
});
canvas.addEventListener('pointerdown', (e) => {
  canvas.focus();
  const p = toStage(e);
  game.pointer(p.x, p.y, true);
});
addEventListener('pointerup', (e) => {
  const p = toStage(e);
  game.pointer(p.x, p.y, false);
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

addEventListener('keydown', (e) => {
  if (e.code === 'Space') e.preventDefault();
  if (!e.repeat) game.key(e.code, true);
});
addEventListener('keyup', (e) => game.key(e.code, false));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'play') game.paused = true;
});

let last = performance.now();
let announced = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  render(game);
  const line = `${game.state} ${game.phase} caught ${game.catchCount} coins ${game.coins}`;
  if (line !== announced) { announced = line; status.textContent = line; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
