// Level 1 – First Alignment
// Open rectangular chamber with 2 fixed emitters and 3 rotatable relay nodes.
export function createLevel1() {
  return {
    id: 1,
    name: 'First Alignment',
    objective: 'Rotate the relay nodes to route both beams into the receiver core.',
    emitters: [
      { id: 'e1', x: 100, y: 180, angle: 0, color: 'cobalt', power: 1 },
      { id: 'e2', x: 100, y: 420, angle: 0, color: 'cobalt', power: 1 },
    ],
    nodes: [
      { id: 'n1', type: 'relay', x: 340, y: 180, angle: Math.PI / 2, radius: 22 },
      { id: 'n2', type: 'relay', x: 340, y: 420, angle: -Math.PI / 4, radius: 22 },
      { id: 'n3', type: 'relay', x: 620, y: 300, angle: Math.PI, radius: 22 },
    ],
    hazards: [
      { type: 'wall', x: 460, y: 120, w: 30, h: 140 },
      { type: 'wall', x: 460, y: 340, w: 30, h: 140 },
    ],
    receivers: [
      { id: 'r1', x: 840, y: 300, radius: 26, requiredColor: 'cobalt', requiredStreams: 2 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
