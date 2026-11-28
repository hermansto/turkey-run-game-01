// Turkey Run — synthetic sound. One job: WebAudio bleeps, no audio files.
// Created lazily on the first user gesture so autoplay policy never blocks.
function createAudio() {
  let ctx = null; let muted = false;
  function ensure() {
    if (ctx || muted) return ctx;
    try { const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(freqA, freqB, dur, type, vol) {
    const c = ensure(); if (!c) return;
    try {
      const o = c.createOscillator(); const g = c.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(freqA, c.currentTime);
      if (freqB) o.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.12, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur + 0.02);
    } catch (e) { /* sound is optional */ }
  }
  function noise(dur, vol) {
    const c = ensure(); if (!c) return;
    try {
      const len = Math.floor(c.sampleRate * dur); const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() - 0.5) * (1 - i / len);
      const s = c.createBufferSource(); s.buffer = buf;
      const g = c.createGain(); g.gain.value = vol || 0.2;
      s.connect(g); g.connect(c.destination); s.start();
    } catch (e) { /* sound is optional */ }
  }
  return {
    get muted() { return muted; },
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (ctx && muted) { try { ctx.suspend(); } catch (e) {} } else if (ctx) { try { ctx.resume(); } catch (e) {} } return muted; },
    jump() { tone(300, 520, 0.09, 'square', 0.1); },
    pickup() { tone(880, 880, 0.07, 'sine', 0.12); setTimeout(() => tone(1318, 1318, 0.1, 'sine', 0.12), 60); },
    golden() { [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => tone(f, f, 0.12, 'sine', 0.12), i * 70)); },
    hit() { noise(0.18, 0.22); tone(120, 70, 0.2, 'sawtooth', 0.14); },
    levelUp() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, f, 0.14, 'square', 0.1), i * 90)); },
    screech() { tone(1200, 500, 0.35, 'sawtooth', 0.06); },
    whistle() { tone(900, 300, 0.4, 'sine', 0.07); },
    caught() { [400, 350, 280].forEach((f, i) => setTimeout(() => tone(f, f, 0.22, 'triangle', 0.12), i * 160)); },
    escaped() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, f, 0.16, 'sine', 0.12), i * 100)); },
  };
}
