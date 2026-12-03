import { sound } from './audio.js';

export class InputHandler {
  constructor(canvas, getLevelState, onReset) {
    this.canvas = canvas;
    this.getLevelState = getLevelState;
    this.onReset = onReset;
    this.draggingNode = null;
    this.dragStartAngle = 0;
    this.pointerDownPos = null;
    this.hasDragged = false;

    this._bindEvents();
  }

  _getCanvasPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      const state = this.getLevelState();
      if (!state || state.won || state.failed) return;

      const pos = this._getCanvasPos(e);
      this.pointerDownPos = pos;
      this.hasDragged = false;

      // Find closest interactive node within radius
      const hit = state.nodes.find((n) => {
        if (n.locked) return false;
        const dx = pos.x - n.x;
        const dy = pos.y - n.y;
        return Math.hypot(dx, dy) <= (n.radius || 24) + 8;
      });

      if (hit) {
        this.draggingNode = hit;
        this.canvas.setPointerCapture(e.pointerId);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.draggingNode) return;
      const pos = this._getCanvasPos(e);
      const dist = Math.hypot(pos.x - this.pointerDownPos.x, pos.y - this.pointerDownPos.y);
      if (dist > 6) {
        this.hasDragged = true;
      }

      if (this.hasDragged && this.draggingNode.rotatable !== false) {
        const angle = Math.atan2(pos.y - this.draggingNode.y, pos.x - this.draggingNode.x);
        // Snap to 15-degree increments for clean alignment
        const snap = Math.PI / 12;
        this.draggingNode.angle = Math.round(angle / snap) * snap;
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!this.draggingNode) return;
      if (!this.hasDragged) {
        // Click action: toggle polarity for coils, or rotate +30 deg for relays/prisms
        if (this.draggingNode.type === 'coil') {
          this.draggingNode.polarity *= -1;
          sound.playClick(this.draggingNode.polarity > 0 ? 640 : 420);
        } else if (this.draggingNode.rotatable !== false) {
          this.draggingNode.angle += Math.PI / 12;
          sound.playClick(520);
        }
      } else {
        sound.playClick(480);
      }
      this.draggingNode = null;
    });

    this.canvas.addEventListener('pointercancel', () => {
      this.draggingNode = null;
      this.hasDragged = false;
      this.pointerDownPos = null;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'r' || e.key === 'R') {
        this.onReset();
      }
    });
  }
}
