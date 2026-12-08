// Team AI: role positioning, pressing, passing lanes, keeper reactions.
import { PITCH, clamp, dist } from './config.js';

export function homeSpot(p, ball) {
  const shift = (ball.x - 640) * 0.16 * (p.team === 0 ? 1 : 1);
  return { x: clamp(p.homeX + shift, PITCH.x + 26, PITCH.x + PITCH.w - 26),
           y: clamp(p.homeY + (ball.y - 405) * 0.10, PITCH.y + 30, PITCH.y + PITCH.h - 30) };
}

// Decide where a non-controlled player wants to be this frame.
export function aiTarget(p, s) {
  const ball = s.ball, owner = s.owner;
  if (p.role === 'GK') {
    const gx = p.team === 0 ? PITCH.x + 42 : PITCH.x + PITCH.w - 42;
    const threat = p.team === 0 ? ball.x < 430 : ball.x > 850;
    return { x: gx + (threat ? (p.team === 0 ? 26 : -26) : 0),
             y: clamp(405 + (ball.y - 405) * 0.62, 405 - 72, 405 + 72), speed: 1.15 };
  }
  if (owner === p) {
    const goalX = p.team === 0 ? PITCH.x + PITCH.w : PITCH.x;
    return { x: goalX, y: 405 + Math.sin(s.time * 1.7 + p.phase) * 120, speed: 0.92, dribble: true };
  }
  const myTeamHas = owner && owner.team === p.team;
  const loose = !owner && Math.hypot(ball.vx, ball.vy) < 260;
  const mates = s.players.filter(q => q.team === p.team && q.role !== 'GK');
  const closest = mates.reduce((a, q) => dist(q, ball) < dist(a, ball) ? q : a, mates[0]);
  if ((loose || (owner && owner.team !== p.team)) && closest === p && p.team === 1) {
    return { x: ball.x, y: ball.y, speed: 1.05, press: true };
  }
  if (loose && closest === p && p.team === 0 && s.active !== s.players.indexOf(p)) {
    return { x: ball.x, y: ball.y, speed: 0.95, press: true };
  }
  const home = homeSpot(p, ball);
  if (myTeamHas && p.role !== 'DF') {
    home.x += (p.team === 0 ? 90 : -90);
    home.y += (p.homeY < 405 ? -46 : 46);
  }
  if (owner && owner.team !== p.team && p.role === 'DF') {
    home.x = home.x * 0.55 + ball.x * 0.45;
    home.y = home.y * 0.6 + ball.y * 0.4;
  }
  return { ...home, speed: 0.78 };
}

// Pick a pass target: most open team-mate ahead of the ball.
export function bestPass(p, s, aim) {
  let best = null, bestScore = -1e9;
  for (const q of s.players) {
    if (q === p || q.team !== p.team || q.role === 'GK') continue;
    const d = dist(p, q);
    if (d < 70 || d > 520) continue;
    const ahead = (q.x - p.x) * (p.team === 0 ? 1 : -1);
    const openness = Math.min(...s.players.filter(o => o.team !== p.team).map(o => dist(o, q)));
    let score = ahead * 0.9 + openness * 1.4 - d * 0.35;
    if (aim) score += ((q.x - p.x) * aim.x + (q.y - p.y) * aim.y) / Math.max(1, d) * 260;
    if (score > bestScore) { bestScore = score; best = q; }
  }
  return best;
}
