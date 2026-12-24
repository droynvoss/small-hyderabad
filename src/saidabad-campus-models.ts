import { hospitalBadge } from './hospital-signs';
import survey from './saidabad-survey.json';
import { flutedColumn, gable, wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, word } from './hitec-facade';
import { type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, nightEntry, roof } from './streetscape-model-kit';
import { along, bench, litWalk, visitors, walk } from './southeast-art';
import { arrival, canopy, gate, parkedCar, patterns, planter, plaster, publicBlock, trees, wallLine } from './saidabad-art';

const blue=['#637887','#728994','#5b7280'];
const warm=['#727f76','#86978b','#697c74'];

export function* printingPress(art:SiteArt){
  const hq=survey.press;
  for(const [i,part] of hq.entries()){
    const body=yield* publicBlock(art,part,{wall:i?'#b9a88a':'#c2b499',top:'#a89f8d',frame:'#c9baa4',
      glass:warm,levels:i===0?2:1,heading:[-1,0],label:i===0?'GOVERNMENT PRESS':undefined});
    const f=yard(art,body.axis.x,body.axis.z,-body.axis.angle);
    const width=body.axis.w*.93,depth=body.axis.d*.84;
    const bays=Math.max(2,Math.floor(depth/.66));
    for(let n=0;n<bays;n++){
      const v=depth*((n+.5)/bays-.5);
      gable(art,f,0,v,width,depth/bays*.98,body.top,.083+(n%2)*.037,
        n%2?'#a88069':'#928374','#80785e',.13);
    }
    yield;
  }
  const front:Ring=[[391.96,416.11],[391.84,422.46],[391.55,424.56]];
  const back:Ring=[[391.47,426.02],[391.11,429.84],[390.45,434.63]];
  wallLine(art,front,.31,'#c9beaa');
  wallLine(art,back,.30,'#c7b9a3');
  gate(art,391.57,425.33,Math.PI*.54,1.10,'GOVERNMENT PRESS','#4d6277');
  patterns(art,[[391.60,425.35],[392.52,425.36],[393.24,426.12]]);
  trees(art,[[392.35,417.16],[392.55,421.62],[392.66,424.34]],.94,1.08);
  trees(art,[[391.97,427.02],[391.55,431.46],[391.22,433.04]],1.02,1.04);
  for(const p of [[392.9,424.72],[392.05,426.3],[397.67,418.56]] as Ring)poleLight(art,...p,.53);
  canopy(art,392.32,425.92,1.60,.45,.31,'#909386');
  visitors(art,[[392.25,425.07],[392.89,426.00],[393.18,422.4]]);
}

export function* bhojReddy(art:SiteArt){
  for(const [i,part] of survey.college.entries()){
    const courtyard:Ring[]|undefined=i===1?[[[477.14,578.1],[478.49,578.25],[478.36,579.54],[477.26,579.47]]]:undefined;
    const b=yield* publicBlock(art,part,{wall:i===0?'#ccbaa0':'#c9bca5',top:'#a9a296',frame:'#d9cbb2',
      glass:warm,levels:i===4?2:3,heading:[-.10,1],label:i===0?'BHOJ REDDY ENGINEERING COLLEGE':undefined,holes:courtyard});
    if(i===0){
      const a=edgeFacing(b.faces,0,1);
      const [x,,z]=a.point(.57,b.grade,.32),q=yard(art,x,z,.19);
      for(const side of [-1,1])flutedColumn(art,...q.at(side*.35,-.10),b.grade+.09,.49,.056,plaster,'#d5c5a9');
      q.box(0,0,.92,.44,.066,b.grade+.57,'#cab69a');
      q.box(0,.18,.91,.044,.032,b.grade+.586,'#d3bd97');
      wideSteps(art,q,0,.34,.68,.115,.23,b.grade+.015,'#ac9f86',5);
    }
    yield;
  }
  const drive:Ring=[[468.46,581.30],[468.64,579.16],[469.1,576.12],[470.05,575.54],[474.62,575.91],[478.71,576.75]];
  arrival(art,drive,'BHOJ REDDY',.20);
  gate(art,468.51,580.71,.17,.87,'BRECW','#716b55');
  wallLine(art,[[469.09,580.88],[472.7,581.59],[474.01,581.82]],.23);
  const field=yard(art,473.25,574.05,.16),green=field.rectangle(0,0,2.59,2.40);
  art.grade(green,.058,'#a69677');
  const inner=field.rectangle(0,0,2.34,2.04);
  art.path([...inner,inner[0]],.019,.064,'#d5c6a9');
  art.path([field.at(-1.17,0),field.at(1.17,0)],.020,.066,'#d5c6a9');
  trees(art,[[471.01,574.69],[474.88,575.10],[476.48,575.53]],.81,.88);
  trees(art,[[467.85,577.98],[468.32,574.25],[469.1,571.29]],1.32,1.13);
  for(const p of [[468.17,579.46],[470.17,576.16],[474.54,576.19],[478.83,576.23]] as Ring)planter(art,...p,.22);
  visitors(art,[[468.38,580.38],[470.21,575.65],[472.95,575.84],[475.17,576.22]]);
}

