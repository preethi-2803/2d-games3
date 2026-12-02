// Level 3 – Winding Current
// Serpentine S-curve cavern with 3 polarity-toggleable current coils.
export function createLevel3() {
  return {
    id: 3,
    name: 'Winding Current',
    objective: 'Click the magnetic coils (+ / −) to bend the beam around the cavern walls.',
    emitters: [
      { id: 'e1', x: 90, y: 140, angle: 0, color: 'cobalt', power: 1 },
    ],
    nodes: [
      { id: 'c1', type: 'coil', x: 300, y: 140, polarity: -1, deflection: Math.PI / 2, radius: 22 },
      { id: 'c2', type: 'coil', x: 300, y: 440, polarity: 1, deflection: Math.PI / 2, radius: 22 },
      { id: 'c3', type: 'coil', x: 620, y: 440, polarity: 1, deflection: Math.PI / 2, radius: 22 },
      { id: 'n1', type: 'relay', x: 620, y: 160, angle: 0, radius: 20 },
    ],
    hazards: [
      { type: 'wall', x: 180, y: 220, w: 40, h: 320 },
      { type: 'wall', x: 430, y: 60, w: 40, h: 300 },
      { type: 'wall', x: 720, y: 240, w: 40, h: 300 },
    ],
    receivers: [
      { id: 'r1', x: 850, y: 160, radius: 25, requiredColor: 'cobalt', requiredStreams: 1 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
