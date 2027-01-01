// Canvas festival effects
window.FestivalFX = (() => {
  let raf = 0, canvas = null;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.random() * a.length | 0];
  const SCENES = {
    newyear: ['fireworks', 'snow', 'poppers', 'champagne'], diwali: ['fireworks', 'grand', 'toran', 'lanterns', 'rangoli', 'diyas'],
    dussehra: ['toran', 'lanterns', 'rangoli', 'diyas', 'petals'], christmas: ['snow', 'border', 'santa'], holi: ['powder'],
    pongal: ['kites', 'petals'], janmashtami: ['feathers'], republic: ['confetti'], birthday: ['balloons', 'confetti']
  };

  function stop() { cancelAnimationFrame(raf); canvas?.remove(); canvas = null; }

  function start(layer, key) {
    stop();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    layer.appendChild(canvas);
    const c = canvas.getContext('2d');
    const scene = SCENES[key] || ['petals'];
    const has = (n) => scene.includes(n);
    let W, H, last = 0, next = 0, sparks = [], puffs = [], rockets = [], paper = [], nextPop = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const many = (n, extra) => Array.from({ length: n }, () => ({
      x: R(0, W), y: R(-H, H), z: R(0.4, 1), a: R(0, 7), s: R(-1.5, 1.5), ...extra()
    }));
    const snow = has('snow') ? many(140, () => ({})) : [];
    const petals = has('petals') ? many(28, () => ({ col: pick(['#ff9f1c', '#ffbf00', '#f77f00', '#e85d75']) })) : [];
    const bits = has('confetti') ? many(70, () => ({ col: pick(key === 'republic' ? ['#ff9933', '#ffffff', '#138808'] : ['#a78bfa', '#f472b6', '#fbbf24', '#34d399']) })) : [];
    const feathers = has('feathers') ? many(10, () => ({})) : [];
    const balloons = has('balloons') ? many(9, () => ({ col: pick(['#a78bfa', '#f472b6', '#8fae8b', '#fbbf24']) })) : [];
    const kites = has('kites') ? many(5, () => ({ col: pick(['#ef4444', '#8b5cf6', '#10b981', '#f59e0b']) })) : [];

    const oval = (x, y, rx, ry, fill, rot = 0) => {
      if (typeof fill === 'string' && fill.length === 7 && Math.abs(rx) > 4) {
        const r = Math.max(Math.abs(rx), Math.abs(ry));
        const g = c.createRadialGradient(x - rx * 0.4, y - ry * 0.45, 0, x, y, r * 1.25);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, fill); g.addColorStop(1, fill); fill = g;
      }
      c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, 7); c.fill();
    };
    const line = (x1, y1, x2, y2, col, w) => {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    };
    const face = (x, y, k) => {
      const blink = (performance.now() + x * 7) % 3200 < 140;
      [-1, 1].forEach((d) => {
        oval(x + d * 5 * k, y, 2.4 * k, (blink ? 0.4 : 3) * k, '#2b1a12');
        if (!blink) oval(x + d * 5 * k - 0.8 * k, y - 1.2 * k, 0.9 * k, 0.9 * k, '#fff');
        oval(x + d * 9 * k, y + 4 * k, 3 * k, 2 * k, '#ff6b8a88');
      });
      c.strokeStyle = '#2b1a12'; c.lineWidth = 1.3 * k; c.beginPath(); c.arc(x, y + 3 * k, 2.6 * k, 0.2, Math.PI - 0.2); c.stroke();
    };
    const move = (p, vy, sway, dt) => {
      p.a += p.s * dt; p.y += vy * p.z * dt; p.x += Math.sin(p.a) * sway * dt;
      if (p.y > H + 80) { p.y = -80; p.x = R(0, W); }
      if (p.y < -160) { p.y = H + 80; p.x = R(0, W); }
    };

    function frame(t) {
      if (!canvas?.isConnected) return;
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      if (W !== innerWidth || H !== innerHeight) size();
      c.clearRect(0, 0, W, H);

      if ((has('fireworks') || has('powder')) && t > next) {
        const x = R(W * 0.1, W * 0.9), y = R(H * 0.12, H * 0.5), col = pick([330, 45, 190, 275, 15, 120]);
        if (has('powder')) {
          for (let i = 0; i < 26; i++) puffs.push({ x, y, vx: R(-110, 110), vy: R(-100, 70), r: R(8, 20), col, life: 1 });
          next = t + R(600, 1300);
        } else {
          for (let n = has('grand') ? 2 : 1; n > 0; n--) {
            const h = R(H * 0.45, H * 0.82);
            rockets.push({ x: R(W * 0.1, W * 0.9), y: H, vx: R(-30, 30), vy: -Math.sqrt(2 * 300 * h), col: pick([330, 45, 190, 275, 15, 120]) });
          }
          next = t + R(has('grand') ? 500 : 900, has('grand') ? 1100 : 2000);
        }
      }
      rockets = rockets.filter((p) => {
        p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        line(p.x, p.y, p.x - p.vx * 0.06, p.y - p.vy * 0.06, 'rgba(245,158,11,.85)', 2.5);
        if (p.vy < -40) return true;
        const willow = Math.random() < 0.25, ring = !willow && Math.random() < 0.3;
        const count = has('grand') ? 150 : 100, power = (has('grand') ? 260 : 200) * Math.min(1, W / 600 + 0.4);
        for (let i = 0; i < count; i++) {
          const a = R(0, 7), v = power * (ring ? R(0.9, 1) : Math.sqrt(Math.random()));
          sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: willow ? 42 : p.col, life: willow ? R(1, 1.4) : R(0.7, 1), g: willow ? 110 : 70 });
        }
        return false;
      });
      sparks = sparks.filter((p) => (p.life -= dt * 0.55) > 0);
      sparks.forEach((p) => {
        p.vx *= 0.975; p.vy = p.vy * 0.975 + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        line(p.x, p.y, p.x - p.vx * 0.07, p.y - p.vy * 0.07, `hsla(${p.col},100%,60%,${p.life})`, 2);
        oval(p.x, p.y, 1.6, 1.6, `hsla(${p.col},100%,75%,${p.life * R(0.4, 1)})`);
      });
      puffs = puffs.filter((p) => (p.life -= dt * 0.4) > 0);
      puffs.forEach((p) => {
        p.vx *= 0.96; p.vy = p.vy * 0.96 + 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 22 * dt;
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `hsla(${p.col},90%,60%,${p.life * 0.4})`); g.addColorStop(1, `hsla(${p.col},90%,60%,0)`);
        oval(p.x, p.y, p.r, p.r, g);
      });

      snow.forEach((p) => {
        move(p, 60, 18, dt);
        c.shadowColor = '#7fa7d9'; c.shadowBlur = 5;
        oval(p.x, p.y, p.z * 3.2, p.z * 3.2, `rgba(255,255,255,${p.z})`);
        c.shadowBlur = 0;
      });
      petals.forEach((p) => { move(p, 55, 35, dt); oval(p.x, p.y, 9 * p.z, 5 * p.z * Math.cos(p.a * 2), p.col, p.a); });
      bits.forEach((p) => {
        move(p, 85, 40, dt);
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.col;
        c.fillRect(-4, -6 * Math.cos(p.a * 3), 8, 12 * Math.cos(p.a * 3)); c.restore();
      });
      feathers.forEach((p) => {
        move(p, 32, 30, dt);
        c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.a) * 0.6); c.scale(p.z, p.z);
        line(0, 55, 0, -20, '#6b8f5e', 2);
        for (let y = -20; y < 35; y += 5) { line(0, y + 10, -18, y - 4, '#3f8f6a88', 1); line(0, y + 10, 18, y - 4, '#3f8f6a88', 1); }
        oval(0, -22, 17, 23, '#2f9e6e'); oval(0, -20, 12, 16, '#d4a72c'); oval(0, -17, 8, 11, '#0891b2'); oval(0, -15, 5, 7, '#1e1b6b');
        c.restore();
      });
      balloons.forEach((p) => {
        move(p, -45, 14, dt);
        const r = 26 * p.z;
        line(p.x, p.y + r * 1.25, p.x + Math.sin(p.a * 2) * 8, p.y + r * 3, '#9ca3af', 1);
        oval(p.x, p.y, r, r * 1.25, p.col); face(p.x, p.y, p.z * 1.5);
      });
      kites.forEach((p, i) => {
        p.a += p.s * dt;
        const x = (i + 0.5) * W / 5 + Math.sin(p.a) * 40, y = H * 0.12 + (i % 3) * 60 + Math.cos(p.a * 1.3) * 22;
        c.save(); c.translate(x, y); c.rotate(Math.sin(p.a) * 0.3);
        c.fillStyle = p.col; c.beginPath(); c.moveTo(0, -24); c.lineTo(19, 0); c.lineTo(0, 24); c.lineTo(-19, 0); c.fill();
        line(0, -24, 0, 24, '#ffffff99', 1); line(-19, 0, 19, 0, '#ffffff99', 1);
        line(0, 24, Math.sin(p.a * 4) * 12, 70, p.col, 1.5); c.restore();
      });

      if (has('poppers') && t > nextPop) {
        [[0, 1], [W, -1]].forEach(([x, dir]) => {
          for (let i = 0; i < 45; i++) paper.push({ x, y: H - 40, vx: dir * R(60, Math.min(520, W)), vy: -R(250, 750), a: R(0, 7), s: R(-8, 8), life: R(2, 3.5), col: pick(['#f43f5e', '#fbbf24', '#8b5cf6', '#10b981', '#38bdf8']), curl: i % 5 === 0 });
        });
        nextPop = t + R(3500, 5500);
      }
      paper = paper.filter((p) => (p.life -= dt) > 0);
      paper.forEach((p) => {
        p.vx *= 0.97; p.vy = Math.min(p.vy * 0.97 + 420 * dt, 130); p.a += p.s * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.min(1, p.life);
        if (p.curl) { c.strokeStyle = p.col; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 0); c.bezierCurveTo(-6, -12, 6, 12, 14, 0); c.stroke(); }
        else { c.fillStyle = p.col; c.fillRect(-4, -3 * Math.cos(p.a * 2), 8, 6 * Math.cos(p.a * 2)); }
        c.restore();
      });

      if (has('champagne')) [[46, 1], [W - 46, -1]].forEach(([x, dir]) => {
        c.save(); c.translate(x, H - 70); c.rotate(dir * 0.5);
        const glass = c.createLinearGradient(-18, 0, 18, 0);
        glass.addColorStop(0, '#0f3d2a'); glass.addColorStop(0.35, '#3f7d55'); glass.addColorStop(1, '#0b2e20');
        c.fillStyle = glass; c.beginPath();
        c.moveTo(-18, 60); c.lineTo(-18, -5); c.quadraticCurveTo(-18, -22, -7, -34); c.lineTo(-6, -62); c.lineTo(6, -62);
        c.lineTo(7, -34); c.quadraticCurveTo(18, -22, 18, -5); c.lineTo(18, 60); c.fill();
        c.fillStyle = '#d4af37'; c.fillRect(-7, -62, 14, 18);
        c.fillStyle = '#f5ecd7'; c.fillRect(-18, 2, 36, 34); face(0, 15, 1.1);
        for (let i = 0; i < 34; i++) {
          const q = (t / 900 + i / 34) % 1, spread = ((i * 37) % 21 - 10) * 4 * q;
          oval(spread, -64 - 150 * q + 120 * q * q, 1.5 + (i % 3), 1.5 + (i % 3), `rgba(234,179,8,${1 - q})`);
        }
        c.restore();
      });

      if (has('santa')) [52, W - 52].forEach((x, i) => {
        const y = H - 30, tilt = Math.sin(t / 600 + i * 2) * 0.08;
        c.save(); c.translate(x, y); c.rotate(tilt);
        oval(0, 4, 30, 27, '#eef6ff'); oval(0, -32, 22, 21, '#f5faff'); face(0, -36, 1.1);
        oval(0, -14, 21, 6, i ? '#15803d' : '#dc2626'); oval(10, -3, 5, 11, i ? '#15803d' : '#dc2626', -0.3);
        oval(0, -53, 17, 5, '#374151'); oval(0, -62, 11, 10, '#374151'); oval(0, -2, 3, 3, '#374151'); oval(0, 10, 3, 3, '#374151');
        c.restore();
      });

      if (has('santa')) {
        const sx = (t * 0.09) % (W + 500) - 250, sy = H * 0.18 + Math.sin(t / 700) * 18;
        c.save(); c.translate(sx, sy); c.scale(W < 600 ? 0.65 : 1, W < 600 ? 0.65 : 1);
        c.lineCap = 'round';
        line(0, -8, 185, -12, '#d4af37', 2);
        [100, 180].forEach((x, n) => {
          const step = Math.sin(t / 130 + n * 2) * 7, bob = Math.abs(Math.sin(t / 130 + n * 2)) * -4;
          c.save(); c.translate(x, bob);
          [[-13, step], [-5, -step], [8, -step], [16, step]].forEach(([lx, k]) => { line(lx, 8, lx + k, 24, '#a0673a', 7); oval(lx + k, 26, 4, 3, '#4a2c17'); });
          oval(-22, -6, 6, 6, '#fff3e0'); oval(0, 2, 23, 16, '#b97a47'); oval(2, 7, 14, 9, '#f3d2a8');
          [-1, 1].forEach((d) => {
            line(20 + d * 8, -36, 20 + d * 15, -52, '#d9a066', 4); line(20 + d * 12, -45, 20 + d * 22, -46, '#d9a066', 3);
            oval(20 + d * 19, -28, 8, 4.5, '#a0673a', d * 0.5);
          });
          oval(20, -23, 18, 17, '#c4864f'); face(20, -26, 1);
          oval(20, -16, 8, 6, '#f3d2a8');
          oval(20, -19, 4, 3.5, n ? '#ef4444' : '#5b3620');
          if (n) oval(20, -19, 10, 10, '#ef444440');
          oval(2, -8, 5, 5, '#facc15');
          c.restore();
        });
        oval(-42, -22, 17, 20, '#7c5a3a');
        [[-60, -34, 22, '#15803d', '#fbbf24'], [-40, -50, 18, '#7c3aed', '#fff'], [-28, -31, 20, '#dc2626', '#fde68a']].forEach(([x, y, z, box, bow]) => {
          c.fillStyle = box; c.fillRect(x, y, z, z);
          line(x + z / 2, y, x + z / 2, y + z, bow, 3); line(x, y + z / 2, x + z, y + z / 2, bow, 3);
          oval(x + z / 2 - 4, y - 2, 4, 2.5, bow, 0.5); oval(x + z / 2 + 4, y - 2, 4, 2.5, bow, -0.5);
        });
        for (let i = 0; i < 16; i++) {
          const q = (t / 1200 + i / 16) % 1;
          oval(-66 - q * 130, 16 + Math.sin(i * 5) * 14, 2.5 * (1 - q), 2.5 * (1 - q), `rgba(234,179,8,${1 - q})`);
        }
        oval(-8, -16, 19, 18, '#dc2626'); oval(-8, -11, 19, 3.5, '#3b2314'); oval(-2, -11, 4, 4, '#facc15');
        oval(-4, -42, 18, 17, '#ffd9bd');
        [[-16, -34], [-9, -28], [0, -26], [9, -29], [14, -35]].forEach(([x, y]) => oval(x, y, 8, 7, '#fdfdfd'));
        face(-3, -44, 1.1); oval(-7, -35, 6, 3.5, '#fdfdfd', 0.3); oval(1, -35, 6, 3.5, '#fdfdfd', -0.3);
        c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(-22, -52); c.quadraticCurveTo(-4, -82, -34, -68); c.quadraticCurveTo(-24, -66, -22, -52); c.moveTo(-22, -53); c.quadraticCurveTo(0, -76, 15, -52); c.fill();
        oval(-34, -67, 6, 6, '#fdfdfd'); oval(-4, -54, 20, 5, '#fdfdfd', -0.05);
        const wave = Math.sin(t / 180) * 5; line(6, -20, 20, -32 + wave, '#dc2626', 7); oval(22, -34 + wave, 5, 5, '#15803d');
        c.fillStyle = '#a91b1b'; c.beginPath(); c.moveTo(-62, -22); c.quadraticCurveTo(-52, 18, -8, 14); c.quadraticCurveTo(28, 12, 30, -14); c.lineTo(6, -6); c.lineTo(-38, -6); c.fill();
        c.strokeStyle = '#d4af37'; c.lineWidth = 3; c.beginPath(); c.moveTo(-62, 22); c.lineTo(20, 24); c.quadraticCurveTo(44, 22, 36, 4); c.stroke();
        line(-40, 12, -44, 23, '#d4af37', 2); line(5, 13, 8, 23, '#d4af37', 2);
        c.restore();
      }

      if (has('border')) {
        const branch = (x, y, a) => {
          c.save(); c.translate(x, y); c.rotate(a); line(0, 0, 34, 0, '#6b4226', 2);
          for (let i = 2; i < 34; i += 3) { const n = 13 - i / 4; line(i, 0, i + 8, -n, '#166534', 1.8); line(i, 0, i + 8, n, '#15803d', 1.8); }
          c.restore();
        };
        const bulbs = ['#ef4444', '#facc15', '#38bdf8', '#a855f7'];
        for (let x = 0, i = 0; x <= W; x += 28, i++) {
          const y = 6 + Math.sin(i * 0.8) * 5;
          branch(x, y, 0.35); branch(x + 30, y, Math.PI - 0.35);
          const on = (Math.floor(t / 500) + i) % 3 > 0;
          if (on) oval(x + 14, y + 15, 10, 10, bulbs[i % 4] + '40');
          oval(x + 14, y + 15, 3.5, 5.5, on ? bulbs[i % 4] : '#9ca3af');
          if (i % 5 === 2) {
            line(x, y, x, y + 30, '#b08d57', 1); oval(x, y + 40, 11, 11, i % 2 ? '#b91c1c' : '#d4a017');
            oval(x - 4, y + 36, 3, 4, '#ffffff99', 0.6);
          }
        }
        for (let y = 40, i = 0; y < H; y += 30, i++) {
          branch(0, y, 0.9); branch(W, y, Math.PI - 0.9);
          if (i % 5 === 3) [6, W - 6].forEach((x) => { oval(x, y, 4, 4, '#dc2626'); oval(x + 3, y + 6, 4, 4, '#b91c1c'); });
        }
      }

      if (has('toran')) {
        const span = W / Math.max(2, Math.round(W / 220));
        for (let x = 0; x < W; x += 16) {
          const y = 8 + Math.sin(Math.PI * ((x % span) / span)) * 26;
          oval(x + 8, y + 16, 5, 13, '#3f7d3a', Math.sin(t / 900 + x) * 0.15);
          oval(x, y, 9, 9, x % 32 ? '#ff8c00' : '#ffc300');
          oval(x, y, 4, 4, x % 32 ? '#e8590c' : '#f59f00');
        }
      }
      if (has('lanterns')) [0.07, 0.2, 0.8, 0.93].forEach((pos, i) => {
        const swing = Math.sin(t / 1100 + i * 2) * 0.09, len = i % 3 ? 70 : 115, col = ['#c026d3', '#ea580c', '#0d9488', '#be123c'][i];
        c.save(); c.translate(W * pos, 0); c.rotate(swing);
        line(0, 0, 0, len, '#b08d57', 1.5);
        const g = c.createRadialGradient(0, len + 20, 0, 0, len + 20, 48);
        g.addColorStop(0, 'rgba(255,190,60,.4)'); g.addColorStop(1, 'rgba(255,190,60,0)'); oval(0, len + 20, 48, 48, g);
        oval(0, len + 20, 17, 21, col); oval(0, len + 20, 8, 19, '#fbbf2499');
        c.fillStyle = '#d4af37'; c.fillRect(-10, len - 3, 20, 5); c.fillRect(-10, len + 39, 20, 5);
        [-7, 0, 7].forEach((x) => line(x, len + 44, x + swing * 60, len + 68, col, 2));
        c.restore();
      });
      if (has('rangoli')) [0, W].forEach((x) => {
        c.save(); c.translate(x, H); c.globalAlpha = 0.85;
        [['#be185d', 96, 10], ['#f59e0b', 72, 8], ['#0d9488', 50, 6], ['#7c3aed', 30, 4]].forEach(([col, r, n]) => {
          for (let i = 0; i < n * 4; i++) { const a = i * Math.PI / (n * 2); oval(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r * 0.26, r * 0.1, col, a); }
        });
        oval(0, 0, 14, 14, '#fbbf24'); c.restore();
      });

      if (has('diyas')) {
        const n = Math.max(3, W / 130 | 0);
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) * W / n, y = H - 18, f = 1 + Math.sin(t / 90 + i * 7) * 0.08 + R(-0.05, 0.05);
          const g = c.createRadialGradient(x, y - 22, 0, x, y - 22, 40 * f);
          g.addColorStop(0, 'rgba(255,170,40,.45)'); g.addColorStop(1, 'rgba(255,170,40,0)');
          oval(x, y - 22, 40, 40, g);
          oval(x, y - 19, 5, 13 * f, '#ff8c1a'); oval(x, y - 15, 2.5, 6 * f, '#fff3b0');
          c.fillStyle = '#a8512a'; c.beginPath(); c.ellipse(x, y - 6, 20, 14, 0, 0, Math.PI); c.fill();
          oval(x, y - 6, 20, 4, '#7c3618'); face(x, y + 1, 0.8);
        }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame((t) => { last = t; frame(t); });
  }
  return { start, stop };
})();
