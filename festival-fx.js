// Canvas festival effects
window.FestivalFX = (() => {
  let raf = 0, canvas = null;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.random() * a.length | 0];
  const SCENES = {
    newyear: ['fireworks'], diwali: ['fireworks', 'diyas'], christmas: ['snow'], holi: ['powder'],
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
    let W, H, last = 0, next = 0, sparks = [], puffs = [];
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
      c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, 7); c.fill();
    };
    const line = (x1, y1, x2, y2, col, w) => {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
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
          for (let i = 0; i < 90; i++) {
            const a = R(0, 7), v = Math.sqrt(Math.random()) * 190;
            sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, life: R(0.7, 1) });
          }
          next = t + R(700, 1800);
        }
      }
      sparks = sparks.filter((p) => (p.life -= dt * 0.55) > 0);
      sparks.forEach((p) => {
        p.vx *= 0.975; p.vy = p.vy * 0.975 + 75 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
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
        oval(p.x, p.y, r, r * 1.25, p.col); oval(p.x - r * 0.35, p.y - r * 0.45, r * 0.18, r * 0.3, '#ffffff88', 0.5);
      });
      kites.forEach((p, i) => {
        p.a += p.s * dt;
        const x = (i + 0.5) * W / 5 + Math.sin(p.a) * 40, y = H * 0.12 + (i % 3) * 60 + Math.cos(p.a * 1.3) * 22;
        c.save(); c.translate(x, y); c.rotate(Math.sin(p.a) * 0.3);
        c.fillStyle = p.col; c.beginPath(); c.moveTo(0, -24); c.lineTo(19, 0); c.lineTo(0, 24); c.lineTo(-19, 0); c.fill();
        line(0, -24, 0, 24, '#ffffff99', 1); line(-19, 0, 19, 0, '#ffffff99', 1);
        line(0, 24, Math.sin(p.a * 4) * 12, 70, p.col, 1.5); c.restore();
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
          oval(x, y - 6, 20, 4, '#7c3618');
        }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame((t) => { last = t; frame(t); });
  }
  return { start, stop };
})();
