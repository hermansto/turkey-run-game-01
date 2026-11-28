// Turkey Run — particles. One job: feathers, dust, sparkles, leaves.
function createParticles() { return []; }
function burstFeathers(list, x, y) {
  for (let i = 0; i < 14; i++) {
    list.push({ kind: 'feather', x, y, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 260 - 40, life: 0.9, max: 0.9, size: 6 + Math.random() * 7, color: i % 2 ? '#F2E3C6' : '#7A4A21', rot: Math.random() * 6 });
  }
}
function burstDust(list, x, y, n) {
  for (let i = 0; i < (n || 8); i++) {
    list.push({ kind: 'dust', x: x + (Math.random() - 0.5) * 50, y: y - Math.random() * 8, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 60, life: 0.5, max: 0.5, size: 5 + Math.random() * 7, color: '#D8B98A', rot: 0 });
  }
}
function burstSparkle(list, x, y, color) {
  for (let i = 0; i < 6; i++) {
    list.push({ kind: 'spark', x, y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200, life: 0.45, max: 0.45, size: 3 + Math.random() * 4, color: color || '#FFD700', rot: 0 });
  }
}
function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i]; p.life -= dt;
    if (p.life <= 0) { list.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'feather') { p.vy += 500 * dt; p.vx *= 0.98; p.rot += dt * 4; }
    if (p.kind === 'dust') { p.vy -= 20 * dt; }
  }
  if (list.length > 120) list.splice(0, list.length - 120);
}
function drawParticles(ctx, list) {
  for (const p of list) {
    ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') { ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}
