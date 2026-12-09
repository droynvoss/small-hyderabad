import { buildFrontage } from './landmark-boundaries';
import type { Ring, SiteArt } from './site-model-kit';
import shapes from './precinct-model-survey.json';

type Parcel = keyof typeof shapes;
type ParcelGeometry = {boundary:Ring[];ground:Ring[][];buildings:{p:Ring;shed?:number[]}[]};
export const precinctSurvey=shapes as unknown as Record<Parcel,ParcelGeometry>;

export function* precinctBoundary(art:SiteArt,key:Parcel,height:number,color:string,grille?:string) {
  yield* buildFrontage(art,precinctSurvey[key].boundary,{
    masonry:color,cap:'#d6ccb4',iron:grille??color,base:height,rail:grille ? .15 : 0,
    pitch:.83,picketSpacing:.061,
  });
}

export function precinctGround(art:SiteArt,key:Parcel,color:string,offset=.05) {
  for(const [ring,...holes] of precinctSurvey[key].ground)art.grade(ring,offset,color,holes);
}
