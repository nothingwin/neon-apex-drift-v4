// NEON APEX DRIFT v4 — render/decor.js
// Trackside dressing, seeded per circuit so it never changes between
// loads: harbour cranes and containers, volcano rocks and lava cracks,
// dock cranes, dune palms and cacti, glacier pines and ice shards, plus
// billboards with the game's own slogans, lamp posts and tyre stacks.
// Items are culled to the camera view before drawing.

import { makeRng, range, pick } from '../rng.js';
import { hashSeed } from '../rng.js';

const BILLBOARDS = [
  'APEX ENERGY', 'NEON BAY 24H', 'DRIFT OR DIE', 'VEX-9 WORKS',
  'SOLAR FLARE GP', 'TURBO COLA', 'NITRO-X', 'APEX CHAMPIONSHIP',
];

export function buildDecor(circuit) {
  const rng = makeRng(hashSeed(circuit.def.id + '-decor'));
  const items = [];
  const theme = circuit.def.decor;
  const L = circuit.length;
  // Scatter items along the track, offset well outside the asphalt.
  for (let s = 0; s < L; s += 60 + rng() * 90) {
    const side = rng() < 0.5 ? -1 : 1;
    const off = circuit.halfWidth + 60 + rng() * 180;
    const pose = circuit.poseAt(s, side * off);
    const roll = rng();
    if (theme === 'harbour' || theme === 'containers' || theme === 'docks') {
      if (roll < 0.35) items.push({ kind: 'container', x: pose.x, y: pose.y, w: 60 + rng() * 40, h: 26, rot: pose.angle + (rng() - 0.5) * 0.4, color: pick(rng, ['#ff2a6d', '#22e6ff', '#ffd319', '#7CFF6B']) });
      else if (roll < 0.55) items.push({ kind: 'crane', x: pose.x, y: pose.y, h: 150 + rng() * 80, color: '#ffd319' });
      else if (roll < 0.75) items.push({ kind: 'billboard', x: pose.x, y: pose.y, rot: pose.angle, text: pick(rng, BILLBOARDS), color: pick(rng, ['#22e6ff', '#ff2a6d', '#ffd319']) });
      else items.push({ kind: 'tires', x: pose.x, y: pose.y, n: 3 + Math.floor(rng() * 4) });
    } else if (theme === 'volcano') {
      if (roll < 0.4) items.push({ kind: 'rock', x: pose.x, y: pose.y, r: 18 + rng() * 30 });
      else if (roll < 0.6) items.push({ kind: 'lava', x: pose.x, y: pose.y, r: 14 + rng() * 22 });
      else if (roll < 0.8) items.push({ kind: 'billboard', x: pose.x, y: pose.y, rot: pose.angle, text: pick(rng, BILLBOARDS), color: '#ff7a2a' });
      else items.push({ kind: 'tires', x: pose.x, y: pose.y, n: 3 + Math.floor(rng() * 4) });
    } else if (theme === 'dunes') {
      if (roll < 0.4) items.push({ kind: 'palm', x: pose.x, y: pose.y, h: 46 + rng() * 30 });
      else if (roll < 0.6) items.push({ kind: 'cactus', x: pose.x, y: pose.y, h: 22 + rng() * 18 });
      else if (roll < 0.8) items.push({ kind: 'billboard', x: pose.x, y: pose.y, rot: pose.angle, text: pick(rng, BILLBOARDS), color: '#ffb347' });
      else items.push({ kind: 'rock', x: pose.x, y: pose.y, r: 14 + rng() * 20 });
    } else if (theme === 'glacier') {
      if (roll < 0.45) items.push({ kind: 'pine', x: pose.x, y: pose.y, h: 50 + rng() * 40 });
      else if (roll < 0.65) items.push({ kind: 'ice', x: pose.x, y: pose.y, r: 16 + rng() * 26 });
      else if (roll < 0.85) items.push({ kind: 'billboard', x: pose.x, y: pose.y, rot: pose.angle, text: pick(rng, BILLBOARDS), color: '#8affd8' });
      else items.push({ kind: 'tires', x: pose.x, y: pose.y, n: 3 + Math.floor(rng() * 4) });
    } else if (theme === 'marina') {
      // Marina Lights: yachts at anchor behind the barriers — containers
      // and cranes in hot pink and cyan, the harbour dressed for the night.
      if (roll < 0.3) items.push({ kind: 'container', x: pose.x, y: pose.y, w: 60 + rng() * 40, h: 26, rot: pose.angle + (rng() - 0.5) * 0.4, color: pick(rng, ['#ff2a6d', '#22e6ff', '#ff5ce1', '#ffd319']) });
      else if (roll < 0.5) items.push({ kind: 'crane', x: pose.x, y: pose.y, h: 150 + rng() * 80, color: '#ff2a6d' });
      else if (roll < 0.75) items.push({ kind: 'billboard', x: pose.x, y: pose.y, rot: pose.angle, text: pick(rng, BILLBOARDS), color: '#ff5ce1' });
      else items.push({ kind: 'rock', x: pose.x, y: pose.y, r: 14 + rng() * 20 });
    } else if (theme === 'alpine') {
      // Summit Switchback: pines on the inside of the hairpins, ice on the
      // exposed ridge, violet billboards marking the climb.
      if (roll < 0.4) items.push({ kind: 'pine', x: pose.x, y: pose.y, h: 46 + rng() * 36 });
      else if (roll < 0.6) items.push({ kind: 'rock', x: pose.x, y: pose.y, r: 18 + rng() * 30 });
      else if (roll < 0.8) items.push({ kind: 'billboard', x: pose.x, y: pose.y, rot: pose.angle, text: pick(rng, BILLBOARDS), color: '#b967ff' });
      else items.push({ kind: 'ice', x: pose.x, y: pose.y, r: 14 + rng() * 22 });
    } else {
      items.push({ kind: 'lamp', x: pose.x, y: pose.y });
    }
  }
  // Lamp posts ring the whole track, every ~260px, alternating sides.
  for (let s = 130; s < L; s += 260) {
    const side = (Math.floor(s / 260) % 2 === 0) ? -1 : 1;
    const pose = circuit.poseAt(s, side * (circuit.halfWidth + 26));
    items.push({ kind: 'lamp', x: pose.x, y: pose.y });
  }
  return items;
}

