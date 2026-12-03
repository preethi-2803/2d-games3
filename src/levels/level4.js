// Level 4 – Ore Tremors
// Fault-line grid with 4 oscillating ore pillars on timed tremor cycles.
export function createLevel4() {
  return {
    id: 4,
    name: 'Ore Tremors',
    objective: 'Route the beam through the shifting ore pillars to reach the receiver.',
    emitters: [
      { id: 'e1', x: 90, y: 300, angle: 0, color: 'amber', power: 1 },
    ],
    nodes: [
      { id: 'n1', type: 'relay', x: 260, y: 300, angle: -Math.PI / 4, radius: 20 },
      { id: 'n2', type: 'relay', x: 468, y: 180, angle: Math.PI / 4, radius: 20 },
      { id: 'n3', type: 'relay', x: 648, y: 360, angle: 0, radius: 20 },
    ],
    hazards: [
      { type: 'tremor_pillar', baseX: 350, baseY: 160, x: 350, y: 160, w: 32, h: 110, axis: 'y', amplitude: 75, speed: 1.5, phase: 0 },
      { type: 'tremor_pillar', baseX: 560, baseY: 190, x: 560, y: 190, w: 32, h: 110, axis: 'y', amplitude: 80, speed: 1.8, phase: 1.5 },
      { type: 'tremor_pillar', baseX: 350, baseY: 360, x: 350, y: 360, w: 32, h: 100, axis: 'y', amplitude: 65, speed: 1.3, phase: 3.1 },
      { type: 'tremor_pillar', baseX: 740, baseY: 220, x: 740, y: 220, w: 32, h: 100, axis: 'y', amplitude: 70, speed: 1.6, phase: 0.8 },
    ],
    receivers: [
      { id: 'r1', x: 860, y: 360, radius: 25, requiredColor: 'amber', requiredStreams: 1 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
