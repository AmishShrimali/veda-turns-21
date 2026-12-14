import { vedaContent } from '../data/vedaContent.js';
import { openScrapbookModal } from '../components/ScrapbookModal.js';
import { audio } from '../utils/audio.js';

const MAP_WIDTH = 390;
const MAP_HEIGHT = 1400;

const STATION_ANCHORS = {
  start: { x: 195, y: 74 },
  joda: { x: 318, y: 250 },
  'vizag-paris': { x: 72, y: 575 },
  'vedamma-vault': { x: 318, y: 910 },
  'wrapped-finale': { x: 195, y: 1104 }
};

export function createJourneyMapScene({ state, onReplayCake, onOpenWrapped, onStateChange }) {
  const { mapConfig, stations } = vedaContent;
  const root = document.createElement('section');
  root.className = 'map-scene scene-enter';
  root.setAttribute('aria-label', '2D animated journey map from Joda to Visakhapatnam-Paris');

  const countVisitedMain = () => {
    let n = 0;
    if (state.visitedStations.joda) n += 1;
    if (state.visitedStations['vizag-paris'] && state.visaStamped) n += 1;
    if (state.visitedStations['vedamma-vault']) n += 1;
    return n;
  };

  const trackD =
    'M 195 74 C 195 140, 318 155, 318 250 C 318 370, 72 440, 72 575 C 72 710, 318 780, 318 910 C 318 1020, 195 1045, 195 1104';

  root.innerHTML = `
    <header class="map-topbar">
      <div>
        <div class="map-topbar__route">${mapConfig.routeTitle}</div>
        <div class="map-topbar__status">${mapConfig.routeSubtitle}</div>
      </div>
      <button type="button" class="map-topbar__cake-btn" id="replay-cake-btn" title="Replay Birthday Cake">
        🎂 Cake
      </button>
    </header>

    <div class="map-intro-banner">
      <div>
        <h1 class="map-intro-banner__title">Veda’s Birthday Express</h1>
        <p class="map-intro-banner__sub">Tap each station to ride the track & open its scrapbook!</p>
      </div>
      <div class="stamp-counter-chip" id="stamp-counter-chip">
        ${countVisitedMain()} / 3<br />STAMPS
      </div>
    </div>

    <div class="map-canvas-wrap" id="map-canvas-wrap">
      <!-- Illustrated 2D Google-Doodle Backdrop + S-Curve Railway Track -->
      <svg class="map-backdrop-svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
        <!-- Drifting Cartoon Clouds -->
        <g class="map-cloud" opacity="0.9">
          <path d="M44 102 C36 102 31 96 32 89 C33 82 40 79 46 80 C50 72 62 70 69 77 C75 76 82 80 82 88 C83 96 77 102 69 102 Z" fill="#FFFDF8" stroke="#1F1A17" stroke-width="2"/>
        </g>
        <g class="map-cloud map-cloud--slow" opacity="0.88">
          <path d="M292 142 C284 142 279 136 280 129 C281 122 288 119 294 120 C298 112 310 110 317 117 C323 116 330 120 330 128 C331 136 325 142 317 142 Z" fill="#FFFDF8" stroke="#1F1A17" stroke-width="2"/>
        </g>

        <!-- Joda Terracotta Odisha Hills -->
        <path d="M0 330 Q95 270 195 315 T390 300 L390 420 L0 420 Z" fill="#ECC3A3" stroke="#1F1A17" stroke-width="2"/>
        <path d="M0 370 Q115 335 245 365 T390 352 L390 440 L0 440 Z" fill="#D5E3C8" stroke="#1F1A17" stroke-width="2"/>
        <!-- Cute Odisha Trees on Right Slope -->
        <g transform="translate(324, 326)">
          <rect x="6" y="18" width="5" height="14" fill="#7D5236" stroke="#1F1A17" stroke-width="1.5"/>
          <circle cx="8.5" cy="14" r="12" fill="#3E6B48" stroke="#1F1A17" stroke-width="1.8"/>
        </g>
        <g transform="translate(352, 336)">
          <rect x="5" y="14" width="4" height="12" fill="#7D5236" stroke="#1F1A17" stroke-width="1.5"/>
          <circle cx="7" cy="11" r="9.5" fill="#5D8B62" stroke="#1F1A17" stroke-width="1.8"/>
        </g>

        <!-- Bay of Bengal Coast & Parisian Skyline Band -->
        <g class="map-wave">
          <path d="M-20 620 Q40 600 100 620 T220 620 T340 620 T430 620 L430 740 L-20 740 Z" fill="#9ED6D0" stroke="#1F1A17" stroke-width="2"/>
          <path d="M12 652 Q32 645 52 652 M88 672 Q108 665 128 672" fill="none" stroke="#FFFDF8" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <!-- Tiny Eiffel Tower Doodle on Left Coastline -->
        <g transform="translate(20, 495)" opacity="0.92">
          <path d="M22 0 L26 24 L36 62 L28 62 L25 50 L19 50 L16 62 L8 62 L18 24 Z" fill="#E6AE5E" stroke="#1F1A17" stroke-width="1.8" stroke-linejoin="round"/>
          <line x1="22" y1="-6" x2="22" y2="0" stroke="#1F1A17" stroke-width="2"/>
          <path d="M16 32 H28 M13 43 H31" stroke="#1F1A17" stroke-width="1.6"/>
        </g>
        <!-- Tiny Sailboat on Waves -->
        <g transform="translate(56, 604)">
          <path d="M0 16 L24 16 L19 23 L5 23 Z" fill="#E04F33" stroke="#1F1A17" stroke-width="1.6"/>
          <path d="M11 2 L11 16 L22 14 Z" fill="#FFFDF8" stroke="#1F1A17" stroke-width="1.6"/>
        </g>

        <!-- Warm Sunset Finale Hills -->
        <path d="M0 1010 Q130 965 260 1005 T390 990 L390 1130 L0 1130 Z" fill="#F6D58E" stroke="#1F1A17" stroke-width="2"/>

        <!-- Winding S-Curve Railway Track -->
        <path
          d="${trackD}"
          fill="none"
          stroke="#FFFDF8"
          stroke-width="20"
          stroke-linecap="round"
        />
        <path
          d="${trackD}"
          fill="none"
          stroke="#5B4F47"
          stroke-width="13"
          stroke-dasharray="3 12"
        />
        <path
          id="journey-track"
          d="${trackD}"
          fill="none"
          stroke="#1F1A17"
          stroke-width="3"
          stroke-dasharray="10 8"
          stroke-linecap="round"
        />
      </svg>

      <div class="map-start-pill">✓ CAKE PLAZA · AGE 21 UNLOCKED</div>

      <!-- Animated Gedasauras Traveler Token -->
      <div class="traveler-token" id="traveler-token" aria-hidden="true">
        <div class="traveler-token__inner">
          <img src="${mapConfig.avatarImage}" alt="" />
        </div>
        <span class="traveler-token__badge">VEDA 21</span>
      </div>

      <!-- Station Cards Rendered Dynamically -->
      <div id="station-nodes-layer"></div>
    </div>
  `;

  const mapCanvasWrap = root.querySelector('#map-canvas-wrap');
  const trackPath = root.querySelector('#journey-track');
  const travelerToken = root.querySelector('#traveler-token');
  const nodesLayer = root.querySelector('#station-nodes-layer');
  const stampChip = root.querySelector('#stamp-counter-chip');

  const positionClassMap = {
    joda: 'station-node--left station-node--joda',
    'vizag-paris': 'station-node--right station-node--vizag',
    'vedamma-vault': 'station-node--left station-node--vault',
    'wrapped-finale': 'station-node--wrapped'
  };

  const totalLen = trackPath.getTotalLength();
  const findClosestT = ({ x, y }) => {
    let bestT = 0;
    let bestDist = Infinity;
    const samples = 260;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const pt = trackPath.getPointAtLength(t * totalLen);
      const d = Math.hypot(pt.x - x, pt.y - y);
      if (d < bestDist) {
        bestDist = d;
        bestT = t;
      }
    }
    return bestT;
  };

  const stationTs = {
    start: 0,
    joda: findClosestT(STATION_ANCHORS.joda),
    'vizag-paris': findClosestT(STATION_ANCHORS['vizag-paris']),
    'vedamma-vault': findClosestT(STATION_ANCHORS['vedamma-vault']),
    'wrapped-finale': findClosestT(STATION_ANCHORS['wrapped-finale'])
  };

  let currentT = state.lastTrackT ?? 0.02;
  let animRaf = null;

  const placeTravelerAt = (t) => {
    const pt = trackPath.getPointAtLength(Math.max(0, Math.min(1, t)) * totalLen);
    const wrapRect = mapCanvasWrap.getBoundingClientRect();
    const w = wrapRect.width || MAP_WIDTH;
    const h = wrapRect.height || MAP_HEIGHT;
    const px = (pt.x / MAP_WIDTH) * w;
    const py = (pt.y / MAP_HEIGHT) * h;
    travelerToken.style.transform = `translate3d(${px}px, ${py}px, 0)`;
  };

  const glideTravelerTo = (targetT, onArrived) => {
    if (animRaf) window.cancelAnimationFrame(animRaf);
    const startT = currentT;
    const delta = targetT - startT;
    if (Math.abs(delta) < 0.02) {
      currentT = targetT;
      state.lastTrackT = targetT;
      placeTravelerAt(currentT);
      onArrived();
      return;
    }

    audio.playStationHop();
    const duration = Math.min(720, Math.max(320, Math.abs(delta) * 1400));
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      currentT = startT + delta * eased;
      placeTravelerAt(currentT);

      if (p < 1) {
        animRaf = window.requestAnimationFrame(step);
      } else {
        animRaf = null;
        state.lastTrackT = currentT;
        onArrived();
      }
    };

    animRaf = window.requestAnimationFrame(step);
  };

  const renderStations = () => {
    stampChip.innerHTML = `${countVisitedMain()} / 3<br />STAMPS`;
    nodesLayer.innerHTML = '';

    stations.forEach((station) => {
      const visited = Boolean(state.visitedStations[station.id]);
      const isVizag = station.id === 'vizag-paris';
      const visaDone = Boolean(state.visaStamped);

      let stampBadgeText = station.stampLabel;
      let stampExtraClass = '';
      if (isVizag) {
        if (visaDone) {
          stampBadgeText = '✓ VISA APPROVED';
          stampExtraClass = 'is-done';
        } else {
          stampBadgeText = 'VISA LAGEGA!';
          stampExtraClass = 'is-visa-warn';
        }
      } else if (visited && !station.isWrappedTrigger) {
        stampBadgeText = `✓ ${station.stampLabel}`;
        stampExtraClass = 'is-done';
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `station-node ${positionClassMap[station.id] || ''}`;
      btn.id = `station-btn-${station.id}`;
      btn.setAttribute('aria-label', `Open ${station.title}`);

      const imgClass = station.isWrappedTrigger ? 'station-node__img--portrait-top' : '';

      btn.innerHTML = `
        <div class="station-node__media">
          <img src="${station.image}" alt="${station.title}" class="${imgClass}" />
          <span class="station-node__sign">${station.signText}</span>
          <span class="station-node__stamp ${stampExtraClass}">${stampBadgeText}</span>
        </div>
        <div class="station-node__body">
          <div class="station-node__badge">STOP ${station.number} · ${station.badge}</div>
          <h2 class="station-node__title">${station.title}</h2>
          <p class="station-node__teaser">${station.teaser}</p>
          <span class="station-node__cta">
            ${
              station.isWrappedTrigger
                ? 'Launch Spotify-Style Wrapped →'
                : visited
                ? 'Revisit Scrapbook →'
                : 'Tap to Open Scrapbook →'
            }
          </span>
        </div>
      `;

      btn.addEventListener('click', () => {
        audio.unlock();
        audio.vibrate(15);
        const targetT = stationTs[station.id] ?? 0.25;

        glideTravelerTo(targetT, () => {
          state.visitedStations[station.id] = true;
          onStateChange?.();

          if (station.isWrappedTrigger) {
            onOpenWrapped();
            return;
          }

          openScrapbookModal({
            station,
            state,
            onVisaStamped: () => {
              state.visaStamped = true;
              onStateChange?.();
              renderStations();
            },
            onScratchRevealed: (stId) => {
              state.scratchedStations[stId] = true;
              onStateChange?.();
            },
            onClose: () => {
              renderStations();
            }
          });
        });
      });

      nodesLayer.appendChild(btn);
    });
  };

  renderStations();
  window.requestAnimationFrame(() => placeTravelerAt(currentT));
  window.addEventListener('resize', () => placeTravelerAt(currentT));

  root.querySelector('#replay-cake-btn').addEventListener('click', () => {
    audio.unlock();
    onReplayCake();
  });

  return root;
}
