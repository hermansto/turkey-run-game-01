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
    // Barn mid-frame (distance 40 m puts it at bx 850, full alpha) instead
    // of fading at the left wrap edge.
    game.world.distanceM = 40; game.world.distancePx = 2000;
    return true;
  }
  if (shot === 'play') {
    baseGame(game, seed); game.state = 'play';
    game.world.distanceM = 420; game.world.distancePx = 420 * 50; game.world.level = 2; game.world.stage = 1; game.world.speed = 385;
    game.score = 1250; game.corn = 6; game.hearts = 3; game.farmerGap = 200;
    // REV2 composition: turkey mid-jump over a fence, knife falling one
    // turkey-body away (x 470 vs turkey 280 — body is 124 wide), hawk
    // cornering from the upper right, golden corn ahead with a +50 popup.
    game.turkey.feetY = GROUND_Y - 130; game.turkey.y = GROUND_Y - 130; game.turkey.jumping = true;
    game.world.obstacles = [
      { type: 'fence', x: 430, w: 96, h: 70, y: GROUND_Y, hit: false },
      { type: 'knife', x: 470, w: 30, h: 96, y: 420, vy: 0, state: 'fall', warnT: 0, stuckT: 0, hit: false },
      { type: 'hawk', x: 600, w: 170, h: 40, y: 300, state: 'dive', hit: false, screeched: true },
    ];
    game.world.pickups = [
      { x: 330, y: GROUND_Y - 210, golden: false, taken: false, bob: 0 },
      { x: 380, y: GROUND_Y - 230, golden: false, taken: false, bob: 1 },
      { x: 430, y: GROUND_Y - 210, golden: false, taken: false, bob: 2 },
      { x: 620, y: GROUND_Y - 90, golden: true, taken: false, bob: 0 },
    ];
    game.popup = { x: 620, y: 440, text: '+50' };
    game.comboText = 'COMBO x3';
    return true;
  }
  if (shot === 'near') {
    baseGame(game, seed); game.state = 'play';
    game.world.distanceM = 1250; game.world.distancePx = 1250 * 50; game.world.level = 3; game.world.stage = 3; game.world.speed = 430;
    game.score = 1180; game.corn = 9; game.hearts = 3; game.farmerGap = 90;
    // REV2 near-miss: turkey ducking, knife falling a beak away (x 400,
    // blade bottom 485, ducking head top ~499), hawk swooping low over it,
    // farmer nearly on its tail. Hearts stay 3 full — danger is in the
    // frame, not in a row of dark hearts.
    // REV2 near-miss, QC-C fix: hawk now at x 950 against open sky right
    // of the barn (was 520, merged into the tree canopy at 545), one
    // callout only (level banner dropped), corn off the barn door.
    game.turkey.ducking = true; game.turkey.feetY = GROUND_Y;
    game.world.obstacles = [
      { type: 'hawk', x: 950, w: 170, h: 40, y: 380, state: 'dive', hit: false, screeched: true },
      { type: 'knife', x: 400, w: 30, h: 96, y: 470, vy: 0, state: 'fall', warnT: 0, stuckT: 0, hit: false },
    ];
    game.world.pickups = [{ x: 640, y: GROUND_Y - 90, golden: false, taken: false, bob: 0 }];
    game.particles = [
      { kind: 'feather', x: 340, y: 480, vx: -40, vy: -30, life: 0.6, max: 0.9, size: 9, color: '#F2E3C6', rot: 1 },
      { kind: 'feather', x: 380, y: 460, vx: 50, vy: -20, life: 0.5, max: 0.9, size: 8, color: '#7A4A21', rot: 2 },
    ];
    game.comboText = 'PERFECT DODGE!';
    return true;
  }
  if (shot === 'end') {
    baseGame(game, seed); game.state = 'escaped';
    game.world.distanceM = 812; game.world.distancePx = 812 * 50; game.world.level = 3; game.world.stage = 3;
    game.endStats = { score: 1240, distance: 812, level: 3, corn: 18, best: 1240 };
    game.score = 1240; game.corn = 18; game.hearts = 3; game.best = 1240;
    return true;
  }
  return false;
}