export function* crida(art:SiteArt){
  for(const [i,part] of survey.crida.entries()){
    const b=yield* publicBlock(art,part,{wall:i===1?'#ddcbb0':'#c9bba1',top:'#b7a995',frame:'#d9cbb2',
      glass:i===1?blue:warm,heading:i===0?[.18,-1]:[0,1],levels:i<2?3:1,
      label:i===0?'ICAR CRIDA':i===1?'CRIDA ANNEX':undefined,roof:i===1?'plant':undefined});
    if(i===0){
      for(const f of b.faces.filter(f=>f.length>2.1))
        for(const level of [.27,.65,1.0])f.ledge(.08,.92,b.grade+level,b.grade+level+.042,.108,'#bba990');
    }
    if(i>1&&b.axis.w>1.22){
      const q=yard(art,b.axis.x,b.axis.z,-b.axis.angle);
      gable(art,q,0,0,b.axis.w*.91,b.axis.d*.88,b.top,.11,'#a37c6b','#8b7664',.14);
    }
    yield;
  }
  gate(art,383.51,623.39,-.37,1.10,'ICAR CRIDA','#607754');
  wallLine(art,[[378.52,624.22],[381.33,623.65],[382.88,623.53]],.31,'#cfb78f');
  arrival(art,[[383.51,623.91],[383.19,627.16],[381.73,629.02],[380.59,629.70]],'CRIDA',-.37);
  patterns(art,[[382.93,630.32],[382.68,633.0],[382.13,635.68],[380.49,638.06]]);
  const lawn:Ring=[[379.43,624.86],[382.77,623.98],[382.70,627.97],[381.63,629.08],[379.65,628.24]];
  art.grade(lawn,.067,'#819268');
  for(const [x,z] of [[382.38,625.04],[380.29,625.35],[382.25,627.79],[380.07,628.25]] as Ring)planter(art,x,z);
  trees(art,[[382.82,630.96],[382.67,633.59],[382.23,636.89],[381.26,639.22]],.85,1.14);
  trees(art,[[374.88,635.61],[374.98,637.64],[376.4,638.09],[379.01,638.72]],1.20,1.02);
  for(const p of [[382.65,633.50],[381.8,635.84],[381.45,627.98]] as Ring)poleLight(art,...p,.51);
  bench(art,380.84,626.55,1.47);
  bench(art,382.03,627.14,1.43);
}

export function* owaisiHospital(art:SiteArt){
  for(const [i,part] of survey.hospital.entries()){
    const wall=i===0?'#aca99e':i===1?'#c1bdb0':'#bdb5a4';
    const b=block(art,{p:part.p as Ring,h:part.h},wall,'#a6a599',[0,-1]);
    roof(art,b,'#bdb9aa',false);
    const floors=Math.round(part.h/.36);
    yield* curtain(b,Math.max(1,floors),{band:i<5?'ribbon':'punched',colors:blue,frame:'#c2bdb0',pitch:.39},.22,.12);
    for(const f of b.faces){
      if(f.length<.66)continue;
      for(let line=1;line<Math.round(f.length/.84);line++){
        const t=line/Math.round(f.length/.84);
        f.ledge(t-.037/f.length,t+.036/f.length,b.grade+.063,b.top-.021,.105,i%2?'#b7b1a2':'#a4a69f');
      }
      for(const y of [.16,part.h-.18])f.ledge(.008,.992,b.grade+y,b.grade+y+.039,.07,'#c5bdab');
    }
    if(i<5&&b.axis.w>2.1){
      const offsets=b.axis.w>3?[-.52,.42]:[0];
      for(const offset of offsets)equipment(art,b.axis,offset,0,.54,.36,b.top+.032,.106);
    }
    if(i===0){
      nightEntry(art,b.front,'#d3c1ab',.38,.43);
      hospitalBadge(b.front,'OWAISI',.5,b.grade+1.064,.571,.571,.131,'#fffcf4','OWAISI GROUP');
      word(b.front,'OWAISI HOSPITAL',.50,b.grade+.61,.030,'#cb8b70',false,.089,'lamp');
      const [x,y,z]=b.front.point(.50,b.grade+.18,.39);
      art.glow(x,z,y+.19,2.8,4.6);
    }
    yield;
  }
  const approach:Ring=[[439.52,707.18],[443.10,708.20],[446.10,709.18],[448.89,709.89]];
  walk(art,approach,.62,'#aaa399',.121);
  const promenade:Ring=[[438.9,707.55],[441.50,708.34],[446.52,709.94],[448.57,710.66]];
  litWalk(art,promenade,2.1,.31);
  along(promenade,1.38,([x,z],turn,i)=>{
    if(i%3!==2)parkedCar(art,x,z+.43,turn,i%2?'#d0c9ba':'#777d7f');
  });
  const bay=yard(art,442.67,709.41,.27),y=bay.grade(0,0)+.117;
  for(let i=0;i<8;i++)art.path([bay.at((i-3.5)*.22,-.27),bay.at((i-3.5)*.22,.27)],.018,.128,'#cebf9f');
  const ambulance=yard(art,445.84,708.87,.30);
  const ay=ambulance.grade(0,0)+.102;
  ambulance.box(0,0,.55,.204,.16,ay+.05,'#d7d3be');
  ambulance.box(.198,0,.153,.195,.077,ay+.145,'#617987','glass');
  for(const side of [-1,1]){
    ambulance.box(.009,side*.109,.46,.014,.025,ay+.111,'#b27067');
    for(const u of [-.179,.197])ambulance.box(u,side*.090,.092,.036,.070,ay,'#4b4c48');
  }
  ambulance.box(.12,0,.067,.148,.031,ay+.211,'#ab675e','accent-lamp');
  canopy(art,448.57,709.08,.30,.81,.38,'#a0a198');
  art.glow(...bay.at(0,.27),y+.33,2.6,3.2);
  trees(art,[[436.62,709.76],[436.65,713.86],[437.25,716.1]],.92,.82);
  wallLine(art,[[452.53,713.23],[452.53,719.05],[451.90,721.94]],.25);
  visitors(art,[[441.71,708.34],[443.14,708.81],[446.74,709.85],[448.30,710.71]]);
}
