// Velvet Curtain Tricks — simulation core
(function () {
'use strict';
const D = window.NM_DATA;

function newGame() {
  return {
    scene: 'title', t: 0,
    applause: 0, maxApplause: D.TRICKS.reduce((a, t) => a + t.applause, 0),
    stage: 'intro',           // intro -> performing -> finale -> bow -> done
    current: 0,               // index into TRICKS
    done: {},                 // trick id -> true once performed
    selected: null,           // currently aimed prop id
    anim: null,               // {trickId, phase, t}
    message: '', messageT: 0,
    wandTrail: [],
  };
}

function start(s) {
  Object.assign(s, newGame());
  s.scene = 'play';
  s.stage = 'intro';
  s.message = 'The audience settles. Milo raises the wand — click a prop to perform its trick.';
  s.messageT = 4;
}

function propAt(s, fx, fy) {
  for (const t of D.TRICKS) {
    if (s.done[t.id]) continue;
    const p = D.POSITIONS[t.id];
    const dx = (fx - p.x) * 1.6, dy = fy - p.y; // props are wider than tall
    if (dx * dx + dy * dy < 0.012) return t.id;
  }
  return null;
}

function cast(s, propId) {
  if (s.scene !== 'play' || s.anim) return false;
  if (s.stage === 'intro') s.stage = 'performing';
  const trick = D.TRICKS.find(t => t.id === propId);
  if (!trick || s.done[propId] || s.current >= D.TRICKS.length) return false;
  // must perform tricks in order for the grand finale feel; allow any but score by order bonus
  s.anim = { trickId: propId, phase: 'wave', t: 0 };
  return true;
}

function update(s, dt) {
  s.t += dt;
  if (s.messageT > 0) s.messageT -= dt;
  if (!s.anim) return;
  const a = s.anim;
  a.t += dt;
  if (a.phase === 'wave' && a.t > 0.9) {
    const trick = D.TRICKS.find(t => t.id === a.trickId);
    s.done[a.trickId] = true;
    s.applause += trick.applause;
    s.anim = { trickId: a.trickId, phase: 'result', t: 0 };
    s.message = trick.label + ' becomes ' + trick.resultLabel + '!';
    s.messageT = 2;
  } else if (a.phase === 'result' && a.t > 1.6) {
    s.anim = null;
    s.selected = null;
    s.current = D.TRICKS.filter(t => s.done[t.id]).length;
    if (s.current >= D.TRICKS.length) {
      s.stage = 'finale';
      s.message = 'The grand finale — a standing ovation!';
      s.messageT = 3;
    }
  }
}

function bow(s) {
  if (s.scene === 'play' && s.stage === 'finale' && !s.anim) {
    s.stage = 'bow';
    s.message = 'Milo bows. The crowd goes wild!';
    s.messageT = 3;
  }
}

window.NM_SIM = { newGame, start, update, cast, propAt, bow, D };
})();
