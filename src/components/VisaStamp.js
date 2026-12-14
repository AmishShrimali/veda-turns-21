import { audio } from '../utils/audio.js';
import { confetti } from '../utils/confetti.js';

export function createVisaStamp({ config, isStamped = false, onStamped }) {
  const passport = document.createElement('div');
  passport.className = isStamped ? 'visa-passport is-approved' : 'visa-passport visa-gate-card';

  const renderApprovedStamp = () => `
    <div class="visa-ink-stamp">
      <div class="visa-ink-stamp__top">${config.stampTop}</div>
      <div class="visa-ink-stamp__main">${config.stampMain}</div>
      <div class="visa-ink-stamp__bottom">${config.stampBottom}</div>
    </div>
  `;

  if (isStamped) {
    passport.innerHTML = `
      <div class="visa-passport__header">${config.embassyTitle}</div>
      <div class="visa-stamp-pad is-stamped">
        ${renderApprovedStamp()}
      </div>
    `;
    return passport;
  }

  passport.innerHTML = `
    <div class="visa-passport__header">${config.embassyTitle}</div>
    <div class="visa-gate__headline" id="visa-gate-headline">${config.headline}</div>
    <p class="visa-passport__notice">${config.subtitle}</p>
    <div class="visa-stamp-pad" id="visa-stamp-pad">
      <span class="visa-stamp-pad__hint">🛂 CLEARANCE REQUIRED TO ENTER PARIS</span>
    </div>
    <button type="button" class="btn-tactile btn-tactile--vermilion visa-apply-btn" id="apply-visa-btn">
      <span class="visa-apply-btn__line">${config.buttonPrefix}<del class="visa-strike">${config.strikethroughCity}</del>${config.buttonSuffix}</span>
    </button>
  `;

  const applyBtn = passport.querySelector('#apply-visa-btn');
  const pad = passport.querySelector('#visa-stamp-pad');
  let stamped = false;

  applyBtn.addEventListener('click', () => {
    if (stamped) return;
    stamped = true;
    applyBtn.disabled = true;
    applyBtn.textContent = 'Processing Clearance... ✓';

    audio.unlock();
    audio.playStampThud();
    audio.vibrate([45, 25, 65]);

    passport.classList.add('is-shaking');
    pad.innerHTML = renderApprovedStamp();

    const rect = pad.getBoundingClientRect();
    confetti.burst({
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      count: 55,
      spread: 10
    });

    window.setTimeout(() => {
      passport.classList.remove('is-shaking');
      if (onStamped) onStamped();
    }, 680);
  });

  return passport;
}
