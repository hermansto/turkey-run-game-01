// Turkey Run — code-drawn sprites. One job: every character and prop,
// drawn with canvas paths only. No image files, no network.

function ellipse(ctx, x, y, rx, ry, color, outline) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  if (outline) { ctx.lineWidth = 3; ctx.strokeStyle = outline; ctx.stroke(); }
}
function circle(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }

function drawShadow(ctx, x, y, w) {
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y, w, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// Turkey, feet at (x, y). opts: runPhase (0..1), jumping, ducking, scale, flash, dizzy.
function drawTurkey(ctx, x, y, opts) {
  const o = opts || {}; const s = o.scale || 1; const phase = o.runPhase || 0;
  const duck = !!o.ducking; const jump = !!o.jumping;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.flash) { ctx.globalAlpha = 0.55; }
  const bob = jump ? 0 : Math.sin(phase * Math.PI * 2) * 4;
  const squashY = duck ? 0.72 : (o.squashY || 1); const squashX = duck ? 1.12 : (o.squashX || 1);
  ctx.translate(0, bob); ctx.scale(squashX, squashY);
  // Tail fan: 5 feathers behind the body.
  ctx.save(); ctx.translate(-52, -58);
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.rotate(i * 0.32 - 0.1);
    ellipse(ctx, 0, -42, 17, 52, '#7A4A21', '#4E2A12');
    ellipse(ctx, 0, -72, 9, 16, '#D97B29');
    ctx.fillStyle = '#F2E3C6'; ctx.beginPath(); ctx.ellipse(0, -58, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Legs: opposite mid-stride poses, orange, so a still frame reads as running.
  // Feet stay apart (no crossing) — stride is a forward/back offset, not an X.
  ctx.strokeStyle = '#E8A33C'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const legA = Math.sin(phase * Math.PI * 2) * 15; const legB = -legA;
  ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-12 + legA, jump ? 34 : 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(12 + legB, jump ? 30 : 44); ctx.stroke();
  // Body and chest.
  ellipse(ctx, 0, -48, 62, 48, '#6B3F1D', '#3A1E08');
  ellipse(ctx, 18, -38, 38, 32, '#8B5A2B');
  // Cream rim-light arc so the dark turkey never melts into dusk ground.
  ctx.strokeStyle = '#F2E3C6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -48, 58, Math.PI * 0.95, Math.PI * 1.55); ctx.stroke();
  // Wing, raised when running / spread when jumping.
  ctx.save(); ctx.translate(-6, -52); ctx.rotate(jump ? -0.9 : -0.4 + Math.sin(phase * Math.PI * 2) * 0.15);
  ellipse(ctx, -14, 0, 30, 16, '#4E2A12', '#2A1406'); ctx.restore();
  // Neck, head, beak, wattle, eye looking right (direction of travel).
  ctx.fillStyle = '#8B5A2B'; ctx.fillRect(28, -108, 16, 56);
  circle(ctx, 42, -112, 20, '#C0392B');
  ctx.strokeStyle = '#7E2418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(42, -112, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(58, -116); ctx.lineTo(80, -108); ctx.lineTo(58, -102); ctx.closePath(); ctx.fillStyle = '#FFC93C'; ctx.fill();
  circle(ctx, 52, -96, 7, '#E74C3C');
  if (o.dizzy) { ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(48, -118, 7, 0.5, 4.5); ctx.stroke(); }
  else { circle(ctx, 48, -118, 6, '#FFFFFF'); circle(ctx, 50, -118, 3, '#111111'); }
  // Red bandana streaming backwards.
  ctx.strokeStyle = '#B33A2B'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(30, -96); ctx.quadraticCurveTo(-6, -88 + Math.sin(phase * 6) * 5, -34, -78); ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, x, y, opts) {
  const o = opts || {}; const phase = o.runPhase || 0; const lean = 0.2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
  // Legs pumping, one forward, one back — a chase pose, never standing still.
  ctx.strokeStyle = '#2F5D8A'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  const a = Math.sin(phase * Math.PI * 2) * 24;
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(-14 + a, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(14 - a, 0); ctx.stroke();
  ctx.fillStyle = '#3A2A1A'; ctx.fillRect(-24 + a, -8, 22, 10); ctx.fillRect(4 - a, -8, 22, 10);
  // Overalls + red plaid shirt.
  ctx.fillStyle = '#2F5D8A'; ctx.fillRect(-26, -128, 52, 56);
  ctx.fillStyle = '#B33A2B'; ctx.fillRect(-30, -168, 60, 46);
  ctx.strokeStyle = '#7E2418'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-30, -150); ctx.lineTo(30, -150); ctx.moveTo(-30, -132); ctx.lineTo(30, -132); ctx.stroke();
  ctx.strokeStyle = '#2F5D8A'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-18, -128); ctx.lineTo(-18, -168); ctx.moveTo(18, -128); ctx.lineTo(18, -168); ctx.stroke();
  // Arms pumping, one reaching forward.
  ctx.strokeStyle = '#B33A2B'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-26, -158); ctx.lineTo(-44, -128 + a * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, -158); ctx.lineTo(52, -142 - a * 0.5); ctx.stroke();
  if (o.withKnife) { ctx.save(); ctx.translate(56, -150); ctx.rotate(0.5); ctx.fillStyle = '#D8DEE6'; ctx.fillRect(-4, -34, 9, 34); ctx.fillStyle = '#1A1A1A'; ctx.fillRect(-5, 0, 11, 14); ctx.restore(); }
  // Head, moustache, straw hat.
  circle(ctx, 0, -188, 24, '#F2C49B');
  ctx.strokeStyle = '#5A3A1A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-8, -180, 7, 0.2, 2.6); ctx.arc(8, -180, 7, 0.6, 2.9); ctx.stroke();
  circle(ctx, 6, -192, 3, '#111111');
  ctx.fillStyle = '#E8C86A'; ctx.beginPath(); ctx.ellipse(0, -202, 38, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -206, 20, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8A5A2B'; ctx.fillRect(-20, -208, 40, 7);
  ctx.restore();
}

