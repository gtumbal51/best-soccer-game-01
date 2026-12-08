// All painting: floodlit pitch, crowd, players, ball, scoreboard, banners.
import { W, H, PITCH, GOAL_H, TEAMS, clamp } from './config.js';

const P = PITCH;
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
export function drawStadium(c, t) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#071a2e'); sky.addColorStop(0.55, '#0b2c3a'); sky.addColorStop(1, '#06251d');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // Crowd banks with bobbing dots and club banners.
  for (let i = 0; i < 900; i++) {
    const x = (i * 137.5) % W, row = Math.floor(i / 90);
    const y = 18 + row * 8 + Math.sin(t * 3 + i) * 1.6;
    c.fillStyle = ['#ffd166', '#7be0d3', '#ff8fab', '#e8f4ff', '#f4a261'][i % 5];
    c.globalAlpha = 0.55; c.fillRect(x, y, 4, 4);
  }
  c.globalAlpha = 1;
  c.font = '900 25px system-ui'; c.textAlign = 'center';
  c.fillStyle = '#0e4d4a'; rr(c, 120, 74, 360, 34, 8); c.fill();
  c.fillStyle = '#a7fff2'; c.fillText('EMBER CITY', 300, 99);
  c.fillStyle = '#571c3a'; rr(c, 800, 74, 360, 34, 8); c.fill();
  c.fillStyle = '#ffd3e4'; c.fillText('VELVET ROVERS', 980, 99);
  // Floodlight glows.
  for (const x of [70, 1210]) {
    const g = c.createRadialGradient(x, 60, 4, x, 60, 330);
    g.addColorStop(0, 'rgba(255,244,190,.5)'); g.addColorStop(1, 'rgba(255,244,190,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, 460);
    c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(x, 58, 13, 0, 7); c.fill();
  }
  // Mown stripes.
  for (let i = 0; i < 12; i++) {
    c.fillStyle = i % 2 ? '#177245' : '#1c854f';
    c.fillRect(P.x + (P.w / 12) * i, P.y, P.w / 12 + 1, P.h);
  }
  const shade = c.createRadialGradient(640, 405, 180, 640, 405, 760);
  shade.addColorStop(0, 'rgba(255,255,210,.10)'); shade.addColorStop(1, 'rgba(0,30,20,.28)');
  c.fillStyle = shade; c.fillRect(P.x, P.y, P.w, P.h);
  // Line markings.
  c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 4;
  c.strokeRect(P.x, P.y, P.w, P.h);
  c.beginPath(); c.moveTo(640, P.y); c.lineTo(640, P.y + P.h); c.stroke();
  c.beginPath(); c.arc(640, 405, 86, 0, 7); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(640, 405, 5, 0, 7); c.fill();
  for (const s of [0, 1]) {
    const gx = s ? P.x + P.w : P.x, dir = s ? -1 : 1;
    c.strokeRect(Math.min(gx, gx + dir * 150), 405 - 165, 150, 330);
    c.strokeRect(Math.min(gx, gx + dir * 62), 405 - 82, 62, 164);
    c.beginPath(); c.arc(gx + dir * 104, 405, 4, 0, 7); c.fill();
    c.beginPath(); c.arc(gx + dir * 150, 405, 58, s ? Math.PI / 2 : -Math.PI / 2, s ? Math.PI * 1.5 : Math.PI / 2, !!s); c.stroke();
    // Goal frame + net.
    const nx = s ? gx : gx - 34;
    c.fillStyle = 'rgba(230,245,255,.16)'; c.fillRect(nx, 405 - GOAL_H / 2, 34, GOAL_H);
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1;
    for (let i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(nx + i * 7, 405 - GOAL_H / 2); c.lineTo(nx + i * 7, 405 + GOAL_H / 2); c.stroke(); }
    for (let i = 0; i <= 9; i++) { c.beginPath(); c.moveTo(nx, 405 - GOAL_H / 2 + i * (GOAL_H / 9)); c.lineTo(nx + 34, 405 - GOAL_H / 2 + i * (GOAL_H / 9)); c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(gx, 405 - GOAL_H / 2); c.lineTo(gx, 405 + GOAL_H / 2); c.stroke();
  }
  // Corner flags.
  for (const [x, y] of [[P.x, P.y], [P.x + P.w, P.y], [P.x, P.y + P.h], [P.x + P.w, P.y + P.h]]) {
    c.strokeStyle = '#ffd166'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 26); c.stroke();
    c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x + 18, y - 20); c.lineTo(x, y - 14); c.fill();
  }
}

