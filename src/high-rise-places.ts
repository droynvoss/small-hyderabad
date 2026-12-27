import records from './high-rise-index.json';
import type survey from './high-rise-survey.json';
import type { CitySite } from './city-site-places';

export type HighRiseKey = `high-rise:${keyof typeof survey}`;
export const highRiseSites=records.map(r=>({...r,key:'high-rise:'+r.id})) as CitySite[];