function drawHawk(ctx, x, y, opts) {
  const o = opts || {};
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || -0.5);
  // Wings swept up in a V with feathered tips, slim body, fanned tail and
  // a hooked beak — a soaring hawk, never a dark torpedo / penguin.
  ctx.fillStyle = '#4A3626';
  ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-50, -44, -88, -30); ctx.quadraticCurveTo(-60, -14, -52, -6); ctx.quadraticCurveTo(-30, -2, -10, 2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -4); ctx.quadraticCurveTo(48, -46, 86, -34); ctx.quadraticCurveTo(58, -16, 50, -6); ctx.quadraticCurveTo(30, -2, 10, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2E2118'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-52, -30); ctx.lineTo(-40, -12); ctx.moveTo(52, -32); ctx.lineTo(40, -14); ctx.stroke();
  ctx.fillStyle = '#3A2E22';
  ctx.beginPath(); ctx.moveTo(-46, -2); ctx.lineTo(-72, -10); ctx.lineTo(-70, 2); ctx.lineTo(-72, 10); ctx.lineTo(-46, 6); ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, 0, 46, 13, '#5A4028');
  ellipse(ctx, 4, 5, 32, 8, '#F2E3C6');
  circle(ctx, 46, -6, 9, '#5A4028');
  ctx.beginPath(); ctx.moveTo(52, -8); ctx.lineTo(66, -3); ctx.lineTo(52, 0); ctx.closePath(); ctx.fillStyle = '#FFC93C'; ctx.fill();
  circle(ctx, 48, -8, 2.5, '#FFD700');
  // Two motion streaks behind it.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-70, 18); ctx.lineTo(-110, 26); ctx.moveTo(-60, 30); ctx.lineTo(-100, 38); ctx.stroke();
  ctx.restore();
}

function drawKnife(ctx, x, y, opts) {
  const o = opts || {};
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); ctx.scale(1.5, 1.5);
  if (o.stuck) { ctx.rotate(Math.PI); ctx.translate(0, 10); }
  if (o.falling) {
    ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, -52); ctx.stroke(); ctx.setLineDash([]);
    // Falling knife points DOWN (tip toward the turkey): flip the blade
    // around its centre (-59) so the black handle is on top, the tip below.
    // A point-up blade reads as a rocket launching, not a knife falling.
    ctx.translate(0, -59); ctx.rotate(Math.PI); ctx.translate(0, 59);
  }
  ctx.fillStyle = '#D8DEE6'; ctx.beginPath(); ctx.moveTo(-14, -48); ctx.lineTo(0, -96); ctx.lineTo(14, -48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-2, -88, 4, 36);
  ctx.fillStyle = '#1A1A1A'; ctx.fillRect(-11, -48, 22, 26);
  ctx.fillStyle = '#FFC93C'; ctx.fillRect(-11, -50, 22, 4);
  ctx.restore();
}