export function drawPlayer(c, p, active, t) {
  const team = TEAMS[p.team];
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.beginPath(); c.ellipse(p.x, p.y + 17, 17, 6, 0, 0, 7); c.fill();
  if (active) {
    c.strokeStyle = '#ffe45e'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(p.x, p.y + 15, 24 + Math.sin(t * 6) * 2, 9, 0, 0, 7); c.stroke();
    c.fillStyle = '#ffe45e';
    c.beginPath(); c.moveTo(p.x - 8, p.y - 42); c.lineTo(p.x + 8, p.y - 42); c.lineTo(p.x, p.y - 31); c.fill();
  }
  const run = Math.hypot(p.vx, p.vy) > 20 ? Math.sin(t * 14 + p.phase) * 7 : 0;
  const lean = clamp(p.vx / 900, -0.18, 0.18);
  c.save(); c.translate(p.x, p.y); c.rotate(lean);
  // Legs + boots.
  c.strokeStyle = '#f2c09a'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-4, 7); c.lineTo(-6 + run, 18); c.moveTo(4, 7); c.lineTo(6 - run, 18); c.stroke();
  c.fillStyle = '#17202a';
  c.beginPath(); c.ellipse(-6 + run, 20, 6, 3.4, 0, 0, 7); c.ellipse(6 - run, 20, 6, 3.4, 0, 0, 7); c.fill();
  // Shorts and shirt with number.
  c.fillStyle = team.shorts; rr(c, -10, 1, 20, 11, 4); c.fill();
  c.fillStyle = p.role === 'GK' ? '#ffd166' : team.shirt; rr(c, -12, -17, 24, 21, 7); c.fill();
  c.fillStyle = team.trim; c.fillRect(-12, -17, 24, 4);
  c.font = '900 12px system-ui'; c.textAlign = 'center';
  c.fillStyle = p.role === 'GK' ? '#5b3a00' : '#fff'; c.fillText(String(p.number), 0, -2);
  // Arms.
  c.strokeStyle = p.role === 'GK' ? '#ffd166' : team.shirt; c.lineWidth = 6;
  const dive = p.dive || 0;
  c.beginPath(); c.moveTo(-11, -12); c.lineTo(-18 - dive * 8, -2 + run * 0.4);
  c.moveTo(11, -12); c.lineTo(18 + dive * 8, -2 - run * 0.4); c.stroke();
  // Head + hair.
  c.fillStyle = p.skin; c.beginPath(); c.arc(0, -26, 9, 0, 7); c.fill();
  c.fillStyle = p.hair; c.beginPath(); c.arc(0, -30, 9, Math.PI, 0); c.fill();
  c.restore();
  if (active || p.hasBall) {
    c.font = '700 13px system-ui'; c.textAlign = 'center';
    c.fillStyle = 'rgba(0,0,0,.45)'; const w = c.measureText(p.name).width + 12;
    rr(c, p.x - w / 2, p.y - 62, w, 19, 9); c.fill();
    c.fillStyle = '#fff'; c.fillText(p.name, p.x, p.y - 48);
  }
}

