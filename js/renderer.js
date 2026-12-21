/* Flywheel Spectroscope - Canvas 2D renderer (Phrase 5: Hydroelectric turbine environment) */
window.FS = window.FS || {};

(function () {
  const { CONSTANTS } = window.FS;

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawTurbineEnvironment(ctx, state) {
    const w = CONSTANTS.CANVAS_WIDTH;
    const h = CONSTANTS.CANVAS_HEIGHT;
    const t = state.elapsed;

    // 1. Deep pit backdrop
    const bgGrad = ctx.createRadialGradient(w * 0.48, h * 0.48, 80, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, "#12213d");
    bgGrad.addColorStop(0.58, "#0a1328");
    bgGrad.addColorStop(1, "#040812");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subdued background rotor silhouettes
    ctx.save();
    const rotors = [
      { x: 260, y: 260, r: 120, speed: 0.14 },
      { x: 1020, y: 460, r: 145, speed: -0.11 }
    ];
    rotors.forEach((rot) => {
      ctx.save();
      ctx.translate(rot.x, rot.y);
      ctx.rotate(t * rot.speed);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, rot.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(15, 29, 54, 0.35)";
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(rot.r - 12, -22);
        ctx.lineTo(rot.r - 12, 18);
        ctx.lineTo(0, 14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    });
    ctx.restore();

    // 3. Water / energy channels along upper and lower pit walls
    const drawChannel = (y, chH, dir) => {
      const chGrad = ctx.createLinearGradient(0, y, 0, y + chH);
      chGrad.addColorStop(0, "#05192e");
      chGrad.addColorStop(0.5, "#0b3b55");
      chGrad.addColorStop(1, "#061b30");
      ctx.fillStyle = chGrad;
      ctx.fillRect(0, y, w, chH);

      // Animated current streaks
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y, w, chH);
      ctx.clip();
      for (let i = 0; i < 12; i++) {
        const px = ((i * 140 + t * 52 * dir) % (w + 180)) - 90;
        const streakGrad = ctx.createLinearGradient(px, 0, px + 110, 0);
        streakGrad.addColorStop(0, "transparent");
        streakGrad.addColorStop(0.5, "rgba(34, 211, 238, 0.24)");
        streakGrad.addColorStop(1, "transparent");
        ctx.fillStyle = streakGrad;
        ctx.fillRect(px, y + 10 + (i % 3) * 14, 110, 4);
      }
      ctx.restore();

      // Glowing channel edge rails
      ctx.strokeStyle = "rgba(20, 184, 166, 0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y + (dir > 0 ? chH : 0));
      ctx.lineTo(w, y + (dir > 0 ? chH : 0));
      ctx.stroke();
    };
    drawChannel(0, 58, 1);
    drawChannel(h - 58, 58, -1);

    // 4. Main catwalk / turbine floor deck
    const deckX = 48;
    const deckY = 74;
    const deckW = w - 96;
    const deckH = h - 148;

    drawRoundedRect(ctx, deckX, deckY, deckW, deckH, 16);
    const deckGrad = ctx.createLinearGradient(0, deckY, 0, deckY + deckH);
    deckGrad.addColorStop(0, "rgba(19, 30, 53, 0.92)");
    deckGrad.addColorStop(0.5, "rgba(15, 23, 42, 0.94)");
    deckGrad.addColorStop(1, "rgba(12, 20, 38, 0.96)");
    ctx.fillStyle = deckGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(100, 126, 175, 0.28)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle steel plate grid & rivets
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.065)";
    ctx.lineWidth = 1;
    for (let x = deckX + 96; x < deckX + deckW; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, deckY);
      ctx.lineTo(x, deckY + deckH);
      ctx.stroke();
    }
    for (let y = deckY + 96; y < deckY + deckH; y += 96) {
      ctx.beginPath();
      ctx.moveTo(deckX, y);
      ctx.lineTo(deckX + deckW, y);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
    for (let x = deckX + 20; x < deckX + deckW; x += 96) {
      for (let y = deckY + 20; y < deckY + deckH; y += 96) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Level-specific lane striping
    if (state.currentLevel.id === 2) {
      ctx.save();
      ctx.setLineDash([12, 12]);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(760, h / 2);
      ctx.lineTo(deckX + deckW - 24, h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(245, 158, 11, 0.35)";
      ctx.font = "700 11px 'Cascadia Code', monospace";
      ctx.textAlign = "right";
      ctx.fillText("NORTH LANE · Na", deckX + deckW - 28, 108);
      ctx.fillStyle = "rgba(56, 189, 248, 0.38)";
      ctx.fillText("SOUTH LANE · Hg", deckX + deckW - 28, h - 98);
      ctx.restore();
    }

    // 5. Recessed power conduits connecting spectroscope to locks
    ctx.save();
    ctx.strokeStyle = "rgba(34, 211, 238, 0.16)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    state.locks.forEach((lock) => {
      ctx.beginPath();
      ctx.moveTo(state.spectroscope.x, state.spectroscope.y);
      ctx.lineTo(lock.x, lock.y);
      ctx.stroke();
    });
    ctx.restore();

    // 6. Solid pipes and structural pillars
    state.currentLevel.obstacles.forEach((obs) => {
      ctx.save();
      // Drop shadow
      ctx.fillStyle = "rgba(2, 6, 23, 0.55)";
      drawRoundedRect(ctx, obs.x + 5, obs.y + 7, obs.w, obs.h, 8);
      ctx.fill();

      // Brushed metal body
      const obsGrad =
        obs.kind === "pipe"
          ? ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.h)
          : ctx.createLinearGradient(obs.x, obs.y, obs.x + obs.w, obs.y);
      obsGrad.addColorStop(0, "#334155");
      obsGrad.addColorStop(0.35, "#475569");
      obsGrad.addColorStop(0.85, "#1e293b");
      obsGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = obsGrad;
      drawRoundedRect(ctx, obs.x, obs.y, obs.w, obs.h, 8);
      ctx.fill();

      ctx.strokeStyle = obs.kind === "pipe" ? "rgba(34, 211, 238, 0.35)" : "rgba(245, 158, 11, 0.32)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Pipe collar bands
      if (obs.kind === "pipe") {
        ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
        ctx.fillRect(obs.x + 24, obs.y - 2, 10, obs.h + 4);
        ctx.fillRect(obs.x + obs.w - 34, obs.y - 2, 10, obs.h + 4);
      } else {
        // Subtle hazard stripe on pillars
        ctx.fillStyle = "rgba(245, 158, 11, 0.35)";
        ctx.fillRect(obs.x + 4, obs.y + 10, obs.w - 8, 6);
        ctx.fillRect(obs.x + 4, obs.y + obs.h - 16, obs.w - 8, 6);
      }
      ctx.restore();
    });

    // 7. Overhead depth lighting cones (soft, subdued)
    ctx.save();
    [state.spectroscope.x, 980].forEach((lx) => {
      const cone = ctx.createRadialGradient(lx, 120, 20, lx, 320, 320);
      cone.addColorStop(0, "rgba(56, 189, 248, 0.08)");
      cone.addColorStop(1, "transparent");
      ctx.fillStyle = cone;
      ctx.fillRect(lx - 320, 0, 640, h);
    });
    ctx.restore();
  }

  function drawPlayer(ctx, state) {
    const p = state.player;
    const t = state.elapsed;
    const speedMag = Math.hypot(p.vx || 0, p.vy || 0);
    const isMoving = p.moving || speedMag > 8;

    const bob = isMoving ? Math.sin(t * 15) * 3 : Math.sin(t * 3.2) * 1.6;
    const stride = isMoving ? Math.sin(t * 15) * 6 : 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Clear pulsing floor beacon ring so player position always reads instantly
    const ringRadius = p.radius + 9 + Math.sin(t * 4) * 2;
    ctx.strokeStyle = isMoving ? "rgba(34, 211, 238, 0.72)" : "rgba(20, 184, 166, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Soft contact shadow
    ctx.fillStyle = "rgba(2, 6, 23, 0.58)";
    ctx.beginPath();
    ctx.ellipse(0, 10, p.radius * 0.9, p.radius * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Facing direction chevron around the ring
    ctx.save();
    ctx.rotate(p.facing || 0);
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(ringRadius + 7, 0);
    ctx.lineTo(ringRadius + 1, -5);
    ctx.lineTo(ringRadius + 1, 5);
    ctx.closePath();
    ctx.fill();

    // Animated athletic stride boots
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.roundRect(-8 + stride * 0.6, -12, 10, 6, 3);
    ctx.roundRect(-8 - stride * 0.6, 6, 10, 6, 3);
    ctx.fill();

    // Character body (bright tech-suit torso)
    ctx.translate(0, bob * 0.45);
    ctx.fillStyle = "#f1f5ff";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-12, -13, 24, 26, 10);
    ctx.fill();
    ctx.stroke();

    // Amber sports-science shoulder stripes
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-5, -12, 4, 24);

    // Compact optical backpack on rear
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(-17, -8, 8, 16, 3);
    ctx.fill();
    ctx.fillStyle = isMoving ? "#22d3ee" : "#14b8a6";
    ctx.fillRect(-15, -5, 3, 10);

    // Helmet & bright cyan visor
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(3, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(8, 0, 5.5, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.closePath();
    ctx.fill();

    // Small visor specular glint
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(9.5, -2.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function render(ctx, state) {
    const w = CONSTANTS.CANVAS_WIDTH;
    const h = CONSTANTS.CANVAS_HEIGHT;

    ctx.clearRect(0, 0, w, h);
    drawTurbineEnvironment(ctx, state);

    if (state.screen === CONSTANTS.SCREENS.PLAYING || state.screen === CONSTANTS.SCREENS.VICTORY || state.screen === CONSTANTS.SCREENS.DEFEAT) {
      drawPlayer(ctx, state);
    }

    // Animated spectral light bands for the title screen backdrop
    if (state.screen === CONSTANTS.SCREENS.TITLE || state.screen === CONSTANTS.SCREENS.CONTROLS) {
      CONSTANTS.SPECTRUM.forEach((band, idx) => {
        const wave = Math.sin(state.elapsed * 0.9 + idx * 0.85) * 44;
        const y = h * 0.18 + idx * 76 + wave;
        ctx.save();
        ctx.globalAlpha = 0.16;
        const g = ctx.createLinearGradient(0, y - 20, w, y + 20);
        g.addColorStop(0, "transparent");
        g.addColorStop(0.28, band.color);
        g.addColorStop(0.72, band.color);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.translate(w / 2, y);
        ctx.rotate(-0.07 + idx * 0.015);
        ctx.fillRect(-w * 0.7, -14, w * 1.4, 28);
        ctx.restore();
      });
    }
  }

  window.FS.Renderer = { render };
})();
