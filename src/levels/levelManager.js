import { createLevel1 } from './level1.js';
import { createLevel2 } from './level2.js';
import { createLevel3 } from './level3.js';
import { createLevel4 } from './level4.js';
import { createLevel5 } from './level5.js';
import { createLevel6 } from './level6.js';

export const LEVELS = [
  createLevel1,
  createLevel2,
  createLevel3,
  createLevel4,
  createLevel5,
  createLevel6,
];

const STORAGE_KEY = 'cobalt_quadrupole_completed';

export class LevelManager {
  constructor() {
    this.currentIndex = 0;
    this.completed = this._loadSaved();
  }

  _loadSaved() {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(
        parsed.filter((i) => Number.isInteger(i) && i >= 0 && i < LEVELS.length)
      );
    } catch {
      return new Set();
    }
  }

  _save() {
    try {
      globalThis.localStorage?.setItem(
        STORAGE_KEY,
        JSON.stringify([...this.completed])
      );
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  get total() {
    return LEVELS.length;
  }

  isUnlocked(index) {
    return index === 0 || this.completed.has(index - 1);
  }

  load(index) {
    const target = Math.max(0, Math.min(LEVELS.length - 1, index));
    if (!this.isUnlocked(target)) return null;
    this.currentIndex = target;
    return LEVELS[this.currentIndex]();
  }

  markCompleted(index) {
    this.completed.add(index);
    this._save();
  }

  resetProgress() {
    this.completed.clear();
    try {
      globalThis.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  getMetadata() {
    return LEVELS.map((factory, idx) => {
      const lvl = factory();
      return {
        index: idx,
        id: lvl.id,
        name: lvl.name,
        unlocked: this.isUnlocked(idx),
        completed: this.completed.has(idx),
      };
    });
  }
}
