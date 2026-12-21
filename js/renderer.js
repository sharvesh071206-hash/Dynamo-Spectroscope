/* Flywheel Spectroscope - Canvas 2D renderer (Phrase 1 scaffold) */
window.FS = window.FS || {};

(function () {
  const { CONSTANTS } = window.FS;

  function render(ctx, state) {
    const w = CONSTANTS.CANVAS_WIDTH;
    const h = CONSTANTS.CANVAS_HEIGHT;

    ctx.clearRect(0, 0, w, h);

    // Subdued base background
    ctx.fillStyle = "#0a1020";
    ctx.fillRect(0, 0, w, h);

    // Placeholder coordinate grid for Phrase 1 verification
    ctx.strokeStyle = "rgba(37, 51, 82, 0.45)";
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

    // Center title placeholder when on title or playing
    ctx.fillStyle = "#e6eefc";
    ctx.font = "600 28px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Flywheel Spectroscope", w / 2, h / 2 - 12);
    ctx.fillStyle = "#93a4c3";
    ctx.font = "16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(
      `Scaffold ready — ${state.currentLevel.name} (${state.locks.length} lock${state.locks.length > 1 ? "s" : ""})`,
      w / 2,
      h / 2 + 20
    );
  }

  window.FS.Renderer = { render };
})();
