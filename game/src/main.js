// Lantern League — Night Final: a complete six-a-side soccer match.
// You control Ember City (teal) against Velvet Rovers (pink) AI.
import { W, H, PITCH, GOAL_H, MATCH_SECONDS, FORMATION, ROVER_NAMES, COMMENTARY, clamp, dist } from './config.js';
import { drawStadium, drawPlayer, drawBall, drawHud, drawBanner, drawConfetti } from './render.js';
import { aiTarget, bestPass } from './ai.js';
import { poseShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('pitch');
const c = canvas.getContext('2d');
const SKINS = ['#f2c09a', '#c68642', '#8d5524', '#ffdbac', '#a9714b', '#e0ac69'];
const HAIR = ['#17202a', '#4a2c14', '#0d0d0d', '#7a4a21', '#222', '#5b3a1e'];

const s = {
  mode: 'title', time: 0, clock: 0, score: [0, 0], players: [], ball: null,
  owner: null, active: 5, charge: 0, message: COMMENTARY.kickoff,
  stats: { shots: [0, 0], saves: [0, 0] }, confetti: [], banner: null,
  bannerT: 0, freeze: false, lastTouch: 0, aiTimer: 0, difficulty: 1,
};
window.__lantern = s;

function makePlayers() {
  s.players = [];
  for (let team = 0; team < 2; team++) {
    FORMATION.forEach((f, i) => {
      const fx = team === 0 ? f.x : 1 - f.x;
      const p = {
        team, role: f.role, number: i + 1,
        name: team === 0 ? f.name : ROVER_NAMES[i],
        homeX: PITCH.x + fx * PITCH.w, homeY: PITCH.y + f.y * PITCH.h,
        x: 0, y: 0, vx: 0, vy: 0, phase: i * 1.7 + team * 3,
        skin: SKINS[(i + team * 3) % 6], hair: HAIR[(i * 2 + team) % 6],
        stamina: 1, dive: 0, tackleCd: 0, hasBall: false,
      };
      p.x = p.homeX; p.y = p.homeY;
      s.players.push(p);
    });
  }
}
function kickoff(toTeam) {
  for (const p of s.players) { p.x = p.homeX; p.y = p.homeY; p.vx = p.vy = 0; p.dive = 0; }
  s.ball = { x: 640, y: 405, vx: 0, vy: 0, spin: 0, kickFx: 0 };
  const st = s.players[toTeam * 6 + 5];
  st.x = 640 + (toTeam === 0 ? -34 : 34); st.y = 405;
  s.owner = st; s.lastTouch = toTeam;
  s.active = toTeam === 0 ? 5 : nearestHome();
}
function nearestHome() {
  let best = 5, bd = 1e9;
  s.players.forEach((p, i) => { if (p.team === 0 && p.role !== 'GK' && dist(p, s.ball) < bd) { bd = dist(p, s.ball); best = i; } });
  return best;
}
function resetMatch() {
  s.score = [0, 0]; s.clock = 0; s.stats = { shots: [0, 0], saves: [0, 0] };
  s.confetti = []; s.banner = null; s.charge = 0;
  makePlayers(); kickoff(0);
  s.message = COMMENTARY.kickoff; s.mode = 'play';
}
makePlayers();
s.ball = { x: 640, y: 405, vx: 0, vy: 0, spin: 0, kickFx: 0 };
kickoff(0);

const keys = {};
let passQueued = false, tackleQueued = false;
addEventListener('keydown', e => {
  sfx.unlock();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys[e.code] = true;
  if (s.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) { resetMatch(); sfx.whistle(); }
  else if (s.mode === 'fulltime' && e.code === 'KeyR') resetMatch();
  else if (e.code === 'KeyP' && (s.mode === 'play' || s.mode === 'pause')) s.mode = s.mode === 'play' ? 'pause' : 'play';
  else if (e.code === 'KeyM') sfx.toggleMute();
  else if (e.code === 'KeyJ' || e.code === 'KeyX') passQueued = true;
  else if (e.code === 'KeyL' || e.code === 'KeyC') tackleQueued = true;
  else if (e.code === 'KeyQ' || e.code === 'Tab') { e.preventDefault(); s.active = nearestHome(); }
  else if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) s.difficulty = Number(e.code.slice(-1));
});
addEventListener('keyup', e => { keys[e.code] = false; });
canvas.addEventListener('pointerdown', () => {
  sfx.unlock();
  if (s.mode === 'title') { resetMatch(); sfx.whistle(); }
  else if (s.mode === 'fulltime') resetMatch();
});