export function drawBall(c, b, t) {
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.beginPath(); c.ellipse(b.x, b.y + 9, 11, 4, 0, 0, 7); c.fill();
  const squash = b.kickFx > 0 ? 1 - b.kickFx * 0.25 : 1;
  c.save(); c.translate(b.x, b.y); c.scale(1 / squash, squash); c.rotate(b.spin);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill();
  c.fillStyle = '#17202a';
  c.beginPath();
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 5, Math.sin(a) * 5); }
  c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + 0.6;
    c.beginPath(); c.arc(Math.cos(a) * 9, Math.sin(a) * 9, 2.6, 0, 7); c.fill();
  }
  c.restore();
}

export function drawHud(c, s) {
  // Broadcast scorebug: clubs, score, match clock.
  c.fillStyle = 'rgba(4,20,32,.92)'; rr(c, 392, 14, 496, 52, 14); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 2; rr(c, 392, 14, 496, 52, 14); c.stroke();
  c.textAlign = 'center'; c.font = '900 24px system-ui';
  c.fillStyle = '#7be0d3'; c.fillText('EMB', 452, 49);
  c.fillStyle = '#fff'; c.font = '900 30px system-ui';
  c.fillText(`${s.score[0]} – ${s.score[1]}`, 640, 50);
  c.fillStyle = '#ff8fab'; c.font = '900 24px system-ui'; c.fillText('VEL', 828, 49);
  c.fillStyle = '#ffd166'; rr(c, 596, 66, 88, 26, 8); c.fill();
  c.fillStyle = '#231600'; c.font = '900 19px system-ui';
  const mins = Math.min(90, Math.floor(s.clock / 150 * 90));
  const secs = Math.floor((s.clock / 150 * 90 - mins) * 60);
  c.fillText(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`, 640, 86);
  // Commentary ticker + controls.
  c.fillStyle = 'rgba(4,20,32,.88)'; rr(c, 92, 706, 1096, 38, 12); c.fill();
  c.textAlign = 'left'; c.font = '700 19px system-ui'; c.fillStyle = '#ffe9a8';
  c.fillText('◉ ' + s.message, 116, 731);
  c.textAlign = 'right'; c.font = '600 15px system-ui'; c.fillStyle = '#cfe8ff';
  c.fillText('WASD move · J pass · hold K shoot · Shift sprint · Q switch', 1164, 731);
  // Shot power + stamina of active player.
  if (s.charge > 0) {
    c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, 540, 664, 200, 16, 8); c.fill();
    c.fillStyle = s.charge > 0.85 ? '#ff5964' : '#ffe45e';
    rr(c, 543, 667, 194 * clamp(s.charge, 0, 1), 10, 5); c.fill();
    c.font = '800 13px system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff';
    c.fillText('SHOT POWER', 640, 660);
  }
  const a = s.players[s.active];
  if (a) {
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 92, 664, 150, 12, 6); c.fill();
    c.fillStyle = '#7be0d3'; rr(c, 94, 666, 146 * clamp(a.stamina, 0, 1), 8, 4); c.fill();
    c.font = '700 12px system-ui'; c.textAlign = 'left'; c.fillStyle = '#fff';
    c.fillText(a.name.toUpperCase() + ' STAMINA', 94, 660);
  }
  // Possession / shots mini-stats.
  c.font = '700 15px system-ui'; c.textAlign = 'right'; c.fillStyle = 'rgba(255,255,255,.9)';
  c.fillText(`Shots ${s.stats.shots[0]}–${s.stats.shots[1]} · Saves ${s.stats.saves[0]}–${s.stats.saves[1]}`, 1188, 676);
}

export function drawBanner(c, title, sub, color = '#ffd166') {
  c.fillStyle = 'rgba(3,14,24,.62)'; c.fillRect(0, 300, W, 190);
  c.textAlign = 'center';
  c.font = '900 92px system-ui'; c.fillStyle = color;
  c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 10;
  c.strokeText(title, 640, 405); c.fillText(title, 640, 405);
  c.font = '800 30px system-ui'; c.fillStyle = '#fff'; c.fillText(sub, 640, 452);
}

export function drawConfetti(c, parts) {
  for (const p of parts) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    c.fillStyle = p.color; c.fillRect(-5, -3, 10, 6); c.restore();
  }
}
