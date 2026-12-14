import { audio } from '../utils/audio.js';
import { confetti } from '../utils/confetti.js';

export function createScratchCard({ config, isAlreadyRevealed = false, onReveal }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'scratch-box';

  const stageAspectClass = config.aspect === 'landscape' ? 'scratch-stage--landscape' : '';
  const noteMarkup = config.revealNote
    ? `<div class="scratch-reveal-note" id="scratch-reveal-note" ${isAlreadyRevealed ? '' : 'hidden'}>${config.revealNote}</div>`
    : '';

  wrapper.innerHTML = `
    <p class="section-kicker">${config.prompt}</p>
    <div class="scratch-stage ${stageAspectClass}">
      <img src="${config.revealImage}" alt="${config.revealBadge}" />
      <canvas class="scratch-canvas ${isAlreadyRevealed ? 'is-cleared' : ''}"></canvas>
    </div>
    <div class="scratch-meta">
      <span class="board-pill" id="scratch-status-pill">
        ${isAlreadyRevealed ? `✓ ${config.revealBadge}` : '🪙 SCRATCH WITH FINGER'}
      </span>
      <button type="button" class="scratch-quick-btn" id="scratch-quick-btn">
        ${isAlreadyRevealed ? 'Revealed ✓' : 'Quick Reveal ✨'}
      </button>
    </div>
    ${noteMarkup}
  `;

  const stage = wrapper.querySelector('.scratch-stage');
  const canvas = wrapper.querySelector('.scratch-canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const statusPill = wrapper.querySelector('#scratch-status-pill');
  const quickBtn = wrapper.querySelector('#scratch-quick-btn');
  const noteEl = wrapper.querySelector('#scratch-reveal-note');

  let revealed = isAlreadyRevealed;
  let drawing = false;
  let lastPt = null;
  let strokeCount = 0;

  const paintFoil = () => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    canvas.width = Math.floor(rect.width);
    canvas.height = Math.floor(rect.height);

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#E9B949');
    grad.addColorStop(0.5, '#F9DC86');
    grad.addColorStop(1, '#CE952C');

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Tactile diagonal foil stripes + prompt pattern
    ctx.strokeStyle = 'rgba(31, 26, 23, 0.14)';
    ctx.lineWidth = 2;
    for (let x = -canvas.height; x < canvas.width + canvas.height; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + canvas.height, canvas.height);
      ctx.stroke();
    }

    ctx.fillStyle = '#1F1A17';
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH FOIL TO REVEAL', canvas.width / 2, canvas.height / 2 - 6);
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✨ Edition 21 Souvenir Print ✨', canvas.width / 2, canvas.height / 2 + 20);
  };

  if (!isAlreadyRevealed) {
    window.requestAnimationFrame(paintFoil);
  }

  const completeReveal = () => {
    if (revealed) return;
    revealed = true;
    drawing = false;
    canvas.classList.add('is-cleared');
    statusPill.textContent = `✓ ${config.revealBadge}`;
    quickBtn.textContent = 'Revealed ✓';
    if (noteEl) noteEl.hidden = false;

    audio.playScratchReveal();
    audio.vibrate([20, 20, 35]);

    const r = stage.getBoundingClientRect();
    confetti.burst({
      originX: r.left + r.width / 2,
      originY: r.top + r.height / 2,
      count: 42,
      spread: 8
    });

    if (onReveal) onReveal();
  };

  const scratchAt = (pt) => {
    if (revealed) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 38;

    ctx.beginPath();
    if (lastPt) {
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(pt.x, pt.y);
    } else {
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    }
    ctx.stroke();
    lastPt = pt;

    strokeCount += 1;
    if (strokeCount % 12 === 0) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 32;
      let sampled = 0;
      for (let i = 3; i < pixels.length; i += 4 * step) {
        sampled += 1;
        if (pixels[i] < 60) cleared += 1;
      }
      if (sampled > 0 && cleared / sampled >= 0.44) {
        completeReveal();
      }
    }
  };

  const getLocalPt = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (revealed) return;
    audio.unlock();
    drawing = true;
    lastPt = null;
    canvas.setPointerCapture?.(e.pointerId);
    scratchAt(getLocalPt(e));
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || revealed) return;
    scratchAt(getLocalPt(e));
  });

  const endScratch = () => {
    drawing = false;
    lastPt = null;
  };
  canvas.addEventListener('pointerup', endScratch);
  canvas.addEventListener('pointercancel', endScratch);

  quickBtn.addEventListener('click', completeReveal);

  return wrapper;
}
