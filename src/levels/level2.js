// Level 2 – Chromatic Passage
// Split-corridor layout with central prism chamber and 2 color-locked gates.
export function createLevel2() {
  return {
    id: 2,
    name: 'Chromatic Passage',
    objective: 'Split the beam with the prism and route Cobalt & Amber through their matching gates.',
    emitters: [
      { id: 'e1', x: 100, y: 300, angle: 0, color: 'white', power: 1.2 },
    ],
    nodes: [
      {
        id: 'p1',
        type: 'prism',
        x: 320,
        y: 300,
        angle: Math.PI / 6,
        radius: 24,
        splitOffsets: [-0.55, 0.55],
        splitColors: ['cobalt', 'amber'],
      },
      { id: 'n1', type: 'relay', x: 540, y: 160, angle: Math.PI / 2, radius: 20 },
      { id: 'n2', type: 'relay', x: 540, y: 440, angle: -Math.PI / 2, radius: 20 },
    ],
    hazards: [
      { type: 'wall', x: 420, y: 240, w: 30, h: 120 },
      { type: 'gate', x: 650, y: 100, w: 22, h: 130, allowedColor: 'cobalt' },
      { type: 'gate', x: 650, y: 370, w: 22, h: 130, allowedColor: 'amber' },
    ],
    receivers: [
      { id: 'r1', x: 830, y: 160, radius: 24, requiredColor: 'cobalt', requiredStreams: 1 },
      { id: 'r2', x: 830, y: 440, radius: 24, requiredColor: 'amber', requiredStreams: 1 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
