import { poleLight } from './hitec-facade';
import { ikeaWalk, knowledgeWalk, type WalkSurface } from './raidurg-walk-layout';
import type { Point3, SiteArt } from './site-model-kit';
import { bollard } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

function curbRamp(art:SiteArt,tip:MapPoint,toward:MapPoint,width:number) {
  const length=Math.hypot(toward[0]-tip[0],toward[1]-tip[1]);
  const dx=(toward[0]-tip[0])/length,dz=(toward[1]-tip[1])/length;
  const point=(along:number,across:number,height:number):Point3=>{
    const x=tip[0]+dx*along-dz*across,z=tip[1]+dz*along+dx*across;
    return [x,art.floor(x,z)+height,z];
  };
  const edge=width*.5;
  art.surface([point(0,-edge,.038),point(0,edge,.038),point(.18,edge,.152),point(.18,-edge,.152)],'#aca797','ground');
  for(const t of [.135,.157])art.beam(point(t,-edge*.67,.13),point(t,edge*.67,.13),.012,'#b4a275');
  return [tip[0]+dx*.18,tip[1]+dz*.18] as MapPoint;
}

function* pavement(art:SiteArt,{points:survey,width,roadSide,finish='stone',accessCuts}:WalkSurface,gaps:[boolean,boolean]) {
  const paved=finish==='pavers',court=finish==='court';
  const points=survey.slice();
  if(gaps[0])points[0]=curbRamp(art,points[0],points[1],width);
  if(gaps[1])points[points.length-1]=curbRamp(art,points.at(-1)!,points.at(-2)!,width);
  const finishColor=paved?'#ab9f8d':court?'#bcb5a4':'#b0b0a8';
  if(!accessCuts){
    art.path(points,width+.04,.113,'#747f78');
    art.path(points,width,.151,finishColor);
  }
  let distance=0,nextLamp=2.9;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],length=Math.hypot(u-x,v-z);
    const dx=(u-x)/length,dz=(v-z)/length;
    const point=(along:number,across:number):MapPoint=>[x+dx*along-dz*across,z+dz*along+dx*across];
    const surface=(along:number,across:number,lift:number):Point3=>{
      const [a,b]=point(along,across);
      return [a,art.floor(a,b)+lift,b];
    };
    const cuts=accessCuts?.[i]??[];
    if(accessCuts){
      const quad=(a:number,b:number,h1:number,h2:number,half:number,color:string)=>{
        art.surface([surface(a,-half,h1),surface(b,-half,h2),surface(b,half,h2),surface(a,half,h1)],color,'ground');
      };
      const apron=.075,half=width*.5+.019;
      let from=0;
      for(const [start,end] of cuts){
        const left=Math.max(from,start-apron),right=Math.min(length,end+apron);
        if(left>from)quad(from,left,.151,.151,half,finishColor);
        if(start>left)quad(left,start,.151,.034,half,finishColor);
        quad(start,Math.min(length,end),.034,.034,half,'#a9a496');
        if(right>end)quad(end,right,.034,.151,half,finishColor);
        from=right;
      }
      if(from<length)quad(from,length,.151,.151,half,finishColor);
    }
    const squares=Math.ceil(length/.31);
    for(let j=0;j<squares;j++){
      const a=j/squares*length,b=(j+1)/squares*length;
      if(cuts.some(([start,end])=>b>start-.075&&a<end+.075))continue;
      if(roadSide){
        const edge=roadSide*(width*.5-.010),outer=edge+roadSide*.031;
        const color=(i+j)%2===0?'#517665':'#d3d1c2';
        art.surface([surface(a,edge,.163),surface(b,edge,.163),surface(b,outer,.163),surface(a,outer,.163)],color,'ground');
        art.surface([surface(a,outer,.163),surface(b,outer,.163),surface(b,outer,.047),surface(a,outer,.047)],color);
      }
      const bands=paved?3:2;
      for(let k=0;k<bands;k++){
        const edge=width*(k/bands-.5)+.015,other=width*((k+1)/bands-.5)-.015;
        if(!paved&&(i+j+k)%3)continue;
        const color=paved?((i+j+k)%4===0?'#898a82':'#bbb4a3'):'#b9b8af';
        art.surface([surface(a+.012,edge,.155),surface(b-.011,edge,.155),
          surface(b-.011,other,.155),surface(a+.012,other,.155)],color,'ground');
      }
    }
    if(roadSide&&distance+length>nextLamp&&length>.68){
      const along=Math.max(.24,Math.min(length-.24,nextLamp-distance));
      poleLight(art,...point(along,-roadSide*(width*.5+.095)),paved?.71:.63);
      nextLamp=distance+along+5.1;
    }
    if(court){
      for(const side of [-1,1])bollard(art,...point(length*.44,side*width*.49));
    }
    distance+=length;
    yield;
  }
}

function* walk(art:SiteArt,surfaces:WalkSurface[],outerGaps:[boolean,boolean]=[false,false]) {
  const sharesEnd=(left:WalkSurface,right:WalkSurface)=>{
    const [x,z]=left.points.at(-1)!,[u,v]=right.points[0];
    return Math.hypot(x-u,z-v)<.02;
  };
  for(const [i,surface] of surfaces.entries())yield* pavement(art,surface,[
    i>0?!sharesEnd(surfaces[i-1],surface):outerGaps[0],
    i<surfaces.length-1?!sharesEnd(surface,surfaces[i+1]):outerGaps[1],
  ]);
}

function* ikeaApproach(art:SiteArt) {
  yield* walk(art,ikeaWalk);
  // Tiled entry plaza and low planted wall seen from the southbound frontage.
  art.grade([[-945.79,-375.46],[-945.18,-375.04],[-945.75,-374.42],[-946.49,-374.64],[-946.40,-375.02]],.149,'#bab4a4');
  for(const [x,z] of [[-944.39,-375.22],[-945.78,-374.42]]){
    art.box(x,z,.43,.18,.12,art.floor(x,z)+.023,'#b4b6aa',-.75);
    art.rock(x,z,.16,.06,art.floor(x,z)+.13,'#668159',.61);
  }
}

function* timesSquare(art:SiteArt) {
  yield* walk(art,knowledgeWalk.slice(2),[true,false]);
  const [x,z]=[-916.88,-321.79],ground=art.floor(x,z);
  art.box(x,z,.61,.14,.10,ground+.07,'#88877f',-.7);
  art.box(x,z,.55,.095,.027,ground+.174,'#6b7664',-.7);
  art.rock(x+.11,z,.14,.09,ground+.198,'#878c65',.65);
  art.rock(x-.14,z+.065,.15,.085,ground+.198,'#786a83',-.6);
  for(const [x,z] of [[-917.53,-322.39],[-916.25,-321.86]])art.uplight(x,z,2.8,6.5);
}

export const raidurgWalkBuilders={
  'raidurg-walk:ikea':ikeaApproach,
  'raidurg-walk:station':(art:SiteArt)=>walk(art,knowledgeWalk.slice(0,2),[false,true]),
  'raidurg-walk:knowledge':timesSquare,
};
