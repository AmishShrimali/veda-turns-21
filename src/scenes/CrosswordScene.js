import { audio } from '../utils/audio.js';
import { confetti } from '../utils/confetti.js';

const GRID_SIZE = 8;

/**
 * 8x8 intersecting crossword spelling:
 * 1-Down: G E D A
 * 2-Across: B I R T H D A Y
 * 3-Down: H A P P Y
 */
const CELLS = [
  { r: 0, c: 6, char: 'G', prefilled: true, num: '1', words: ['1D'] },
  { r: 1, c: 6, char: 'E', prefilled: false, words: ['1D'] },
  { r: 2, c: 6, char: 'D', prefilled: true, words: ['1D'] },

  { r: 3, c: 0, char: 'B', prefilled: true, num: '2', words: ['2A'] },
  { r: 3, c: 1, char: 'I', prefilled: false, words: ['2A'] },
  { r: 3, c: 2, char: 'R', prefilled: true, words: ['2A'] },
  { r: 3, c: 3, char: 'T', prefilled: false, words: ['2A'] },
  { r: 3, c: 4, char: 'H', prefilled: true, num: '3', words: ['2A', '3D'] },
  { r: 3, c: 5, char: 'D', prefilled: false, words: ['2A'] },
  { r: 3, c: 6, char: 'A', prefilled: true, words: ['2A', '1D'] },
  { r: 3, c: 7, char: 'Y', prefilled: false, words: ['2A'] },

  { r: 4, c: 4, char: 'A', prefilled: false, words: ['3D'] },
  { r: 5, c: 4, char: 'P', prefilled: true, words: ['3D'] },
  { r: 6, c: 4, char: 'P', prefilled: false, words: ['3D'] },
  { r: 7, c: 4, char: 'Y', prefilled: true, words: ['3D'] }
];

const CLUES = [
  { id: '1D', label: '1 DOWN', text: 'Favourite name on attendance sheet' },
  { id: '2A', label: '2 ACROSS', text: 'What Dec 15 is all about today!' },
  { id: '3D', label: '3 DOWN', text: 'How you should feel turning 21' }
];

const LETTER_BANK = ['A', 'D', 'E', 'I', 'O', 'P', 'S', 'T', 'Y'];

