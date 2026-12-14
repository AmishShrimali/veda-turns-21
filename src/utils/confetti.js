/**
 * Lightweight 60fps Canvas confetti celebration engine.
 */
const PALETTE = ['#E04F33', '#F4B400', '#0D8A7E', '#3E6B48', '#F6C7B6', '#1F1A17'];

class ConfettiEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.rafId = null;
    this.width = 0;
    this.height = 0;
  }

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  burst({
    originX = window.innerWidth / 2,
    originY = window.innerHeight * 0.42,
    count = 65,
    spread = 9
  } = {}) {
    if (!this.canvas) return;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
      const speed = spread * (0.45 + Math.random() * 0.95);
      this.particles.push({
        x: originX + (Math.random() - 0.5) * 24,
        y: originY + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 2.5,
        vy: Math.sin(angle) * speed - Math.random() * 2.5,
        size: 6 + Math.random() * 7,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        color: PALETTE[i % PALETTE.length],
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.1 + Math.random() * 0.14,
        alpha: 1,
        gravity: 0.24 + Math.random() * 0.12
      });
    }

    if (!this.rafId) {
      this.loop();
    }
  }

  shower() {
    const cx = window.innerWidth / 2;
    this.burst({ originX: cx, originY: window.innerHeight * 0.45, count: 90, spread: 12 });
    window.setTimeout(() => {
      this.burst({ originX: cx - 75, originY: window.innerHeight * 0.28, count: 45, spread: 10 });
      this.burst({ originX: cx + 75, originY: window.innerHeight * 0.28, count: 45, spread: 10 });
    }, 240);
  }

  loop() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= 0.985;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed;
      p.wobble += p.wobbleSpeed;

      if (p.y > this.height + 30) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.y > this.height * 0.8) {
        p.alpha = Math.max(0, 1 - (p.y - this.height * 0.8) / (this.height * 0.22));
      }

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rot);
      this.ctx.scale(1, Math.cos(p.wobble));
      this.ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        this.ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      this.rafId = window.requestAnimationFrame(() => this.loop());
    } else {
      this.rafId = null;
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }
}

export const confetti = new ConfettiEngine();
