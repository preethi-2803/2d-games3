const MAX_BEAM_DEPTH = 16;
const MAX_RAY_DIST = 1400;
const ION_SPEED = 260;
const ION_EMIT_INTERVAL = 0.14;
const ION_MAX_AGE = 4.0;
const MAX_IONS = 120;
const ION_RECEIVER_WINDOW = 0.6;
const ION_QUAD_WINDOW = 0.20;
const TREMOR_FIELD_RADIUS = 85;
const TREMOR_FIELD_STRENGTH = 0.28;

function segmentCircleHit(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(cx - x1, cy - y1) <= r;
  const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
  const px = x1 + t * dx;
  const py = y1 + t * dy;
  return Math.hypot(cx - px, cy - py) <= r;
}

function segmentRectHit(x1, y1, x2, y2, rx, ry, rw, rh) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tmin = 0;
  let tmax = 1;

  if (dx === 0) {
    if (x1 < rx || x1 > rx + rw) return false;
  } else {
    const invX = 1 / dx;
    let t1 = (rx - x1) * invX;
    let t2 = (rx + rw - x1) * invX;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }

  if (dy === 0) {
    if (y1 < ry || y1 > ry + rh) return false;
  } else {
    const invY = 1 / dy;
    let t1 = (ry - y1) * invY;
    let t2 = (ry + rh - y1) * invY;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }

  return true;
}

function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  let disc = b * b - 4 * c;
  if (disc < 0) return null;
  disc = Math.sqrt(disc);
  const t1 = (-b - disc) / 2;
  const t2 = (-b + disc) / 2;
  if (t1 > 2) return t1;
  if (t2 > 2) return t2;
  return null;
}

function rayRectIntersect(ox, oy, dx, dy, rx, ry, rw, rh) {
  const invX = dx !== 0 ? 1 / dx : 1e9;
  const invY = dy !== 0 ? 1 / dy : 1e9;

  const t1 = (rx - ox) * invX;
  const t2 = (rx + rw - ox) * invX;
  const t3 = (ry - oy) * invY;
  const t4 = (ry + rh - oy) * invY;

  const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
  const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

  if (tmax < 0 || tmin > tmax) return null;
  const t = tmin > 2 ? tmin : tmax > 2 ? tmax : null;
  return t;
}

export function updateHazards(state, dt, elapsed) {
  for (const h of state.hazards) {
    if (h.type === 'gate' && Array.isArray(h.cycleColors) && h.cycleColors.length > 0) {
      const period = h.cyclePeriod || 1.8;
      const idx = Math.floor(elapsed / period) % h.cycleColors.length;
      h.allowedColor = h.cycleColors[idx];
    }
    if (h.type === 'tremor_pillar') {
      h.prevX = h.x;
      h.prevY = h.y;
      const phase = elapsed * (h.speed || 1.4) + (h.phase || 0);
      const offset = Math.sin(phase) * (h.amplitude || 60);
      if (h.axis === 'x') {
        h.x = h.baseX + offset;
      } else {
        h.y = h.baseY + offset;
      }
    }
  }
}

