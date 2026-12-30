// The dragon and the smaller habitat visitors share the same contact clock.
import { smooth } from "./math.js";

export const CATCH_HITSTOP_HOLD_SEC = 0.032;
export const CATCH_HITSTOP_RAMP_SEC = 0.036;
export const CATCH_HITSTOP_TOTAL_WALL_SEC = CATCH_HITSTOP_HOLD_SEC + CATCH_HITSTOP_RAMP_SEC;

/**
 * Analytic integral of the hit-stop speed profile:
 * - [0, hold]: 0x speed (exact contact lock)
 * - [hold, hold + ramp]: smooth(0 -> 1) ramp
 * - [hold + ramp, inf): 1x speed
 * Frame-rate independent to floating-point precision across 30/60/120/144Hz and dt spikes.
 */
export function evalImpactSimAdvance(wallAge, holdSec, rampSec) {
  if (wallAge <= holdSec) return 0;
  if (rampSec <= 1e-6) return wallAge - holdSec;
  if (wallAge >= holdSec + rampSec) return wallAge - holdSec - rampSec * 0.5;
  const u = (wallAge - holdSec) / rampSec;
  const u2 = u * u;
  return rampSec * (u2 * u - 0.5 * u2 * u2);
}

/**
 * Signed physical recoil curve driven by real wall-clock time after contact:
 * sharp forward-to-back impact absorption (0..24ms -> 118ms) with subtle elastic rebound (46..150ms).
 */
export function evalCatchRecoil(wallAgeSec, strength = 1) {
  if (wallAgeSec < 0 || wallAgeSec > 0.17 || strength <= 0) return 0;
  const recoil =
    smooth(0, 0.024, wallAgeSec) * (1 - smooth(0.024, 0.118, wallAgeSec));
  const rebound =
    smooth(0.046, 0.078, wallAgeSec) * (1 - smooth(0.078, 0.15, wallAgeSec));
  return (recoil - 0.24 * rebound) * strength;
}

/** Exact free-fall pearl kinematics (supports both vertical drop and C1 ballistic handoff). */
export function evalPearlPos(p, tSec) {
  const t = Math.max(0, tSec);
  const x = p.startX + p.vx * t;
  const y = p.startY + p.vy0 * t + 0.5 * p.gravity * t * t;
  return { x, y };
}

/** Exact positive time when pearl reaches `targetY` under uniform downward gravity. */
export function solvePearlTimeToY(
  startY,
  vy0,
  gravity,
  targetY,
) {
  const g = Math.max(120, gravity);
  const dy = targetY - startY;
  // 0.5 * g * t^2 + vy0 * t - dy = 0
  const disc = vy0 * vy0 + 2 * g * dy;
  if (disc <= 0) return Math.max(0.08, -vy0 / g);
  const t = (-vy0 + Math.sqrt(disc)) / g;
  return Math.max(0.004, t);
}
