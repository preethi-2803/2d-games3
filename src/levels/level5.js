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
      { id: 'q1', type: 'quadrupole', x: 320, y: 160, angle: Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'q2', type: 'quadrupole', x: 320, y: 440, angle: -Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'q_shared', type: 'quadrupole', x: 460, y: 300, angle: 0, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'q3', type: 'quadrupole', x: 600, y: 160, angle: Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
      { id: 'q4', type: 'quadrupole', x: 600, y: 440, angle: -Math.PI / 4, radius: 22, fieldRadius: 75, fieldStrength: 0.35, safePower: 1.1, heat: 0, poles: ['N', 'S', 'N', 'S'] },
    ],
    hazards: [],
    receivers: [
      { id: 'r1', x: 820, y: 220, radius: 24, requiredColor: 'cobalt', requiredStreams: 1 },
      { id: 'r2', x: 820, y: 380, radius: 24, requiredColor: 'emerald', requiredStreams: 1 },
    ],
    beams: [],
    won: false,
    failed: false,
  };
}
