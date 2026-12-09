import { pointInPolygon } from './geo.mjs';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import survey from './hyderabad-golf-survey.json';

type Ellipse=[x:number,z:number,rx:number,rz:number,angle:number];
const outlines=survey.club as unknown as Record<keyof typeof survey.club,Ring>;

function practiceSurface(art:SiteArt,[x,z,rx,rz,angle]:Ellipse,sand:boolean) {
  const width=sand?1.12:1.17;
  art.grade(oval(x,z,rx*width,rz*width,16,angle),.043,sand?'#ada17c':'#769454');
  art.grade(oval(x,z,rx,rz,16,angle),.051,sand?'#d7c5a1':'#9cba74');
}

function clubhouse(art:SiteArt) {
  for(const [i,ring] of [outlines.main,outlines.lounge].entries()) {
    const f=frame(ring),y=art.floor(f.x,f.z),h=i===0?.80:.65;
    const faces=walls(art,ring);
    art.prism(ring,y-.22,h+.22,'#d1c9b7',i===0?'#d4cabc':'#ddd6c6',[],'architectural');
    roofEdge(art,ring,y+h,'#c7beac',.073);
    for(const face of faces) {
      if(face.length<1.15)continue;
      face.ledge(.04,.96,y+.50,y+.56,.075,'#e1d8c3');
      const count=Math.ceil(face.length/.34);
      for(let bay=0;bay<count;bay++){
        const start=(bay+.06)/count,end=(bay+.91)/count;
        face.panel(start,end,y+.14,y+.46,'#50636a','glass',.039);
        if(bay%3!==1)face.panel(start+.012,end-.012,y+.18,y+.39,'#caa478','window-light',.044);
      }
    }
    const entrance=edgeFacing(faces,i===0?-.98:0,i===0?-.19:-1);
    entrance.ledge(.10,.90,y+.46,y+.63,.11,'#68715f');
    word(entrance,i===0?'HYDERABAD GOLF CLUB':'CLUB LOUNGE',.50,y+.548,.017,'#ece6cc',false,.116);
    for(const t of [.19,.48,.77]){
      const [x,,z]=entrance.point(t,y+.33,.14);
      art.glow(x,z,y+.33,1.35,3.2);
    }
    for(let u=-f.w*.33;u<f.w*.31;u+=.28)for(let v=-f.d*.33;v<f.d*.31;v+=.39){
      const p=f.at(u,v);
      if(!pointInPolygon(...p,ring))continue;
      art.box(...p,.26,.36,.026,y+h+.029,'#384e64',f.angle,'metal');
      art.box(...p,.015,.34,.004,y+h+.056,'#728291',f.angle);
    }
  }
  const f=frame(outlines.terrace),s=yard(art,f.x,f.z,-f.angle);
  art.grade(outlines.terrace,.049,'#afaf98');
  for(let u=-f.w*.39;u<f.w*.38;u+=.29)for(let v=-f.d*.37;v<f.d*.37;v+=.29) {
    if((Math.round((u+v)/.29)&1)===0)art.grade(s.rectangle(u,v,.275,.275),.055,'#d8d0bc');
  }
  for(const u of [-.31,.30])for(const v of [-.28,.24]){
    const [x,z]=s.at(u*f.w,v*f.d),base=art.floor(x,z)+.055;
    art.cylinder(x,z,.029,.135,base,'#636759',9);
    art.cylinder(x,z,.119,.017,base+.135,'#b19b78',12);
    art.cylinder(x,z,.012,.21,base+.135,'#687165',8);
    art.cylinder(x,z,.183,.066,base+.343,'#dbccad',13,.020);
  }
  art.grade(survey.parking as Ring,.043,'#b4ad99');
  art.path(survey.entry as Ring,.57,.047,'#aeab9b');
  const parking=yard(art,-649.5,126.89,.22);
  for(let j=0;j<8;j++){
    const a=-1.38+j*.32;
    art.path([parking.at(0,a),parking.at(.48,a)],.019,.049,'#d8d1ba');
  }
  for(const ring of survey.boundaries as Ring[]){
    for(let i=0;i<ring.length-1;i++){
      const [a,b]=ring[i],[x,z]=ring[i+1],count=Math.ceil(Math.hypot(x-a,z-b)/.46);
      let previous=[a,art.floor(a,b),b] as const;
      for(let j=1;j<=count;j++){
        const t=j/count,u=a+(x-a)*t,v=b+(z-b)*t,base=art.floor(u,v);
        art.beam([previous[0],previous[1]+.094,previous[2]],[u,base+.094,v],.128,'#a2977c');
        art.beam([previous[0],previous[1]+.225,previous[2]],[u,base+.225,v],.024,'#637267');
        art.box(u,v,.047,.045,.245,base,'#7b8475');
        previous=[u,base,v];
      }
    }
  }
  for(const [x,z] of [[-650.1,129.62],[-651.04,130.60],[-646.33,124.53],[-641.6,124.38],[-637.4,124.45]]){
    poleLight(art,x,z,.48);
  }
}

const treeRows:Ring[]=[
  [[-644,137],[-639,138],[-633,137],[-628,138],[-624,139]],
  [[-621,151],[-619,148],[-615,145],[-611,144],[-609,147]],
  [[-601,161],[-598,158],[-595,156],[-591,155]],
  [[-586,176],[-582,176],[-578,174],[-573,172],[-569,171]],
  [[-567,183],[-564,186],[-560,188],[-558,193],[-555,197]],
  [[-547,169],[-544,171],[-539,174],[-535,175],[-532,179]],
  [[-540,189],[-537,194],[-534,197],[-533,202],[-532,207]],
  [[-618,128],[-617,125],[-613,126],[-610,128],[-607,129]],
];

export function* hyderabadGolf(art:SiteArt) {
  for(const [i,ring] of (survey.fairways as Ring[]).entries()){
    art.grade(ring,.032,['#819d5e','#8ca86a','#84a064'][i%3]);
    yield;
  }
  for(const [i,path] of (survey.paths as Ring[]).entries()){
    art.path(path,i===0?.40:.232,.039,i===0?'#ac9d80':'#b3a27f');
  }
  yield;
  for(const [i,green] of (survey.greens as Ellipse[]).entries()){
    practiceSurface(art,green,false);
    const [x,z]=green,y=art.floor(x,z)+.053;
    art.cylinder(x,z,.015,.27,y,'#eee5cf',6);
    art.surface([[x,y+.27,z],[x+.118,y+.237,z],[x,y+.185,z]],i%3===0?'#ecd6a5':'#a6543c');
  }
  yield;
  for(const tee of survey.tees as Ellipse[]) {
    practiceSurface(art,tee,false);
    const [x,z,rx,,angle]=tee;
    for(const side of [-1,1]){
      const u=x+Math.cos(angle)*rx*.58*side,v=z+Math.sin(angle)*rx*.58*side;
      art.box(u,v,.066,.062,.042,art.floor(u,v)+.053,'#e4d3b1');
    }
  }
  for(const bunker of survey.bunkers as Ellipse[])practiceSurface(art,bunker,true);
  yield;
  for(const row of treeRows)for(const [i,[x,z]] of row.entries())
    art.tree(x,z,.48+i%3*.13,i%2===0?'#638052':'#6c8757');
  clubhouse(art);
}