function drawFence(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#8A5A2B';
  for (const px of [-38, 0, 38]) ctx.fillRect(px - 5, -70, 10, 70);
  ctx.fillStyle = '#F2E3C6';
  ctx.fillRect(-48, -66, 96, 10); ctx.fillRect(-48, -38, 96, 10);
  ctx.strokeStyle = '#5A3A1A'; ctx.lineWidth = 2; ctx.strokeRect(-48, -66, 96, 10); ctx.strokeRect(-48, -38, 96, 10);
  ctx.restore();
}
function drawHayBale(ctx, x, y) {
  drawShadow(ctx, x, y + 2, 78);
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, -40, 76, 40, '#E8B93C', '#7A4A22');
  ctx.strokeStyle = '#B8860B'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(0, -40, 52 + i * 6, -0.9, 0.9); ctx.stroke(); }
  ctx.restore();
}
function drawPumpkin(ctx, x, y) {
  drawShadow(ctx, x, y + 2, 34);
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, -28, 32, 28, '#E87A2A', '#7A3A10');
  ctx.strokeStyle = '#B85A14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -56); ctx.quadraticCurveTo(-8, -28, 0, 0); ctx.moveTo(0, -56); ctx.quadraticCurveTo(8, -28, 0, 0); ctx.stroke();
  ctx.fillStyle = '#5A8F3C'; ctx.fillRect(-3, -64, 6, 10);
  ctx.restore();
}
function drawCorn(ctx, x, y, golden) {
  ctx.save(); ctx.translate(x, y);
  if (golden) {
    ctx.strokeStyle = '#FFF3B0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -26, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(0, -68); ctx.lineTo(5, -56); ctx.lineTo(0, -52); ctx.lineTo(-5, -56); ctx.closePath(); ctx.fill();
  }
  ellipse(ctx, 0, -26, 15, 27, golden ? '#FFD700' : '#FFC93C', '#7A4A10');
  ctx.fillStyle = golden ? '#FFB800' : '#E8A800';
  for (let r = -2; r <= 2; r++) for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.arc(c * 7, -26 + r * 10, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#5A8F3C'; ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(0, -18); ctx.lineTo(14, -6); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawBarn(ctx, x, y, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = color || '#A63A26';
  ctx.fillRect(-90, -120, 180, 120);
  ctx.beginPath(); ctx.moveTo(-104, -118); ctx.lineTo(0, -178); ctx.lineTo(104, -118); ctx.closePath(); ctx.fillStyle = '#5A2318'; ctx.fill();
  ctx.fillStyle = '#3A1E08'; ctx.fillRect(-28, -62, 56, 62);
  ctx.strokeStyle = '#F2E3C6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-28, -62); ctx.lineTo(28, 0); ctx.moveTo(28, -62); ctx.lineTo(-28, 0); ctx.stroke();
  ctx.fillStyle = '#FDE8B0'; ctx.fillRect(-72, -100, 26, 26); ctx.fillRect(46, -100, 26, 26);
  ctx.restore();
}
function drawTree(ctx, x, y, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#5A3A1A'; ctx.fillRect(-7, -70, 14, 70);
  ctx.fillStyle = color || '#5E7A3A';
  circle(ctx, 0, -92, 42, color || '#5E7A3A'); circle(ctx, -32, -70, 28, color || '#5E7A3A'); circle(ctx, 32, -70, 28, color || '#5E7A3A');
  ctx.restore();
}
function drawOven(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#A34A2E'; ctx.fillRect(-110, -150, 220, 150);
  ctx.fillStyle = '#1A0F08'; ctx.beginPath(); ctx.arc(0, -30, 62, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#FF7A2A'; ctx.beginPath(); ctx.arc(0, -30, 46, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#FFC93C'; ctx.beginPath(); ctx.arc(0, -30, 26, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#C89A5A'; ctx.fillRect(-130, 0, 260, 14);
  ctx.restore();
}
function drawHeart(ctx, x, y, size, filled) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 26, size / 26);
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-16, -6, -10, -16, 0, -8); ctx.bezierCurveTo(10, -16, 16, -6, 0, 8);
  ctx.fillStyle = filled ? '#E74C3C' : '#5A4A3A'; ctx.fill();
  if (!filled) { ctx.strokeStyle = '#E74C3C'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(6, 4); ctx.stroke(); }
  ctx.restore();
}