function aimVector() {
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  const m = Math.hypot(x, y);
  return m ? { x: x / m, y: y / m } : null;
}
function kickBall(p, tx, ty, power, lift = 0) {
  const dx = tx - s.ball.x, dy = ty - s.ball.y, d = Math.max(1, Math.hypot(dx, dy));
  s.ball.vx = dx / d * power; s.ball.vy = dy / d * power - lift;
  s.ball.kickFx = 1; s.owner = null; s.lastTouch = p.team;
  sfx.kick(clamp(power / 900, 0.1, 1));
}
function doPass(p) {
  const aim = p.team === 0 ? aimVector() : null;
  const mate = bestPass(p, s, aim);
  if (!mate) return;
  kickBall(p, mate.x + mate.vx * 0.25, mate.y + mate.vy * 0.25, clamp(dist(p, mate) * 2.1, 320, 760));
  if (p.team === 0) { s.active = s.players.indexOf(mate); s.message = COMMENTARY.pass; }
}
function doShoot(p, power01) {
  const goalX = p.team === 0 ? PITCH.x + PITCH.w + 20 : PITCH.x - 20;
  const aimY = 405 + (keys.KeyW || keys.ArrowUp ? -52 : keys.KeyS || keys.ArrowDown ? 52 : (Math.random() * 90 - 45));
  kickBall(p, goalX, p.team === 0 ? aimY : 405 + (Math.random() * 110 - 55), 560 + power01 * 520);
  s.stats.shots[p.team]++;
  s.message = p.team === 0 ? `${p.name} lets fly toward the far corner!` : `${p.name} shoots for the Rovers!`;
}
function goal(team) {
  s.score[team]++;
  s.mode = 'goal'; s.bannerT = 2.6;
  s.banner = team === 0
    ? { title: 'GOAL!', sub: `Ember City ${s.score[0]} – ${s.score[1]} Velvet Rovers`, color: '#7be0d3' }
    : { title: 'GOAL', sub: `Ember City ${s.score[0]} – ${s.score[1]} Velvet Rovers`, color: '#ff8fab' };
  s.message = team === 0 ? COMMENTARY.goalHome : COMMENTARY.goalAway;
  if (team === 0) { sfx.cheer(); burst(); } else sfx.groan();
  sfx.whistle();
}
function burst() {
  for (let i = 0; i < 130; i++) s.confetti.push({
    x: 640 + (Math.random() - 0.5) * 700, y: 120 + Math.random() * 160,
    vx: (Math.random() - 0.5) * 90, vy: 50 + Math.random() * 110,
    rot: Math.random() * 6, color: ['#ffd166', '#12b5a5', '#ff8fab', '#e8f4ff'][i % 4],
  });
}
function restart(kind, team) {
  // Throw-in / corner / goal-kick simplified to a placed restart with possession.
  const taker = s.players[team * 6 + (kind === 'goalkick' ? 0 : 3)];
  if (kind === 'corner') {
    s.ball.x = team === 0 ? PITCH.x + PITCH.w - 16 : PITCH.x + 16;
    s.ball.y = s.ball.y < 405 ? PITCH.y + 16 : PITCH.y + PITCH.h - 16;
  } else if (kind === 'goalkick') {
    s.ball.x = team === 0 ? PITCH.x + 90 : PITCH.x + PITCH.w - 90; s.ball.y = 405;
  } else {
    s.ball.x = clamp(s.ball.x, PITCH.x + 30, PITCH.x + PITCH.w - 30);
    s.ball.y = s.ball.y < 405 ? PITCH.y + 18 : PITCH.y + PITCH.h - 18;
  }
  taker.x = s.ball.x + (team === 0 ? -24 : 24); taker.y = s.ball.y;
  s.ball.vx = s.ball.vy = 0; s.owner = taker; s.lastTouch = team;
  if (team === 0) s.active = s.players.indexOf(taker);
  s.message = kind === 'corner' ? 'Corner kick — bodies in the box!'
    : kind === 'goalkick' ? 'Goal kick, play resets.' : 'Throw-in.';
  sfx.whistle();
}

