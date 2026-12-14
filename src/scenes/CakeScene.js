import { vedaContent } from '../data/vedaContent.js';
import { audio } from '../utils/audio.js';
import { confetti } from '../utils/confetti.js';

const CANDLE_SLOTS = [
  { id: 'c1', left: 33, type: 'taper', label: '' },
  { id: 'c2', left: 42, type: 'numeral-2', label: '2' },
  { id: 'c3', left: 50, type: 'taper', label: '' },
  { id: 'c4', left: 58, type: 'numeral-1', label: '1' },
  { id: 'c5', left: 67, type: 'taper', label: '' }
];

export function createCakeScene({ onBoardExpress }) {
  const { cakeMedia } = vedaContent;
  const root = document.createElement('section');
  root.className = 'cake-scene scene-enter';
  root.setAttribute('aria-label', 'Birthday cake and candle celebration');

  const hasFlowVideo = Boolean(cakeMedia.flowVideoUrl);
  const buddyMarkup = hasFlowVideo
    ? `<video src="${cakeMedia.flowVideoUrl}" playsinline autoplay loop muted></video>`
    : `<img src="${cakeMedia.buddyImage}" alt="Singing birthday mascot" />`;

  root.innerHTML = `
    <header class="cake-header">
      <span class="board-pill" id="cake-step-pill">ACT 3 · MAKE A WISH</span>
      <h1 class="cake-header__title" id="cake-title">Blow Out the Candles!</h1>
      <p class="cake-header__sub" id="cake-subtitle">Swipe across all 5 flames to pause the song & cut your cake</p>
    </header>

    <div class="buddy-strip">
      <div class="buddy-avatar-wrap">
        ${buddyMarkup}
        <span class="buddy-notes" aria-hidden="true">♪ ♫</span>
      </div>
      <div class="buddy-bubble">
        <div class="buddy-bubble__tag">BIRTHDAY SERENADE</div>
        <p class="buddy-bubble__lyric" id="buddy-lyric">${cakeMedia.lyrics[0]}</p>
      </div>
    </div>

    <div class="cake-stage" id="cake-stage">
      <img
        src="${cakeMedia.cakeImage}"
        alt="Veda's 21st birthday strawberry cream cake"
        class="cake-hero-img"
      />

      <div class="candles-layer" id="candles-layer">
        ${CANDLE_SLOTS.map((c, idx) => {
          const stickClass =
            c.type === 'numeral-2'
              ? 'candle-stick candle-stick--numeral'
              : c.type === 'numeral-1'
              ? 'candle-stick candle-stick--numeral candle-stick--vermilion'
              : 'candle-stick';
          return `
            <button
              type="button"
              class="candle-unit"
              data-candle-idx="${idx}"
              style="left: ${c.left}%;"
              aria-label="Birthday candle ${idx + 1}"
            >
              <span class="candle-flame-wrap">
                <span class="candle-flame"></span>
                <span class="candle-smoke"></span>
              </span>
              <span class="candle-wick"></span>
              <span class="${stickClass}">${c.label}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="slice-guide-line" aria-hidden="true">
        <span class="slice-knife-cue">🔪</span>
      </div>

      <canvas class="slice-canvas" id="slice-canvas" aria-label="Swipe across the cake to slice it"></canvas>

      <div class="cake-slice-pop" aria-hidden="true">🍰 SLICE #1 FOR VEDA!</div>
    </div>

    <footer class="cake-footer" id="cake-footer">
      <div class="candle-progress-pill" id="candle-progress-pill">
        🔥 <span id="candle-count-text">5 candles left — swipe across the flames!</span>
      </div>
    </footer>
  `;

  // Start Happy Birthday melody once mounted (plays until all candles are extinguished)
  audio.startBirthdayMelody(cakeMedia.flowAudioUrl);

  // Rotate singing buddy lyrics
  let lyricIdx = 0;
  const lyricEl = root.querySelector('#buddy-lyric');
  const lyricInterval = window.setInterval(() => {
    if (!document.body.contains(root)) {
      window.clearInterval(lyricInterval);
      return;
    }
    lyricIdx = (lyricIdx + 1) % cakeMedia.lyrics.length;
    lyricEl.textContent = cakeMedia.lyrics[lyricIdx];
  }, 2600);

  const cakeStage = root.querySelector('#cake-stage');
  const stepPill = root.querySelector('#cake-step-pill');
  const titleEl = root.querySelector('#cake-title');
  const subEl = root.querySelector('#cake-subtitle');
  const footerEl = root.querySelector('#cake-footer');
  const candleEls = Array.from(root.querySelectorAll('.candle-unit'));
  const sliceCanvas = root.querySelector('#slice-canvas');
  const sliceCtx = sliceCanvas.getContext('2d');

  const extinguished = new Set();
  let phase = 'candles'; // 'candles' | 'slice' | 'done'
  let isSweepingCandles = false;
  let isSlicing = false;
  let sliceDistance = 0;
  let lastSlicePt = null;

  const sizeSliceCanvas = () => {
    const rect = cakeStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sliceCanvas.width = Math.floor(rect.width * dpr);
    sliceCanvas.height = Math.floor(rect.height * dpr);
    sliceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  window.requestAnimationFrame(sizeSliceCanvas);
  window.addEventListener('resize', sizeSliceCanvas);

  const extinguishCandle = (idx) => {
    if (phase !== 'candles' || extinguished.has(idx)) return;
    extinguished.add(idx);
    const el = candleEls[idx];
    el.classList.add('is-out');

    audio.playCandleBlow(idx);
    audio.vibrate(18);

    const remaining = candleEls.length - extinguished.size;
    const countText = root.querySelector('#candle-count-text');

    if (remaining > 0) {
      countText.textContent = `${remaining} candle${remaining === 1 ? '' : 's'} left — keep swiping!`;
    } else {
      enterSlicePhase();
    }
  };

  const enterSlicePhase = () => {
    phase = 'slice';
    isSweepingCandles = false;
    // Song plays until all candles on the cake are extinguished
    audio.stopBirthdayMelody();
    lyricEl.textContent = '♪ Wishes sealed! Cut the cake, Vedamma! ♪';

    cakeStage.classList.add('can-slice');
    stepPill.textContent = 'ACT 3 · CUT THE CAKE';
    titleEl.textContent = 'All Wishes Locked In!';
    subEl.textContent = 'Swipe across the cake to cut the first slice';

    footerEl.innerHTML = `
      <button type="button" class="btn-tactile btn-tactile--vermilion" id="tap-slice-btn">
        🔪 Tap or Swipe Cake to Cut
      </button>
    `;
    footerEl.querySelector('#tap-slice-btn').addEventListener('click', completeCakeCut);
    sizeSliceCanvas();
  };

  const completeCakeCut = () => {
    if (phase === 'done') return;
    phase = 'done';
    isSlicing = false;

    cakeStage.classList.remove('can-slice');
    cakeStage.classList.add('is-sliced');

    stepPill.textContent = 'HAPPY 21ST BIRTHDAY, VEDA!';
    titleEl.textContent = 'Confetti & Cake Unlocked!';
    subEl.textContent = 'Your Gedasauras Express is ready at Platform 1';

    audio.playCakeCut();
    audio.vibrate([40, 30, 75]);
    confetti.shower();

    window.setTimeout(() => {
      sliceCtx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    }, 650);

    footerEl.innerHTML = `
      <button type="button" class="btn-tactile btn-tactile--teal" id="board-express-btn">
        🚂 Board the Gedasauras Express →
      </button>
    `;
    footerEl.querySelector('#board-express-btn').addEventListener('click', () => {
      audio.stopBirthdayMelody();
      audio.playStationHop();
      window.clearInterval(lyricInterval);
      onBoardExpress();
    });
  };

  // Candle tap + swipe sweeping
  candleEls.forEach((el, idx) => {
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      audio.unlock();
      isSweepingCandles = true;
      extinguishCandle(idx);
    });
  });

  const checkCandleHit = (clientX, clientY) => {
    candleEls.forEach((el, idx) => {
      if (extinguished.has(idx)) return;
      const r = el.getBoundingClientRect();
      const pad = 20;
      if (
        clientX >= r.left - pad &&
        clientX <= r.right + pad &&
        clientY >= r.top - pad &&
        clientY <= r.bottom + pad
      ) {
        extinguishCandle(idx);
      }
    });
  };

  cakeStage.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (phase === 'candles') {
      isSweepingCandles = true;
      checkCandleHit(e.clientX, e.clientY);
    } else if (phase === 'slice') {
      isSlicing = true;
      const rect = cakeStage.getBoundingClientRect();
      lastSlicePt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
  });

  cakeStage.addEventListener('pointermove', (e) => {
    if (phase === 'candles' && isSweepingCandles) {
      checkCandleHit(e.clientX, e.clientY);
    } else if (phase === 'slice' && isSlicing && lastSlicePt) {
      const rect = cakeStage.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      const seg = Math.hypot(pt.x - lastSlicePt.x, pt.y - lastSlicePt.y);

      sliceCtx.save();
      sliceCtx.strokeStyle = '#F4B400';
      sliceCtx.lineWidth = 7;
      sliceCtx.lineCap = 'round';
      sliceCtx.shadowColor = '#E04F33';
      sliceCtx.shadowBlur = 10;
      sliceCtx.beginPath();
      sliceCtx.moveTo(lastSlicePt.x, lastSlicePt.y);
      sliceCtx.lineTo(pt.x, pt.y);
      sliceCtx.stroke();
      sliceCtx.restore();

      sliceDistance += seg;
      lastSlicePt = pt;

      if (sliceDistance >= 60) {
        completeCakeCut();
      }
    }
  });

  const stopPointers = () => {
    isSweepingCandles = false;
    isSlicing = false;
    lastSlicePt = null;
  };

  window.addEventListener('pointerup', stopPointers);
  window.addEventListener('pointercancel', stopPointers);

  return root;
}
