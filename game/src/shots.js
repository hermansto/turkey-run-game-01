// Turkey Run — deterministic screenshot states. One job: build the four
// ?shot= modes from the SAME game state and render path as live play,
// frozen at one frame so two captures are identical.

function baseGame(game, seed) {
  game.world = createWorld(seed);
  game.particles = [];
  game.turkey = { x: 280, feetY: GROUND_Y, y: GROUND_Y, vy: 0, ducking: false, jumping: false, invuln: 0, squashX: 1, squashY: 1, coyote: 0, buffer: 0 };
  game.farmerGap = 200; game.hearts = 3; game.corn = 6; game.score = 1250;
  game.time = 0; game.shake = 0; game.levelBanner = 0;
}

function applyShot(game, shot, seed) {
  game.shotMode = shot; game.seed = seed || 1;
  if (shot === 'start') {
    baseGame(game, seed); game.state = 'title'; game.best = 1250;
    game.world.distanceM = 0; game.world.distancePx = 0;
    return true;
  }
  if (shot === 'play') {
    baseGame(game, seed); game.state = 'play';
    game.world.distanceM = 420; game.world.distancePx = 420 * 50; game.world.level = 2; game.world.stage = 1; game.world.speed = 385;
    game.score = 1250; game.corn = 6; game.hearts = 3; game.farmerGap = 200;
    // Turkey mid-jump over a fence, corn arc above, knife falling, hawk in sky.
    game.turkey.feetY = GROUND_Y - 130; game.turkey.y = GROUND_Y - 130; game.turkey.jumping = true;
    // Knife moved right (was x 760) and lowered (was y 120): its blade +
    // black handle span y 24-135 and cut straight through the centred
    // ESCAPE label band at x ~740-780. At x 880 / y 200 the whole blade
    // (y ~104-176) hangs in open sky, clear of the label chip (ends x 850)
    // and of the hawk, and reads as a falling knife instead of a black
    // shape cut off by the HUD bar.
    game.world.obstacles = [
      { type: 'fence', x: 420, w: 96, h: 70, y: GROUND_Y, hit: false },
      { type: 'knife', x: 880, w: 30, h: 96, y: 200, vy: 0, state: 'fall', warnT: 0, stuckT: 0, hit: false },
      { type: 'hawk', x: 1020, w: 170, h: 40, y: 300, state: 'dive', hit: false, screeched: true },
    ];
    game.world.pickups = [
      { x: 380, y: GROUND_Y - 190, golden: false, taken: false, bob: 0 },
      { x: 430, y: GROUND_Y - 210, golden: false, taken: false, bob: 1 },
      { x: 480, y: GROUND_Y - 190, golden: false, taken: false, bob: 2 },
      { x: 620, y: GROUND_Y - 90, golden: true, taken: false, bob: 0 },
    ];
    return true;
  }
  if (shot === 'near') {
    baseGame(game, seed); game.state = 'play';
    game.world.distanceM = 1250; game.world.distancePx = 1250 * 50; game.world.level = 3; game.world.stage = 3; game.world.speed = 430;
    game.score = 1180; game.corn = 9; game.hearts = 1; game.farmerGap = 90;
    // Turkey ducking under a hawk at head height, knife stuck ahead, feathers in the air.
    game.turkey.ducking = true; game.turkey.feetY = GROUND_Y;
    game.world.obstacles = [
      { type: 'hawk', x: 430, w: 170, h: 40, y: 520, state: 'dive', hit: false, screeched: true },
      { type: 'knife', x: 520, w: 30, h: 96, y: GROUND_Y - 96, vy: 0, state: 'stuck', warnT: 0, stuckT: 1.2, hit: false },
    ];
    game.world.pickups = [{ x: 700, y: GROUND_Y - 90, golden: false, taken: false, bob: 0 }];
    game.particles = [
      { kind: 'feather', x: 340, y: 480, vx: -40, vy: -30, life: 0.6, max: 0.9, size: 9, color: '#F2E3C6', rot: 1 },
      { kind: 'feather', x: 380, y: 460, vx: 50, vy: -20, life: 0.5, max: 0.9, size: 8, color: '#7A4A21', rot: 2 },
    ];
    game.levelBanner = 1;
    return true;
  }
  if (shot === 'end') {
    baseGame(game, seed); game.state = 'caught';
    game.world.distanceM = 812; game.world.distancePx = 812 * 50; game.world.level = 3; game.world.stage = 3;
    game.endStats = { score: 1240, distance: 812, level: 3, corn: 18, best: 1240 };
    game.score = 1240; game.corn = 18; game.hearts = 0; game.best = 1240;
    return true;
  }
  return false;
}