function movePlayer(p, tx, ty, speedMul, dt) {
  const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
  const base = (p.role === 'GK' ? 235 : 252) * speedMul * (0.72 + p.stamina * 0.28);
  if (d > 6) {
    const v = Math.min(base, d / Math.max(dt, 0.001));
    p.vx = dx / d * v; p.vy = dy / d * v;
  } else { p.vx *= 0.7; p.vy *= 0.7; }
  p.x = clamp(p.x + p.vx * dt, PITCH.x - 20, PITCH.x + PITCH.w + 20);
  p.y = clamp(p.y + p.vy * dt, PITCH.y - 14, PITCH.y + PITCH.h + 14);
  p.dive = Math.max(0, p.dive - dt * 1.6);
  p.tackleCd = Math.max(0, p.tackleCd - dt);
}

function update(dt) {
  s.time += dt;
  for (const p of s.confetti) { p.x += (p.vx || 0) * dt; p.y += p.vy * dt; p.rot += dt * 4; }
  s.confetti = s.confetti.filter(p => p.y < H + 20);
  if (s.freeze || s.mode === 'title' || s.mode === 'pause') return;
  if (s.mode === 'goal') {
    s.bannerT -= dt;
    if (s.bannerT <= 0) { s.banner = null; s.mode = 'play'; kickoff(s.lastTouch === 0 ? 1 : 0); }
    return;
  }
  if (s.mode === 'fulltime') return;
  s.clock += dt;
  if (s.clock >= MATCH_SECONDS) {
    s.mode = 'fulltime'; s.message = COMMENTARY.fulltime; sfx.whistle(true);
    if (s.score[0] > s.score[1]) { sfx.cheer(); burst(); }
    return;
  }
  const active = s.players[s.active];
  const aim = aimVector();
  const sprint = (keys.ShiftLeft || keys.ShiftRight) && active.stamina > 0.05;
  active.stamina = clamp(active.stamina + (sprint && aim ? -dt * 0.22 : dt * 0.07), 0, 1);

  // Human actions.
  if (s.owner === active) {
    if (passQueued) doPass(active);
    if (keys.KeyK || keys.Space) s.charge = clamp(s.charge + dt * 1.15, 0, 1);
    else if (s.charge > 0) { doShoot(active, s.charge); s.charge = 0; }
  } else {
    s.charge = 0;
    if ((tackleQueued || passQueued) && s.owner && s.owner.team === 1 && dist(active, s.owner) < 58 && active.tackleCd <= 0) {
      active.tackleCd = 0.9; sfx.tackle();
      if (Math.random() < 0.78) { s.owner = active; s.lastTouch = 0; s.message = COMMENTARY.tackle; }
      else { s.ball.vx = (Math.random() - 0.5) * 420; s.ball.vy = (Math.random() - 0.5) * 420; s.owner = null; }
    }
  }
  passQueued = tackleQueued = false;

  // AI decisions on a tick.
  s.aiTimer -= dt;
  if (s.aiTimer <= 0) {
    s.aiTimer = 0.45;
    const o = s.owner;
    if (o && o.team === 1) {
      const goalD = Math.abs(o.x - PITCH.x);
      const pressed = s.players.some(p => p.team === 0 && dist(p, o) < 95);
      if (goalD < 330 && Math.random() < 0.55 + s.difficulty * 0.12) doShoot(o, 0.45 + Math.random() * 0.4);
      else if (pressed && Math.random() < 0.75) doPass(o);
      else if (Math.random() < 0.22) doPass(o);
    }
    if (o && o.team === 0 && o !== active && Math.random() < 0.3) doPass(o);
    // Rovers press-tackle the carrier.
    if (o && o.team === 0) {
      const hunter = s.players.filter(p => p.team === 1 && p.role !== 'GK')
        .reduce((a, q) => dist(q, o) < dist(a, o) ? q : a);
      if (dist(hunter, o) < 46 && hunter.tackleCd <= 0 && Math.random() < 0.28 + s.difficulty * 0.14) {
        hunter.tackleCd = 1.1; sfx.tackle(); s.owner = hunter; s.lastTouch = 1;
        s.message = 'Velvet Rovers pinch it in midfield.';
      }
    }
  }

  // Movement.
  s.players.forEach((p, i) => {
    p.hasBall = s.owner === p;
    if (i === s.active && p.team === 0) {
      if (aim) movePlayer(p, p.x + aim.x * 300, p.y + aim.y * 300, sprint ? 1.32 : 1.02, dt);
      else movePlayer(p, p.x, p.y, 1, dt);
    } else {
      const t = aiTarget(p, s);
      const mul = t.speed * (p.team === 1 ? 0.88 + s.difficulty * 0.09 : 0.96);
      movePlayer(p, t.x, t.y, mul, dt);
    }
  });
  // Separation so players never stack.
  for (let i = 0; i < s.players.length; i++) for (let j = i + 1; j < s.players.length; j++) {
    const a = s.players[i], b = s.players[j], d = dist(a, b);
    if (d > 0 && d < 30) {
      const push = (30 - d) / 2, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
      a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
    }
  }

  // Ball.
  const b = s.ball;
  b.kickFx = Math.max(0, b.kickFx - dt * 6);
  if (s.owner) {
    const o = s.owner;
    const dirx = Math.abs(o.vx) > 8 ? Math.sign(o.vx) : (o.team === 0 ? 1 : -1);
    b.x = o.x + dirx * 22; b.y = o.y + 12;
    b.spin += Math.hypot(o.vx, o.vy) * dt * 0.05;
  } else {
    b.x += b.vx * dt; b.y += b.vy * dt;
    const fr = Math.pow(0.32, dt);
    b.vx *= fr; b.vy *= fr; b.spin += Math.hypot(b.vx, b.vy) * dt * 0.04;
    const speed = Math.hypot(b.vx, b.vy);
    // Keeper saves and blocks.
    for (const p of s.players) {
      const d = dist(p, b);
      const reach = p.role === 'GK' ? 40 : 24;
      if (d < reach && speed > 60) {
        if (p.role === 'GK' && speed > 300 && s.lastTouch !== p.team) {
          p.dive = 1; s.stats.saves[p.team]++;
          s.message = COMMENTARY.save; sfx.cheer();
          b.vx = (p.team === 0 ? 1 : -1) * (240 + Math.random() * 160);
          b.vy = (b.y < 405 ? -1 : 1) * (180 + Math.random() * 160);
          s.lastTouch = p.team;
        } else if (speed < 430) {
          s.owner = p; s.lastTouch = p.team;
          if (p.team === 0 && p.role !== 'GK') s.active = s.players.indexOf(p);
          if (p.role === 'GK') { /* keeper holds, then distributes */ setTimeout(() => { if (s.owner === p && s.mode === 'play') doPass(p); }, 650); }
        } else {
          b.vx = -b.vx * 0.45 + (Math.random() - 0.5) * 160;
          b.vy = -b.vy * 0.45 + (Math.random() - 0.5) * 160;
          s.lastTouch = p.team;
        }
        break;
      }
    }
    // Posts.
    for (const gx of [PITCH.x, PITCH.x + PITCH.w]) {
      for (const gy of [405 - GOAL_H / 2, 405 + GOAL_H / 2]) {
        if (Math.hypot(b.x - gx, b.y - gy) < 14 && speed > 200) {
          b.vx = -b.vx * 0.72; b.vy = -b.vy * 0.72 + (Math.random() - 0.5) * 120;
          s.message = COMMENTARY.post; sfx.post();
        }
      }
    }
    // Goals and out of bounds.
    const inGoalMouth = Math.abs(b.y - 405) < GOAL_H / 2;
    if (b.x > PITCH.x + PITCH.w + 8 && inGoalMouth) return goal(0);
    if (b.x < PITCH.x - 8 && inGoalMouth) return goal(1);
    if (b.y < PITCH.y - 6 || b.y > PITCH.y + PITCH.h + 6) return restart('throw', s.lastTouch === 0 ? 1 : 0);
    if (b.x > PITCH.x + PITCH.w + 10) return restart(s.lastTouch === 0 ? 'goalkick' : 'corner', s.lastTouch === 0 ? 1 : 0);
    if (b.x < PITCH.x - 10) return restart(s.lastTouch === 1 ? 'goalkick' : 'corner', s.lastTouch === 1 ? 0 : 1);
  }
  // Auto-switch to nearest when defending loose balls.
  if (!s.owner && Math.hypot(b.vx, b.vy) < 200) s.active = nearestHome();
}