export function createCrosswordScene({ onSolved }) {
  const root = document.createElement('section');
  root.className = 'crossword-scene scene-enter';
  root.setAttribute('aria-label', 'Happy Birthday Geda crossword puzzle');

  const cellMap = new Map();
  CELLS.forEach((cell) => {
    cellMap.set(`${cell.r},${cell.c}`, {
      ...cell,
      value: cell.prefilled ? cell.char : ''
    });
  });

  const blankKeys = CELLS.filter((c) => !c.prefilled).map((c) => `${c.r},${c.c}`);
  let selectedKey = blankKeys[0];
  let solved = false;

  root.innerHTML = `
    <header class="crossword-header">
      <span class="board-pill">ACT 2 · WARM-UP PUZZLE</span>
      <h1 class="crossword-header__title">Unlock Your Birthday Cake!</h1>
      <p class="crossword-header__sub">Fill the 7 missing tiles to spell today’s wish</p>
    </header>

    <div class="crossword-board-card">
      <div class="crossword-grid" id="crossword-grid" role="grid" aria-label="Birthday crossword"></div>
      <div class="crossword-clues" id="crossword-clues">
        ${CLUES.map(
          (cl) => `
          <div class="crossword-clue-item" data-clue-id="${cl.id}">
            <span class="crossword-clue-badge">${cl.label}</span>
            <span class="crossword-clue-text">${cl.text}</span>
          </div>
        `
        ).join('')}
      </div>
    </div>

    <div class="crossword-controls" id="crossword-controls">
      <div class="letter-bank" id="letter-bank">
        ${LETTER_BANK.map(
          (l) => `
          <button type="button" class="letter-key" data-letter="${l}" aria-label="Letter ${l}">${l}</button>
        `
        ).join('')}
      </div>
      <div class="crossword-actions">
        <button type="button" class="btn-tactile btn-tactile--cream crossword-action-btn" id="cw-backspace-btn">
          ⌫ Clear
        </button>
        <button type="button" class="btn-tactile crossword-action-btn" id="cw-hint-btn">
          💡 Hint
        </button>
      </div>
    </div>
  `;

  const gridEl = root.querySelector('#crossword-grid');
  const cluesEl = root.querySelector('#crossword-clues');
  const controlsEl = root.querySelector('#crossword-controls');

  const checkSolved = () => {
    return blankKeys.every((key) => {
      const c = cellMap.get(key);
      return c.value === c.char;
    });
  };

  const advanceSelection = () => {
    const idx = blankKeys.indexOf(selectedKey);
    for (let offset = 1; offset <= blankKeys.length; offset++) {
      const candidateKey = blankKeys[(idx + offset) % blankKeys.length];
      const cell = cellMap.get(candidateKey);
      if (!cell.value || cell.value !== cell.char) {
        selectedKey = candidateKey;
        return;
      }
    }
  };

  const renderGrid = () => {
    gridEl.innerHTML = '';
    const activeCell = cellMap.get(selectedKey);
    const activeWords = activeCell ? activeCell.words : [];

    cluesEl.querySelectorAll('.crossword-clue-item').forEach((el) => {
      el.classList.toggle('is-active', activeWords.includes(el.dataset.clueId));
    });

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const key = `${r},${c}`;
        const cell = cellMap.get(key);

        if (!cell) {
          const voidTile = document.createElement('div');
          voidTile.className = 'cw-cell cw-cell--void';
          voidTile.setAttribute('aria-hidden', 'true');
          gridEl.appendChild(voidTile);
          continue;
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.cellKey = key;

        const isSelected = !solved && key === selectedKey;
        const isCorrect = cell.value === cell.char;
        const isWrong = !cell.prefilled && cell.value && cell.value !== cell.char;

        btn.className = [
          'cw-cell',
          cell.prefilled ? 'cw-cell--prefilled' : 'cw-cell--editable',
          isSelected ? 'is-selected' : '',
          !cell.prefilled && isCorrect ? 'is-correct' : '',
          isWrong ? 'is-wrong' : '',
          solved ? 'is-solved' : ''
        ]
          .filter(Boolean)
          .join(' ');

        btn.disabled = cell.prefilled || solved;
        btn.setAttribute(
          'aria-label',
          cell.prefilled
            ? `Fixed letter ${cell.char}`
            : `Row ${r + 1} column ${c + 1}, current value ${cell.value || 'empty'}`
        );

        btn.innerHTML = `
          ${cell.num ? `<span class="cw-cell__num">${cell.num}</span>` : ''}
          <span class="cw-cell__char">${cell.value}</span>
        `;

        if (!cell.prefilled && !solved) {
          btn.addEventListener('click', () => {
            audio.unlock();
            selectedKey = key;
            renderGrid();
          });
        }

        gridEl.appendChild(btn);
      }
    }
  };

  const handleSolved = () => {
    solved = true;
    renderGrid();
    audio.playScratchReveal();
    audio.vibrate([30, 25, 60]);

    const rect = gridEl.getBoundingClientRect();
    confetti.burst({
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      count: 72,
      spread: 11
    });

    controlsEl.innerHTML = `
      <div class="cw-solved-banner">
        <div class="cw-solved-banner__title">🎉 HAPPY BIRTHDAY GEDA!!</div>
        <p class="cw-solved-banner__sub">Puzzle solved — your cake & birthday song are waiting!</p>
        <button type="button" class="btn-tactile btn-tactile--vermilion" id="unlock-cake-btn">
          🎂 Bring Out the Cake →
        </button>
      </div>
    `;

    controlsEl.querySelector('#unlock-cake-btn').addEventListener('click', () => {
      audio.unlock();
      audio.playStationHop();
      onSolved();
    });
  };

  const inputLetter = (letter) => {
    if (solved || !selectedKey) return;
    audio.unlock();
    const cell = cellMap.get(selectedKey);
    if (!cell || cell.prefilled) return;

    cell.value = letter.toUpperCase();
    if (cell.value === cell.char) {
      audio.playTone(659.25, 0.16, { type: 'triangle', gain: 0.11 });
      audio.vibrate(14);
    } else {
      audio.playTone(230, 0.14, { type: 'sine', gain: 0.08 });
      audio.vibrate([12, 20, 12]);
    }

    if (checkSolved()) {
      handleSolved();
      return;
    }

    if (cell.value === cell.char) {
      advanceSelection();
    }
    renderGrid();
  };

  root.querySelectorAll('.letter-key').forEach((btn) => {
    btn.addEventListener('click', () => inputLetter(btn.dataset.letter));
  });

  root.querySelector('#cw-backspace-btn').addEventListener('click', () => {
    if (solved || !selectedKey) return;
    audio.unlock();
    const cell = cellMap.get(selectedKey);
    if (cell && !cell.prefilled) {
      cell.value = '';
      renderGrid();
    }
  });

  root.querySelector('#cw-hint-btn').addEventListener('click', () => {
    if (solved) return;
    audio.unlock();
    let targetCell = cellMap.get(selectedKey);
    if (!targetCell || targetCell.value === targetCell.char) {
      const nextWrongKey = blankKeys.find((k) => {
        const c = cellMap.get(k);
        return c.value !== c.char;
      });
      if (nextWrongKey) {
        selectedKey = nextWrongKey;
        targetCell = cellMap.get(nextWrongKey);
      }
    }
    if (targetCell) {
      inputLetter(targetCell.char);
    }
  });

  const onKeyDown = (e) => {
    if (!document.body.contains(root) || solved) return;
    if (/^[a-zA-Z]$/.test(e.key)) {
      inputLetter(e.key.toUpperCase());
    } else if (e.key === 'Backspace') {
      const cell = cellMap.get(selectedKey);
      if (cell && !cell.prefilled) {
        cell.value = '';
        renderGrid();
      }
    }
  };

  window.addEventListener('keydown', onKeyDown);

  renderGrid();
  return root;
}
