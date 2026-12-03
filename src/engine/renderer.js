const COLOR_MAP = {
  cobalt: '#38bdf8',
  amber: '#f59e0b',
  emerald: '#10b981',
  white: '#e2e8f0',
  any: '#a78bfa',
};

export function renderScene(ctx, state, elapsed) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();

  // Subtle technical grid (20px minor, 40px major)
  ctx.strokeStyle = 'rgba(31, 41, 55, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 20; x < width; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 20; y < height; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(31, 41, 55, 0.55)';
  ctx.beginPath();
  for (let x = 0; x <= width; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Draw hazards (walls, gates, tremor pillars)
  for (const h of state.hazards) {
    if (h.type === 'wall') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
    } else if (h.type === 'gate') {
      const c = COLOR_MAP[h.allowedColor] || '#38bdf8';
      ctx.fillStyle = `${c}22`;
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
    } else if (h.type === 'tremor_pillar') {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, h.y + h.h / 2, 85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
    }
  }

  // Draw beams (crisp aiming preview at 0.35 opacity)
  for (const b of state.beams) {
    const c = COLOR_MAP[b.color] || '#38bdf8';
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = c;
    ctx.lineWidth = 3 * Math.min(1.4, b.power || 1);
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw moving ions
  if (state.ions && state.ions.length > 0) {
    for (const ion of state.ions) {
      const c = COLOR_MAP[ion.color] || '#38bdf8';
      const r = 4 * Math.min(1.4, ion.power || 1);
      ctx.save();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(ion.x, ion.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ion.x, ion.y, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw absorption sparks
  if (state.sparks && state.sparks.length > 0) {
    for (const sp of state.sparks) {
      const c = COLOR_MAP[sp.color] || '#38bdf8';
      const alpha = Math.max(0, Math.min(1, sp.life / 0.25));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 6 + (1 - alpha) * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Draw emitters
  for (const em of state.emitters) {
    const c = COLOR_MAP[em.color] || '#38bdf8';
    ctx.save();
    ctx.translate(em.x, em.y);
    ctx.rotate(em.angle);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = c;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Nozzle
    ctx.fillStyle = c;
    ctx.fillRect(10, -4, 12, 8);
    ctx.restore();
  }

  // Draw interactive nodes
  for (const n of state.nodes) {
    const r = n.radius || 20;
    ctx.save();
    ctx.translate(n.x, n.y);

    if (n.type === 'coil') {
      const col = n.polarity > 0 ? '#38bdf8' : '#f59e0b';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.polarity > 0 ? '+' : '−', 0, 1);
    } else {
      ctx.rotate(n.angle || 0);
      ctx.fillStyle = n.isHit ? '#1e293b' : '#0f172a';
      ctx.strokeStyle =
        n.type === 'prism'
          ? '#a78bfa'
          : n.type === 'quadrupole'
          ? '#f43f5e'
          : '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Direction indicator
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(r - 3, 0);
      ctx.stroke();

      // Arrowhead
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(r + 2, 0);
      ctx.lineTo(r - 7, -5);
      ctx.lineTo(r - 7, 5);
      ctx.closePath();
      ctx.fill();

      // Four-pole N/S/N/S markers for quadrupole nodes
      if (n.type === 'quadrupole') {
        const fieldR = n.fieldRadius || 75;
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, fieldR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        const poles = n.poles || ['N', 'S', 'N', 'S'];
        for (let i = 0; i < 4; i++) {
          const pAngle = (i * Math.PI) / 2;
          const px = Math.cos(pAngle) * (r - 2);
          const py = Math.sin(pAngle) * (r - 2);
          const isNorth = poles[i] === 'N';

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-n.angle || 0);
          ctx.fillStyle = isNorth ? '#38bdf8' : '#f59e0b';
          ctx.beginPath();
          ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#030712';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(poles[i], 0, 0.5);
          ctx.restore();
        }
      }
    }

    // Quadrupole heat ring
    const heat = n.ionHeat !== undefined ? n.ionHeat : (n.heat || 0);
    if (n.type === 'quadrupole' && heat > 0.02) {
      ctx.rotate(-(n.angle || 0));
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * heat);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Draw receivers
  for (const rec of state.receivers) {
    const r = rec.radius || 24;
    const c = COLOR_MAP[rec.requiredColor] || '#38bdf8';
    const active = rec.ionActiveStreams || 0;
    const satisfied = active >= (rec.requiredStreams || 1);
    const pulse = satisfied ? 1 + Math.sin(elapsed * 6) * 0.08 : 1;

    ctx.save();
    ctx.translate(rec.x, rec.y);
    ctx.scale(pulse, pulse);

    ctx.fillStyle = satisfied ? `${c}33` : '#0f172a';
    ctx.strokeStyle = c;
    ctx.lineWidth = satisfied ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner core
    ctx.fillStyle = satisfied ? c : '#334155';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
    ctx.fill();

    if ((rec.requiredStreams || 1) > 1) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${active}/${rec.requiredStreams}`, 0, 1);
    }

    ctx.restore();
  }
  ctx.restore();
}
