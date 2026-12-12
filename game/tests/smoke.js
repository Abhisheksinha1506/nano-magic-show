// Velvet Curtain Tricks — headless smoke test
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console, Math, window: {} };
vm.createContext(ctx);
for (const f of ['data.js', 'sim.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx);
}
const SIM = ctx.window.NM_SIM, D = SIM.D;

let pass = 0, fail = 0;
function ok(c, n) { if (c) { pass++; console.log('  ok', n); } else { fail++; console.log('  FAIL', n); } }
function step(s, sec) { for (let t = 0; t < sec; t += 1 / 60) SIM.update(s, 1 / 60); }

// 1. data integrity
ok(D.TRICKS.length === 6, '6 tricks defined');
ok(D.TRICKS.every(t => D.POSITIONS[t.id]), 'every trick has a position');
ok(D.TRICKS.reduce((a, t) => a + t.applause, 0) > 0, 'applause values positive');

// 2. new game / title
const s = SIM.newGame();
ok(s.scene === 'title' && s.applause === 0, 'starts at title');
SIM.start(s);
ok(s.scene === 'play' && s.stage === 'intro', 'start begins show');

// 3. propAt hit detection
const hatP = D.POSITIONS.hat;
ok(SIM.propAt(s, hatP.x, hatP.y) === 'hat', 'propAt finds hat at center');
ok(SIM.propAt(s, 0.5, 0.1) === null, 'propAt misses empty stage area');
ok(SIM.propAt(s, D.POSITIONS.card.x + 0.2, D.POSITIONS.card.y) === null, 'propAt respects spacing');

// 4. cast performs trick
ok(SIM.cast(s, 'hat') === true, 'cast hat accepted');
ok(s.anim !== null && s.anim.phase === 'wave', 'cast starts wave animation');
ok(SIM.cast(s, 'card') === false, 'cannot cast during animation');
step(s, 1.0);
ok(s.done.hat === true, 'hat trick completes');
ok(s.applause === 15, 'hat applause awarded');
step(s, 1.6);
ok(s.anim === null, 'animation clears');

// 5. all tricks -> finale
for (const t of D.TRICKS.slice(1)) {
  ok(SIM.cast(s, t.id), 'cast ' + t.id);
  step(s, 2.6);
}
ok(s.current === 6, 'all 6 tricks done');
ok(s.stage === 'finale', 'finale stage reached');
ok(s.applause === D.TRICKS.reduce((a, t) => a + t.applause, 0), 'max applause earned');

// 6. bow -> end
SIM.bow(s);
ok(s.stage === 'bow', 'bow taken');
step(s, 0.1);

// 7. invalid casts
const s2 = SIM.newGame(); SIM.start(s2);
ok(SIM.cast(s2, 'bogus') === false, 'invalid prop rejected');
ok(SIM.cast(s2, 'hat') === true, 'valid prop accepted on fresh game');

// 8. done props can't recast
step(s2, 2.6);
ok(SIM.cast(s2, 'hat') === false, 'completed trick cannot recast');

// 9. restart
const s3 = SIM.newGame(); Object.assign(s3, s); SIM.start(s3);
ok(s3.scene === 'play' && s3.applause === 0 && s3.current === 0, 'restart resets');

// 10. message system
ok(s3.message.length > 0, 'intro message set');
step(s3, 5);
// messageT decays
ok(s3.messageT <= 0 || s3.messageT < 4, 'message timer decays');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
