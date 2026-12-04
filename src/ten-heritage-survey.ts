import type { TenHeritageKey } from './ten-heritage-places';
import type { SiteSurvey } from './heritage-site-models';
import type { Ring } from './site-model-kit';

const paigah: Ring[] = [
  [[116.97,-390.58],[117.25,-393.57],[115.61,-393.72],[115.55,-393.04],[116.65,-392.94],[116.57,-391.98],[116.25,-392.01],[116.16,-391.02],[116.48,-390.99],[116.44,-390.62]],
  [[119.09,-389.63],[119.38,-393.29],[117.16,-393.47],[117.05,-392.1],[118.43,-391.98],[118.31,-390.54],[116.93,-390.65],[116.86,-389.82]],
  [[115.29,-388.43],[115.7,-388.39],[115.72,-388.66],[115.94,-388.64],[116.04,-389.66],[115.25,-389.73],[115.16,-388.71],[115.32,-388.69]],
];

const baradari: Ring[] = [
  [[57.89,252.15],[55.6,251.82],[55.02,255.06],[57.38,255.43]],
];

export const tenHeritageSurvey: Record<TenHeritageKey,SiteSurvey> = {
  'ten-heritage:numaish': {},
  'ten-heritage:paigah-palace': {shapes:paigah},
  'ten-heritage:goshamahal-baradari': {shapes:baradari},
  'ten-heritage:balkampet-temple': {},
};
