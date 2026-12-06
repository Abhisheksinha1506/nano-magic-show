// Nano's Magic Show — canvas renderer
(function () {
'use strict';
const D = window.NM_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}
window.addEventListener('resize', resize);

function px(fx, fy) { return [fx * canvas.width, fy * canvas.height]; }

function draw(s, mouse) {
  const W = canvas.width, H = canvas.height;
  // theater bg
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a0f2e'); g.addColorStop(0.6, '#2d1b4e'); g.addColorStop(1, '#120a20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  if (s.scene === 'title') { drawTitle(); return; }

  drawStage(s, mouse);
  drawHUD(s);
}

function drawStage(s, mouse) {
  const W = canvas.width, H = canvas.height;
  // curtains
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : W * 0.86;
    const cw = W * 0.14;
    const cg = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
    cg.addColorStop(0, '#7a1020'); cg.addColorStop(0.5, '#a01828'); cg.addColorStop(1, '#7a1020');
    ctx.fillStyle = cg;
    ctx.fillRect(x0, 0, cw, H * 0.82);
    // folds
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x0 + (cw / 4) * i, 0); ctx.lineTo(x0 + (cw / 4) * i, H * 0.82); ctx.stroke();
    }
  }
  // valance
  ctx.fillStyle = '#5c0d1a';
  ctx.fillRect(0, 0, W, H * 0.07);
  ctx.fillStyle = '#ffd23f';
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath(); ctx.arc(x + 20, H * 0.07, 12, 0, Math.PI); ctx.fill();
  }
  // stage floor
  ctx.fillStyle = '#3d2a18'; ctx.fillRect(W * 0.14, H * 0.55, W * 0.72, H * 0.27);
  ctx.fillStyle = '#4d3620'; ctx.fillRect(W * 0.14, H * 0.55, W * 0.72, H * 0.03);

  // spotlight on Nano
  const [nx, ny] = px(0.5, 0.32);
  const spot = ctx.createRadialGradient(nx, ny, 10, nx, ny, H * 0.5);
  spot.addColorStop(0, 'rgba(255,240,180,0.35)'); spot.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = spot; ctx.fillRect(0, 0, W, H);

  drawNano(s, nx, ny);

  // props
  for (const t of D.TRICKS) {
    if (s.done[t.id]) { drawResult(s, t); continue; }
    drawProp(s, t, mouse);
  }

  // wand
  drawWand(s, mouse);

  // audience silhouettes
  ctx.fillStyle = '#0d0716';
  for (let i = 0; i < 24; i++) {
    const ax = (i / 24) * W + (i % 3) * 8;
    const ay = H * 0.86 + (i % 2) * 8;
    ctx.beginPath(); ctx.arc(ax, ay, 14, Math.PI, 0); ctx.fill();
    ctx.fillRect(ax - 16, ay, 32, 20);
  }
}

