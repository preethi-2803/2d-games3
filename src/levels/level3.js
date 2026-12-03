// Level 3 – Winding Current
// Serpentine S-curve cavern with 3 polarity-toggleable current coils.
export function createLevel3() {
  return {
    id: 3,
    name: 'Winding Current',
    objective: 'Click the magnetic coils (+ / −) to bend the beam around the cavern walls.',
    emitters: [
      { id: 'e1', x: 120, y: 180, angle: 0, color: 'cobalt', power: 1 },
    ],
    nodes: [
      { id: 'c1', type: 'coil', x: 260, y: 180, polarity: -1, deflection: Math.PI / 2, radius: 22 },
      { id: 'c2', type: 'coil', x: 260, y: 380, polarity: 1, deflection: Math.PI / 2, radius: 22 },
      { id: 'c3', type: 'coil', x: 480, y: 380, polarity: 1, deflection: Math.PI / 2, radius: 22 },
      { id: 'n1', type: 'relay', x: 480, y: 180, angle: Math.PI / 2, radius: 20 },
    ],
    hazards: [
      { type: 'wall', x: 170, y: 240, w: 36, h: 260 },
      { type: 'wall', x: 350, y: 80, w: 36, h: 240 },
      { type: 'wall', x: 560, y: 240, w: 36, h: 260 },
    ],
    receivers: [
      { id: 'r1', x: 660, y: 180, radius: 25, requiredColor: 'cobalt', requiredStreams: 1 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
