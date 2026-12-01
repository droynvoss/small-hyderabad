export const ISOMETRIC_POLAR = Math.atan(Math.SQRT2);
export const MIN_MAP_POLAR = .64;
export const MAX_MAP_POLAR = 1.17;

export function clampMapPolar(polar) {
  return Number.isFinite(polar) ? Math.max(MIN_MAP_POLAR,Math.min(MAX_MAP_POLAR,polar)) : ISOMETRIC_POLAR;
}
