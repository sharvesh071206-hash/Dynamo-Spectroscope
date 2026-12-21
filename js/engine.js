/* Flywheel Spectroscope - Simulation engine (Phrase 9: Movement & Collisions) */
window.FS = window.FS || {};

(function () {
  const { CONSTANTS } = window.FS;

  const DECK_BOUNDS = {
    minX: 54,
    maxX: CONSTANTS.CANVAS_WIDTH - 54,
    minY: 80,
    maxY: CONSTANTS.CANVAS_HEIGHT - 80
  };

  function resolveCircleRect(px, py, r, rect) {
    const closestX = Math.max(rect.x, Math.min(px, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(py, rect.y + rect.h));
    const dx = px - closestX;
    const dy = py - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < r * r) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = r - dist;
      return {
        x: px + (dx / dist) * overlap,
        y: py + (dy / dist) * overlap
      };
    }
    return { x: px, y: py };
  }

  function resolveCircleCircle(px, py, pr, cx, cy, cr) {
    const dx = px - cx;
    const dy = py - cy;
    const minDist = pr + cr;
    const distSq = dx * dx + dy * dy;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = minDist - dist;
      return {
        x: px + (dx / dist) * overlap,
        y: py + (dy / dist) * overlap
      };
    }
    return { x: px, y: py };
  }

  function updatePlayer(state, dt) {
    const p = state.player;
    const keys = state.input.keys;

    let ix = 0;
    let iy = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) iy -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) iy += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) ix -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) ix += 1;

    if (ix !== 0 || iy !== 0) {
      p.targetPos = null;
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
    } else if (p.targetPos) {
      const dx = p.targetPos.x - p.x;
      const dy = p.targetPos.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        ix = dx / dist;
        iy = dy / dist;
      } else {
        p.targetPos = null;
      }
    }

    const targetVx = ix * CONSTANTS.PLAYER.SPEED;
    const targetVy = iy * CONSTANTS.PLAYER.SPEED;
    const blend = Math.min(1, dt * 14);
    p.vx += (targetVx - p.vx) * blend;
    p.vy += (targetVy - p.vy) * blend;

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Clamp to turbine catwalk deck
    p.x = Math.max(DECK_BOUNDS.minX + p.radius, Math.min(DECK_BOUNDS.maxX - p.radius, p.x));
    p.y = Math.max(DECK_BOUNDS.minY + p.radius, Math.min(DECK_BOUNDS.maxY - p.radius, p.y));

    // Solid obstacle collisions
    state.currentLevel.obstacles.forEach((obs) => {
      const resolved = resolveCircleRect(p.x, p.y, p.radius, obs);
      p.x = resolved.x;
      p.y = resolved.y;
    });

    // Spectroscope base collision
    const spRes = resolveCircleCircle(
      p.x,
      p.y,
      p.radius,
      state.spectroscope.x,
      state.spectroscope.y,
      state.spectroscope.radius + 14
    );
    p.x = spRes.x;
    p.y = spRes.y;

    // Elemental lock pedestal collisions
    state.locks.forEach((lock) => {
      const lkRes = resolveCircleCircle(p.x, p.y, p.radius, lock.x, lock.y, lock.radius + 4);
      p.x = lkRes.x;
      p.y = lkRes.y;
    });

    const speed = Math.hypot(p.vx, p.vy);
    p.moving = speed > 14;
    if (p.moving) {
      p.facing = Math.atan2(p.vy, p.vx);
    }

    // Proximity checks
    const specDist = Math.hypot(p.x - state.spectroscope.x, p.y - state.spectroscope.y);
    state.nearSpectroscope = specDist <= state.spectroscope.radius + 108;

    let closestId = null;
    let closestDist = 148;
    state.locks.forEach((lock) => {
      const d = Math.hypot(p.x - lock.x, p.y - lock.y);
      if (d < closestDist) {
        closestDist = d;
        closestId = lock.id;
      }
    });
    state.nearbyLockId = closestId;
  }

  function selectLock(state, lockId) {
    const exists = state.locks.some((l) => l.id === lockId);
    if (!exists) return;
    state.selectedLockId = lockId;
    state.tutorial.lockInteracted = true;
    state.locks.forEach((l) => {
      if (l.status !== "unlocked" && l.matchedAngles.length === 0) {
        l.status = l.id === lockId ? "selected" : "locked";
      }
    });
  }

  function cycleLock(state) {
    if (!state.locks.length) return;
    const idx = state.locks.findIndex((l) => l.id === state.selectedLockId);
    const next = state.locks[(idx + 1) % state.locks.length];
    selectLock(state, next.id);
  }

  function wrapAngle180(deg) {
    return ((deg % 180) + 180) % 180;
  }

  function updateSpectroscope(state, dt) {
    const s = state.spectroscope;
    const keys = state.input.keys;
    const speedDeg = 76;

    if (keys["KeyQ"] || keys["BracketLeft"]) {
      s.targetAngle -= speedDeg * dt;
    }
    if (keys["KeyE"] || keys["BracketRight"]) {
      s.targetAngle += speedDeg * dt;
    }

    // Smooth turning animation toward targetAngle
    const diff = s.targetAngle - s.angle;
    s.angle += diff * Math.min(1, dt * 10);
  }

  function spawnParticles(state, x, y, color, count) {
    const arr = state.feedback.particles;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 125;
      arr.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2 + Math.random() * 2.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function spawnPulse(state, x, y, color, maxR, text) {
    state.feedback.pulses.push({
      x,
      y,
      color,
      r: 16,
      maxR: maxR || 90,
      life: 0.65,
      maxLife: 0.65,
      text: text || ""
    });
  }

  function updateEffects(state, dt) {
    const fb = state.feedback;
    for (let i = fb.particles.length - 1; i >= 0; i--) {
      const pt = fb.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) fb.particles.splice(i, 1);
    }
    for (let i = fb.pulses.length - 1; i >= 0; i--) {
      const pl = fb.pulses[i];
      pl.life -= dt;
      const p = 1 - Math.max(0, pl.life / pl.maxLife);
      pl.r = 16 + (pl.maxR - 16) * (1 - Math.pow(1 - p, 2));
      if (pl.life <= 0) fb.pulses.splice(i, 1);
    }
  }

  function setBanner(state, message, tone, duration) {
    state.feedback.banner = message;
    state.feedback.tone = tone || "info";
    state.feedback.timer = duration || 2.1;
  }

  function getClosestTarget(lock, normAngle) {
    let bestDeg = null;
    let bestDiff = Infinity;
    lock.targetAngles.forEach((deg) => {
      if (lock.matchedAngles.includes(deg)) return;
      const d = Math.abs(normAngle - deg);
      if (d < bestDiff) {
        bestDiff = d;
        bestDeg = deg;
      }
    });
    return { deg: bestDeg, diff: bestDiff };
  }

  function getAlignmentPreview(state) {
    const lock = state.locks.find((l) => l.id === state.selectedLockId);
    if (!lock || lock.status === "unlocked") return { aligned: false, lock: null, diff: Infinity, deg: null };
    const norm = wrapAngle180(state.spectroscope.angle);
    const closest = getClosestTarget(lock, norm);
    return {
      aligned: state.spectroscope.beamActive && closest.diff <= CONSTANTS.FLYWHEEL.MATCH_TOLERANCE_DEG,
      lock,
      diff: closest.diff,
      deg: closest.deg,
      norm
    };
  }

  function confirmMatch(state) {
    if (state.screen !== CONSTANTS.SCREENS.PLAYING) return;
    const lock = state.locks.find((l) => l.id === state.selectedLockId);
    if (!lock) return;

    if (lock.status === "unlocked") {
      setBanner(state, `${lock.name} is already unlocked.`, "info", 1.6);
      return;
    }

    if (!state.spectroscope.beamActive) {
      setBanner(state, "Activate the beam first (Space) to compare light bands.", "warn", 2.0);
      return;
    }

    const norm = wrapAngle180(state.spectroscope.angle);
    const closest = getClosestTarget(lock, norm);
    if (closest.deg === null) return;

    if (closest.diff <= CONSTANTS.FLYWHEEL.MATCH_TOLERANCE_DEG) {
      lock.matchedAngles.push(closest.deg);
      state.combo += 1;
      const lineScore = 150 + Math.min(state.combo - 1, 4) * 40;
      state.score += lineScore;

      if (lock.matchedAngles.length >= lock.targetAngles.length) {
        lock.status = "unlocked";
        state.score += 350;
        spawnParticles(state, lock.x, lock.y, "#34d399", 24);
        spawnPulse(state, lock.x, lock.y, "#34d399", 125, `+${lineScore + 350}`);
        setBanner(state, `${lock.name} UNLOCKED! +${lineScore + 350} pts`, "success", 2.6);
        const nextLock = state.locks.find((l) => l.status !== "unlocked");
        if (nextLock) {
          selectLock(state, nextLock.id);
        } else {
          const timeBonus = Math.ceil(state.timeRemaining) * 5;
          state.score += timeBonus;
          state.lastTimeBonus = timeBonus;
          if (state.levelIndex === 0) {
            state.progress.level2Unlocked = true;
          }
          const key = `level-${state.currentLevel.id}`;
          state.progress.bestScores[key] = Math.max(state.progress.bestScores[key] || 0, state.score);
          window.FS.State.saveProgress(state.progress);
          state.screen = CONSTANTS.SCREENS.VICTORY;
        }
      } else {
        lock.status = "partial";
        spawnParticles(state, lock.x, lock.y, "#22d3ee", 12);
        spawnPulse(state, lock.x, lock.y, "#22d3ee", 86, `+${lineScore}`);
        setBanner(state, `Line ${closest.deg}° locked! (${lock.matchedAngles.length}/${lock.targetAngles.length}) +${lineScore} pts`, "success", 2.0);
      }
    } else {
      state.combo = 0;
      spawnPulse(state, lock.x, lock.y, "#fb7185", 72, "MISS");
      const hint = closest.deg > norm ? "Rotate higher (E)" : "Rotate lower (Q)";
      setBanner(state, `Misaligned by ${Math.round(closest.diff)}°. ${hint}.`, "error", 2.0);
    }
  }

  function updateTutorial(state) {
    const tut = state.tutorial;
    if (!state.currentLevel.hasTutorial || !tut.active || tut.dismissed) return;

    if (tut.step === 0 && state.player.moving) {
      tut.step = 1;
    } else if (tut.step === 1 && tut.lockInteracted) {
      tut.step = 2;
    } else if (tut.step === 2 && state.spectroscope.beamActive) {
      tut.step = 3;
      tut.aimStartAngle = state.spectroscope.angle;
    } else if (tut.step === 3 && Math.abs(state.spectroscope.angle - (tut.aimStartAngle || 0)) >= 10) {
      tut.step = 4;
    } else if (tut.step === 4 && state.locks.some((l) => l.matchedAngles.length > 0)) {
      tut.active = false;
      setBanner(state, "Tutorial complete! Match the remaining lines to unlock.", "success", 2.8);
    }
  }

  function resetTutorial(state) {
    state.tutorial.active = true;
    state.tutorial.dismissed = false;
    state.tutorial.step = 0;
    state.tutorial.lockInteracted = false;
    state.tutorial.aimStartAngle = state.spectroscope.angle;
  }

  function updateSpotlight(state, dt) {
    if (!state.currentLevel.hasSpotlight) return;
    state.spotlight.angle += state.spotlight.speed * dt;
  }

  function updateBackspin(state, dt) {
    if (!state.currentLevel.hasBackspin) return;
    const bs = state.backspin;

    if (bs.activeTimer > 0) {
      bs.activeTimer = Math.max(0, bs.activeTimer - dt);
      state.spectroscope.targetAngle += bs.direction * 22 * dt;
      if (bs.activeTimer === 0) {
        bs.cooldown = 8.5 + Math.random() * 2;
      }
      return;
    }

    if (bs.warningTimer > 0) {
      bs.warningTimer = Math.max(0, bs.warningTimer - dt);
      if (bs.warningTimer === 0) {
        bs.activeTimer = 1.6;
        bs.direction = Math.random() < 0.5 ? -1 : 1;
        setBanner(state, "BACKSPIN SPIKE! Steady the flywheel.", "error", 1.6);
      }
      return;
    }

    bs.cooldown -= dt;
    if (bs.cooldown <= 0) {
      bs.warningTimer = 1.8;
      spawnPulse(state, state.spectroscope.x, state.spectroscope.y, "#fbbf24", 115, "SPIKE!");
      setBanner(state, "⚠ Torque spike incoming...", "warn", 1.7);
    }
  }

  function update(state, dt) {
    state.elapsed += dt;
    state.spectroscope.spinPhase += dt;
    updateEffects(state, dt);

    if (state.feedback.timer > 0) {
      state.feedback.timer = Math.max(0, state.feedback.timer - dt);
    }

    if (state.screen === CONSTANTS.SCREENS.PLAYING) {
      state.timeRemaining = Math.max(0, state.timeRemaining - dt);
      if (state.timeRemaining <= 0) {
        state.screen = CONSTANTS.SCREENS.DEFEAT;
        setBanner(state, "Time expired!", "error", 2.4);
        return;
      }
      updatePlayer(state, dt);
      updateSpectroscope(state, dt);
      updateSpotlight(state, dt);
      updateBackspin(state, dt);
      updateTutorial(state);
    }
  }

  function startLevel(state, levelIndex) {
    window.FS.State.loadLevelIntoState(state, levelIndex);
    state.screen = CONSTANTS.SCREENS.PLAYING;
  }

  window.FS.Engine = {
    update,
    startLevel,
    selectLock,
    cycleLock,
    wrapAngle180,
    confirmMatch,
    getAlignmentPreview,
    setBanner,
    resetTutorial
  };
})();