function drawNano(s, x, y) {
  // little magician: hat, face, cape, wand arm
  const bob = Math.sin(s.t * 2) * 3;
  ctx.save(); ctx.translate(x, y + bob);
  // cape
  ctx.fillStyle = '#5a1e8a';
  ctx.beginPath(); ctx.moveTo(-18, 10); ctx.quadraticCurveTo(0, 60, 18, 10); ctx.closePath(); ctx.fill();
  // body
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath(); ctx.ellipse(0, -5, 16, 18, 0, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.fillStyle = '#f0d4b0';
  ctx.beginPath(); ctx.arc(0, -30, 14, 0, Math.PI * 2); ctx.fill();
  // hat
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(-16, -46, 32, 6);
  ctx.beginPath(); ctx.moveTo(-10, -46); ctx.lineTo(0, -68); ctx.lineTo(10, -46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.font = '10px serif'; ctx.textAlign = 'center';
  ctx.fillText('★', 0, -52);
  // eyes
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-5, -30, 2, 0, Math.PI * 2); ctx.arc(5, -30, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawProp(s, t, mouse) {
  const p = D.POSITIONS[t.id];
  const [x, y] = px(p.x, p.y);
  const w = canvas.width, h = canvas.height;
  const size = Math.min(w, h) * 0.09;
  const hov = s.selected === t.id || (mouse && mouse.fx !== undefined &&
    Math.hypot(mouse.fx - p.x, (mouse.fy - p.y) * 1.6) < 0.12);

  ctx.save(); ctx.translate(x, y);
  if (hov) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 20; }
  switch (t.id) {
    case 'hat':
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(-size, -size * 0.1, size * 2, size * 0.25);
      ctx.fillRect(-size * 0.6, -size * 0.7, size * 1.2, size * 0.65);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(-size, size * 0.1, size * 2, size * 0.08);
      break;
    case 'card':
      ctx.fillStyle = '#fff';
      ctx.save(); ctx.rotate(-0.15);
      ctx.fillRect(-size * 0.6, -size * 0.85, size * 1.2, size * 1.7);
      ctx.fillStyle = '#c00'; ctx.font = `${size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0);
      ctx.restore();
      break;
    case 'candle':
      ctx.fillStyle = '#f5e6c8'; ctx.fillRect(-size * 0.15, -size * 0.2, size * 0.3, size * 1.1);
      ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-size * 0.22, size * 0.9, size * 0.44, size * 0.2);
      const fl = 1 + Math.sin(s.t * 10) * 0.2;
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.45, size * 0.1 * fl, size * 0.22 * fl, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe97a';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.4, size * 0.05 * fl, size * 0.12 * fl, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'vase':
      ctx.fillStyle = '#3a7bd5';
      ctx.beginPath();
      ctx.moveTo(-size * 0.3, size); ctx.quadraticCurveTo(-size * 0.5, 0, -size * 0.2, -size * 0.5);
      ctx.lineTo(size * 0.2, -size * 0.5); ctx.quadraticCurveTo(size * 0.5, 0, size * 0.3, size);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(-size * 0.22, -size * 0.6, size * 0.44, size * 0.15);
      break;
    case 'rope':
      ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = size * 0.12; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-size, size * 0.5);
      ctx.bezierCurveTo(-size * 0.3, -size, size * 0.3, size, size, -size * 0.3);
      ctx.stroke();
      break;
    case 'cup':
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.2, size * 0.5, size * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a929c'; ctx.fillRect(-size * 0.5, -size * 0.2, size, size * 0.5);
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(size * 0.3, size * 0.5, size * 0.18, 0, Math.PI * 2); ctx.fill();
      break;
  }
  ctx.restore();

  // label
  ctx.fillStyle = hov ? '#ffd23f' : 'rgba(255,255,255,0.55)';
  ctx.font = `${Math.max(11, h * 0.018)}px monospace`; ctx.textAlign = 'center';
  ctx.fillText(t.label, x, y + size * 1.4);
}

function drawResult(s, t) {
  const p = D.POSITIONS[t.id];
  const [x, y] = px(p.x, p.y);
  const size = Math.min(canvas.width, canvas.height) * 0.09;
  ctx.save(); ctx.translate(x, y);
  switch (t.id) {
    case 'hat': // rabbit
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath(); ctx.ellipse(0, size * 0.2, size * 0.5, size * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-size * 0.3, -size * 0.6, size * 0.12, size * 0.5, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(size * 0.3, -size * 0.6, size * 0.12, size * 0.5, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-size * 0.15, size * 0.1, size * 0.06, 0, Math.PI * 2); ctx.arc(size * 0.15, size * 0.1, size * 0.06, 0, Math.PI * 2); ctx.fill();
      break;
    case 'card': // ace
      ctx.fillStyle = '#fff'; ctx.save(); ctx.rotate(0.1);
      ctx.fillRect(-size * 0.6, -size * 0.85, size * 1.2, size * 1.7); ctx.restore();
      ctx.fillStyle = '#c00'; ctx.font = `${size * 1.4}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('A', 0, 0);
      break;
    case 'candle': // flash burst
      const fl = 0.8 + Math.sin(s.t * 8) * 0.2;
      ctx.fillStyle = 'rgba(255,230,120,0.9)';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + s.t;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * size * 0.3, Math.sin(a) * size * 0.3);
        ctx.lineTo(Math.cos(a + 0.2) * size * fl, Math.sin(a + 0.2) * size * fl);
        ctx.lineTo(Math.cos(a - 0.2) * size * fl, Math.sin(a - 0.2) * size * fl);
        ctx.closePath(); ctx.fill();
      }
      break;
    case 'vase': // doves
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * size * 0.5, dy = -size * 0.4 + Math.sin(s.t * 3 + i) * 4;
        ctx.fillStyle = '#f0f0f0';
        ctx.beginPath(); ctx.ellipse(dx, dy, size * 0.3, size * 0.18, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(dx + size * 0.28, dy - size * 0.08, size * 0.12, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'rope': // knots
      ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = size * 0.14; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc((i - 1) * size * 0.5, 0, size * 0.22, 0, Math.PI * 1.5); ctx.stroke();
      }
      break;
    case 'cup': // ball
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c89000';
      ctx.beginPath(); ctx.arc(size * 0.12, -size * 0.1, size * 0.1, 0, Math.PI * 2); ctx.fill();
      break;
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '11px monospace'; ctx.textAlign = 'center';
  ctx.fillText(t.resultLabel, x, y + size * 1.4);
}

function drawWand(s, mouse) {
  if (!mouse || mouse.x === undefined) return;
  const [x, y] = px(D.WAND.x, D.WAND.y);
  // arm line from Nano to wand
  const [nx, ny] = px(0.5, 0.4);
  ctx.strokeStyle = '#e8c9a0'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(nx + 10, ny); ctx.lineTo(x, y); ctx.stroke();
  // wand
  ctx.save(); ctx.translate(x, y);
  const ang = Math.atan2(mouse.y - y, mouse.x - x);
  ctx.rotate(ang);
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(0, -3, 60, 6);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(60, -8); ctx.lineTo(80, 0); ctx.lineTo(60, 8); ctx.closePath(); ctx.fill();
  ctx.restore();
  // sparkle at tip when animating
  if (s.anim && s.anim.phase === 'wave') {
    const tx = x + Math.cos(ang) * 80, ty = y + Math.sin(ang) * 80;
    ctx.fillStyle = 'rgba(255,230,120,0.9)';
    for (let i = 0; i < 6; i++) {
      const a = s.t * 6 + i * 1.05;
      ctx.beginPath(); ctx.arc(tx + Math.cos(a) * 14, ty + Math.sin(a) * 14, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHUD(s) {
  const W = canvas.width, H = canvas.height;
  // applause meter
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(W * 0.3, H * 0.015, W * 0.4, 22);
  ctx.fillStyle = '#333'; ctx.fillRect(W * 0.3 + 2, H * 0.015 + 2, W * 0.4 - 4, 18);
  const frac = s.applause / s.maxApplause;
  const cg = ctx.createLinearGradient(W * 0.3, 0, W * 0.7, 0);
  cg.addColorStop(0, '#4a9'); cg.addColorStop(1, '#ffd23f');
  ctx.fillStyle = cg; ctx.fillRect(W * 0.3 + 2, H * 0.015 + 2, (W * 0.4 - 4) * frac, 18);
  ctx.fillStyle = '#fff'; ctx.font = '12px monospace'; ctx.textAlign = 'center';
  ctx.fillText('APPLAUSE ' + s.applause + ' / ' + s.maxApplause, W * 0.5, H * 0.015 + 16);

  // trick counter
  ctx.textAlign = 'right'; ctx.fillStyle = '#c9b8e8';
  ctx.fillText('Tricks ' + s.current + '/' + D.TRICKS.length, W * 0.97, H * 0.03);

  // message
  if (s.messageT > 0) {
    ctx.globalAlpha = Math.min(1, s.messageT);
    ctx.fillStyle = '#ffe97a'; ctx.font = 'bold 20px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText(s.message, W * 0.5, H * 0.47);
    ctx.globalAlpha = 1;
  }

  // finale prompt
  if (s.stage === 'finale' && !s.anim) {
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 22px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('Click anywhere to take a bow!', W * 0.5, H * 0.52);
  }
  if (s.stage === 'bow') {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('★ THE END ★', W * 0.5, H * 0.45);
    ctx.font = '16px monospace'; ctx.fillStyle = '#c9b8e8';
    ctx.fillText('Final applause: ' + s.applause, W * 0.5, H * 0.5);
    ctx.fillText('Click to play again', W * 0.5, H * 0.55);
  }
}

function drawTitle() {
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = '#0d0716'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 52px Georgia,serif';
  ctx.fillText("Nano's Magic Show", W / 2, H / 2 - 60);
  ctx.fillStyle = '#c9b8e8'; ctx.font = '18px Georgia,serif';
  ctx.fillText('A PicoToons cancelled-episode tribute', W / 2, H / 2 - 20);
  ctx.fillStyle = '#8aa8c8'; ctx.font = '15px monospace';
  ctx.fillText('Click a prop on stage to make Nano perform its trick', W / 2, H / 2 + 30);
  ctx.fillText('Complete all 6 tricks, then take a bow', W / 2, H / 2 + 55);
  ctx.fillStyle = '#5fd35f'; ctx.font = '16px monospace';
  ctx.fillText('Click or press Enter to begin the show', W / 2, H / 2 + 100);
}

window.NM_RENDER = { draw, resize };
})();
