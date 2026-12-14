import { vedaContent } from '../data/vedaContent.js';
import { audio } from '../utils/audio.js';
import { confetti } from '../utils/confetti.js';
import { downloadKeepsakeCard } from '../utils/keepsakeGenerator.js';

const TOTAL_SLIDES = 5;

export function createWrappedScene({ onBackToMap }) {
  const { recipient, mapConfig, wrapped } = vedaContent;
  const root = document.createElement('section');
  root.className = 'wrapped-scene scene-enter';
  root.setAttribute('aria-label', 'Veda Wrapped Edition 21');

  let currentSlide = 0;
  let noiseGuessed = false;

  audio.unlock();
  audio.startWrappedSong();

  const handleBackToMap = () => {
    audio.stopWrappedSong();
    onBackToMap();
  };

  const render = () => {
    const themeClass = `wrapped-theme--${currentSlide + 1}`;
    root.className = `wrapped-scene ${themeClass} scene-enter`;

    root.innerHTML = `
      <div class="wrapped-top">
        <div class="wrapped-progress" id="wrapped-progress">
          ${Array.from({ length: TOTAL_SLIDES })
            .map(
              (_, i) => `
            <span class="wrapped-seg ${i < currentSlide ? 'is-done' : i === currentSlide ? 'is-active' : ''}"></span>
          `
            )
            .join('')}
        </div>
        <div class="wrapped-topbar">
          <span class="wrapped-topbar__label">VEDA WRAPPED · 21</span>
          <button type="button" class="wrapped-close-btn" id="wrapped-map-btn">🗺️ Map</button>
        </div>
      </div>

      <div class="wrapped-stage" id="wrapped-stage">
        ${renderSlideBody(currentSlide)}
      </div>

      <div class="wrapped-nav">
        <button type="button" class="btn-tactile btn-tactile--cream wrapped-nav__btn" id="wrapped-prev-btn" ${
          currentSlide === 0 ? 'disabled' : ''
        }>
          ← Back
        </button>
        <span class="wrapped-page-count">${currentSlide + 1} / ${TOTAL_SLIDES}</span>
        ${
          currentSlide < TOTAL_SLIDES - 1
            ? `<button type="button" class="btn-tactile wrapped-nav__btn" id="wrapped-next-btn">Next →</button>`
            : `<button type="button" class="btn-tactile btn-tactile--teal wrapped-nav__btn" id="wrapped-done-btn">🗺️ Map</button>`
        }
      </div>
    `;

    wireEvents();
  };

  const renderSlideBody = (idx) => {
    if (idx === 0) {
      return `
        <div class="wrapped-slide wrapped-slide--intro">
          <span class="board-pill">${wrapped.editionTag}</span>
          <div class="wrapped-hero-avatar">
            <img src="${mapConfig.avatarImage}" alt="Gedasauras avatar" />
          </div>
          <h1 class="wrapped-headline-xl">${recipient.fullName}</h1>
          <p class="wrapped-sub-big">21 Years Wrapped</p>
          <div class="wrapped-callout-chip">
            From Joda to Visakhapatnam-Paris — let’s check the official receipts.
          </div>
        </div>
      `;
    }

    if (idx === 1) {
      return `
        <div class="wrapped-slide wrapped-slide--aliases">
          <span class="board-pill">TOP ALIASES ON REPEAT</span>
          <h2 class="wrapped-headline-lg">Your Most-Used Names</h2>
          <div class="alias-list">
            ${wrapped.aliases
              .map(
                (a, i) => `
              <div class="alias-card" style="animation-delay:${i * 90}ms">
                <div class="alias-card__row">
                  <span class="alias-card__rank">${a.rank}</span>
                  <span class="alias-card__name">${a.name}</span>
                  <span class="alias-card__note">${a.note}</span>
                </div>
                <div class="alias-bar-track">
                  <div class="alias-bar-fill" style="width:${a.pct}%"></div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (idx === 2) {
      return `
        <div class="wrapped-slide wrapped-slide--route">
          <span class="board-pill">MOST ICONIC ROUTE</span>
          <h2 class="wrapped-headline-lg">Top Commute of the Year</h2>
          <div class="route-ticket-card">
            <div class="route-ticket__stops">
              ${wrapped.route.stops
                .map(
                  (stop, i) => `
                <div class="route-stop-pill">
                  <span class="route-stop-dot"></span>
                  <span>${stop}</span>
                </div>
                ${i < wrapped.route.stops.length - 1 ? '<div class="route-arrow">↓ 🚂 ↓</div>' : ''}
              `
                )
                .join('')}
            </div>
            <div class="route-quote-banner">
              “${wrapped.route.caption}”
            </div>
          </div>
        </div>
      `;
    }

    if (idx === 3) {
      return `
        <div class="wrapped-slide wrapped-slide--noise">
          <span class="board-pill">DECIBEL CHECK · LIVE METER</span>
          <h2 class="wrapped-headline-md">${wrapped.noiseQuiz.prompt}</h2>

          <div class="db-meter-card ${noiseGuessed ? 'is-overloaded' : ''}" id="db-meter-card">
            <svg viewBox="0 0 260 150" class="db-meter-svg" aria-hidden="true">
              <!-- Gauge arcs -->
              <path d="M 30 130 A 100 100 0 0 1 95 36" fill="none" stroke="#3E6B48" stroke-width="20" stroke-linecap="round"/>
              <path d="M 101 34 A 100 100 0 0 1 165 36" fill="none" stroke="#F4B400" stroke-width="20" stroke-linecap="round"/>
              <path d="M 171 39 A 100 100 0 0 1 230 130" fill="none" stroke="#E04F33" stroke-width="20" stroke-linecap="round"/>
              <text x="34" y="145" font-size="11" font-weight="700" fill="#1F1A17">QUIET</text>
              <text x="194" y="145" font-size="11" font-weight="700" fill="#E04F33">OVERLOAD</text>

              <!-- Rotating Needle -->
              <g id="db-needle" style="transform-origin: 130px 130px; transform: rotate(${noiseGuessed ? '86deg' : '-68deg'}); transition: transform 620ms cubic-bezier(0.22, 1.45, 0.36, 1);">
                <polygon points="125,130 135,130 130,36" fill="#1F1A17"/>
                <circle cx="130" cy="130" r="12" fill="#E04F33" stroke="#1F1A17" stroke-width="3"/>
              </g>
            </svg>
            <div class="db-readout-pill" id="db-readout-pill">
              ${noiseGuessed ? '⚠️ METER SHATTERED · INFINITY dB' : 'WAITING FOR GUESS...'}
            </div>
          </div>

          ${
            !noiseGuessed
              ? `
            <div class="db-options-grid" id="db-options-grid">
              ${wrapped.noiseQuiz.options
                .map(
                  (opt) => `
                <button type="button" class="btn-tactile btn-tactile--cream db-opt-btn" data-db-option="${opt}">
                  ${opt}
                </button>
              `
                )
                .join('')}
            </div>
          `
              : `
            <div class="noise-award-card">
              <div class="noise-award-card__badge">🏆 ${wrapped.noiseQuiz.awardTitle}</div>
              <p class="noise-award-card__text">${wrapped.noiseQuiz.resultText}</p>
            </div>
          `
          }
        </div>
      `;
    }

    // Slide 5: Grand Finale
    return `
      <div class="wrapped-slide wrapped-slide--finale">
        <div class="wrapped-finale-frame">
          <img src="${wrapped.finale.photo}" alt="Veda Diwali portrait" />
        </div>
        <h2 class="wrapped-finale-title">${wrapped.finale.message}</h2>
        <div class="wrapped-quote-sticker">${wrapped.finale.quote}</div>
        <button type="button" class="btn-tactile btn-tactile--vermilion wrapped-save-btn" id="save-keepsake-btn">
          📥 Save Wrapped Card
        </button>
      </div>
    `;
  };

  const wireEvents = () => {
    root.querySelector('#wrapped-map-btn')?.addEventListener('click', handleBackToMap);
    root.querySelector('#wrapped-done-btn')?.addEventListener('click', handleBackToMap);

    root.querySelector('#wrapped-prev-btn')?.addEventListener('click', () => {
      if (currentSlide > 0) {
        audio.unlock();
        audio.playTone(440, 0.12);
        currentSlide -= 1;
        render();
      }
    });

    root.querySelector('#wrapped-next-btn')?.addEventListener('click', () => {
      if (currentSlide < TOTAL_SLIDES - 1) {
        audio.unlock();
        audio.playTone(587.33, 0.14);
        currentSlide += 1;
        render();
        if (currentSlide === TOTAL_SLIDES - 1) {
          confetti.shower();
        }
      }
    });

    // Slide 4: dB Meter Guess Buttons
    root.querySelectorAll('.db-opt-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (noiseGuessed) return;
        noiseGuessed = true;
        audio.unlock();
        audio.playCakeCut();
        audio.vibrate([50, 30, 80]);

        const card = root.querySelector('#db-meter-card');
        const rect = card.getBoundingClientRect();
        confetti.burst({
          originX: rect.left + rect.width / 2,
          originY: rect.top + rect.height / 2,
          count: 70,
          spread: 11
        });
        render();
      });
    });

    // Slide 5: Download PNG Keepsake Card
    const saveBtn = root.querySelector('#save-keepsake-btn');
    if (saveBtn) {
      saveBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        saveBtn.disabled = true;
        saveBtn.textContent = 'Creating Poster...';
        try {
          await downloadKeepsakeCard();
          saveBtn.textContent = 'Saved Wrapped Card ✓';
          confetti.burst({ count: 40, spread: 9 });
        } catch {
          saveBtn.disabled = false;
          saveBtn.textContent = '📥 Save Wrapped Card';
        }
      });
    }
  };

  // Horizontal swipe gesture between Wrapped slides
  let touchStartX = null;
  root.addEventListener('pointerdown', (e) => {
    touchStartX = e.clientX;
  });
  root.addEventListener('pointerup', (e) => {
    if (touchStartX === null) return;
    const dx = e.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) < 55) return;
    if (dx < 0 && currentSlide < TOTAL_SLIDES - 1) {
      currentSlide += 1;
      render();
      if (currentSlide === TOTAL_SLIDES - 1) confetti.shower();
    } else if (dx > 0 && currentSlide > 0) {
      currentSlide -= 1;
      render();
    }
  });

  render();
  return root;
}
