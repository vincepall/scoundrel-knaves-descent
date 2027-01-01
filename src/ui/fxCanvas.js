// Living Ambient Backdrop + Balatro-Style Combat Particle FX Canvas

const BG_PARTICLE_STYLES = {
  'torchlit-vault': { colors: ['#ff9d3b', '#ff5a1f', '#ffd27d'], count: 34, rise: -0.45, sway: 0.4, glow: true },
  'velvet-tavern': { colors: ['#f5c76b', '#d99a38', '#ffe7a8'], count: 26, rise: -0.18, sway: 0.25, glow: true },
  'moonlit-courtyard': { colors: ['#b8d8ff', '#7aa7e0', '#e3f0ff'], count: 30, rise: -0.15, sway: 0.55, glow: true },
  'sunken-abyss': { colors: ['#45e6dd', '#1ca8b8', '#9cf7f2'], count: 36, rise: -0.35, sway: 0.6, glow: true },
  'molten-forge': { colors: ['#ff6a1a', '#ffaa2b', '#ff3b1f'], count: 48, rise: -0.85, sway: 0.5, glow: true },
  'astral-void': { colors: ['#b99cff', '#70b7ff', '#ffe28a'], count: 44, rise: -0.08, sway: 0.2, glow: true },
  'sunscorched-sands': { colors: ['#f2c265', '#d99a38', '#ffe6a8'], count: 32, rise: -0.22, sway: 0.55, glow: true },
  'bloodmoon-cathedral': { colors: ['#e84a68', '#ff8599', '#a61c38'], count: 34, rise: -0.3, sway: 0.35, glow: true },
  'frozen-cavern': { colors: ['#9be2ff', '#5cb8ff', '#e3f7ff'], count: 34, rise: 0.16, sway: 0.65, glow: true },
  'emerald-overgrowth': { colors: ['#5fd188', '#a8f0c0', '#38a169'], count: 32, rise: -0.18, sway: 0.5, glow: true },
};

