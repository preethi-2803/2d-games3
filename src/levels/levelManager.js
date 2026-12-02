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

export class LevelManager {
  constructor() {
    this.currentIndex = 0;
    this.completed = new Set();
  }

  get total() {
    return LEVELS.length;
  }

  load(index) {
    this.currentIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    return LEVELS[this.currentIndex]();
  }

  markCompleted(index) {
    this.completed.add(index);
  }

  getMetadata() {
    return LEVELS.map((factory, idx) => {
      const lvl = factory();
      return {
        index: idx,
        id: lvl.id,
        name: lvl.name,
        completed: this.completed.has(idx),
      };
    });
  }
}