export function traceBeams(state, dt) {
  const segments = [];

  for (const n of state.nodes) {
    n.isHit = false;
  }

  function castRay(ox, oy, angle, color, power, depth, ignoreNodeId = null, visitedFields = new Set()) {
    if (depth > MAX_BEAM_DEPTH) return;

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    let closestT = MAX_RAY_DIST;
    let hitTarget = null;
    let hitKind = null;

    // Check walls, gates, and tremor pillars
    for (const h of state.hazards) {
      const t = rayRectIntersect(ox, oy, dx, dy, h.x, h.y, h.w, h.h);
      if (t !== null && t < closestT) {
        if (h.type === 'gate' && h.allowedColor === color) {
          continue; // Matching color passes through
        }
        closestT = t;
        hitTarget = h;
        hitKind = 'hazard';
      }
    }

    // Check interactive nodes (and quadrupole outer field zones)
    for (const n of state.nodes) {
      if (n.id === ignoreNodeId) continue;
      const r = n.radius || 20;
      const t = rayCircleIntersect(ox, oy, dx, dy, n.x, n.y, r);
      if (t !== null && t < closestT) {
        closestT = t;
        hitTarget = n;
        hitKind = 'node';
      }

      if (n.type === 'quadrupole' && !visitedFields.has(n.id)) {
        const fieldR = n.fieldRadius || 75;
        const ft = rayCircleIntersect(ox, oy, dx, dy, n.x, n.y, fieldR);
        if (ft !== null && ft < closestT) {
          closestT = ft;
          hitTarget = n;
          hitKind = 'field';
        }
      }
    }

    // Check receivers
    for (const rec of state.receivers) {
      const r = rec.radius || 24;
      const t = rayCircleIntersect(ox, oy, dx, dy, rec.x, rec.y, r);
      if (t !== null && t < closestT) {
        closestT = t;
        hitTarget = rec;
        hitKind = 'receiver';
      }
    }

    let ex = ox + dx * closestT;
    let ey = oy + dy * closestT;
    if (!hitTarget) {
      const boardT = rayRectIntersect(ox, oy, dx, dy, 0, 0, 960, 600);
      if (boardT !== null && boardT < closestT) {
        ex = ox + dx * boardT;
        ey = oy + dy * boardT;
      }
    }

    segments.push({ x1: ox, y1: oy, x2: ex, y2: ey, color, power });

    if (!hitTarget) return;

    if (hitKind === 'field') {
      const fieldR = hitTarget.fieldRadius || 75;
      const strength = hitTarget.fieldStrength || 0.35;
      const tProj = (hitTarget.x - ox) * dx + (hitTarget.y - oy) * dy;
      const tEval = Math.max(closestT, tProj);
      const px = ox + dx * tEval;
      const py = oy + dy * tEval;
      const relX = px - hitTarget.x;
      const relY = py - hitTarget.y;
      const theta = hitTarget.angle || 0;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const u = relX * cosT + relY * sinT;
      const v = -relX * sinT + relY * cosT;
      const dist = Math.hypot(u, v);
      const falloff = Math.max(0, 1 - dist / fieldR);
      const phi = Math.atan2(v, u);
      const delta = Math.max(-strength, Math.min(strength, strength * falloff * Math.sin(2 * phi)));

      const nextVisited = new Set(visitedFields);
      nextVisited.add(hitTarget.id);
      castRay(ex, ey, angle + delta, color, power, depth + 1, ignoreNodeId, nextVisited);
      return;
    }

    if (hitKind === 'receiver') {
      return;
    }

    if (hitKind === 'node') {
      hitTarget.isHit = true;

      if (hitTarget.type === 'relay') {
        castRay(hitTarget.x, hitTarget.y, hitTarget.angle, color, power, depth + 1, hitTarget.id);
      } else if (hitTarget.type === 'prism') {
        const offsets = hitTarget.splitOffsets || [-0.45, 0.45];
        const colors = hitTarget.splitColors || ['cobalt', 'amber'];
        offsets.forEach((off, idx) => {
          castRay(
            hitTarget.x,
            hitTarget.y,
            hitTarget.angle + off,
            colors[idx % colors.length],
            power * 0.75,
            depth + 1,
            hitTarget.id
          );
        });
      } else if (hitTarget.type === 'coil') {
        const bend = (hitTarget.deflection || Math.PI / 3) * hitTarget.polarity;
        castRay(hitTarget.x, hitTarget.y, angle + bend, color, power, depth + 1, hitTarget.id);
      } else if (hitTarget.type === 'quadrupole') {
        castRay(hitTarget.x, hitTarget.y, hitTarget.angle, color, power, depth + 1, hitTarget.id);
      }
    }
  }

  for (const em of state.emitters) {
    castRay(em.x, em.y, em.angle, em.color || 'cobalt', em.power || 1, 0);
  }

  state.beams = segments;
}

