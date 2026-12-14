import { vedaContent } from '../data/vedaContent.js';
import { audio } from '../utils/audio.js';
import { confetti } from '../utils/confetti.js';

export function createEnvelopeScene({ onOpenComplete }) {
  const { recipient } = vedaContent;
  const root = document.createElement('section');
  root.className = 'envelope-scene scene-enter';
  root.setAttribute('aria-label', 'Birthday airmail envelope');

  root.innerHTML = `
    <div class="doodle-bg-floaters" aria-hidden="true">
      <svg class="doodle-star" style="top:11%;left:12%;" width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="#F4B400" stroke="#1F1A17" stroke-width="1.8"/>
      </svg>
      <svg class="doodle-star" style="top:22%;right:14%;animation-delay:0.8s;" width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="#0D8A7E" stroke="#1F1A17" stroke-width="1.8"/>
      </svg>
      <svg class="doodle-star" style="bottom:20%;left:10%;animation-delay:1.5s;" width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="7" fill="#F6C7B6" stroke="#1F1A17" stroke-width="1.8"/>
      </svg>
      <svg class="doodle-plane" width="38" height="28" viewBox="0 0 38 28" fill="none">
        <path d="M2 15L35 3L21 25L16 17L2 15Z" fill="#FFFDF8" stroke="#1F1A17" stroke-width="2" stroke-linejoin="round"/>
        <path d="M16 17L35 3" stroke="#E04F33" stroke-width="1.8"/>
      </svg>
    </div>

    <header class="envelope-header">
      <span class="board-pill">✈ SPECIAL DELIVERY · ${recipient.birthdayLabel}</span>
      <h1 class="envelope-header__title">Happy 21st, Veda!</h1>
    </header>

    <div class="envelope-stage" id="envelope-stage">
      <div class="envelope-card-wrap">
        <div class="invite-pop-card" aria-hidden="true">
          <span class="invite-pop-card__eyebrow">FIRST STOP: QUICK PUZZLE</span>
          <div class="invite-pop-card__headline">IT’S YOUR 21ST!</div>
          <div class="invite-pop-card__sub">Solve the mini crossword for cake, Vedamma 🧩</div>
        </div>

        <div class="envelope-body" id="envelope-body">
          <div class="envelope-body__inner">
            <div class="envelope-airmail-tag">${recipient.envelopeFrom}</div>

            <div class="envelope-stamp">
              <span class="envelope-stamp__num">21</span>
              <span class="envelope-stamp__txt">DEC 15</span>
            </div>

            <div class="envelope-flap" aria-hidden="true">
              <svg viewBox="0 0 320 140" preserveAspectRatio="none">
                <polygon points="0,0 320,0 160,132" fill="#F7ECD7" stroke="#1F1A17" stroke-width="4" stroke-linejoin="round"/>
                <polyline points="24,12 160,118 296,12" fill="none" stroke="rgba(31,26,23,0.16)" stroke-width="2" stroke-dasharray="6 5"/>
              </svg>
            </div>

            <div class="envelope-address">
              <div class="envelope-address__label">SPECIAL DELIVERY TO:</div>
              <div class="envelope-address__name">${recipient.envelopeTo}</div>
              <div class="envelope-address__aka">${recipient.envelopeSubtitle}</div>
            </div>
          </div>
        </div>

        <button type="button" class="wax-seal-btn" id="wax-seal-btn" aria-label="Tap or swipe up to open birthday envelope">
          <span class="wax-seal-btn__ring">
            <span class="wax-seal-btn__num">21</span>
            <span class="wax-seal-btn__tap">OPEN</span>
          </span>
        </button>
      </div>
    </div>

    <div class="envelope-cue">
      <div class="swipe-up-hint">
        <span class="swipe-up-hint__arrow">↑</span>
        <span>Swipe up or tap the wax seal to open</span>
      </div>
      <button type="button" class="btn-tactile btn-tactile--vermilion" id="open-envelope-cta">
        Break the Wax Seal ✉
      </button>
    </div>
  `;

  const stage = root.querySelector('#envelope-stage');
  const envelopeBody = root.querySelector('#envelope-body');
  const sealBtn = root.querySelector('#wax-seal-btn');
  const ctaBtn = root.querySelector('#open-envelope-cta');

  let opened = false;
  let startY = null;
  let hasDragged = false;

  const triggerOpen = () => {
    if (opened) return;
    opened = true;

    audio.unlock();
    audio.playEnvelopeOpen();
    audio.vibrate([25, 30, 45]);

    envelopeBody.style.transform = '';
    stage.classList.add('is-opening');

    const rect = sealBtn.getBoundingClientRect();
    confetti.burst({
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      count: 68,
      spread: 10
    });

    window.setTimeout(() => {
      onOpenComplete();
    }, 1250);
  };

  sealBtn.addEventListener('click', triggerOpen);
  ctaBtn.addEventListener('click', triggerOpen);

  stage.addEventListener('pointerdown', (e) => {
    if (opened) return;
    startY = e.clientY;
    hasDragged = false;
  });

  stage.addEventListener('pointermove', (e) => {
    if (opened || startY === null) return;
    const dy = e.clientY - startY;
    if (Math.abs(dy) > 8) {
      hasDragged = true;
    }
    if (dy < 0) {
      const clamped = Math.max(dy, -70);
      envelopeBody.style.transform = `translateY(${clamped * 0.28}px) scale(${1 + Math.abs(clamped) * 0.0008})`;
      if (dy <= -38) {
        triggerOpen();
      }
    }
  });

  const endPointer = () => {
    if (opened) return;
    if (!hasDragged && startY !== null) {
      triggerOpen();
    }
    startY = null;
    envelopeBody.style.transform = '';
  };

  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', () => {
    startY = null;
    envelopeBody.style.transform = '';
  });

  return root;
}
