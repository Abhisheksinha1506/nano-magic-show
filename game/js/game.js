// Velvet Curtain Tricks — input shell + loop
(function () {
'use strict';
const SIM = window.NM_SIM;
const R = window.NM_RENDER;
const s = SIM.newGame();
const canvas = document.getElementById('game');
const mouse = { x: 0, y: 0, fx: 0, fy: 0 };

function toFrac(e) {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  mouse.fx = mouse.x / canvas.clientWidth;
  mouse.fy = mouse.y / canvas.clientHeight;
}

canvas.addEventListener('mousemove', toFrac);
canvas.addEventListener('click', e => {
  toFrac(e);
  if (s.scene === 'title') { SIM.start(s); return; }
  if (s.stage === 'bow') { const n = SIM.newGame(); Object.assign(s, n); SIM.start(s); return; }
  if (s.scene !== 'play' || s.anim) return;
  if (s.stage === 'finale') { SIM.bow(s); return; }
  const id = SIM.propAt(s, mouse.fx, mouse.fy);
  if (id) { s.selected = id; SIM.cast(s, id); }
  else s.selected = null;
});
window.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    if (s.scene === 'title') SIM.start(s);
    else if (s.stage === 'bow') { const n = SIM.newGame(); Object.assign(s, n); SIM.start(s); }
    else if (s.stage === 'finale' && !s.anim) SIM.bow(s);
  }
});

let last = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  SIM.update(s, dt);
  R.draw(s, mouse);
  requestAnimationFrame(loop);
}
R.resize();
requestAnimationFrame(loop);

window.__NM__ = { state: s, sim: SIM };
})();
