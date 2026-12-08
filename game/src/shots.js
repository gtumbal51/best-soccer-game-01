// Deterministic screenshot scenes (?shot=cover|buildup|save|final):
// real match states posed through the same state the game plays with.
export function poseShot(s, name, kickoff) {
  if (!name) return false;
  s.mode = 'play';
  const put = (i, x, y) => { const p = s.players[i]; p.x = x; p.y = y; p.vx = p.vy = 0; };
  if (name === 'cover') {
    s.score = [2, 1]; s.clock = 118; s.message = 'Laras breaks through — Ember City smell a third!';
    s.stats.shots = [7, 5]; s.stats.saves = [3, 4];
    put(5, 952, 392); put(3, 800, 300); put(4, 820, 520); put(1, 560, 300); put(2, 560, 520); put(0, 150, 405);
    put(11, 1035, 470); put(9, 900, 250); put(10, 880, 560); put(7, 1080, 300); put(8, 1080, 520); put(6, 1146, 360);
    s.players[6].dive = 1;
    s.ball.x = 978; s.ball.y = 398; s.ball.vx = s.ball.vy = 0; s.owner = s.players[5]; s.active = 5;
    s.charge = 0.72;
  } else if (name === 'buildup') {
    s.score = [1, 1]; s.clock = 74; s.message = 'Kiko threads it through the Velvet press.';
    s.stats.shots = [4, 4]; s.stats.saves = [2, 2];
    put(3, 640, 405); put(5, 860, 350); put(4, 700, 560); put(1, 430, 300); put(2, 430, 520); put(0, 150, 405);
    put(9, 760, 430); put(10, 720, 280); put(11, 560, 500); put(7, 980, 300); put(8, 980, 520); put(6, 1146, 405);
    s.ball.x = 668; s.ball.y = 400; s.ball.vx = s.ball.vy = 0; s.owner = s.players[3]; s.active = 3;
  } else if (name === 'save') {
    s.score = [2, 2]; s.clock = 138; s.message = 'Vega shoots — Noor flies across her goal!';
    s.stats.shots = [8, 9]; s.stats.saves = [5, 4];
    put(11, 330, 430); put(9, 520, 300); put(10, 540, 540); put(7, 760, 300); put(8, 760, 520); put(6, 1146, 405);
    put(0, 168, 352); s.players[0].dive = 1;
    put(1, 420, 330); put(2, 450, 510); put(3, 640, 360); put(4, 660, 520); put(5, 850, 405);
    s.ball.x = 238; s.ball.y = 368; s.ball.vx = -420; s.ball.vy = -60; s.owner = null; s.active = 1;
    s.lastTouch = 1;
  } else if (name === 'final') {
    s.score = [3, 2]; s.clock = 150; s.mode = 'fulltime';
    s.message = 'Ember City lift the Lantern Cup under the lights!';
    s.stats.shots = [11, 8]; s.stats.saves = [5, 6];
    kickoff(0);
    s.ball.x = 640; s.ball.y = 405; s.owner = null;
    for (let i = 0; i < 90; i++) s.confetti.push({
      x: Math.random() * 1280, y: Math.random() * 520,
      vx: 0, vy: 40 + Math.random() * 70, rot: Math.random() * 6,
      color: ['#ffd166', '#12b5a5', '#ff8fab', '#e8f4ff'][i % 4],
    });
  } else return false;
  s.freeze = true;
  return true;
}