function draw() {
  drawStadium(c, s.time);
  const sorted = [...s.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(c, p, s.players.indexOf(p) === s.active && s.mode !== 'title', s.time);
  drawBall(c, s.ball, s.time);
  drawConfetti(c, s.confetti);
  drawHud(c, s);
  if (s.mode === 'title') {
    c.fillStyle = 'rgba(3,14,24,.58)'; c.fillRect(0, 0, W, H);
    c.textAlign = 'center';
    c.font = '900 84px system-ui'; c.fillStyle = '#ffd166';
    c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 10;
    c.strokeText('LANTERN LEAGUE', 640, 300); c.fillText('LANTERN LEAGUE', 640, 300);
    c.font = '900 44px system-ui'; c.fillStyle = '#7be0d3'; c.fillText('— NIGHT FINAL —', 640, 358);
    c.font = '700 27px system-ui'; c.fillStyle = '#fff';
    c.fillText('Ember City vs Velvet Rovers · six-a-side · full 90 minutes', 640, 420);
    c.font = '600 23px system-ui'; c.fillStyle = '#cfe8ff';
    c.fillText('WASD / arrows move · J pass · hold K shoot · L tackle · Shift sprint · Q switch', 640, 472);
    c.fillText('1 / 2 / 3 difficulty · P pause · M mute', 640, 508);
    c.font = '900 32px system-ui'; c.fillStyle = '#ffe45e';
    c.fillText('Press ENTER or click to kick off', 640, 580);
  } else if (s.mode === 'goal' && s.banner) {
    drawBanner(c, s.banner.title, s.banner.sub, s.banner.color);
  } else if (s.mode === 'pause') {
    drawBanner(c, 'PAUSED', 'Press P to resume', '#cfe8ff');
  } else if (s.mode === 'fulltime') {
    const won = s.score[0] > s.score[1], drew = s.score[0] === s.score[1];
    drawBanner(c, won ? 'CHAMPIONS!' : drew ? 'FULL TIME' : 'FULL TIME',
      `Ember City ${s.score[0]} – ${s.score[1]} Velvet Rovers · ${won ? 'the Lantern Cup is yours!' : drew ? 'honours even under the lights' : 'the Rovers take the cup'} · press R for a rematch`,
      won ? '#ffd166' : '#cfe8ff');
  }
}

poseShot(s, new URLSearchParams(location.search).get('shot'), kickoff);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
