import { InputHandler } from './engine/input.js';
import { updateHazards, traceBeams, updateIons } from './engine/physics.js';
import { renderScene } from './engine/renderer.js';
import { sound } from './engine/audio.js';
import { LevelManager } from './levels/levelManager.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const levelBadge = document.getElementById('level-badge');
const objectiveText = document.getElementById('objective-text');
const statusReadout = document.getElementById('status-readout');

const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnReset = document.getElementById('btn-reset');
const btnSelect = document.getElementById('btn-select');

const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const btnOverlayAction = document.getElementById('btn-overlay-action');
const btnOverlayReplay = document.getElementById('btn-overlay-replay');

const levelModal = document.getElementById('level-modal');
const levelGrid = document.getElementById('level-grid');
const btnCloseModal = document.getElementById('btn-close-modal');

const manager = new LevelManager();
let state = null;
let lastTime = performance.now();
let elapsed = 0;

function loadLevel(index) {
  if (!manager.isUnlocked(index)) return;
  const loaded = manager.load(index);
  if (!loaded) return;
  state = loaded;
  state.ions = [];
  state.ionEmitTimer = 0;
  state.ionClock = 0;
  for (const r of state.receivers) {
    r.ionActiveStreams = 0;
    r.ionStreamTimers = new Map();
  }
  for (const n of state.nodes) {
    if (n.type === 'quadrupole') n.ionHeat = 0;
  }
  overlay.classList.add('hidden');
  levelBadge.textContent = `Level ${state.id} / ${manager.total} — ${state.name}`;
  objectiveText.textContent = state.objective;
  btnPrev.disabled = index === 0;
  btnNext.disabled = index >= manager.total - 1 || !manager.isUnlocked(index + 1);
}

function showOverlay(title, desc, actionLabel, onAction) {
  overlayTitle.textContent = title;
  overlayDesc.textContent = desc;
  btnOverlayAction.textContent = actionLabel;
  btnOverlayAction.onclick = onAction;
  overlay.classList.remove('hidden');
}

function openLevelModal() {
  levelGrid.innerHTML = '';
  for (const meta of manager.getMetadata()) {
    const btn = document.createElement('button');
    btn.className = 'level-tile';
    btn.disabled = !meta.unlocked;
    const statusIcon = meta.completed ? '✓' : meta.unlocked ? '' : '🔒';
    btn.innerHTML = `<span class="lvl-num">LEVEL ${meta.id} ${statusIcon}</span><span class="lvl-name">${meta.name}</span>`;
    btn.onclick = () => {
      if (!meta.unlocked) return;
      levelModal.classList.add('hidden');
      loadLevel(meta.index);
    };
    levelGrid.appendChild(btn);
  }
  levelModal.classList.remove('hidden');
}

new InputHandler(
  canvas,
  () => state,
  () => {
    if (levelModal.classList.contains('hidden')) {
      loadLevel(manager.currentIndex);
    }
  }
);

btnPrev.onclick = () => loadLevel(manager.currentIndex - 1);
btnNext.onclick = () => loadLevel(manager.currentIndex + 1);
btnReset.onclick = () => loadLevel(manager.currentIndex);
btnSelect.onclick = openLevelModal;
btnCloseModal.onclick = () => levelModal.classList.add('hidden');
btnOverlayReplay.onclick = () => loadLevel(manager.currentIndex);

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;

  if (state && !state.won && !state.failed) {
    updateHazards(state, dt, elapsed);
    const allSatisfied = updateIons(state, dt);
    traceBeams(state, dt);

    const satisfiedCount = state.receivers.filter(
      (r) => (r.ionActiveStreams || 0) >= (r.requiredStreams || 1)
    ).length;
    statusReadout.textContent = `Receivers: ${satisfiedCount} / ${state.receivers.length}`;

    if (state.failed) {
      sound.playOverload();
      showOverlay(
        'Quadrupole Overload!',
        'A quadrupole node exceeded its thermal limit. Resetting will clear the core.',
        'Retry Level',
        () => loadLevel(manager.currentIndex)
      );
    } else if (allSatisfied) {
      state.won = true;
      manager.markCompleted(manager.currentIndex);
      btnNext.disabled = manager.currentIndex >= manager.total - 1 || !manager.isUnlocked(manager.currentIndex + 1);
      sound.playWin();
      const isFinal = manager.currentIndex === manager.total - 1;
      showOverlay(
        isFinal ? 'Cobalt Core Stabilized!' : `Level ${state.id} Complete`,
        isFinal
          ? 'All 6 levels mastered. The Cobalt Core is fully synchronized.'
          : `${state.name} alignment stabilized.`,
        isFinal ? 'Play Again from Level 1' : 'Next Level',
        () => loadLevel(isFinal ? 0 : manager.currentIndex + 1)
      );
    }
  }

  if (state) {
    renderScene(ctx, state, elapsed);
  }

  requestAnimationFrame(loop);
}

loadLevel(0);
requestAnimationFrame(loop);
