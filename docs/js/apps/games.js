// Terminal overlays: the `sl` train and the Snake game.
import { h, env } from '../util.js';

// ------------------------------------------------------------------ sl
const TRAIN = [
  '        _______                                ',
  '  ___  |  ___  |_____________________________  ',
  ' |   | | |   | |  _____    _____    _____   |  ',
  ' |___|_| |___| | |     |  |     |  |     |  |  ',
  ' |      vdOS   | |_____|  |_____|  |_____|  |  ',
  ' |_____________|____________________________|_ ',
  '  |  __    __  |   __      __      __      __| ',
  '  |_/  \\__/  \\_|__/  \\____/  \\____/  \\____/  \\ ',
  '    \\__/  \\__/    \\__/    \\__/    \\__/    \\__/ ',
  ' ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ ',
];
const SMOKE = [
  ['          .  o  O  0 ( )', '       .  o  O         '],
  ['        o  O  0  ( )  .', '      .  o  O  0       '],
  ['       O  0  ( )  .  o ', '     o  O  0  ( )      '],
];

export function runTrain(host, done) {
  const smoke = h('pre.sl-smoke');
  const train = h('pre.sl-train', TRAIN.join('\n'));
  const mover = h('div.sl-mover', {}, smoke, train);
  const ov = h('div.term-overlay.sl', { 'aria-hidden': 'true' }, mover);
  host.append(ov);
  const start = performance.now();
  const total = 3000;
  let frame = 0;
  const tick = () => {
    const t = Math.min(1, (performance.now() - start) / total);
    const pct = 100 - 160 * t;
    mover.style.transform = `translateX(${(pct / 100) * ov.clientWidth}px)`;
    smoke.textContent = SMOKE[frame % 3].join('\n');
    frame++;
    if (t >= 1) { clearInterval(iv); ov.remove(); done(); }
  };
  const iv = setInterval(tick, 50);
  tick();
  return () => { clearInterval(iv); ov.remove(); };
}

// ------------------------------------------------------------------ snake
const W = 30, H = 20, TICK = 120;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const KEYMAP = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
};

export function runSnake(host, done) {
  let snake = [[15, 10], [14, 10], [13, 10]];
  let dir = 'right';
  const queue = [];
  let food = [20, 10];
  let score = 0;
  let over = false;

  const header = h('div.sn-head');
  const board = h('pre.sn-board');
  const deadLine = h('div.sn-dead', { role: 'alert' });
  const quitBtn = h('button.sn-quit', { type: 'button' }, 'Quit');
  const ov = h('div.term-overlay.snake', { tabindex: '-1', role: 'application', 'aria-label': 'Snake game' }, header, board, deadLine, env.coarse ? quitBtn : null);
  host.append(ov);
  ov.focus({ preventScroll: true });

  const draw = () => {
    header.textContent = `Score: ${score}   WASD or arrow keys to move · Q to quit`;
    const grid = Array.from({ length: H }, () => Array(W).fill(' '));
    grid[food[1]][food[0]] = '*';
    snake.forEach(([x, y], i) => { grid[y][x] = i === 0 ? '@' : 'o'; });
    const edge = `+${'-'.repeat(W)}+`;
    board.textContent = [edge, ...grid.map((r) => `|${r.join('')}|`), edge].join('\n');
  };

  const placeFood = () => {
    const free = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!snake.some(([sx, sy]) => sx === x && sy === y)) free.push([x, y]);
    food = free.length ? free[Math.floor(Math.random() * free.length)] : food;
  };

  const step = () => {
    if (queue.length) dir = queue.shift();
    const [dx, dy] = DIRS[dir];
    const head = [snake[0][0] + dx, snake[0][1] + dy];
    const grows = head[0] === food[0] && head[1] === food[1];
    const body = grows ? snake : snake.slice(0, -1);
    if (head[0] < 0 || head[0] >= W || head[1] < 0 || head[1] >= H || body.some(([x, y]) => x === head[0] && y === head[1])) {
      over = true;
      clearInterval(iv);
      deadLine.textContent = `Game over. Final score: ${score}. Press Q or Esc to exit.`;
      draw();
      return;
    }
    snake = [head, ...body];
    if (grows) { score++; placeFood(); }
    draw();
  };

  const turn = (d) => {
    const last = queue.length ? queue[queue.length - 1] : dir;
    if (d === last || d === OPP[last] || queue.length >= 2) return;
    queue.push(d);
  };

  const quit = () => {
    clearInterval(iv);
    window.removeEventListener('keydown', onKey, true);
    ov.remove();
    done(score);
  };

  const onKey = (e) => {
    if (e.key === 'q' || e.key === 'Q' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); quit(); return; }
    const d = KEYMAP[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); if (!over) turn(d); }
  };
  window.addEventListener('keydown', onKey, true);
  quitBtn.addEventListener('click', quit);

  // swipe steering for touch screens
  let sx = null, sy = null;
  ov.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  ov.addEventListener('pointerup', (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20 || over) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });

  draw();
  const iv = setInterval(step, TICK);
  return quit;
}
