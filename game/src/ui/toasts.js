// NEON APEX DRIFT v4 — ui/toasts.js
// The feat banner: a gold ribbon that slides down from the top of the
// screen when a feat unlocks ("★ FEAT UNLOCKED — DRIFT KING") and holds
// for three seconds. Boot sets G.featBanner = { feat, t }; this module
// draws it and ages it out.

export function drawFeatBanner(ctx, G, dt) {
  const banner = G.featBanner;
  if (!banner) return;
  banner.t += dt;
  if (banner.t > 3.2) {
    G.featBanner = null;
    return;
  }
  const { viewW } = G;
  const slide = banner.t < 0.3 ? (banner.t / 0.3) * 64 - 64 : 0;
  const alpha = banner.t > 2.6 ? Math.max(0, (3.2 - banner.t) / 0.6) : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(0, slide);
  ctx.fillStyle = 'rgba(20, 14, 0, 0.92)';
  ctx.fillRect(viewW / 2 - 260, 8, 520, 46);
  ctx.strokeStyle = '#ffd319';
  ctx.lineWidth = 2;
  ctx.strokeRect(viewW / 2 - 260, 8, 520, 46);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = '#ffd319';
  ctx.fillText(`★ FEAT UNLOCKED — ${banner.feat.name}`, viewW / 2, 24);
  ctx.font = '13px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(banner.feat.desc, viewW / 2, 42);
  ctx.restore();
}
