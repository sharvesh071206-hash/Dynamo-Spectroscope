/* Flywheel Spectroscope - Canvas 2D renderer (Phrase 1 scaffold) */
window.FS = window.FS || {};

(function () {
  const { CONSTANTS } = window.FS;

  function render(ctx, state) {
    const w = CONSTANTS.CANVAS_WIDTH;
    const h = CONSTANTS.CANVAS_HEIGHT;

    ctx.clearRect(0, 0, w, h);

    // Midnight-blue and graphite facility backdrop with subtle radial depth
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, "#101c36");
    bgGrad.addColorStop(0.6, "#091124");
    bgGrad.addColorStop(1, "#050914");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle engineering grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Subtle spectral accent horizon strip
    const specGrad = ctx.createLinearGradient(w * 0.2, 0, w * 0.8, 0);
    CONSTANTS.SPECTRUM.forEach((band, idx) => {
      specGrad.addColorStop(idx / (CONSTANTS.SPECTRUM.length - 1), band.color);
    });
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = specGrad;
    ctx.fillRect(w * 0.18, h / 2 + 44, w * 0.64, 3);
    ctx.restore();

    // Center preview label
    ctx.fillStyle = "#f1f5ff";
    ctx.font = "700 30px 'Bahnschrift', 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FLYWHEEL SPECTROSCOPE", w / 2, h / 2 - 12);
    ctx.fillStyle = "#8ea2c8";
    ctx.font = "15px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(
      `Visual system active — ${state.currentLevel.name} (${state.locks.length} lock${state.locks.length > 1 ? "s" : ""})`,
      w / 2,
      h / 2 + 20
    );
  }

  window.FS.Renderer = { render };
})();