export function drawDecor(ctx, items, cam, viewW, viewH) {
  const hw = viewW / cam.zoom / 2 + 160;
  const hh = viewH / cam.zoom / 2 + 160;
  for (const it of items) {
    if (Math.abs(it.x - cam.x) > hw || Math.abs(it.y - cam.y) > hh) continue;
    ctx.save();
    ctx.translate(it.x, it.y);
    switch (it.kind) {
      case 'container': {
        ctx.rotate(it.rot);
        ctx.fillStyle = '#0c1226';
        ctx.fillRect(-it.w / 2 - 3, -it.h / 2 - 3, it.w + 6, it.h + 6);
        ctx.fillStyle = it.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(-it.w / 2, -it.h / 2, it.w, it.h);
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = '#000';
        for (let i = -it.w / 2 + 6; i < it.w / 2 - 4; i += 10) ctx.fillRect(i, -it.h / 2, 3, it.h);
        break;
      }
      case 'crane': {
        ctx.strokeStyle = '#8a7a2a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-14, 0); ctx.lineTo(0, -it.h); ctx.lineTo(14, 0);
        ctx.moveTo(0, -it.h); ctx.lineTo(70, -it.h + 26);
        ctx.stroke();
        ctx.fillStyle = '#ffd319';
        ctx.fillRect(-6, -it.h - 8, 12, 10);
        break;
      }
      case 'billboard': {
        // Keep the text readable: flip billboards whose road angle would
        // turn them upside-down.
        let rot = it.rot;
        if (Math.cos(rot) < 0) rot += Math.PI;
        ctx.rotate(rot);
        ctx.fillStyle = '#0a0e20';
        ctx.fillRect(-52, -26, 104, 44);
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(-52, -26, 104, 44);
        ctx.fillStyle = it.color;
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.text, 0, -3, 96);
        break;
      }
      case 'tires': {
        ctx.fillStyle = '#11141f';
        for (let i = 0; i < it.n; i++) {
          const a = (i / it.n) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 10, Math.sin(a) * 10, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#2a3352';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        break;
      }
      case 'rock': {
        ctx.fillStyle = '#241a20';
        ctx.beginPath();
        ctx.arc(0, 0, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3a2430';
        ctx.beginPath();
        ctx.arc(-it.r * 0.3, -it.r * 0.3, it.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'lava': {
        ctx.fillStyle = '#ff7a2a';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffd319';
        ctx.beginPath();
        ctx.arc(0, 0, it.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'palm': {
        ctx.strokeStyle = '#3a2a18';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -it.h * 0.6, 2, -it.h); ctx.stroke();
        ctx.strokeStyle = '#2a6b34';
        ctx.lineWidth = 4;
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i - 2) * 0.5;
          ctx.beginPath(); ctx.moveTo(2, -it.h);
          ctx.quadraticCurveTo(2 + Math.cos(a) * 26, -it.h + Math.sin(a) * 18, 2 + Math.cos(a) * 34, -it.h + Math.sin(a) * 26 + 8);
          ctx.stroke();
        }
        break;
      }
      case 'cactus': {
        ctx.strokeStyle = '#2a7a3a';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -it.h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -it.h * 0.5); ctx.lineTo(-10, -it.h * 0.5); ctx.lineTo(-10, -it.h * 0.75); ctx.stroke();
        break;
      }
      case 'pine': {
        ctx.fillStyle = '#0e2a1e';
        ctx.beginPath();
        ctx.moveTo(0, -it.h); ctx.lineTo(-it.h * 0.32, -it.h * 0.35); ctx.lineTo(it.h * 0.32, -it.h * 0.35);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#123a28';
        ctx.beginPath();
        ctx.moveTo(0, -it.h * 0.75); ctx.lineTo(-it.h * 0.26, -it.h * 0.2); ctx.lineTo(it.h * 0.26, -it.h * 0.2);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2a1a10';
        ctx.fillRect(-3, -it.h * 0.2, 6, it.h * 0.2);
        break;
      }
      case 'ice': {
        ctx.fillStyle = '#8affd8';
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(0, -it.r); ctx.lineTo(it.r * 0.7, 0); ctx.lineTo(0, it.r * 0.5); ctx.lineTo(-it.r * 0.7, 0);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }
      case 'lamp': {
        ctx.strokeStyle = '#223055';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath(); ctx.arc(0, -28, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.globalAlpha = 0.12;
        ctx.beginPath(); ctx.arc(0, -28, 22, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }
      default: break;
    }
    ctx.restore();
  }
}