export function updateIons(state, dt) {
  if (!state.ions) state.ions = [];
  if (!state.sparks) state.sparks = [];
  if (typeof state.ionEmitTimer !== 'number') state.ionEmitTimer = 0;
  if (typeof state.ionClock !== 'number') state.ionClock = 0;
  state.ionClock += dt;

  state.ionEmitTimer += dt;
  while (state.ionEmitTimer >= ION_EMIT_INTERVAL) {
    state.ionEmitTimer -= ION_EMIT_INTERVAL;
    for (const em of state.emitters) {
      if (state.ions.length >= MAX_IONS) break;
      state.ions.push({
        x: em.x,
        y: em.y,
        vx: Math.cos(em.angle) * ION_SPEED,
        vy: Math.sin(em.angle) * ION_SPEED,
        color: em.color || 'cobalt',
        power: em.power || 1,
        streamId: em.id,
        age: 0,
      });
    }
  }

  const spawnedChildren = [];

  for (const ion of state.ions) {
    for (const n of state.nodes) {
      if (n.type !== 'quadrupole') continue;
      const fieldR = n.fieldRadius || 75;
      const strength = n.fieldStrength || 0.35;
      const relX = ion.x - n.x;
      const relY = ion.y - n.y;
      const dist = Math.hypot(relX, relY);
      if (dist > 1e-4 && dist < fieldR) {
        const theta = n.angle || 0;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const u = relX * cosT + relY * sinT;
        const v = -relX * sinT + relY * cosT;
        const falloff = Math.max(0, 1 - dist / fieldR);
        const phi = Math.atan2(v, u);
        const omega = strength * falloff * Math.sin(2 * phi) * (ION_SPEED / fieldR);
        const dAngle = omega * dt;
        const cosD = Math.cos(dAngle);
        const sinD = Math.sin(dAngle);
        const nvx = ion.vx * cosD - ion.vy * sinD;
        const nvy = ion.vx * sinD + ion.vy * cosD;
        ion.vx = nvx;
        ion.vy = nvy;
      }
    }

    for (const h of state.hazards) {
      if (h.type !== 'tremor_pillar') continue;
      const hx = h.x + h.w / 2;
      const hy = h.y + h.h / 2;
      const relY = ion.y - hy;
      const dist = Math.hypot(ion.x - hx, relY);
      if (dist > 1e-4 && dist < TREMOR_FIELD_RADIUS) {
        const falloff = 1 - dist / TREMOR_FIELD_RADIUS;
        const sign = relY >= 0 ? 1 : -1;
        const dAngle = sign * TREMOR_FIELD_STRENGTH * falloff * (ION_SPEED / TREMOR_FIELD_RADIUS) * dt;
        const cosD = Math.cos(dAngle);
        const sinD = Math.sin(dAngle);
        const nvx = ion.vx * cosD - ion.vy * sinD;
        const nvy = ion.vx * sinD + ion.vy * cosD;
        ion.vx = nvx;
        ion.vy = nvy;
      }
    }

    const prevX = ion.x;
    const prevY = ion.y;
    ion.x += ion.vx * dt;
    ion.y += ion.vy * dt;
    ion.age += dt;

    for (const h of state.hazards) {
      if (h.type === 'gate' && h.allowedColor !== ion.color) {
        if (segmentRectHit(prevX, prevY, ion.x, ion.y, h.x, h.y, h.w, h.h)) {
          ion.absorbed = true;
          state.sparks.push({ x: ion.x, y: ion.y, color: h.allowedColor || 'cobalt', life: 0.25 });
          break;
        }
      } else if (h.type === 'wall') {
        if (segmentRectHit(prevX, prevY, ion.x, ion.y, h.x, h.y, h.w, h.h)) {
          ion.absorbed = true;
          state.sparks.push({ x: ion.x, y: ion.y, color: ion.color || 'cobalt', life: 0.25 });
          break;
        }
      } else if (h.type === 'tremor_pillar') {
        const hPrevX = typeof h.prevX === 'number' ? h.prevX : h.x;
        const hPrevY = typeof h.prevY === 'number' ? h.prevY : h.y;
        if (segmentRectHit(prevX - hPrevX, prevY - hPrevY, ion.x - h.x, ion.y - h.y, 0, 0, h.w, h.h)) {
          ion.absorbed = true;
          state.sparks.push({ x: ion.x, y: ion.y, color: 'amber', life: 0.25 });
          break;
        }
      }
    }
    if (ion.absorbed) continue;

    for (const n of state.nodes) {
      if ((n.type !== 'relay' && n.type !== 'prism' && n.type !== 'coil' && n.type !== 'quadrupole') || n.id === ion.lastNodeId) continue;
      const r = n.radius || 20;
      if (segmentCircleHit(prevX, prevY, ion.x, ion.y, n.x, n.y, r)) {
        const speed = Math.hypot(ion.vx, ion.vy) || ION_SPEED;
        const exitR = r + 1;
        if (n.type === 'relay' || n.type === 'quadrupole') {
          ion.vx = Math.cos(n.angle) * speed;
          ion.vy = Math.sin(n.angle) * speed;
          ion.x = n.x + Math.cos(n.angle) * exitR;
          ion.y = n.y + Math.sin(n.angle) * exitR;
          ion.lastNodeId = n.id;
          if (n.type === 'quadrupole' && ion.streamId) {
            if (!n.ionQuadTimers) n.ionQuadTimers = new Map();
            n.ionQuadTimers.set(ion.streamId, {
              exp: state.ionClock + ION_QUAD_WINDOW,
              p: ion.power || 1,
            });
          }
        } else if (n.type === 'coil') {
          const outAngle = Math.atan2(ion.vy, ion.vx) + (n.deflection || Math.PI / 3) * n.polarity;
          ion.vx = Math.cos(outAngle) * speed;
          ion.vy = Math.sin(outAngle) * speed;
          ion.x = n.x + Math.cos(outAngle) * exitR;
          ion.y = n.y + Math.sin(outAngle) * exitR;
          ion.lastNodeId = n.id;
        } else if (n.type === 'prism') {
          ion.absorbed = true;
          const offsets = n.splitOffsets || [-0.45, 0.45];
          const colors = n.splitColors || ['cobalt', 'amber'];
          offsets.forEach((off, idx) => {
            if (state.ions.length + spawnedChildren.length >= MAX_IONS) return;
            const outAngle = (n.angle || 0) + off;
            spawnedChildren.push({
              x: n.x + Math.cos(outAngle) * exitR,
              y: n.y + Math.sin(outAngle) * exitR,
              vx: Math.cos(outAngle) * speed,
              vy: Math.sin(outAngle) * speed,
              color: colors[idx % colors.length],
              power: (ion.power || 1) * 0.75,
              streamId: `${ion.streamId}:${idx}`,
              lastNodeId: n.id,
              age: ion.age,
            });
          });
        }
        break;
      }
    }

    if (ion.absorbed) continue;

  for (const rec of state.receivers) {
      if (!rec.ionStreamTimers) rec.ionStreamTimers = new Map();
      const r = rec.radius || 24;
      if (segmentCircleHit(prevX, prevY, ion.x, ion.y, rec.x, rec.y, r)) {
        if (rec.requiredColor === 'any' || rec.requiredColor === ion.color) {
          rec.ionStreamTimers.set(ion.streamId, state.ionClock + ION_RECEIVER_WINDOW);
        }
        ion.absorbed = true;
        break;
      }
    }
  }

  for (const n of state.nodes) {
    if (n.type === 'quadrupole') {
      if (!n.ionQuadTimers) n.ionQuadTimers = new Map();
      let incoming = 0;
      for (const [sid, entry] of n.ionQuadTimers.entries()) {
        if (entry.exp <= state.ionClock) {
          n.ionQuadTimers.delete(sid);
        } else {
          incoming += entry.p;
        }
      }
      const threshold = n.safePower || 1.2;
      if (incoming > threshold) {
        n.ionHeat = Math.min(1, (n.ionHeat || 0) + dt * 0.45 * (incoming - threshold));
      } else {
        n.ionHeat = Math.max(0, (n.ionHeat || 0) - dt * 0.35);
      }
      if (n.ionHeat >= 1) {
        state.failed = true;
      }
    }
  }

  for (const rec of state.receivers) {
    if (!rec.ionStreamTimers) rec.ionStreamTimers = new Map();
    for (const [sid, exp] of rec.ionStreamTimers.entries()) {
      if (exp <= state.ionClock) rec.ionStreamTimers.delete(sid);
    }
    rec.ionActiveStreams = rec.ionStreamTimers.size;
  }

  state.ions = state.ions.filter(
    (ion) =>
      !ion.absorbed &&
      ion.age < ION_MAX_AGE &&
      ion.x >= 0 &&
      ion.x <= 960 &&
      ion.y >= 0 &&
      ion.y <= 600
  );

  for (const child of spawnedChildren) {
    if (state.ions.length >= MAX_IONS) break;
    state.ions.push(child);
  }

  for (const sp of state.sparks) sp.life -= dt;
  state.sparks = state.sparks.filter((sp) => sp.life > 0);

  return (
    state.receivers.length > 0 &&
    state.receivers.every((r) => (r.ionActiveStreams || 0) >= (r.requiredStreams || 1))
  );
}
