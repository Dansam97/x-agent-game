// DODGE DASH — a tiny one-button dodger.
// Built from ONE prompt: "a tiny browser game: one-button dodger, one file, no libraries."
// One file, zero dependencies, deterministic (seeded RNG, fixed 1/60 steps).
// Play: SPACE / click / tap = switch lane. Dodge the asteroids. Grab stars. Survive.
(function (root) {
  'use strict';

  var W = 540, H = 960;
  var LANES = [135, 270, 405];
  var SHIP_Y = 820;

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createGame(seed) {
    var rand = mulberry32(seed || 1337);
    var stars = [];
    for (var i = 0; i < 90; i++) {
      stars.push({ x: rand() * W, y: rand() * H, r: 0.6 + rand() * 1.8, s: 0.3 + rand() * 0.7 });
    }
    var g = {
      w: W, h: H, t: 0, score: 0, speed: 260,
      shipLane: 1, shipX: LANES[1], shipTilt: 0,
      asteroids: [], pickups: [], parts: [], popups: [],
      spawnTimer: 0.6, pickupTimer: 2.2, switchCooldown: 0,
      alive: true, deaths: 0, nearMisses: 0, grabbed: 0, auto: true,
      rng: rand, stars: stars
    };
    return g;
  }

  function switchLane(g) {
    if (!g.alive) return;
    g.shipLane = (g.shipLane + 1) % 3;
  }

  function dangerInLane(g, lane, ahead) {
    var worst = Infinity;
    for (var i = 0; i < g.asteroids.length; i++) {
      var a = g.asteroids[i];
      if (a.lane !== lane) continue;
      var dy = SHIP_Y - a.y;
      if (dy > -60 && dy < ahead && dy < worst) worst = dy;
    }
    return worst;
  }

  // The autopilot: the "agent" playing its own game while you watch.
  function autopilot(g) {
    if (!g.auto || !g.alive || g.switchCooldown > 0) return;
    var here = dangerInLane(g, g.shipLane, 300);
    if (here === Infinity) return;
    var best = g.shipLane, bestD = here;
    for (var l = 0; l < 3; l++) {
      if (l === g.shipLane) continue;
      var d = dangerInLane(g, l, 300);
      if (d > bestD) { bestD = d; best = l; }
    }
    if (best !== g.shipLane && bestD > 120) {
      g.shipLane = best;
      g.switchCooldown = 0.18;
    }
  }

  function spawnRow(g) {
    var n = g.rng() < 0.62 ? 1 : 2; // never block all 3 lanes: always a way through
    var lanes = [0, 1, 2].sort(function () { return g.rng() - 0.5; });
    for (var i = 0; i < n; i++) {
      var lane = lanes[i];
      g.asteroids.push({
        lane: lane, x: LANES[lane], y: -50,
        r: 26 + g.rng() * 14, rot: g.rng() * 6.28, vr: (g.rng() - 0.5) * 1.6,
        seed: Math.floor(g.rng() * 1e9), counted: false
      });
    }
  }

  function burst(g, x, y, color, n, spd) {
    for (var i = 0; i < n; i++) {
      var a = g.rng() * 6.28, v = spd * (0.4 + g.rng() * 0.8);
      g.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + g.rng() * 0.4, color: color });
    }
  }

  function step(g, dt) {
    if (!g.alive) {
      for (var i = g.parts.length - 1; i >= 0; i--) {
        var p = g.parts[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) g.parts.splice(i, 1);
      }
      return g;
    }
    g.t += dt;
    g.speed = Math.min(520, 260 + g.t * 12);
    g.score += dt * 10;
    g.switchCooldown = Math.max(0, g.switchCooldown - dt);

    autopilot(g);

    var target = LANES[g.shipLane];
    var dx = target - g.shipX;
    g.shipX += Math.max(-1400 * dt, Math.min(1400 * dt, dx));
    g.shipTilt = Math.max(-0.35, Math.min(0.35, dx * 0.002));

    g.spawnTimer -= dt;
    if (g.spawnTimer <= 0) {
      spawnRow(g);
      g.spawnTimer = Math.max(0.34, 0.72 - g.t * 0.008) * (0.8 + g.rng() * 0.4);
    }
    g.pickupTimer -= dt;
    if (g.pickupTimer <= 0) {
      g.pickups.push({ lane: Math.floor(g.rng() * 3), x: LANES[Math.floor(g.rng() * 3)], y: -40, taken: false });
      // keep the pickup in a single lane (re-roll the x to match its lane)
      var pk = g.pickups[g.pickups.length - 1];
      pk.x = LANES[pk.lane];
      g.pickupTimer = 3 + g.rng() * 3;
    }

    var i, a;
    for (i = g.asteroids.length - 1; i >= 0; i--) {
      a = g.asteroids[i];
      a.y += g.speed * dt;
      a.rot += a.vr * dt;
      if (a.y > SHIP_Y + 50 && !a.counted) {
        a.counted = true;
        var ddx = Math.abs(a.x - g.shipX);
        if (ddx > 60 && ddx < 120) {
          g.nearMisses++;
          g.score += 5;
          g.popups.push({ text: 'NEAR MISS +5', x: g.shipX, y: SHIP_Y - 70, life: 0.9 });
        }
      }
      if (a.y > H + 70) { g.asteroids.splice(i, 1); continue; }
      if (Math.abs(a.y - SHIP_Y) < 42 && Math.abs(a.x - g.shipX) < 42) {
        g.alive = false;
        g.deaths++;
        burst(g, g.shipX, SHIP_Y, '#ffb020', 26, 260);
        burst(g, g.shipX, SHIP_Y, '#ff5a3c', 18, 180);
      }
    }
    for (i = g.pickups.length - 1; i >= 0; i--) {
      var s = g.pickups[i];
      s.y += g.speed * dt;
      if (s.y > H + 40) { g.pickups.splice(i, 1); continue; }
      if (!s.taken && Math.abs(s.y - SHIP_Y) < 44 && Math.abs(s.x - g.shipX) < 44) {
        s.taken = true;
        g.grabbed++;
        g.score += 25;
        burst(g, s.x, s.y, '#ffd94d', 12, 140);
        g.popups.push({ text: '+25', x: s.x, y: s.y - 30, life: 0.8 });
        g.pickups.splice(i, 1);
      }
    }
    for (i = g.parts.length - 1; i >= 0; i--) {
      var pt = g.parts[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) g.parts.splice(i, 1);
    }
    for (i = g.popups.length - 1; i >= 0; i--) {
      g.popups[i].life -= dt;
      g.popups[i].y -= 34 * dt;
      if (g.popups[i].life <= 0) g.popups.splice(i, 1);
    }
    return g;
  }

  function render(ctx, g) {
    var i, s;
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0b1026'); bg.addColorStop(0.6, '#131a3d'); bg.addColorStop(1, '#1d1145');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    for (i = 0; i < g.stars.length; i++) {
      s = g.stars[i];
      var sy = (s.y + g.t * 40 * s.s) % H;
      ctx.globalAlpha = 0.35 + 0.45 * s.s;
      ctx.fillRect(s.x, sy, s.r, s.r);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 14]);
    for (i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(LANES[i], 0); ctx.lineTo(LANES[i], H); ctx.stroke();
    }
    ctx.setLineDash([]);

    // pickups
    for (i = 0; i < g.pickups.length; i++) {
      s = g.pickups[i];
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(g.t * 2);
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      for (var k = 0; k < 4; k++) {
        var ang = (k * Math.PI) / 2;
        ctx.lineTo(Math.cos(ang) * 16, Math.sin(ang) * 16);
        ctx.lineTo(Math.cos(ang + Math.PI / 4) * 6, Math.sin(ang + Math.PI / 4) * 6);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // asteroids
    for (i = 0; i < g.asteroids.length; i++) {
      var a = g.asteroids[i];
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.fillStyle = '#8a8fa8';
      ctx.beginPath(); ctx.arc(0, 0, a.r, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#6d7290';
      var cr = mulberry32(a.seed);
      for (var c = 0; c < 4; c++) {
        var cx = (cr() - 0.5) * a.r, cy = (cr() - 0.5) * a.r, crr = a.r * (0.18 + cr() * 0.16);
        ctx.beginPath(); ctx.arc(cx, cy, crr, 0, 6.2832); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, a.r - 1, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }

    // particles
    for (i = 0; i < g.parts.length; i++) {
      var p = g.parts[i];
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;

    // ship
    if (g.alive) {
      ctx.save();
      ctx.translate(g.shipX, SHIP_Y);
      ctx.rotate(g.shipTilt);
      var fl = 14 + Math.sin(g.t * 40) * 5;
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.moveTo(-8, 16); ctx.lineTo(0, 16 + fl); ctx.lineTo(8, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#35e0ff';
      ctx.beginPath();
      ctx.moveTo(0, -26); ctx.lineTo(18, 14); ctx.lineTo(8, 8); ctx.lineTo(-8, 8); ctx.lineTo(-18, 14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -6, 5, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    // popups
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px monospace';
    for (i = 0; i < g.popups.length; i++) {
      var pp = g.popups[i];
      ctx.globalAlpha = Math.min(1, pp.life * 2);
      ctx.fillStyle = '#ffd94d';
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    // HUD
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('DODGE DASH', 18, 34);
    ctx.textAlign = 'right';
    ctx.fillText('SPEED x' + (g.speed / 260).toFixed(1), W - 18, 34);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px monospace';
    ctx.fillText('SCORE ' + Math.floor(g.score), 18, 84);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TAP / SPACE = SWITCH LANE', W / 2, H - 22);

    if (!g.alive) {
      ctx.fillStyle = 'rgba(5,8,20,0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 52px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', W / 2, H / 2 - 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px monospace';
      ctx.fillText('SCORE ' + Math.floor(g.score), W / 2, H / 2 + 40);
    }
  }

  var api = { W: W, H: H, LANES: LANES, SHIP_Y: SHIP_Y, createGame: createGame, step: step, switchLane: switchLane, render: render, mulberry32: mulberry32 };
  root.DodgeDash = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
