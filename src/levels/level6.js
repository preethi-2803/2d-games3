// Level 6 – Cobalt Core
// Multi-ring concentric core chamber: chromatic splitter + winding coils + tremors + quadrupole balance.
export function createLevel6() {
  return {
    id: 6,
    name: 'Cobalt Core',
    objective: 'Synchronize 3 streams into the central Cobalt Core simultaneously without overloading.',
    emitters: [
      { id: 'e1', x: 90, y: 300, angle: 0, color: 'white', power: 1.0 },
      { id: 'e2', x: 480, y: 70, angle: Math.PI / 2, color: 'cobalt', power: 0.9 },
    ],
    nodes: [
      {
        id: 'p1',
        type: 'prism',
        x: 240,
        y: 300,
        angle: 0,
        radius: 23,
        splitOffsets: [-0.55, 0.55],
        splitColors: ['cobalt', 'amber'],
      },
      { id: 'c1', type: 'coil', x: 390, y: 208, polarity: 1, deflection: Math.PI / 2.5, radius: 21 },
      { id: 'q1', type: 'quadrupole', x: 390, y: 392, angle: -Math.PI / 4, radius: 21, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'n1', type: 'relay', x: 640, y: 160, angle: Math.PI * 0.75, radius: 20 },
      { id: 'n2', type: 'relay', x: 640, y: 440, angle: -Math.PI * 0.75, radius: 20 },
    ],
    hazards: [
      { type: 'tremor_pillar', baseX: 300, baseY: 190, x: 300, y: 190, w: 26, h: 80, axis: 'y', amplitude: 45, speed: 1.4, phase: 0 },
      { type: 'tremor_pillar', baseX: 560, baseY: 260, x: 560, y: 260, w: 26, h: 80, axis: 'y', amplitude: 55, speed: 1.6, phase: 2.1 },
    ],
    receivers: [
      { id: 'r_core', x: 480, y: 300, radius: 30, requiredColor: 'any', requiredStreams: 3 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
