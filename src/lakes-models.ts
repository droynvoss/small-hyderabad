import type { Artwork } from './expansion-scene';
import { project, seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { chilkurTemple, himayatDam, oceanPark, osmanDam } from './lakes-landmarks';
import { drawWestSite, surveyedWestFootprints } from './west-campus-models';
import { gandipetPark, himayatPark } from './lakes-parks';
import { lakeExpansionPlaces } from './lakes-places';
import { golkondaMinar, golkondaMinarMasks, golkondaResort, golkondaResortMasks } from './lakes-resort';
import { manasaHillModels, manasaQuarryModel } from './manasa-quarry';
import { mrugavaniModels } from './mrugavani-model';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { along, walk } from './southeast-art';
import { deckLight, towerCrane } from './tower-crane';
import type { MapPoint } from './transit-data';
import survey from './lakes-survey.json';

type Model={
  id:string;
  center:MapPoint;
  near:number;
  far:number;
  radius:number;
  masks?:Ring[];
  build:(art:SiteArt)=>Generator<void>;
  animate?:Artwork['animate'];
};

type Tower={p:Ring;floors:number;exposed?:boolean};
type Complex={parcel:Ring;towers:Tower[]};
type Finish={wall:string;band:string;glass:string;trim:string;roof:string};
const finishes:Record<string,Finish>={
  atria:{wall:'#c9bdab',band:'#a8957d',glass:'#728b91',trim:'#e0d5be',roof:'#b6a790'},
  prestige:{wall:'#c2bcb0',band:'#d6cec2',glass:'#7b9099',trim:'#a6a6a0',roof:'#a8a9a2'},
  myhome:{wall:'#e1dccc',band:'#bdb8ac',glass:'#708a95',trim:'#dcd9cc',roof:'#b4b0a4'},
  beverly:{wall:'#d1c4b2',band:'#aa9382',glass:'#738894',trim:'#e4dac8',roof:'#bcb2a0'},
  poulomi:{wall:'#cfc8bb',band:'#9a9994',glass:'#819ba4',trim:'#ded4c3',roof:'#aeb2a8'},
  office:{wall:'#8b9494',band:'#839496',glass:'#668c9a',trim:'#c2c6be',roof:'#b2b3a5'},
  site:{wall:'#b5a99a',band:'#b4ac9c',glass:'#817e72',trim:'#bdb6aa',roof:'#a3a093'},
};

function residentialTower(art:SiteArt,tower:Tower,finish:Finish,seed:number) {
  const f=frame(tower.p),q=yard(art,f.x,f.z,-f.angle);
  const floor=.306,y=art.floor(f.x,f.z)+.075,body=tower.floors*floor;
  const roof=y+body+.095;
  const faders=['#6f807f','#7f8d8d','#8a9897'];
  art.prism(tower.p,y-.16,body+.256,finish.wall,finish.roof);
  const rand=seededRandom(seed);
  for(const side of walls(art,tower.p)){
    if(side.length<.39)continue;
    const bays=Math.min(14,Math.max(3,Math.round(side.length/.43)));
    const open=tower.exposed?Math.max(0,tower.floors-8):tower.floors;
    const step=1/bays;
    for(let i=0;i<tower.floors;i++){
      const base=y+i*floor;
      const shell=i>=open;
      const glazing=shell?faders[i%faders.length]:finish.glass;
      side.panel(.027,.973,base+.053,base+.237,glazing,shell?'solid':'glass',.023);
      side.panel(.013,.987,base+.245,base+.286,finish.band,'solid',.038);
      if(i%2===0)side.ledge(.045,.955,base+.025,base+.056,.111,finish.trim);
      for(let bay=0;bay<bays;bay++){
        const a=bay*step,b=a+step;
        if(shell&&bay%3===2)side.panel(a+.19*step,b-.17*step,base+.08,base+.235,'#555951','solid',.028);
        if(!shell&&rand()<.135)
          side.panel(a+.24*step,b-.22*step,base+.085,base+.217,i%4===2?'#e4c895':'#dbcbaa','window-light',.034);
      }
    }
    for(let i=1;i<bays;i++){
      const a=i*step,k=.033/side.length;
      side.panel(a-k,a+k,y+.024,roof-.05,i%3===1?finish.trim:finish.wall,'solid',.05);
      if(i%4===0)side.ledge(a-.025,a+.025,y+.04,roof-.05,.116,finish.band);
    }
  }
  roofEdge(art,tower.p,roof+.035,finish.trim,.096);
  const machines=Math.min(2,Math.max(1,Math.floor(f.d/2)));
  for(let i=0;i<machines;i++)
    equipment(art,f,(i-.5)*.42,.10,.26+.08*i,.52,roof,.16);
  q.box(0,-Math.min(f.d*.20,.68),.68,.69,.42,roof-.05,finish.wall);
  q.box(0,-Math.min(f.d*.20,.68),.75,.76,.061,roof+.36,finish.trim);
  if(tower.exposed){
    deckLight(art,...q.at(0,-Math.min(f.d*.20,.68)),roof+.421,f.angle);
    for(const u of [-.43,.43])for(const v of [-.61,.61]){
      const p=q.at(u,v);
      art.cylinder(...p,.026,.54,roof-.01,'#8e7866',5,.016);
    }
  }
}

function officeTower(art:SiteArt,tower:Tower,finish:Finish,seed:number) {
  const f=frame(tower.p),y=art.floor(f.x,f.z)+.087,h=tower.floors*.37,roof=y+h;
  art.prism(tower.p,y-.10,h+.10,finish.wall,finish.roof);
  for(const wall of walls(art,tower.p)){
    if(wall.length<.50)continue;
    wall.panel(.02,.98,y+.345,roof-.04,finish.glass,'glass');
    const bays=Math.min(26,Math.max(4,Math.round(wall.length/.34)));
    for(let i=1;i<bays;i++){
      const a=i/bays,hinge=.015/wall.length;
      wall.panel(a-hinge,a+hinge,y+.32,roof-.06,i%4===0?'#c2cece':'#899a9b','metal',.024);
    }
    for(let i=0;i<tower.floors;i++){
      const base=y+i*.37;
      wall.panel(.025,.975,base+.119,base+.149,i%2?'#87a2a9':'#879ca1','solid',.026);
      if(i%4===0)wall.ledge(.02,.98,base+.119,base+.158,.067,'#9fadaf');
      for(let j=0;j<bays;j++)if((i*5+j*7+seed)%13<2){
        const a=(j+.5)/bays,w=.30/bays;
        wall.panel(a-w,a+w,base+.153,base+.316,'#d5c9ab','window-light',.034);
      }
    }
    wall.ledge(.02,.98,roof-.23,roof-.04,.109,'#d1d2c8');
  }
  roofEdge(art,tower.p,roof+.04,finish.trim,.095);
  for(const u of [-.84,0,.84])equipment(art,f,u,.04,.63,.52,roof,.22);
}

function* towerComplex(art:SiteArt,name:string,complex:Complex,style:string) {
  const paint=finishes[style],site=frame(complex.parcel);
  const rng=seededRandom(complex.towers.length*103);
  const officialY=complex.towers.some(t=>t.exposed);
  for(const [i,tower] of complex.towers.entries()){
    if(style==='office'&&!tower.exposed)officeTower(art,tower,paint,102+i);
    else residentialTower(art,tower,tower.exposed?{...paint,band:'#a99f90',glass:'#9b9991',roof:'#ada79a'}:paint,985+i*111);
    yield;
  }
  const grounds=complex.parcel[0][0]===complex.parcel.at(-1)?.[0]&&complex.parcel[0][1]===complex.parcel.at(-1)?.[1]
    ?complex.parcel.slice(0,-1):complex.parcel;
  const loop=grounds.map(([x,z]):MapPoint=>[site.x+(x-site.x)*.90,site.z+(z-site.z)*.90]);
  const lined=[...loop,loop[0]];
  walk(art,lined,.34,officialY?'#a59a84':'#a5a294',.108);
  yield;
  along(lined,1.65,([x,z],angle,i)=>{
    if(i%4===1){
      poleLight(art,x,z,.60);
      return;
    }
    if(officialY||i%3===0)return;
    const dx=Math.sin(angle)*.36,dz=-Math.cos(angle)*.36;
    art.tree(x+dx,z+dz,.59+rng()*.46,i%3===1?'#748458':'#618262',i%8===1);
  });
  const g=site.at(0,site.d*.40);
  const q=yard(art,...g,-site.angle);
  const y=q.grade(0,0)+.09;
  q.box(0,0,.77,.44,.33,y,officialY?'#c0b093':'#c3baaa');
  q.box(0,0,1.34,.54,.084,y+.335,officialY?'#969b90':'#94958a');
  const entrance=edgeFacing(walls(art,q.rectangle(0,0,1.34,.54)),0,1);
  word(entrance,name,.51,y+.367,Math.min(.021,entrance.length/(name.length*5.2)),'#f2e9d0',false,.018,'lamp');
  if(officialY){
    const crane=site.at(site.w*.23,-site.d*.23);
    towerCrane(art,...crane,Math.max(...complex.towers.map(t=>t.floors))*.31+1.98,site.angle+.83,'#ac8d52',Math.min(5,site.w*.31));
  }
}

function makeModel(id:string,near:number,far:number,radius:number,build:Model['build'],masks?:Ring[]):Model {
  const place=lakeExpansionPlaces.find(place=>place.id===id);
  if(!place)throw new Error('Missing reservoir expansion place '+id);
  return {id,center:project(place.lon,place.lat) as MapPoint,near,far,radius,build,masks};
}

const towerStyles:Record<string,[string,string]> = {
  'rajapushpa-atria-kokapet':['ATRIA','atria'],
  'prestige-tranquil-kokapet':['TRANQUIL','prestige'],
  'my-home-tarkshya':['MY HOME TARKSHYA','myhome'],
  'rajapushpa-regalia-kokapet':['REGALIA','atria'],
  'prestige-beverly-hills-kokapet':['BEVERLY HILLS','beverly'],
  'poulomi-avante-kokapet':['POULOMI AVANTE','poulomi'],
  'rajapushpa-west-avenue':['WEST AVENUE','office'],
  'prestige-clairemont-neopolis':['CLAIREMONT','prestige'],
  'my-home-nishada-kokapet':['MY HOME NISHADA','myhome'],
  'my-home-apas-kokapet':['MY HOME APAS','myhome'],
  'rajapushpa-casa-luxura':['CASA LUXURA','site'],
  'my-home-grava':['MY HOME GRAVA','site'],
  'rajapushpa-pristina-kokapet':['PRISTINIA','site'],
};

const towerModels=Object.entries(survey.towers).map(([id,raw])=>{
  const [name,style]=towerStyles[id];
  const group=raw as Complex;
  const parcel=frame(group.parcel);
  const radius=Math.max(parcel.w,parcel.d)*.72+4;
  return makeModel(id,style==='atria'?88:120,style==='atria'?171:220,radius,
    art=>towerComplex(art,name,group,style),group.towers.map(t=>t.p));
});

const westernSites=[
  ['chaitanya-bharathi-gandipet',94,195,41],['mahatma-gandhi-institute-gandipet',87,182,33],
  ['allu-cinemas',87,179,21],['ncc-urban-one',145,298,46],['sas-crown',168,328,42],
  ['one-golden-mile',109,225,17],['gar-infobahn-kokapet',143,297,35],['lansum-elena',128,260,20],
  ['the-trilight-kokapet',138,294,25],['frontline-seven',104,218,50],
] as const;

let aviaryBirds:Promise<void>|undefined;
let animateAviary:typeof import('./deccan-aviary-birds').updateAviaryBirds|undefined;

export const lakeExpansionModels:Model[]=[
  makeModel('osman-sagar-dam',91,183,33,osmanDam),
  makeModel('himayat-sagar-dam',94,181,27,himayatDam),
  makeModel('gandipet-landscape-park',105,218,45,gandipetPark,survey.gardenMasks['gandipet-landscape-park'] as Ring[]),
  {...makeModel('himayatsagar-eco-hill-park',114,196,60,himayatPark,survey.gardenMasks['himayatsagar-eco-hill-park'] as Ring[]),
    animate:(...args)=>{
      if(args[3]<55&&!aviaryBirds)aviaryBirds=import('./deccan-aviary-birds').then(module=>{animateAviary=module.updateAviaryBirds;})
        .catch(()=>{aviaryBirds=undefined;});
      animateAviary?.(...args);
    },
  },
  makeModel('chilkur-balaji-temple',69,129,15,chilkurTemple,survey.chilkur as Ring[]),
  makeModel('golkonda-resort-gandipet',83,166,36,golkondaResort,golkondaResortMasks),
  makeModel('jewel-of-nizam-minar-gandipet',66,148,11,golkondaMinar,golkondaMinarMasks),
  makeModel('ocean-park-gandipet',66,132,25,oceanPark),
  ...westernSites.map(([id,near,far,radius])=>makeModel(id,near,far,radius,
    art=>drawWestSite(art,id),surveyedWestFootprints(id))),
  ...towerModels,...mrugavaniModels,...manasaHillModels,manasaQuarryModel,
];
