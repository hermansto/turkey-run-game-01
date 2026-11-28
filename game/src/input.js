// Turkey Run — input. One job: keyboard + click/tap, mapped to game actions.
// No game logic here; main.js decides what each action does in each state.
function bindInput(game, actions) {
  function onJump() { actions.jump(); }
  function onDuck(down) { actions.duck(down); }
  window.addEventListener('keydown', (e) => {
    if (e.repeat) { if (e.code === 'ArrowDown' || e.code === 'KeyS') onDuck(true); return; }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); onJump(); }
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); onDuck(true); }
    else if (e.code === 'KeyP' || e.code === 'Escape') actions.pause();
    else if (e.code === 'KeyR') actions.restart();
    else if (e.code === 'KeyM') actions.mute();
    else if (e.code === 'KeyT') actions.title();
    else if (e.code === 'KeyC') actions.keepRunning();
    else if (e.code === 'Enter') actions.confirm();
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') onDuck(false);
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') actions.releaseJump();
  });
  const canvas = document.getElementById('game');
  if (canvas) {
    canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); actions.unlockAudio(); onJump(); });
  }
  window.addEventListener('pointerdown', () => actions.unlockAudio(), { once: true });
}
