import { createScratchCard } from './ScratchCard.js';
import { createVisaStamp } from './VisaStamp.js';

export function openScrapbookModal({ station, state, onVisaStamped, onScratchRevealed, onClose }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', station.title);

  const sheet = document.createElement('div');
  sheet.className = 'scrapbook-sheet';

  sheet.innerHTML = `
    <div class="sheet-header">
      <div>
        <div class="sheet-header__badge">${station.badge}</div>
        <h2 class="sheet-header__title">${station.title}</h2>
      </div>
      <button type="button" class="sheet-close-btn" id="sheet-close-btn" aria-label="Close station sheet">✕</button>
    </div>
    <div class="sheet-scroll" id="sheet-scroll"></div>
  `;

  const scrollBody = sheet.querySelector('#sheet-scroll');

  const renderBody = () => {
    scrollBody.innerHTML = '';

    // Gate check for Visakhapatnam -> Paris
    if (station.visaGate && !state.visaStamped) {
      scrollBody.appendChild(
        createVisaStamp({
          config: station.visaGate,
          isStamped: false,
          onStamped: () => {
            onVisaStamped();
            renderBody();
          }
        })
      );
      return;
    }

    if (station.visaGate && state.visaStamped) {
      scrollBody.appendChild(
        createVisaStamp({
          config: station.visaGate,
          isStamped: true
        })
      );
    }

    const intro = document.createElement('p');
    intro.className = 'sheet-intro';
    intro.textContent = station.modalIntro;
    scrollBody.appendChild(intro);

    // Die-cut Sticker Showcase Card
    if (station.stickerCard) {
      const stickerBox = document.createElement('div');
      stickerBox.className = 'sticker-showcase-card';
      stickerBox.innerHTML = `
        <div class="sticker-showcase-card__top">
          <span class="board-pill">✨ ${station.stickerCard.badge}</span>
        </div>
        <div class="sticker-showcase-card__media">
          <img src="${station.stickerCard.image}" alt="${station.stickerCard.caption}" />
        </div>
        <div class="sticker-showcase-card__caption">“${station.stickerCard.caption}”</div>
      `;
      scrollBody.appendChild(stickerBox);
    }

    // Clickable Flip Polaroid Deck
    if (station.polaroids && station.polaroids.length > 0) {
      const polaroidHeading = document.createElement('p');
      polaroidHeading.className = 'section-kicker';
      polaroidHeading.textContent = '📸 Tap a Polaroid to flip & read the message';
      scrollBody.appendChild(polaroidHeading);

      const grid = document.createElement('div');
      grid.className = 'polaroid-grid';

      station.polaroids.forEach((p) => {
        const card = document.createElement('div');
        card.className = 'polaroid-card';
        card.style.setProperty('--tilt', p.tilt || '0deg');
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `Polaroid: ${p.caption}. Tap to flip.`);

        card.innerHTML = `
          <div class="polaroid-card__inner">
            <div class="polaroid-face polaroid-face--front">
              <span class="polaroid-tape polaroid-tape--${p.tapeColor || 'marigold'}" aria-hidden="true"></span>
              <div class="polaroid-photo">
                <img src="${p.image}" alt="${p.caption}" />
              </div>
              <div class="polaroid-caption-row">
                <span class="polaroid-caption">${p.caption}</span>
                <span class="polaroid-flip-pill">FLIP ↻</span>
              </div>
            </div>
            <div class="polaroid-face polaroid-face--back">
              <div class="polaroid-back__content">
                <div class="polaroid-back__tag">${p.backTag}</div>
                <h3 class="polaroid-back__title">${p.backTitle}</h3>
                <p class="polaroid-back__body">${p.backBody}</p>
              </div>
              <div class="polaroid-caption-row">
                <span class="polaroid-caption">${p.caption}</span>
                <span class="polaroid-flip-pill">FRONT ↺</span>
              </div>
            </div>
          </div>
        `;

        const toggleFlip = () => card.classList.toggle('is-flipped');
        card.addEventListener('click', toggleFlip);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        });

        grid.appendChild(card);
      });

      scrollBody.appendChild(grid);
    }

    // Interactive Foil Scratch Card
    if (station.scratchCard) {
      scrollBody.appendChild(
        createScratchCard({
          config: station.scratchCard,
          isAlreadyRevealed: Boolean(state.scratchedStations?.[station.id]),
          onReveal: () => onScratchRevealed(station.id)
        })
      );
    }
  };

  renderBody();
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);

  const close = () => {
    backdrop.remove();
    if (onClose) onClose();
  };

  sheet.querySelector('#sheet-close-btn').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
}
