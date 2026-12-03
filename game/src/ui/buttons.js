// NEON APEX DRIFT v4 — ui/buttons.js
// The one button every screen shares: a bordered rectangle with a label,
// a hover brighten, a disabled grey-out and a click edge. Returns
// 'clicked' when the mouse pressed inside it this frame, 'hover' when the
// cursor sits on it, otherwise null. Screens lay buttons out and switch
// on the return value.

export function drawButton(ctx, input, rect, label, opts = {}) {
  const hover = input.inRect(rect) && !opts.disabled;
  const clicked = !opts.disabled && input.consumeClick(rect);
  ctx.save();
  ctx.fillStyle = opts.disabled
    ? 'rgba(20, 26, 48, 0.9)'
    : hover
      ? (opts.accent || '#22e6ff')
      : 'rgba(19, 28, 58, 0.92)';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = opts.disabled ? '#2a3352' : (opts.accent || '#22e6ff');
  ctx.lineWidth = hover ? 3 : 2;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.font = `bold ${opts.fontSize || 17}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = opts.disabled ? '#5a6a8a' : (hover ? '#050814' : '#ffffff');
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
  if (clicked) return 'clicked';
  if (hover) return 'hover';
  return null;
}

// A small label/value row used by setup and results screens.
export function drawRow(ctx, x, y, w, label, value, valueColor) {
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText(label, x, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = valueColor || '#ffffff';
  ctx.fillText(value, x + w, y);
  ctx.restore();
}

// Panel: a dark rounded-ish box with a neon border and a title bar.
export function drawPanel(ctx, x, y, w, h, title, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 20, 0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = accent || '#22e6ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  if (title) {
    ctx.fillStyle = accent || '#22e6ff';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 16, y + 22);
    ctx.strokeStyle = '#223055';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 40);
    ctx.lineTo(x + w - 12, y + 40);
    ctx.stroke();
  }
  ctx.restore();
}
