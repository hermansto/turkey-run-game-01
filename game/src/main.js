// Turkey Run: Thanksgiving Escape — boot, loop, state machine, physics.
// One job: run the game. Rendering lives in render.js, sprites in sprites.js,
// spawning in world.js, sound in audio.js, input in input.js.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadBest() { try { return Number(window.localStorage.getItem('turkey-run-best') || 0) || 0; } catch (e) { return 0; } }
function saveBest(v) { try { window.localStorage.setItem('turkey-run-best', String(Math.floor(v))); } catch (e) { /* best is optional */ } }

function createGame() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot'); const seed = Number(params.get('seed') || 1) || 1;
  const game = {
    state: 'title', time: 0, endTimer: 0, shotMode: null, seed,
    world: createWorld(shot ? seed : (Date.now() % 2147483647)),
    turkey: { x: 280, feetY: GROUND_Y, y: GROUND_Y, vy: 0, ducking: false, jumping: false, invuln: 0, squashX: 1, squashY: 1, coyote: 0, buffer: 0 },
    particles: createParticles(), audio: createAudio(),
    score: 0, corn: 0, golden: 0, hearts: 3, farmerGap: 260, best: loadBest(),
    endStats: null, shake: 0, levelBanner: 0, cleanRunM: 0, escaped: false,
  };
  if (shot) applyShot(game, shot, seed);
  return game;
}
const game = createGame();
window.__turkeyRun = game;

function startRun() {
  game.world = createWorld(Date.now() % 2147483647);
  game.turkey = { x: 280, feetY: GROUND_Y, y: GROUND_Y, vy: 0, ducking: false, jumping: false, invuln: 0, squashX: 1, squashY: 1, coyote: 0, buffer: 0 };
  game.particles = createParticles();
  game.score = 0; game.corn = 0; game.golden = 0; game.hearts = 3; game.farmerGap = 260;
  game.state = 'play'; game.endTimer = 0; game.levelBanner = 0; game.cleanRunM = 0; game.escaped = false;
  game.audio.unlock();
}
function endRun(escaped) {
  game.escaped = escaped;
  game.state = escaped ? 'escaped' : 'caught'; game.endTimer = 0;
  game.endStats = { score: game.score, distance: game.world.distanceM, level: game.world.level, corn: game.corn, best: Math.max(game.best, game.score) };
  if (game.score > game.best) { game.best = game.score; saveBest(game.best); }
  if (escaped) game.audio.escaped(); else game.audio.caught();
}
function doJump() {
  game.audio.unlock();
  if (game.shotMode) return;
  if (game.state === 'title') { startRun(); return; }
  if (game.state === 'caught' || game.state === 'escaped') { if (game.endTimer > 0.6) startRun(); return; }
  if (game.state !== 'play') return;
  game.turkey.buffer = 0.12;
}
function releaseJump() {
  if (game.turkey.vy < 0) game.turkey.vy *= 0.45;
}
function hitTurkey() {
  if (game.turkey.invuln > 0 || game.state !== 'play') return;
  game.hearts -= 1; game.turkey.invuln = 1.5; game.shake = 0.18;
  game.farmerGap = Math.max(55, game.farmerGap - 85); game.cleanRunM = 0;
  burstFeathers(game.particles, game.turkey.x, game.turkey.feetY - 60);
  game.audio.hit();
  if (game.hearts <= 0 || game.farmerGap <= 55) endRun(false);
}

function turkeyHitbox() {
  const t = game.turkey;
  if (t.ducking) return { x: t.x - 35, y: t.feetY - 48, w: 70, h: 48 };
  return { x: t.x - 32, y: t.feetY - 78, w: 64, h: 78 };
}
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

