/**
 * Bora & Seine — Festival Ambient & Wish Animation Engine
 * Standalone module: drops into index.html via <script src="festival-fx.js"></script>
 * Uses #festival-ambient-layer and #festival-wish-modal without modifying other files.
 */

(function () {
  const FESTIVAL_PRESETS = {
    diwali: {
      name: 'Diwali',
      tag: 'Festival of Lights',
      emoji: '🪔',
      title: 'Happy Diwali, Ria! ✨',
      message: 'May your home and sanctuary glow with warmth, peace, and endless sparkles.',
      particles: ['🪔', '✨', '🌟', '💛', '🎆'],
      mode: 'float',
      corners: ['🪔', '🪔'],
      count: 24,
    },
    christmas: {
      name: 'Christmas',
      tag: 'Winter Celebration',
      emoji: '🎄',
      title: 'Merry Christmas, Ria! 🎅',
      message: 'Wishing you cozy mugs, gentle snowfalls, and joyful evenings.',
      particles: ['❄️', '🎄', '✨', '🎁', '⭐'],
      mode: 'fall',
      corners: ['🎄', '🎅'],
      count: 26,
    },
    sankranti: {
      name: 'Sankranti',
      tag: 'Harvest Festival',
      emoji: '🪁',
      title: 'Happy Sankranti, Ria! ☀️',
      message: 'May your days soar as high as vibrant kites in a clear winter sky.',
      particles: ['🪁', '☀️', '🌾', '✨', '🌸'],
      mode: 'float',
      corners: ['🪁', '🌾'],
      count: 22,
    },
    ramnavami: {
      name: 'Ram Navami',
      tag: 'Auspicious Day',
      emoji: '🏹',
      title: 'Happy Ram Navami, Ria! 🙏',
      message: 'Wishing you strength, serenity, and grace in every step ahead.',
      particles: ['🌸', '🌼', '✨', '🙏', '🧡'],
      mode: 'fall',
      corners: ['🌸', '🪔'],
      count: 22,
    },
    newyear: {
      name: 'New Year',
      tag: 'Celebration',
      emoji: '🎉',
      title: 'Happy New Year, Ria! 🥂',
      message: 'Wishing you a calm, joyful, and sparkling year ahead.',
      particles: ['🎉', '✨', '🥂', '💜', '⭐'],
      mode: 'fall',
      corners: ['🎉', '✨'],
      count: 28,
    },
  };

  let activeTimer = null;

  function ensureLayer() {
    let layer = document.getElementById('festival-ambient-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'festival-ambient-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    return layer;
  }

  function clearFestivalFX() {
    const layer = document.getElementById('festival-ambient-layer');
    if (layer) layer.innerHTML = '';
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
  }

  function playFestivalFX(key, options = {}) {
    const preset = FESTIVAL_PRESETS[String(key || '').toLowerCase()];
    if (!preset) return;

    const layer = ensureLayer();
    layer.innerHTML = '';

    const count = Number(options.count) || preset.count || 24;
    const isFloat = preset.mode === 'float';

    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'fest-particle';
      el.textContent = preset.particles[i % preset.particles.length];

      const left = (Math.random() * 96 + 2).toFixed(1);
      const size = (Math.random() * 1.1 + 0.95).toFixed(2);
      const duration = (Math.random() * 6 + 6).toFixed(2);
      const delay = (Math.random() * 5).toFixed(2);

      el.style.left = `${left}vw`;
      el.style.fontSize = `${size}rem`;
      el.style.animationName = isFloat ? 'festFloatUp' : 'festFall';
      el.style.animationDuration = `${duration}s`;
      el.style.animationDelay = `${delay}s`;
      if (isFloat) {
        el.style.top = 'auto';
        el.style.bottom = '-40px';
      }
      layer.appendChild(el);
    }

    if (Array.isArray(preset.corners) && preset.corners.length === 2) {
      const leftCorner = document.createElement('span');
      leftCorner.className = 'fest-corner-deco fest-corner-left';
      leftCorner.textContent = preset.corners[0];

      const rightCorner = document.createElement('span');
      rightCorner.className = 'fest-corner-deco fest-corner-right';
      rightCorner.textContent = preset.corners[1];

      layer.appendChild(leftCorner);
      layer.appendChild(rightCorner);
    }

    if (options.showModal) {
      openFestivalWish(preset);
    }

    if (options.durationMs && Number(options.durationMs) > 0) {
      activeTimer = setTimeout(clearFestivalFX, Number(options.durationMs));
    }
  }

  function openFestivalWish(preset) {
    const modal = document.getElementById('festival-wish-modal');
    if (!modal || !preset) return;
    const emojiEl = document.getElementById('fest-wish-emoji');
    const tagEl = document.getElementById('fest-wish-tag');
    const titleEl = document.getElementById('fest-wish-title');
    const msgEl = document.getElementById('fest-wish-message');
    if (emojiEl) emojiEl.textContent = preset.emoji;
    if (tagEl) tagEl.textContent = preset.tag;
    if (titleEl) titleEl.textContent = preset.title;
    if (msgEl) msgEl.textContent = preset.message;
    modal.classList.add('is-open');
  }

  // Expose globally for easy console or button triggering
  window.FestivalFX = {
    presets: FESTIVAL_PRESETS,
    play: playFestivalFX,
    clear: clearFestivalFX,
    openWish: (key) => openFestivalWish(FESTIVAL_PRESETS[String(key || '').toLowerCase()]),
  };
})();
