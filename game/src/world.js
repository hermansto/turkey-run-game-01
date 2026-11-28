// Turkey Run — world and spawning. One job: distance, levels, stages,
// hazard patterns and pickups. Pattern-based, never an impossible sequence.

function createWorld(seed) {
  return {
    seed: seed || 1, rng: makeRng(seed || 1),
    distanceM: 0, distancePx: 0, speed: BASE_SPEED, level: 1, stage: 1,
    obstacles: [], pickups: [], spawnInPx: 420, cleanM: 0,
    knifeWarn: null,
  };
}
function speedForLevel(level) { return Math.min(MAX_SPEED, BASE_SPEED + (level - 1) * SPEED_PER_LEVEL); }

function addObstacle(world, type, dx) {
  const x = 1280 + dx;
  if (type === 'fence') world.obstacles.push({ type, x, w: 96, h: 70, y: GROUND_Y, hit: false });
  if (type === 'hay') world.obstacles.push({ type, x, w: 150, h: 80, y: GROUND_Y, hit: false });
  if (type === 'pumpkin') world.obstacles.push({ type, x, w: 64, h: 56, y: GROUND_Y, vx: 120, hit: false });
  if (type === 'knife') world.obstacles.push({ type, x, w: 30, h: 96, y: -40, vy: 0, state: 'warn', warnT: 0.55, stuckT: 0, hit: false });
  if (type === 'hawk') world.obstacles.push({ type, x, w: 170, h: 40, y: 340, state: 'dive', hit: false, screeched: false });
}
function addCorn(world, x, y, golden) {
  world.pickups.push({ x, y, golden: !!golden, taken: false, bob: world.rng.next() * 6 });
}
function spawnPattern(world) {
  const stage = world.stage; const rng = world.rng;
  const roll = rng.next();
  if (stage === 1) {
    if (roll < 0.35) { addObstacle(world, 'fence', 0); addCorn(world, 1280 + 20, GROUND_Y - 190, false); addCorn(world, 1280 + 70, GROUND_Y - 210, false); addCorn(world, 1280 + 120, GROUND_Y - 190, false); }
    else if (roll < 0.65) { addObstacle(world, 'hay', 0); addCorn(world, 1280 + 30, GROUND_Y - 200, false); addCorn(world, 1280 + 80, GROUND_Y - 215, false); }
    else if (roll < 0.85) { addObstacle(world, 'fence', 0); addObstacle(world, 'fence', 190); }
    else { addCorn(world, 1280, GROUND_Y - 90, false); addCorn(world, 1330, GROUND_Y - 90, false); addCorn(world, 1380, GROUND_Y - 90, false); addCorn(world, 1430, GROUND_Y - 90, true); }
  } else if (stage === 2) {
    if (roll < 0.3) { addObstacle(world, 'knife', 0); addCorn(world, 1280 + 160, GROUND_Y - 90, false); }
    else if (roll < 0.55) { addObstacle(world, 'hawk', 0); }
    else if (roll < 0.8) { addObstacle(world, 'fence', 0); addObstacle(world, 'hay', 260); }
    else { addObstacle(world, 'hay', 0); addCorn(world, 1280 + 40, GROUND_Y - 200, true); }
  } else if (stage === 3) {
    if (roll < 0.3) { addObstacle(world, 'pumpkin', 0); }
    else if (roll < 0.55) { addObstacle(world, 'knife', 0); addObstacle(world, 'knife', 180); }
    else if (roll < 0.8) { addObstacle(world, 'hawk', 0); addObstacle(world, 'fence', 320); }
    else { addObstacle(world, 'fence', 0); addObstacle(world, 'fence', 190); addCorn(world, 1280 + 95, GROUND_Y - 210, true); }
  } else {
    if (roll < 0.35) { addObstacle(world, 'hawk', 0); }
    else if (roll < 0.65) { addObstacle(world, 'fence', 0); addObstacle(world, 'hay', 240); }
    else { addObstacle(world, 'knife', 0); addCorn(world, 1280 + 60, GROUND_Y - 200, false); addCorn(world, 1280 + 110, GROUND_Y - 210, true); }
  }
  const gap = Math.max(300, world.speed * 0.55 + 180);
  world.spawnInPx = gap * (0.9 + rng.next() * 0.4);
}

function updateWorld(world, dt, onLevelUp) {
  world.distancePx += world.speed * dt;
  world.distanceM = world.distancePx / PX_PER_M;
  const level = levelForDistance(world.distanceM);
  if (level !== world.level) { world.level = level; world.speed = speedForLevel(level); if (onLevelUp) onLevelUp(level); }
  world.stage = stageForDistance(world.distanceM);
  world.spawnInPx -= world.speed * dt;
  if (world.spawnInPx <= 0) spawnPattern(world);
  for (const o of world.obstacles) {
    const vx = o.type === 'pumpkin' ? (o.vx || 0) : 0;
    o.x -= (world.speed + vx) * dt;
    if (o.type === 'knife') {
      if (o.state === 'warn') { o.warnT -= dt; if (o.warnT <= 0) { o.state = 'fall'; o.vy = 0; } }
      else if (o.state === 'fall') { o.vy += 2600 * dt; o.y += o.vy * dt; if (o.y >= GROUND_Y - 96) { o.y = GROUND_Y - 96; o.state = 'stuck'; o.stuckT = 1.2; } }
      else if (o.state === 'stuck') { o.stuckT -= dt; }
    }
    if (o.type === 'hawk') { o.y += 260 * dt; if (o.y > 520) o.y = 520; }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -220 && !(o.type === 'knife' && o.state === 'stuck' && o.stuckT <= 0));
  for (const p of world.pickups) p.x -= world.speed * dt;
  world.pickups = world.pickups.filter((p) => p.x > -60 && !p.taken);
}