function update(dt) {
  game.time += dt;
  if (game.levelBanner > 0) game.levelBanner -= dt * 0.8;
  if (game.shake > 0) game.shake -= dt;
  updateParticles(game.particles, dt);
  if (game.state === 'title') { game.world.distancePx += 60 * dt; game.world.distanceM = game.world.distancePx / PX_PER_M; return; }
  if (game.state !== 'play') { if (game.state === 'caught' || game.state === 'escaped') game.endTimer += dt; return; }
  const t = game.turkey;
  if (t.invuln > 0) t.invuln -= dt;
  // Jump buffer + coyote time, variable jump height on release.
  if (t.buffer > 0) t.buffer -= dt;
  const onGround = t.feetY >= GROUND_Y - 0.5;
  if (onGround) t.coyote = 0.1; else t.coyote -= dt;
  if (t.buffer > 0 && t.coyote > 0) {
    t.vy = JUMP_VELOCITY; t.coyote = 0; t.buffer = 0; t.jumping = true; t.squashY = 1.12; t.squashX = 0.9;
    burstDust(game.particles, t.x, GROUND_Y, 6); game.audio.jump();
  }
  t.vy += GRAVITY * dt; t.feetY += t.vy * dt;
  if (t.feetY >= GROUND_Y) {
    if (t.jumping && t.vy > 300) burstDust(game.particles, t.x, GROUND_Y, 8);
    t.feetY = GROUND_Y; t.vy = 0; t.jumping = false;
  }
  t.y = t.feetY;
  t.squashX += (1 - t.squashX) * Math.min(1, dt * 10); t.squashY += (1 - t.squashY) * Math.min(1, dt * 10);
  const prevLevel = game.world.level;
  updateWorld(game.world, dt, (level) => { game.levelBanner = 1.5; game.score += 25; game.audio.levelUp(); });
  game.score = Math.floor(game.world.distanceM) + game.corn * 10 + game.golden * 50 + 25 * (game.world.level - 1);
  game.cleanRunM += game.world.speed * dt / PX_PER_M;
  if (game.cleanRunM >= 150) { game.farmerGap = Math.min(300, game.farmerGap + 25); game.cleanRunM = 0; }
  // Pickups.
  const hb = turkeyHitbox();
  for (const p of game.world.pickups) {
    if (!p.taken && overlap(hb, { x: p.x - 16, y: p.y - 52, w: 32, h: 54 })) {
      p.taken = true; game.corn += 1;
      if (p.golden) { game.golden += 1; game.hearts = Math.min(3, game.hearts + 1); game.audio.golden(); burstSparkle(game.particles, p.x, p.y - 26, '#FFD700'); }
      else { game.audio.pickup(); burstSparkle(game.particles, p.x, p.y - 26, '#FFC93C'); }
    }
  }
  // Hazards.
  for (const o of game.world.obstacles) {
    if (o.hit) continue;
    if (o.type === 'knife' && o.state === 'warn' && !o.warned) { o.warned = true; game.audio.whistle(); }
    if (o.type === 'hawk' && !o.screeched && o.x < 1000) { o.screeched = true; game.audio.screech(); }
    let box;
    if (o.type === 'fence') box = { x: o.x - 48, y: GROUND_Y - 70, w: 96, h: 70 };
    else if (o.type === 'hay') box = { x: o.x - 75, y: GROUND_Y - 80, w: 150, h: 80 };
    else if (o.type === 'pumpkin') box = { x: o.x - 32, y: GROUND_Y - 56, w: 64, h: 56 };
    else if (o.type === 'knife' && o.state !== 'warn') box = { x: o.x - 15, y: o.y, w: 30, h: 96 };
    else if (o.type === 'hawk') box = { x: o.x - 80, y: o.y - 20, w: 160, h: 40 };
    else continue;
    if (overlap(hb, box)) { o.hit = true; hitTurkey(); }
  }
  if (game.world.distanceM >= ESCAPE_DISTANCE_M && !game.escaped) endRun(true);
}

function render() {
  ctx.save();
  if (game.shake > 0 && !game.shotMode) ctx.translate((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12);
  if (game.state === 'title') drawTitle(ctx, game);
  else {
    drawBackground(ctx, game); drawWorld(ctx, game); drawHUD(ctx, game);
    if (game.state === 'paused') drawPaused(ctx, game);
    if (game.state === 'caught') drawCaught(ctx, game);
    if (game.state === 'escaped') drawEscaped(ctx, game);
  }
  drawVignette(ctx);
  ctx.restore();
}

bindInput(game, {
  jump: doJump,
  releaseJump,
  duck: (down) => { if (game.state === 'play') game.turkey.ducking = down; },
  pause: () => { if (game.state === 'play') game.state = 'paused'; else if (game.state === 'paused') game.state = 'play'; },
  restart: () => { if (!game.shotMode && (game.state === 'caught' || game.state === 'escaped' || game.state === 'paused')) startRun(); },
  mute: () => game.audio.toggleMute(),
  title: () => { if (!game.shotMode) { game.state = 'title'; } },
  keepRunning: () => { if (game.state === 'escaped') startRun(); },
  confirm: () => doJump(),
  unlockAudio: () => game.audio.unlock(),
});

if (game.shotMode) {
  // Deterministic shot: render exactly one frozen frame, no loop drift.
  render();
} else {
  let last = performance.now(); let acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt;
    while (acc >= 1 / 60) { update(1 / 60); acc -= 1 / 60; }
    render(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
