// Level 1 – First Alignment
// Open rectangular chamber with 2 fixed emitters and 3 rotatable relay nodes.
export function createLevel1() {
  return {
    id: 1,
    name: 'First Alignment',
    objective: 'Route both asymmetric beams around the walls into the receiver core.',
    emitters: [
      { id: 'e1', x: 100, y: 160, angle: 0, color: 'cobalt', power: 1 },
      { id: 'e2', x: 100, y: 460, angle: 0, color: 'cobalt', power: 1 },
    ],
    nodes: [
      { id: 'n1', type: 'relay', x: 280, y: 160, angle: Math.PI / 2, radius: 22 },
      { id: 'n2', type: 'relay', x: 647, y: 460, angle: -Math.PI / 2, radius: 22 },
      { id: 'n3', type: 'relay', x: 480, y: 360, angle: Math.PI, radius: 22 },
    ],
    hazards: [
      { type: 'wall', x: 400, y: 110, w: 30, h: 160 },
      { type: 'wall', x: 350, y: 310, w: 30, h: 110 },
    ],
    receivers: [
      { id: 'r1', x: 820, y: 360, radius: 26, requiredColor: 'cobalt', requiredStreams: 2 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