export class ScroundrelFX {
  constructor(bgCanvas, fxCanvas) {
    this.bgCanvas = bgCanvas;
    this.fxCanvas = fxCanvas;
    this.bgCtx = bgCanvas?.getContext('2d') || null;
    this.fxCtx = fxCanvas?.getContext('2d') || null;
    this.theme = 'torchlit-vault';
    this.ambient = [];
    this.bursts = [];
    this.slashes = [];
    this.width = 412;
    this.height = 915;
    this.rafId = null;
    this.ambientTimer = null;
    this.glowSprite = null;
    this.glowSpriteTheme = null;
    this.time = 0;
    this.lastFrameTs = 0;
    this.lastAmbientTs = 0;
    this.fxDirty = false;
    this.paused = false;
    this.overlayPaused = false;
    this.batterySaver = false;
    this.reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

    if (this.bgCtx && this.fxCtx) {
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.pause();
        else this.resume();
      });
      this.seedAmbient();
      if (!document.hidden) this.start();
    }
  }

  resize() {
    const baseDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const bgDpr = 1; // Soft ambient embers need minimal fill-rate (2.25x cheaper on mobile GPUs)
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    for (const [c, dpr] of [
      [this.bgCanvas, bgDpr],
      [this.fxCanvas, baseDpr],
    ]) {
      if (!c) continue;
      c.width = Math.floor(this.width * dpr);
      c.height = Math.floor(this.height * dpr);
      c.style.width = `${this.width}px`;
      c.style.height = `${this.height}px`;
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  setTheme(bgId) {
    this.theme = BG_PARTICLE_STYLES[bgId] ? bgId : 'torchlit-vault';
    this.glowSpriteTheme = null;
    this.seedAmbient();
  }

  getGlowSprite() {
    if (this.glowSprite && this.glowSpriteTheme === this.theme) return this.glowSprite;
    const cfg = BG_PARTICLE_STYLES[this.theme] || BG_PARTICLE_STYLES['torchlit-vault'];
    const size = 128;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    if (octx) {
      const half = size / 2;
      const grad = octx.createRadialGradient(half, half, 4, half, half, half);
      grad.addColorStop(0, `${cfg.colors[0]}1c`);
      grad.addColorStop(0.55, `${cfg.colors[1]}0a`);
      grad.addColorStop(1, 'transparent');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
    }
    this.glowSprite = off;
    this.glowSpriteTheme = this.theme;
    return off;
  }

  seedAmbient() {
    const cfg = BG_PARTICLE_STYLES[this.theme] || BG_PARTICLE_STYLES['torchlit-vault'];
    this.ambient = Array.from({ length: cfg.count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: cfg.rise * (0.5 + Math.random() * 1.1),
      phase: Math.random() * Math.PI * 2,
      alpha: 0.2 + Math.random() * 0.6,
      color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
    }));
  }

  spawnBurst(x, y, kind = 'slash') {
    const palettes = {
      slash: ['#ffd56b', '#ff8c38', '#fff4d2', '#ff3b5c'],
      hit: ['#ff3b5c', '#ff6e40', '#ffd166'],
      weapon: ['#ffd86b', '#fff1b8', '#e5a43b'],
      potion: ['#ff4d6d', '#ff8fa3', '#fff0f3', '#6ee7b7'],
      boss: ['#ffd86b', '#ff4769', '#b88aff', '#ffffff'],
      flee: ['#94b8e8', '#e2eeff', '#cbd5e1'],
    };
    const colors = palettes[kind] || palettes.slash;
    const count = kind === 'boss' ? 38 : 22;

    // Cap max active particles so rapid tapping never balloons memory
    if (this.bursts.length > 96) {
      this.bursts.splice(0, this.bursts.length - 96);
    }
    this.fxDirty = true;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.8 + Math.random() * (kind === 'boss' ? 7 : 5.2);
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: 2 + Math.random() * 3.5,
        life: 1,
        decay: 0.025 + Math.random() * 0.02,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    if (kind === 'slash' || kind === 'boss') {
      this.slashes.push({
        x,
        y,
        angle: -0.65 + (Math.random() - 0.5) * 0.4,
        life: 1,
        color: kind === 'boss' ? '#ffd86b' : '#fff0c2',
      });
    }
    // Wake the rAF loop immediately for crisp 60fps combat bursts
    if (!this.paused && !this.overlayPaused) {
      if (this.ambientTimer !== null) {
        clearTimeout(this.ambientTimer);
        this.ambientTimer = null;
      }
      if (this.rafId === null) this.start();
    }
  }

  stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.ambientTimer !== null) {
      clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  setBatterySaver(enabled) {
    this.batterySaver = Boolean(enabled);
    if (this.batterySaver && this.bgCtx) {
      this.bgCtx.clearRect(0, 0, this.width, this.height);
    } else if (!this.batterySaver && !this.paused && !this.overlayPaused && this.rafId === null && this.ambientTimer === null) {
      this.start();
    }
  }

  setOverlayPaused(isOverlayOpen) {
    const next = Boolean(isOverlayOpen);
    if (this.overlayPaused === next) return;
    this.overlayPaused = next;
    if (next) {
      this.stopLoop();
    } else if (!this.paused && !document.hidden) {
      this.lastFrameTs = 0;
      this.lastAmbientTs = 0;
      this.start();
    }
  }

  pause() {
    this.paused = true;
    this.stopLoop();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.lastFrameTs = 0;
    this.lastAmbientTs = 0;
    if (!this.overlayPaused) this.start();
  }

  start() {
    if (this.rafId !== null || this.ambientTimer !== null || this.paused || this.overlayPaused) return;
    const loop = (ts) => {
      this.rafId = null;
      if (this.paused || this.overlayPaused || document.hidden) {
        return;
      }
      const dt = this.lastFrameTs ? Math.min(0.05, (ts - this.lastFrameTs) / 1000) : 0.016;
      this.lastFrameTs = ts;

      const allowAmbient = !this.reducedMotion && !this.batterySaver;
      // Ambient embers run at ~18 FPS (55ms) with true timer sleep between frames so 120Hz phones aren't woken 120x/sec
      if (allowAmbient && (!this.lastAmbientTs || ts - this.lastAmbientTs >= 55)) {
        this.time += Math.min(0.08, (ts - (this.lastAmbientTs || ts)) / 1000) || 0.055;
        this.lastAmbientTs = ts;
        this.drawAmbient();
      }

      // Combat FX canvas only renders/clears when bursts or slashes are actually active
      const hasCombatFx = this.bursts.length > 0 || this.slashes.length > 0;
      if (hasCombatFx) {
        this.fxDirty = true;
        this.drawBursts(dt);
        this.rafId = requestAnimationFrame(loop);
        return;
      } else if (this.fxDirty && this.fxCtx) {
        this.fxCtx.clearRect(0, 0, this.width, this.height);
        this.fxDirty = false;
      }

      // If ambient is off (Battery Saver / Reduced Motion) and no bursts are active, stop waking completely!
      if (!allowAmbient) return;

      // Sleep 55ms before scheduling the next single rAF paint so mobile CPU/GPU actually idles
      this.ambientTimer = setTimeout(() => {
        this.ambientTimer = null;
        if (!this.paused && !this.overlayPaused && !document.hidden) {
          this.rafId = requestAnimationFrame(loop);
        }
      }, 55);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  drawAmbient() {
    const ctx = this.bgCtx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    // Pre-rendered subtle undulating atmospheric aurora glow (zero per-frame gradient allocation)
    const pulseX = this.width * (0.5 + Math.sin(this.time * 0.45) * 0.14);
    const pulseY = this.height * (0.32 + Math.cos(this.time * 0.35) * 0.08);
    const cfg = BG_PARTICLE_STYLES[this.theme] || BG_PARTICLE_STYLES['torchlit-vault'];
    const radius = Math.max(this.width, 360) * 0.72;
    const sprite = this.getGlowSprite();
    if (sprite) {
      ctx.drawImage(sprite, pulseX - radius, pulseY - radius, radius * 2, radius * 2);
    }

    for (const p of this.ambient) {
      p.x += p.vx + Math.sin(this.time * 1.4 + p.phase) * cfg.sway * 0.35;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = this.height + 10;
        p.x = Math.random() * this.width;
      }
      if (p.x < -10) p.x = this.width + 10;
      if (p.x > this.width + 10) p.x = -10;

      const flicker = 0.65 + Math.sin(this.time * 3.2 + p.phase) * 0.35;
      ctx.globalAlpha = p.alpha * flicker;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawBursts() {
    const ctx = this.fxCtx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    // Slash arcs
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.life -= 0.075;
      if (s.life <= 0) {
        this.slashes.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = s.life;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4 * s.life;
      ctx.shadowColor = '#ffaa33';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(-64, 0);
      ctx.quadraticCurveTo(0, -16 * s.life, 64, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Sparks / particles
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.14; // gravity
      b.vx *= 0.97;
      b.life -= b.decay;
      if (b.life <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function spawnFloatingCallout(x, y, text, tone = 'dmg') {
  const el = document.createElement('div');
  el.className = `floating-callout tone-${tone}`;
  el.textContent = text;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 400;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const safeX = Math.max(96, Math.min(vw - 96, Number(x) || vw / 2));
  const safeY = Math.max(84, Math.min(vh - 96, Number(y) || vh / 2));
  el.style.left = `${safeX}px`;
  el.style.top = `${safeY}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1450);
}
