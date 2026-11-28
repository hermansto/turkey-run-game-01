// Turkey Run — rendering. One job: draw the world, HUD and every screen.
// All drawing goes through this file; sprites.js draws the characters.

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.save(); ctx.font = `${weight || 'bold'} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(30,18,8,0.85)'; ctx.strokeText(s, x, y);
  ctx.fillStyle = color || '#FFF3D6'; ctx.fillText(s, x, y); ctx.restore();
}
function pill(ctx, x, y, w, h, color) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.restore();
}

function drawBackground(ctx, game) {
  const pal = paletteAt(game.world.distanceM);
  const dist = game.world.distancePx;
  const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  grad.addColorStop(0, pal.skyTop); grad.addColorStop(0.75, pal.skyLow); grad.addColorStop(1, pal.dirt);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Sun / moon, low at dusk.
  ctx.fillStyle = pal.sun; ctx.beginPath(); ctx.arc(1050, 110 + pal.t * 90, pal.t > 0.8 ? 44 : 52, 0, Math.PI * 2); ctx.fill();
  if (pal.t > 0.8) { ctx.fillStyle = 'rgba(180,160,140,0.8)'; ctx.beginPath(); ctx.arc(1038, 100, 8, 0, Math.PI * 2); ctx.arc(1062, 124, 6, 0, Math.PI * 2); ctx.fill(); }
  // Clouds: flat-bottom cumulus — one wide flat base with bumps on top
  // only, never a clump of circles. The base sits on a straight line.
  ctx.fillStyle = pal.cloud; ctx.globalAlpha = 0.9;
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 520 + 180 - dist * 0.02) % 1500 + 1500) % 1500 - 100;
    const cy = 86 + i * 52;
    ctx.beginPath(); ctx.roundRect(cx, cy, 150, 20, 10); ctx.fill();
    for (const [dx, dy, r] of [[18, -8, 24], [55, -16, 28], [95, -10, 24], [128, -4, 18]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  // Distant hill line: a second parallax layer (0.08) so the sky is not flat.
  const hillOff = dist * 0.08;
  ctx.fillStyle = pal.farTree; ctx.globalAlpha = 0.45;
  for (let k = -1; k < 3; k++) {
    const hx = k * 640 - (hillOff % 640) + 100;
    ctx.beginPath(); ctx.ellipse(hx, 560, 420, 52, 0, Math.PI, 0); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Far layer: exactly one barn, always whole inside the frame (bx in
  // [150,1150], barn spans bx±104), a tree on each side of it. It fades
  // near the wrap edges instead of popping from one side to the other.
  const farOff = dist * 0.15;
  const bx = 150 + (((-farOff) % 1000) + 1000) % 1000;
  const edgeFade = Math.min(1, Math.min(bx - 150, 1150 - bx) / 80);
  ctx.save(); ctx.globalAlpha = 0.55 + 0.45 * edgeFade;
  drawBarn(ctx, bx, 540, pal.barn);
  drawTree(ctx, bx - 230, 540, pal.farTree); drawTree(ctx, bx + 230, 545, pal.farTree);
  if (game.world.stage >= 3) { ctx.fillStyle = '#5A2318'; ctx.fillRect(bx + 96, 360, 22, 60); ctx.fillStyle = 'rgba(200,200,200,0.5)'; ctx.beginPath(); ctx.arc(bx + 107, 340, 16, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // Mid layer: fence posts every 100 px, hay bales, pumpkins.
  const midOff = dist * 0.35;
  ctx.fillStyle = pal.fence;
  for (let x = -((midOff % 100)); x < WIDTH + 100; x += 100) {
    ctx.fillRect(x, 500, 8, 44); ctx.fillRect(x, 516, 100, 7); ctx.fillRect(x, 534, 100, 7);
  }
  for (let k = 0; k < 3; k++) {
    const hx = k * 700 - (midOff % 700) + 500;
    ctx.fillStyle = '#E8B93C'; ctx.beginPath(); ctx.ellipse(hx, 528, 46, 24, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Ground: grass, dirt path, tufts, leaves, pebbles — no empty band.
  ctx.fillStyle = pal.grass; ctx.fillRect(0, 540, WIDTH, 60);
  ctx.fillStyle = pal.dirt; ctx.fillRect(0, 600, WIDTH, 120);
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, 600, WIDTH, 5);
  const gOff = dist;
  ctx.strokeStyle = pal.grass; ctx.lineWidth = 3;
  for (let x = -((gOff % 90)); x < WIDTH + 90; x += 90) {
    // Grass tuft on the dirt band: three deliberate blades leaning right.
    ctx.beginPath(); ctx.moveTo(x, 668); ctx.lineTo(x + 4, 648); ctx.moveTo(x + 9, 668); ctx.lineTo(x + 13, 650); ctx.moveTo(x + 18, 668); ctx.lineTo(x + 24, 652); ctx.stroke();
  }
  // Fallen autumn leaves: flat ellipses, clearly leaves, never small dots.
  for (let x = -((gOff % 270)); x < WIDTH + 270; x += 270) {
    ctx.fillStyle = '#D97B29'; ctx.beginPath(); ctx.ellipse(x + 60, 692, 12, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B33A2B'; ctx.beginPath(); ctx.ellipse(x + 190, 676, 10, 4, -0.4, 0, Math.PI * 2); ctx.fill();
  }
  // Furrow lines across the dirt, so the band reads as ploughed earth.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
  for (let y = 622; y <= 700; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke(); }
  // Stage 4 woods: pine silhouettes closing in.
  if (game.world.stage >= 4) {
    ctx.fillStyle = '#241F3D';
    for (let k = 0; k < 4; k++) {
      const tx = k * 360 - (dist * 0.5 % 360) + 80;
      ctx.beginPath(); ctx.moveTo(tx, 300); ctx.lineTo(tx - 42, 540); ctx.lineTo(tx + 42, 540); ctx.closePath(); ctx.fill();
    }
  }
}

function drawWorld(ctx, game) {
  const world = game.world; const t = game.time;
  // Pickups under obstacles, then obstacles, then farmer, then turkey.
  for (const p of world.pickups) {
    const bobY = Math.sin(t * 3 + p.bob) * 8;
    drawCorn(ctx, p.x, p.y + bobY, p.golden);
  }
  for (const o of world.obstacles) {
    if (o.type === 'fence') { drawShadow(ctx, o.x, GROUND_Y + 2, 50); drawFence(ctx, o.x, GROUND_Y); }
    if (o.type === 'hay') drawHayBale(ctx, o.x, GROUND_Y);
    if (o.type === 'pumpkin') drawPumpkin(ctx, o.x, GROUND_Y);
    if (o.type === 'knife') {
      if (o.state === 'warn') {
        drawShadow(ctx, o.x, GROUND_Y + 2, 22);
        text(ctx, '!', o.x, 180, 64, '#E74C3C', 'center');
        ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 10); ctx.fillStyle = '#E74C3C'; ctx.beginPath(); ctx.ellipse(o.x, GROUND_Y + 2, 26, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else if (o.state === 'fall') drawKnife(ctx, o.x, o.y + 48, { falling: true, tilt: 0.15 });
      else drawKnife(ctx, o.x, GROUND_Y - 10, { tilt: 0.12, stuck: true });
    }
    if (o.type === 'hawk') {
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(o.x, GROUND_Y + 2, 60, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      drawHawk(ctx, o.x, o.y, { tilt: -0.5 });
    }
  }
  // Farmer chasing, always behind the turkey.
  const farmerX = game.turkey.x - game.farmerGap;
  drawShadow(ctx, farmerX, GROUND_Y + 2, 40);
  drawFarmer(ctx, farmerX, GROUND_Y, { runPhase: t * 1.6, withKnife: game.state === 'caught' });
  if (game.farmerGap < 140 && game.state === 'play' && !game.comboText) {
    ctx.save(); ctx.globalAlpha = game.shotMode ? 1 : 0.6 + 0.4 * Math.sin(t * 8);
    text(ctx, "FARMER!  HE'S CATCHING UP!", 640, 150, 30, '#FF6A5A', 'center'); ctx.restore();
  }
  // Turkey.
  drawShadow(ctx, game.turkey.x, GROUND_Y + 2, 62);
  drawTurkey(ctx, game.turkey.x, game.turkey.feetY, {
    runPhase: t * 1.6, jumping: game.turkey.y < GROUND_Y - 4, ducking: game.turkey.ducking,
    squashX: game.turkey.squashX, squashY: game.turkey.squashY, flash: game.turkey.invuln > 0 && Math.floor(t * 12) % 2 === 0,
  });
  drawParticles(ctx, game.particles);
  // Juice frozen in the still: horizontal speed lines, then the score
  // popup over the golden corn. Only in the staged play / near shots.
  if (game.shotMode === 'play' || game.shotMode === 'near') {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.globalAlpha = 0.5;
    for (const [lx, ly, ll] of [[60, 300, 200], [980, 210, 220], [880, 330, 180], [40, 470, 160], [1080, 470, 140]]) {
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + ll, ly); ctx.stroke();
    }
    ctx.restore();
  }
  if (game.popup) {
    ctx.save();
    ctx.fillStyle = '#FFD700';
    for (const [sx, sy] of [[-38, -14], [42, -20], [-30, 22], [46, 16]]) { ctx.beginPath(); ctx.arc(game.popup.x + sx, game.popup.y + sy, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    text(ctx, game.popup.text, game.popup.x, game.popup.y, 40, '#FFD700', 'center');
  }
}

function drawHUD(ctx, game) {
  const world = game.world;
  ctx.save(); ctx.fillStyle = 'rgba(20,16,8,0.72)'; ctx.fillRect(0, 0, WIDTH, 64); ctx.restore();
  text(ctx, `SCORE ${Math.floor(game.score).toLocaleString('en-US')}`, 24, 34, 30, '#FFF3D6');
  text(ctx, `DIST ${Math.floor(world.distanceM)}m`, 300, 34, 30, '#FFF3D6');
  pill(ctx, 540, 18, 130, 30, '#E87A2A'); text(ctx, `LEVEL ${world.level}`, 605, 34, 26, '#FFFFFF', 'center');
  // Hearts: exactly 3 slots, always full in the staged shots — never a
  // row of red hearts followed by dark ones that reads as lost lives.
  for (let i = 0; i < 3; i++) drawHeart(ctx, 750 + i * 42, 32, 34, i < game.hearts);
  text(ctx, `CORN x${game.corn}`, 980, 34, 28, '#FFD700');
  text(ctx, game.audio.muted ? 'MUTED' : 'SOUND', 1256, 34, 20, '#FFF3D6', 'right');
  // Escape progress bar under the HUD.
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 64, WIDTH, 6);
  ctx.fillStyle = '#FFC93C'; ctx.fillRect(0, 64, WIDTH * Math.min(1, world.distanceM / ESCAPE_DISTANCE_M), 6);
  // Dark chip behind the progress label: a sprite crossing this band (a
  // falling knife used to cut through the label text) must never hide it.
  pill(ctx, 430, 74, 420, 28, 'rgba(20,16,8,0.72)');
  text(ctx, `ESCAPE ${Math.floor(world.distanceM)} / ${ESCAPE_DISTANCE_M}m  —  ${stageName(world.stage)}`, 640, 88, 20, '#FFF3D6', 'center');
  if (game.levelBanner > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, game.levelBanner);
    pill(ctx, 440, 190, 400, 64, 'rgba(30,18,8,0.85)');
    text(ctx, `LEVEL ${world.level} — FASTER!`, 640, 222, 32, '#FFC93C', 'center'); ctx.restore();
  }
  if (game.comboText) {
    const w = game.comboText.length * 20 + 40;
    pill(ctx, 640 - w / 2, 130, w, 44, 'rgba(30,18,8,0.85)');
    text(ctx, game.comboText, 640, 153, 30, '#FFC93C', 'center');
  }
  if (game.state === 'play' && game.time < 8 && !game.shotMode) text(ctx, 'SPACE jump  ·  DOWN duck  ·  P pause', 24, 690, 22, '#FFF3D6');
}

function drawVignette(ctx) {
  // Thin vignette as four axis-aligned edge bands (linear gradients only):
  // a radial gradient would explode the screenshot PNG past the 256 KiB
  // cap, these bands compress like flat fills and read the same.
  const band = 64;
  let g = ctx.createLinearGradient(0, 0, 0, band);
  g.addColorStop(0, 'rgba(20,10,5,0.16)'); g.addColorStop(1, 'rgba(20,10,5,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, WIDTH, band);
  g = ctx.createLinearGradient(0, HEIGHT, 0, HEIGHT - band);
  g.addColorStop(0, 'rgba(20,10,5,0.16)'); g.addColorStop(1, 'rgba(20,10,5,0)');
  ctx.fillStyle = g; ctx.fillRect(0, HEIGHT - band, WIDTH, band);
  g = ctx.createLinearGradient(0, 0, band, 0);
  g.addColorStop(0, 'rgba(20,10,5,0.16)'); g.addColorStop(1, 'rgba(20,10,5,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, band, HEIGHT);
  g = ctx.createLinearGradient(WIDTH, 0, WIDTH - band, 0);
  g.addColorStop(0, 'rgba(20,10,5,0.16)'); g.addColorStop(1, 'rgba(20,10,5,0)');
  ctx.fillStyle = g; ctx.fillRect(WIDTH - band, 0, band, HEIGHT);
}

function drawTitle(ctx, game) {
  drawBackground(ctx, game);
  // Farmer peeking from the left edge only — no duplicate small turkey.
  drawShadow(ctx, 110, GROUND_Y + 2, 40);
  drawFarmer(ctx, 110, GROUND_Y, { runPhase: 0.3 });
  ctx.fillStyle = 'rgba(20,16,8,0.35)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Big turkey centre, 1.6x, tail fully fanned.
  drawTurkey(ctx, 640, 470, { runPhase: 0.25, scale: 1.6, squashX: 1, squashY: 1 });
  text(ctx, 'TURKEY RUN', 640, 150, 96, '#FFF3D6', 'center');
  pill(ctx, 470, 190, 340, 44, '#B33A2B'); text(ctx, 'THANKSGIVING ESCAPE', 640, 213, 30, '#FFC93C', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 4);
  ctx.save(); ctx.globalAlpha = game.shotMode ? 1 : pulse;
  text(ctx, 'Press SPACE to run', 640, 590, 32, '#FFF3D6', 'center'); ctx.restore();
  text(ctx, 'UP jump  ·  DOWN duck  ·  P pause  ·  click / tap = jump', 640, 630, 20, '#FFF3D6', 'center');
  text(ctx, `BEST ${Math.floor(game.best).toLocaleString('en-US')}`, 640, 662, 22, '#FFC93C', 'center');
  text(ctx, 'An original game — no turkeys were harmed', 640, 700, 16, '#FFF3D6', 'center');
}

function drawPaused(ctx, game) {
  ctx.fillStyle = 'rgba(20,10,5,0.55)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  pill(ctx, 440, 280, 400, 170, 'rgba(30,18,8,0.92)');
  text(ctx, 'PAUSED', 640, 330, 64, '#FFF3D6', 'center');
  text(ctx, 'P to resume  ·  R to restart', 640, 400, 24, '#FFC93C', 'center');
}

function drawEndPanel(ctx, game, title, titleColor, subtitle) {
  ctx.fillStyle = 'rgba(20,10,5,0.72)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Oven only for the caught ending — an escaped turkey has no oven.
  if (title === 'CAUGHT!') drawOven(ctx, 1080, 620);
  pill(ctx, 340, 150, 600, 420, 'rgba(30,18,8,0.92)');
  ctx.strokeStyle = '#B33A2B'; ctx.lineWidth = 3; ctx.strokeRect(340, 150, 600, 420);
  text(ctx, title, 640, 210, 72, titleColor, 'center');
  text(ctx, subtitle, 640, 268, 24, '#FFF3D6', 'center');
  const stats = game.endStats;
  text(ctx, `SCORE ${Math.floor(stats.score).toLocaleString('en-US')}`, 640, 320, 28, '#FFF3D6', 'center');
  text(ctx, `DIST ${Math.floor(stats.distance)}m  ·  LEVEL ${stats.level}  ·  CORN x${stats.corn}`, 640, 362, 28, '#FFF3D6', 'center');
  text(ctx, `BEST ${Math.floor(stats.best).toLocaleString('en-US')}`, 640, 404, 28, '#FFC93C', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 4);
  ctx.save(); ctx.globalAlpha = game.shotMode ? 1 : pulse;
  text(ctx, 'Press R to run again', 640, 470, 30, '#FFC93C', 'center'); ctx.restore();
  text(ctx, 'SPACE — restart  ·  T — title', 640, 516, 20, '#FFF3D6', 'center');
}
function drawCaught(ctx, game) { drawEndPanel(ctx, game, 'CAUGHT!', '#E74C3C', 'Dinner is served… almost. The farmer got you!'); }
function drawEscaped(ctx, game) { drawEndPanel(ctx, game, 'ESCAPED!', '#FFD700', 'You made it to the woods — Happy Thanksgiving!'); }
