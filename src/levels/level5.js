// Level 5 – Quadrupole Overload
// Symmetrical 4-quadrant reactor room with 4 linked quadrupole nodes.
export function createLevel5() {
  return {
    id: 5,
    name: 'Quadrupole Overload',
    objective: 'Balance both high-energy beams across separate quadrupoles without overloading any node.',
    emitters: [
      { id: 'e1', x: 100, y: 160, angle: 0, color: 'cobalt', power: 0.9 },
      { id: 'e2', x: 100, y: 440, angle: 0, color: 'emerald', power: 0.9 },
    ],
    nodes: [
      { id: 'q1', type: 'quadrupole', x: 360, y: 160, angle: Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'q2', type: 'quadrupole', x: 360, y: 440, angle: -Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'q3', type: 'quadrupole', x: 620, y: 160, angle: Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'q4', type: 'quadrupole', x: 620, y: 440, angle: -Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
    ],
    hazards: [
      { type: 'wall', x: 470, y: 250, w: 40, h: 100 },
    ],
    receivers: [
      { id: 'r1', x: 830, y: 240, radius: 24, requiredColor: 'cobalt', requiredStreams: 1 },
      { id: 'r2', x: 830, y: 360, radius: 24, requiredColor: 'emerald', requiredStreams: 1 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
