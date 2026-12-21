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

    // Level 1 calm visual guide: subtle deck labels and directional flow chevrons
    if (state.currentLevel.id === 1) {
      ctx.save();
      ctx.fillStyle = "rgba(34, 211, 238, 0.28)";
      ctx.font = "700 11px 'Cascadia Code', monospace";
      ctx.textAlign = "center";
      ctx.fillText("START ZONE", 250, 444);
      ctx.fillText("CALIBRATION AXIS", 610, 488);
      ctx.fillText("TARGET LOCK", 990, 488);

      // Gentle animated flow chevrons from player start toward spectroscope & lock
      const drawChevrons = (x1, x2, y) => {
        for (let i = 0; i < 3; i++) {
          const cx = x1 + ((x2 - x1) * (i + 0.5)) / 3;
          const alpha = 0.16 + 0.22 * (0.5 + 0.5 * Math.sin(t * 3 - i * 1.1));
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - 6, y - 9);
          ctx.lineTo(cx + 4, y);
          ctx.lineTo(cx - 6, y + 9);
          ctx.stroke();
        }
      };
      drawChevrons(325, 515, 375);
      drawChevrons(705, 915, 375);
      ctx.restore();
    }

    // Level-specific dual-lane layout for Level 2
    if (state.currentLevel.id === 2) {
      ctx.save();
      // Distinct tinted North Lane (Sodium / Amber)
      const northGrad = ctx.createLinearGradient(760, 86, deckX + deckW - 12, 86);
      northGrad.addColorStop(0, "rgba(245, 158, 11, 0.03)");
      northGrad.addColorStop(1, "rgba(245, 158, 11, 0.11)");
      ctx.fillStyle = northGrad;
      drawRoundedRect(ctx, 770, 92, deckX + deckW - 786, h / 2 - 104, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 158, 11, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Distinct tinted South Lane (Mercury / Sky Blue)
      const southGrad = ctx.createLinearGradient(760, h / 2 + 12, deckX + deckW - 12, h / 2 + 12);
      southGrad.addColorStop(0, "rgba(56, 189, 248, 0.03)");
      southGrad.addColorStop(1, "rgba(56, 189, 248, 0.11)");
      ctx.fillStyle = southGrad;
      drawRoundedRect(ctx, 770, h / 2 + 12, deckX + deckW - 786, h / 2 - 104, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Center bulkhead divider stripe
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = "rgba(226, 232, 240, 0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(750, h / 2);
      ctx.lineTo(deckX + deckW - 18, h / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Lane headers
      ctx.font = "700 11px 'Cascadia Code', monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(251, 191, 36, 0.72)";
      ctx.fillText("NORTH LANE · SODIUM (Na)", 804, 118);
      ctx.fillStyle = "rgba(125, 211, 252, 0.72)";
      ctx.fillText("SOUTH LANE · MERCURY (Hg)", 804, h - 104);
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

  function drawSpectroscope(ctx, state) {
    const s = state.spectroscope;
    const t = state.elapsed;
    const r = s.radius;
    const backspinWarn = state.backspin.warningTimer > 0;
    const backspinActive = state.backspin.activeTimer > 0;

    ctx.save();
    ctx.translate(s.x, s.y);

    // Subtle powered-on aura on floor
    const auraRadius = r + 32 + Math.sin(t * 3.5) * 4;
    const auraGrad = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, auraRadius);
    if (backspinActive) {
      auraGrad.addColorStop(0, "rgba(251, 113, 133, 0.34)");
    } else if (backspinWarn) {
      auraGrad.addColorStop(0, "rgba(245, 158, 11, 0.32)");
    } else {
      auraGrad.addColorStop(0, s.beamActive ? "rgba(34, 211, 238, 0.32)" : "rgba(20, 184, 166, 0.18)");
    }
    auraGrad.addColorStop(1, "transparent");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    // Heavy graphite base mount
    ctx.fillStyle = "rgba(2, 6, 23, 0.65)";
    ctx.beginPath();
    ctx.arc(4, 6, r + 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#162238";
    ctx.strokeStyle = backspinActive ? "#fb7185" : backspinWarn ? "#fbbf24" : "rgba(56, 189, 248, 0.42)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r + 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Four copper/amber electromagnetic coil housings
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(i * (Math.PI / 2) + Math.PI / 4);
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(r - 4, -13, 24, 26, 5);
      ctx.fill();
      ctx.stroke();

      // Wound copper coil stripes
      ctx.fillStyle = i % 2 === 0 ? "#f59e0b" : "#d97706";
      for (let c = 0; c < 3; c++) {
        ctx.fillRect(r + 1 + c * 6, -10, 4, 20);
      }

      // Small live coil status LED
      const ledOn = Math.sin(t * 5 + i * 1.4) > -0.2;
      ctx.fillStyle = backspinActive ? "#fb7185" : ledOn ? "#22d3ee" : "#0e7490";
      ctx.beginPath();
      ctx.arc(r + 14, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Outer calibrated degree scale ring
    ctx.save();
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 45 === 0;
      const inner = r - (major ? 6 : 2);
      ctx.strokeStyle = major ? "rgba(226, 232, 240, 0.5)" : "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
      ctx.lineTo(Math.cos(rad) * (r + 5), Math.sin(rad) * (r + 5));
      ctx.stroke();
    }
    ctx.restore();

    // Rotating flywheel disc & spokes (driven by user angle + gentle idle micro-hum)
    const wheelRad = (s.angle * Math.PI) / 180;
    ctx.save();
    ctx.rotate(wheelRad);

    // Metallic flywheel rim
    const rimGrad = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r - 3);
    rimGrad.addColorStop(0, "#1e293b");
    rimGrad.addColorStop(0.7, "#334155");
    rimGrad.addColorStop(1, "#64748b");
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
    ctx.fill();

    // Inner dark pit cutout
    ctx.fillStyle = "#0b1426";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.fill();

    // Flywheel spokes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 7;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r * 0.72), Math.sin(a) * (r * 0.72));
      ctx.stroke();
    }

    // Highlighted cyan/amber direction indicator arm
    ctx.strokeStyle = s.beamActive ? "#22d3ee" : "#fbbf24";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(r + 10, 0);
    ctx.stroke();

    ctx.fillStyle = s.beamActive ? "#67e8f9" : "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(r + 19, 0);
    ctx.lineTo(r + 6, -7);
    ctx.lineTo(r + 6, 7);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Central optical light source core
    const corePulse = 14 + Math.sin(t * 6) * 1.8;
    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, corePulse + 6);
    coreGrad.addColorStop(0, "#ffffff");
    coreGrad.addColorStop(0.45, s.beamActive ? "#22d3ee" : "#38bdf8");
    coreGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, corePulse + 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dashed aiming direction sightline
    ctx.save();
    ctx.rotate(wheelRad);
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = s.beamActive ? "rgba(34, 211, 238, 0.55)" : "rgba(251, 191, 36, 0.36)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r + 22, 0);
    ctx.lineTo(r + 125, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Backspin warning / active torque visual ring
    if (backspinWarn || backspinActive) {
      ctx.save();
      ctx.strokeStyle = backspinActive ? "#fb7185" : "#fbbf24";
      ctx.lineWidth = 3.5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 24, t * (backspinActive ? -4.5 : 2.2), t * (backspinActive ? -4.5 : 2.2) + Math.PI * 1.6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = backspinActive ? "#fda4af" : "#fde68a";
      ctx.font = "800 10px 'Cascadia Code', monospace";
      ctx.textAlign = "center";
      ctx.fillText(backspinActive ? "BACKSPIN!" : "SPIKE WARN", 0, -r - 22);
      ctx.restore();
    }

    // Angle readout badge below machine
    ctx.fillStyle = "rgba(9, 17, 36, 0.85)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-28, r + 19, 56, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#67e8f9";
    ctx.font = "700 11px 'Cascadia Code', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(((s.angle % 180) + 180) % 180)}°`, 0, r + 33);

    // Floating control hint when player is near the spectroscope
    if (state.nearSpectroscope && state.screen === CONSTANTS.SCREENS.PLAYING) {
      const hintY = -r - 40 + Math.sin(t * 4) * 2;
      ctx.fillStyle = "rgba(9, 17, 36, 0.9)";
      ctx.strokeStyle = "rgba(34, 211, 238, 0.65)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-102, hintY - 12, 204, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Q/E or Drag · Aim  |  Space · Beam", 0, hintY + 4);
    }

    ctx.restore();
  }

  function drawHexagon(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawLocks(ctx, state) {
    const t = state.elapsed;

    state.locks.forEach((lock) => {
      const isSelected = lock.id === state.selectedLockId;
      const isNearby = lock.id === state.nearbyLockId;
      const matchedCount = lock.matchedAngles.length;
      const totalCount = lock.targetAngles.length;
      const isUnlocked = lock.status === "unlocked";
      const isPartial = !isUnlocked && matchedCount > 0;

      const stateColor = isUnlocked
        ? "#34d399"
        : isPartial
          ? "#f59e0b"
          : isSelected
            ? "#22d3ee"
            : "#64748b";

      ctx.save();
      ctx.translate(lock.x, lock.y);

      // Soft ambient state glow
      const glowR = lock.radius + (isSelected || isNearby ? 28 : 16) + Math.sin(t * 4) * 3;
      const glow = ctx.createRadialGradient(0, 0, lock.radius * 0.4, 0, 0, glowR);
      glow.addColorStop(0, isUnlocked ? "rgba(52,211,153,0.34)" : isPartial ? "rgba(245,158,11,0.28)" : isSelected ? "rgba(34,211,238,0.28)" : "rgba(100,116,139,0.14)");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Nearby interaction halo
      if (isNearby && !isUnlocked) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.78)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, lock.radius + 18, t * 0.9, t * 0.9 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Drop shadow
      ctx.fillStyle = "rgba(2, 6, 23, 0.6)";
      drawHexagon(ctx, 4, 6, lock.radius + 2);
      ctx.fill();

      // Outer metallic hex frame
      drawHexagon(ctx, 0, 0, lock.radius);
      const frameGrad = ctx.createLinearGradient(-lock.radius, -lock.radius, lock.radius, lock.radius);
      frameGrad.addColorStop(0, "#334155");
      frameGrad.addColorStop(0.5, "#1e293b");
      frameGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = frameGrad;
      ctx.fill();
      ctx.strokeStyle = stateColor;
      ctx.lineWidth = isSelected || isUnlocked ? 3.2 : 2;
      ctx.stroke();

      // Partial match progress arc
      if (matchedCount > 0) {
        const frac = matchedCount / totalCount;
        ctx.strokeStyle = isUnlocked ? "#34d399" : "#fbbf24";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, lock.radius + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
      }

      // Inner optical core
      drawHexagon(ctx, 0, 0, lock.radius - 10);
      ctx.fillStyle = isUnlocked ? "rgba(16, 185, 129, 0.2)" : "#081020";
      ctx.fill();
      ctx.strokeStyle = lock.color;
      ctx.globalAlpha = isUnlocked ? 0.9 : 0.45;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Element symbol or unlocked checkmark
      ctx.fillStyle = isUnlocked ? "#6ee7b7" : "#f1f5ff";
      ctx.font = "800 22px 'Bahnschrift', 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(isUnlocked ? "✓" : lock.symbol, 0, -2);

      // Matched counter inside lower core
      ctx.fillStyle = stateColor;
      ctx.font = "700 10px 'Cascadia Code', monospace";
      ctx.fillText(`${matchedCount}/${totalCount}`, 0, 17);

      // Lock name label above
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(lock.name, 0, -lock.radius - 18);

      // Miniature visible target absorption-line bar below the lock
      const barW = 92;
      const barH = 14;
      const barX = -barW / 2;
      const barY = lock.radius + 16;

      ctx.fillStyle = "rgba(8, 15, 30, 0.9)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 4);
      ctx.fill();
      ctx.stroke();

      lock.targetAngles.forEach((deg) => {
        const lx = barX + 6 + (deg / 180) * (barW - 12);
        const matched = lock.matchedAngles.includes(deg);
        ctx.fillStyle = matched ? "#34d399" : lock.color;
        ctx.fillRect(lx - 1.5, barY + 2, 3, barH - 4);
      });

      // State badge below bar
      ctx.fillStyle = stateColor;
      ctx.font = "700 9px 'Cascadia Code', monospace";
      ctx.fillText(
        isUnlocked ? "UNLOCKED" : isPartial ? "PARTIAL" : isSelected ? "SELECTED" : "LOCKED",
        0,
        barY + barH + 12
      );

      ctx.restore();
    });
  }

  function drawSpectralBeam(ctx, state) {
    const s = state.spectroscope;
    if (!s.beamActive) return;

    const targetLock = state.locks.find((l) => l.id === state.selectedLockId) || state.locks[0];
    if (!targetLock) return;

    const t = state.elapsed;
    const normAngle = ((s.angle % 180) + 180) % 180;
    const dx = targetLock.x - s.x;
    const dy = targetLock.y - s.y;
    const dist = Math.hypot(dx, dy);
    const dirAngle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(dirAngle);

    // Controlled translucent prism fan between machine and lock
    const spreadBase = 14 + Math.sin((normAngle * Math.PI) / 180) * 18;
    const bands = CONSTANTS.SPECTRUM;
    bands.forEach((band, idx) => {
      const ratio = idx / (bands.length - 1) - 0.5;
      const offset = ratio * spreadBase * 2 + Math.sin(t * 5 + idx * 0.9 + normAngle * 0.08) * 2.2;
      const bandGrad = ctx.createLinearGradient(0, 0, dist - targetLock.radius, offset);
      bandGrad.addColorStop(0, "rgba(255,255,255,0.42)");
      bandGrad.addColorStop(0.28, band.color);
      bandGrad.addColorStop(1, "rgba(255,255,255,0.06)");

      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = bandGrad;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(s.radius * 0.15, 0);
      ctx.lineTo(dist - targetLock.radius - 6, offset);
      ctx.stroke();
      ctx.restore();
    });

    // Crisp central white-cyan excitation beam
    const coreGrad = ctx.createLinearGradient(0, 0, dist - targetLock.radius, 0);
    coreGrad.addColorStop(0, "rgba(255, 255, 255, 0.82)");
    coreGrad.addColorStop(0.65, "rgba(34, 211, 238, 0.55)");
    coreGrad.addColorStop(1, "rgba(34, 211, 238, 0.18)");
    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.radius * 0.15, 0);
    ctx.lineTo(dist - targetLock.radius - 4, 0);
    ctx.stroke();

    // Subtle moving energy beads along the beam
    for (let i = 0; i < 4; i++) {
      const prog = ((t * 0.85 + i * 0.25) % 1);
      const bx = 28 + prog * Math.max(20, dist - targetLock.radius - 36);
      ctx.fillStyle = "rgba(224, 242, 254, 0.65)";
      ctx.beginPath();
      ctx.arc(bx, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small live wavelength readout bar right in front of the selected lock
    ctx.restore();

    const barW = 92;
    const barX = targetLock.x - barW / 2;
    const barY = targetLock.y + targetLock.radius + 16;
    const needleX = barX + 6 + (normAngle / 180) * (barW - 12);

    ctx.save();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(needleX, barY - 3);
    ctx.lineTo(needleX, barY + 17);
    ctx.stroke();
    ctx.restore();
  }

  function drawFeedbackBanner(ctx, state) {
    const fb = state.feedback;
    if (!fb || fb.timer <= 0 || !fb.banner) return;

    const alpha = Math.min(1, fb.timer / 0.35);
    const border =
      fb.tone === "success"
        ? "#34d399"
        : fb.tone === "error"
          ? "#fb7185"
          : fb.tone === "warn"
            ? "#fbbf24"
            : "#22d3ee";

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
    const textW = ctx.measureText(fb.banner).width;
    const bw = Math.max(260, textW + 44);
    const bx = CONSTANTS.CANVAS_WIDTH / 2 - bw / 2;
    const by = 92;

    ctx.fillStyle = "rgba(8, 15, 30, 0.92)";
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 36, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fb.banner, CONSTANTS.CANVAS_WIDTH / 2, by + 18);
    ctx.restore();
  }

  function drawTutorialCallout(ctx, state) {
    const tut = state.tutorial;
    if (
      state.screen !== CONSTANTS.SCREENS.PLAYING ||
      !state.currentLevel.hasTutorial ||
      !tut.active ||
      tut.dismissed
    ) {
      return;
    }

    const lock = state.locks[0];
    const steps = [
      { x: state.player.x, y: state.player.y - 68, title: "STEP 1/5 · MOVE", text: "Use WASD / Arrows or click floor" },
      { x: lock.x, y: lock.y - 102, title: "STEP 2/5 · SELECT LOCK", text: "Click the lock or press Tab" },
      { x: state.spectroscope.x, y: state.spectroscope.y - 110, title: "STEP 3/5 · BEAM ON", text: "Press Space to show light bands" },
      { x: state.spectroscope.x, y: state.spectroscope.y - 110, title: "STEP 4/5 · AIM WHEEL", text: "Hold Q/E or drag the flywheel" },
      { x: lock.x, y: lock.y - 102, title: "STEP 5/5 · MATCH", text: "Align needle & press Enter" }
    ];
    const cur = steps[Math.min(tut.step, steps.length - 1)];
    const bob = Math.sin(state.elapsed * 4.2) * 3;
    const x = Math.max(150, Math.min(CONSTANTS.CANVAS_WIDTH - 150, cur.x));
    const y = Math.max(115, cur.y + bob);

    ctx.save();
    ctx.fillStyle = "rgba(8, 16, 34, 0.94)";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x - 118, y - 28, 236, 52, 12);
    ctx.fill();
    ctx.stroke();

    // Small downward pointer triangle
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 24);
    ctx.lineTo(x + 7, y + 24);
    ctx.lineTo(x, y + 33);
    ctx.closePath();
    ctx.fillStyle = "#fbbf24";
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 10px 'Cascadia Code', monospace";
    ctx.fillText(cur.title, x, y - 10);
    ctx.fillStyle = "#f1f5ff";
    ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(cur.text, x, y + 10);
    ctx.restore();
  }

  let lightMaskCanvas = null;
  let lightMaskCtx = null;

  function drawSpotlightOverlay(ctx, state) {
    if (!state.currentLevel.hasSpotlight) return;

    const w = CONSTANTS.CANVAS_WIDTH;
    const h = CONSTANTS.CANVAS_HEIGHT;
    if (!lightMaskCanvas) {
      lightMaskCanvas = document.createElement("canvas");
      lightMaskCanvas.width = w;
      lightMaskCanvas.height = h;
      lightMaskCtx = lightMaskCanvas.getContext("2d");
    }

    const m = lightMaskCtx;
    const s = state.spectroscope;
    const angle = state.spotlight.angle;
    const coneHalf = 0.42;
    const coneLen = 760;

    m.clearRect(0, 0, w, h);
    // Keep the rest of the pit dim but still comfortably readable
    m.fillStyle = "rgba(4, 9, 20, 0.56)";
    m.fillRect(0, 0, w, h);

    m.save();
    m.globalCompositeOperation = "destination-out";

    // Rotating spotlight cone from the central spectroscope mast
    const coneGrad = m.createRadialGradient(s.x, s.y, 24, s.x, s.y, coneLen);
    coneGrad.addColorStop(0, "rgba(0,0,0,1)");
    coneGrad.addColorStop(0.75, "rgba(0,0,0,0.94)");
    coneGrad.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = coneGrad;
    m.beginPath();
    m.moveTo(s.x, s.y);
    m.arc(s.x, s.y, coneLen, angle - coneHalf, angle + coneHalf);
    m.closePath();
    m.fill();

    // Soft local readability pools around player, spectroscope, and both locks
    const pools = [
      { x: state.player.x, y: state.player.y, r: 95, a: 0.72 },
      { x: s.x, y: s.y, r: 120, a: 0.85 },
      ...state.locks.map((l) => ({ x: l.x, y: l.y, r: 112, a: 0.78 }))
    ];
    pools.forEach((p) => {
      const g = m.createRadialGradient(p.x, p.y, 12, p.x, p.y, p.r);
      g.addColorStop(0, `rgba(0,0,0,${p.a})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      m.fillStyle = g;
      m.beginPath();
      m.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      m.fill();
    });
    m.restore();

    ctx.drawImage(lightMaskCanvas, 0, 0);

    // Subtle glowing cone edge rays
    ctx.save();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + Math.cos(angle - coneHalf) * 640, s.y + Math.sin(angle - coneHalf) * 640);
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + Math.cos(angle + coneHalf) * 640, s.y + Math.sin(angle + coneHalf) * 640);
    ctx.stroke();
    ctx.restore();
  }

  function drawEffects(ctx, state) {
    const fb = state.feedback;
    if (!fb) return;

    // Expanding light pulses & floating score popups
    fb.pulses.forEach((pl) => {
      const a = Math.max(0, pl.life / pl.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
      ctx.stroke();

      if (pl.text) {
        ctx.fillStyle = pl.color;
        ctx.font = "800 15px 'Bahnschrift', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(pl.text, pl.x, pl.y - 36 - (1 - a) * 28);
      }
      ctx.restore();
    });

    // Small crisp particles
    fb.particles.forEach((pt) => {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function render(ctx, state) {
    const w = CONSTANTS.CANVAS_WIDTH;
    const h = CONSTANTS.CANVAS_HEIGHT;

    ctx.clearRect(0, 0, w, h);
    drawTurbineEnvironment(ctx, state);

    if (state.screen === CONSTANTS.SCREENS.PLAYING || state.screen === CONSTANTS.SCREENS.VICTORY || state.screen === CONSTANTS.SCREENS.DEFEAT) {
      drawSpectralBeam(ctx, state);
      drawLocks(ctx, state);
      drawSpectroscope(ctx, state);
      drawPlayer(ctx, state);
      drawEffects(ctx, state);
      drawSpotlightOverlay(ctx, state);
      drawTutorialCallout(ctx, state);
      drawFeedbackBanner(ctx, state);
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
