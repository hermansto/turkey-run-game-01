// Turkey Run: Thanksgiving Escape — tuning and palette.
// One job: every number and colour the rest of the game reads.
const WIDTH = 1280;
const HEIGHT = 720;
const GROUND_Y = 600;
const TURKEY_X = 280;
const ESCAPE_DISTANCE_M = 3000;
const PX_PER_M = 50;
const GRAVITY = 2600;
const JUMP_VELOCITY = -980;
const BASE_SPEED = 340;
const SPEED_PER_LEVEL = 45;
const MAX_SPEED = 700;
const LEVEL_EVERY_M = 400;

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(a, b, t) {
  const ca = hexToRgb(a); const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))},${Math.round(lerp(ca[1], cb[1], t))},${Math.round(lerp(ca[2], cb[2], t))})`;
}
// Day (0 m) -> golden (1200 m) -> dusk (2400 m and beyond). t is distance / 2400.
// The golden stop keeps a saturated BLUE top over a gold horizon: mixing
// blue straight into orange passes through grey and washes the hero frame
// out to beige by 420 m.
const PALETTE_STOPS = [
  { t: 0, skyTop: '#6FA8DC', skyLow: '#FDE8B0', sun: '#FFF3B0', cloud: '#FFFFFF', farTree: '#5E7A3A', barn: '#A63A26', grass: '#8FAE4A', dirt: '#C08A4A', fence: '#8A5A2B' },
  { t: 0.5, skyTop: '#4A7AC0', skyLow: '#F6B73C', sun: '#FFD97A', cloud: '#FFE3B3', farTree: '#7A5A2E', barn: '#8E2F22', grass: '#A8863A', dirt: '#A8763A', fence: '#7A4A22' },
  { t: 1, skyTop: '#2E2A5A', skyLow: '#E86A3C', sun: '#F5E9C8', cloud: '#6B5A8A', farTree: '#241F3D', barn: '#5A2318', grass: '#3D4A2E', dirt: '#5A4030', fence: '#3A2A1A' },
];
function paletteAt(distanceM) {
  const t = clamp(distanceM / 2400, 0, 1);
  let a = PALETTE_STOPS[0]; let b = PALETTE_STOPS[1]; let u = 0;
  if (t <= 0.5) { a = PALETTE_STOPS[0]; b = PALETTE_STOPS[1]; u = t / 0.5; }
  else { a = PALETTE_STOPS[1]; b = PALETTE_STOPS[2]; u = (t - 0.5) / 0.5; }
  const out = { t };
  for (const key of ['skyTop', 'skyLow', 'sun', 'cloud', 'farTree', 'barn', 'grass', 'dirt', 'fence']) out[key] = mixHex(a[key], b[key], u);
  return out;
}
function levelForDistance(distanceM) { return Math.floor(distanceM / LEVEL_EVERY_M) + 1; }
function stageForDistance(distanceM) {
  if (distanceM < 800) return 1;
  if (distanceM < 1600) return 2;
  if (distanceM < 2400) return 3;
  return 4;
}
function stageName(stage) {
  return stage === 1 ? 'FARMYARD' : stage === 2 ? 'THE FIELD' : stage === 3 ? 'FARMHOUSE' : 'THE WOODS';
}
