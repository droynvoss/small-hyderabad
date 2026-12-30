import {doorOn,gable,yard} from './heritage-district-kit';
import {facadeMark,roofEdge,walls,type Wall} from './hitec-facade';
import {frame,type SiteArt,type Ring} from './site-model-kit';
import type {MapPoint} from './transit-data';

// Opposing doors share the existing service lane. Its northern and southern
// continuations must stay open, including where the building tiles meet.
export function storageShed(art:SiteArt,shell:Ring,front:number,y:number,height:number,east:boolean){
  const f=frame(shell),q=yard(art,f.x,f.z,-f.angle);
  const eave=y+height-.21;
  art.prism(shell,y-.08,height-.13,'#d1ba94','#aa987f');
  gable(art,q,0,0,f.w+.052,f.d+.053,eave,.21,east?'#dec2a3':'#ebe5d6',east?'#ad9074':'#beb9aa');
  for(const [i,side] of walls(art,shell).entries()){
    side.ledge(0,1,y+.017,y+.097,.034,'#928576');
    if(side.length<3){
      for(let j=0;j<3;j++)side.panel(.36,.64,eave-.116+j*.035,eave-.095+j*.035,'#5c7072');
      continue;
    }
    for(let j=0;j<12;j++){
      const a=(j+.045)/12,b=(j+.955)/12;
      side.ledge(j/12,a,y+.09,eave,.024,'#ede1c4');
      if(i!==front||j%2===0){
        side.panel(a+.012,b-.012,eave-.145,eave-.054,'#536772','glass');
        side.ledge(a+.008,b-.008,eave-.046,eave-.022,.056,'#dfd6c8');
        continue;
      }
      side.ledge(a,b,y+.039,y+.103,.14,'#998d7b');
      side.panel(a+.009,b-.009,y+.103,eave-.085,'#526873');
      for(let k=0;k<5;k++)side.panel(a+.009,b-.009,y+.111+k*.064,y+.158+k*.064,'#84989b','solid',.02);
      side.ledge(a,b,eave-.084,eave-.048,.147,'#556766');
      side.panel(a+.03,b-.03,eave-.11,eave-.085,'#ffdd91','lamp',.072);
    }
  }
}

// Open the two light courts through the slab. Their arcade walls face inward.
export function courtWells(art:SiteArt,y:number,top:number){
  const site=yard(art,80.75,214.8,-.607);
  const wells=[site.rectangle(-2.47,.04,1.13,.93),site.rectangle(1.74,.06,1.84,1.28)];
  for(const well of wells){
    art.grade(well,.043,'#bcb594');
    roofEdge(art,well,top+.018,'#e9d7bc',.052);
    for(const face of walls(art,well,true)){
      const n=Math.ceil(face.length/.4);
      for(let i=0;i<n;i++)for(let level=0;level<3;level++){
        const sill=y+.105+(top-y)*level/3;
        face.panel((i+.12)/n,(i+.88)/n,sill,sill+.211,'#475b5e','glass');
      }
    }
  }
  return wells;
}

export function commissionFront(art:SiteArt,f:Wall,entry:MapPoint,y:number,rise:number){
  const count=7;
  const [x,,z]=f.point(.5,y,.13);
  art.path([[x,z],entry],.68,.043,'#c9b398');
  f.ledge(0,1,y+.038,y+rise*2,.023,'#c99664');
  for(let j=0;j<count;j++){
    doorOn(art,f,(j+.5)/count,y+.086,.418,rise*1.4,'#f9dbab','#263e4c','round');
  }
  for(let j=0;j<3;j++)f.ledge(.38,.62,y+.035+j*.019,y+.054+j*.019,.206-j*.049,'#eee3ce');
  f.ledge(0,1,y+rise*1.78,y+rise*2,.098,'#e8c494');
  f.ledge(.315,.685,y+rise*1.54,y+rise*1.97,.129,'#334e63');
  facadeMark(f,'TGPSC',.5,y+rise*1.755,.61,.11,.14,'#fff5d5');
}

export function solarRacks(art:SiteArt,top:number){
  const q=yard(art,68.54,195.76,-.594);
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){
    const u=(j-2.5)*.346,v=(i-1)*.29;
    q.box(u,v,.34,.28,.067,top,'#bdb8a7');
    q.box(u,v,.318,.261,.013,top+.067,'#314e64');
    q.box(u,v,.003,.261,.004,top+.08,'#789298');
  }
}
