import type { SiteArt } from './site-model-kit';
import type { DistrictHeritageKey } from './heritage-district-places';
import { buildHighCourt, buildMarket, buildResidency, buildStateMuseum } from './heritage-district-civic';
import { buildCommissionerate } from './commissionerate-model';
import { buildSpanishMosque, buildStJoseph, buildStMary } from './heritage-district-shrines';
import { buildPaigah } from './paigah-tombs-model';
import { buildAmbedkar, buildBirla } from './heritage-district-lake';

export const districtHeritageBuilders:Record<DistrictHeritageKey,(art:SiteArt)=>Generator>={
  police:buildCommissionerate,
  spanish:buildSpanishMosque,
  residency:buildResidency,
  highcourt:buildHighCourt,
  paigah:buildPaigah,
  market:buildMarket,
  mary:buildStMary,
  joseph:buildStJoseph,
  statemuseum:buildStateMuseum,
  birla:buildBirla,
  ambedkar:buildAmbedkar,
};
