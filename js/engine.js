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

  function update(state, dt) {
    state.elapsed += dt;
    state.spectroscope.spinPhase += dt;

    if (state.screen === CONSTANTS.SCREENS.PLAYING) {
      updatePlayer(state, dt);
      updateSpectroscope(state, dt);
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
    wrapAngle180
  };
})();
