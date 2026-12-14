import './styles/tokens.css';
import './styles/base.css';
import './styles/scenes.css';

import { audio } from './utils/audio.js';
import { confetti } from './utils/confetti.js';
import { createEnvelopeScene } from './scenes/EnvelopeScene.js';
import { createCrosswordScene } from './scenes/CrosswordScene.js';
import { createCakeScene } from './scenes/CakeScene.js';
import { createJourneyMapScene } from './scenes/JourneyMapScene.js';
import { createWrappedScene } from './scenes/WrappedScene.js';

const appRoot = document.querySelector('#app');
const confettiCanvas = document.querySelector('#confetti-canvas');
confetti.init(confettiCanvas);

const appState = {
  currentScene: 'envelope',
  visitedStations: {},
  scratchedStations: {},
  visaStamped: false,
  lastTrackT: 0.02
};

// Persistent top-right Sound Toggle pill
const soundBtn = document.createElement('button');
soundBtn.type = 'button';
soundBtn.className = 'sound-toggle-btn';
soundBtn.id = 'sound-toggle-btn';
soundBtn.setAttribute('aria-label', 'Toggle celebration sound');

const updateSoundLabel = ({ isMuted }) => {
  soundBtn.textContent = isMuted ? '🔇 MUTED' : '🔊 SOUND';
};

updateSoundLabel({ isMuted: audio.isMuted });
audio.onChange(updateSoundLabel);

soundBtn.addEventListener('click', () => {
  audio.unlock();
  audio.toggleMute();
});

document.body.appendChild(soundBtn);

function renderScene(name) {
  appState.currentScene = name;
  if (name !== 'wrapped') {
    audio.stopWrappedSong(false);
  }
  appRoot.innerHTML = '';

  if (name === 'envelope') {
    appRoot.appendChild(
      createEnvelopeScene({
        onOpenComplete: () => renderScene('crossword')
      })
    );
  } else if (name === 'crossword') {
    appRoot.appendChild(
      createCrosswordScene({
        onSolved: () => renderScene('cake')
      })
    );
  } else if (name === 'cake') {
    appRoot.appendChild(
      createCakeScene({
        onBoardExpress: () => renderScene('map')
      })
    );
  } else if (name === 'map') {
    appRoot.appendChild(
      createJourneyMapScene({
        state: appState,
        onReplayCake: () => renderScene('cake'),
        onOpenWrapped: () => renderScene('wrapped'),
        onStateChange: () => {}
      })
    );
  } else if (name === 'wrapped') {
    appRoot.appendChild(
      createWrappedScene({
        onBackToMap: () => renderScene('map')
      })
    );
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

renderScene('envelope');
