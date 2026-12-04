import survey from './saidabad-survey.json';
import { doorOn, gable, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { pointInPolygon } from './geo.mjs';
import { type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, nightEntry, roof } from './streetscape-model-kit';
import { along, litWalk, signAt, visitors, walk } from './southeast-art';
import { gate, iron, parkedCar, patterns, trees, wallLine } from './saidabad-art';

function* cinema(art:SiteArt){
  for(const [i,part] of survey.cinema.entries()){
    const p=part.p as Ring;
    const b=block(art,{p,h:part.h},i===0?'#ddd2be':'#b6a58d','#aea491',[-1,-.10]);
    roof(art,b,'#d8c9aa',false);
    if(i!==0){
      yield* curtain(b,Math.max(1,Math.round(part.h/.41)),{band:'punched',colors:['#677671','#7c8a7d'],frame:'#c7b89b'},.095,.085);
      continue;
    }
    const f=b.front,y=b.grade;
    for(const side of b.faces.filter(face=>face!==f&&face.length>1.25)){
      for(const level of [.115,.335,1.32])side.ledge(.01,.99,y+level,y+level+.04,.061,'#c4b69e');
      for(let i=1;i<=4;i++){
        const t=i*.19;
        side.ledge(t-.008,t+.008,y+.36,y+1.365,.049,'#d0c0a7');
        side.panel(t-.057,t+.056,y+1.08,y+1.18,'#7d8173','glass',.032);
      }
    }
    f.ledge(0,1,y+.016,y+.13,.054,'#bca891');
    f.ledge(.04,.96,y+.77,y+.855,.077,'#e2d5bd');
    f.ledge(.04,.96,y+1.085,y+1.166,.058,'#eee0c7');
    for(let i=0;i<7;i++){
      const t=(i+.55)/7;
      f.ledge(t-.012,t+.014,y+.12,y+1.06,.089,'#e5d8c1');
      f.panel(t+.018,t+.106,y+.93,y+1.046,'#a89b86','solid',.046);
      f.panel(t+.028,t+.105,y+.342,y+.638,['#9c6d86','#9b7771','#876e79','#a82957'][i%4],'solid',.041);
      f.ledge(t+.031,t+.103,y+.405,y+.429,.062,'#e7cebb');
      if(i%2===0)f.panel(t+.033,t+.102,y+.447,y+.482,'#d0af99','solid',.051);
    }
    f.ledge(.14,.86,y+1.18,y+1.476,.068,'#ece3d2');
    word(f,'YADAGIRI 70MM',.50,y+1.362,.038,'#718995',false,.076,'lamp');
    f.ledge(.43,.57,y+.99,y+1.185,.079,'#5b5146');
    word(f,'SVC',.50,y+1.086,.023,'#ddbd79',false,.082,'lamp');
    nightEntry(art,f,'#cbbda7',.29,.52);
    const [x,py,z]=f.point(.48,y+.43,.37);
    art.glow(x,z,py,2.55,5.1);
    yield;
  }
  art.grade([[461.73,648.62],[463.64,648.74],[463.36,652.84],[461.19,652.96]],.075,'#ae9f87');
  const front:Ring=[[461.60,648.44],[461.44,649.98],[460.98,652.08],[460.9,652.56]];
  patterns(art,front);
  litWalk(art,front,1.7,.17);
  wallLine(art,[[461.83,648.39],[461.64,649.38]],.34,'#bca88a');
  wallLine(art,[[461.42,650.56],[461.09,652.70]],.32,'#baaa91');
  gate(art,461.57,650.01,1.77,.96,'YADAGIRI','#71675c');
  walk(art,[[461.62,650.09],[462.48,650.15],[463.47,650.34]],.60,'#b9a98e');
  trees(art,[[461.91,650.82],[462.26,651.84],[462.72,652.65]],.79,1.02);
  const shop=yard(art,461.69,651.02,1.73),sy=shop.grade(0,0)+.104;
  shop.box(0,0,.38,.37,.28,sy,'#a79576');
  shop.box(0,.217,.33,.045,.177,sy+.028,'#68776e','glass');
  shop.box(0,.219,.44,.11,.033,sy+.215,'#a67861');
  shop.box(0,.213,.437,.039,.067,sy+.251,'#c9ad79');
  const fascia=edgeFacing(walls(art,shop.rectangle(0,.213,.437,.039)),-.99,-.16);
  word(fascia,'PRAVEEN STUDIO',.5,sy+.286,.0078,'#655140');
  art.glow(...shop.at(0,.327),sy+.195,.92,1.2);
  parkedCar(art,462.47,649.29,1.74,'#c7c1af');
  parkedCar(art,462.67,649.10,1.74,'#717c80');
  for(const point of [[462.94,650.71],[462.12,649.62]] as Ring)poleLight(art,...point,.49);
  visitors(art,[[462.75,650.33],[462.21,650.48],[462.62,651.45]]);
}

function stall(art:SiteArt,x:number,z:number,angle:number,number:number) {
  const q=yard(art,x,z,angle),y=q.grade(0,0)+.091;
  const cloth=['#9b705b','#b59a66','#798e80','#a7846d','#a8a08c'];
  const produce=['#858e50','#bf8055','#76895d','#bba365','#955f48'];
  q.box(0,0,.46,.30,.048,y,'#81735f');
  q.box(0,0,.47,.32,.065,y+.108,'#a08a69');
  for(const u of [-.21,.21])for(const v of [-.146,.147])q.box(u,v,.017,.019,.29,y+.035,iron);
  for(let n=0;n<6;n++){
    const u=(n-2.5)*.086;
    q.box(u,0,.088,.403,.026,y+.332,n%2===0?cloth[number%cloth.length]:'#cbbda0');
    if(n>4)continue;
    const v=number%2?.09:-.067;
    q.box(u,v,.067,.074,.04,y+.176,'#75684c');
    q.box(u,v,.056,.061,.022,y+.211,produce[(number+3*n)%produce.length]);
    for(const a of [-.012,.014])q.box(u+a,v+.010,.019,.023,.012,y+.228,produce[(number+n)%produce.length]);
  }
  q.box(0,.154,.44,.019,.036,y+.317,'#aa937c');
  if(number%3===0){
    q.box(0,.14,.075,.037,.022,y+.289,'#ecd2a2','lamp');
    art.glow(...q.at(0,.215),y+.25,.84,1.3);
  }
}

function cart(art:SiteArt,x:number,z:number,turn:number,i:number){
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.099;
  const green=['#79894f','#b18651','#a96e4c'];
  q.box(0,0,.30,.167,.031,y+.072,'#8a7758');
  for(const v of [-.081,.081]){
    q.box(.02,v,.078,.021,.072,y,'#4e5147');
    q.box(.02,v*1.10,.021,.012,.033,y+.02,'#8d8774');
    q.box(-.164,v,.115,.012,.019,y+.049,'#786b56');
  }
  for(let n=0;n<4;n++)q.box((n-1.5)*.064,0,.058,.119,.055,y+.099,green[(n+i)%3]);
}

const marketWalk:Ring=[[405.70,520.78],[405.48,522.87],[405.89,525.60],[405.80,526.11]];

function* market(art:SiteArt){
  for(const [i,part] of survey.market.entries()){
    const p=part.p as Ring,b=block(art,{p,h:part.h},i<2?'#c0aa8c':'#b6a489','#a49c88',i<2?[0,1]:[-1,.05]);
    const a=yard(art,b.axis.x,b.axis.z,-b.axis.angle);
    const roofTone=i%3===0?'#a39887':i%3===1?'#9d7b63':'#9c9e8e';
    const inset=a.rectangle(0,0,b.axis.w*.93,b.axis.d*.90);
    const safe=inset.every((point,index)=>{
      const other=inset[(index+1)%inset.length];
      return pointInPolygon(...point,p)&&pointInPolygon((point[0]+other[0])*.5,(point[1]+other[1])*.5,p);
    });
    if(safe)gable(art,a,0,0,b.axis.w*.93,b.axis.d*.90,b.top+.018,i<2?.132:.066,roofTone,'#817866',.145);
    else{
      art.prism(p,b.top,.026,roofTone,roofTone);
      roofEdge(art,p,b.top+.030,'#827c6b',.031);
      const w=b.axis.w,d=b.axis.d;
      for(let u=-w*.5+.15;u<w*.5;u+=.19){
        let first:number|undefined;
        for(let v=-d*.5;v<=d*.5+.05;v+=.092){
          if(v<=d*.5&&pointInPolygon(...a.at(u,v),p)){
            first??=v;
          }else if(first!==undefined){
            if(v-first>.18)art.beam(a.point(u,first,b.top+.035),a.point(u,v-.092,b.top+.035),.009,'#a29b87');
            first=undefined;
          }
        }
      }
    }
    const f=b.front,y=b.grade,n=Math.max(1,Math.round(f.length/.42));
    for(let j=0;j<n;j++){
      const lo=(j+.07)/n,hi=(j+.89)/n;
      f.panel(lo,hi,y+.064,y+part.h*.69,i%3===1?'#6b6e60':'#5a6d63','glass',.018);
      f.ledge(lo,hi,y+part.h*.70,y+part.h*.82,.091,j%2?'#9b715c':'#a88b69');
      if(j%4===0&&i<4){
        const [x,py,z]=f.point((lo+hi)/2,y+part.h*.68,.10);
        art.glow(x,z,py,.96,1.85);
      }
    }
    if(i===0)word(f,'MADANNAPET MANDI',.50,y+.464,.027,'#e5d3ad',false,.042,'lamp');
    yield;
  }
  for(const line of [marketWalk,[[409.30,522.74],[409.24,524.23],[408.92,525.38],[409.00,526.36]] as Ring]){
    walk(art,line,.37,'#b1a38c');
    litWalk(art,line,1.75,.23);
  }
  const rows=[[404.29,521.17,404.87,525.27],[406.25,520.63,406.40,524.86],[408.55,521.43,408.75,524.91]];
  for(const [index,[x,z,a,b]] of rows.entries()){
    along([[x,z],[a,b]],.56,([u,v],turn,i)=>stall(art,u,v,turn+(index===1?Math.PI:0),i+index*3));
    yield;
  }
  for(const [i,[x,z]] of ([[405.52,524.91],[407.42,524.51],[408.16,525.80],[406.55,527.10],
    [404.46,526.27],[406.94,520.43],[407.51,522.80]] as Ring).entries())cart(art,x,z,i*.49,i);
  signAt(art,405.76,526.24,.64,.97,'MADANNAPET MANDI','#667764');
  visitors(art,[[405.44,523.98],[407.17,523.0],[408.11,524.71],[408.91,525.28],[406.88,524.64]]);
}

function* eidgah(art:SiteArt){
  const q=yard(art,383.49,547.87,-1.52),y=q.grade(0,0)+.13;
  const stucco='#dbcdb0',light='#ede0c4',stone='#ab9d84';
  const court:Ring=[[383.65,544.23],[386.6,544.38],[386.96,547.63],[386.78,550.73],[383.38,550.94],[383.12,548.64]];
  art.grade(court,.067,'#b5a68a');
  q.box(0,-.072,4.22,.61,.18,y-.087,stone);
  q.box(0,-.17,4.17,.40,.69,y,stucco);
  q.box(0,-.17,4.37,.48,.088,y+.654,light);
  const f=edgeFacing(walls(art,q.rectangle(0,-.17,4.17,.40)),1,.07);
  for(const [i,t] of [.09,.235,.376,.5,.625,.766,.91].entries()){
    const size=i===3?.44:.30;
    doorOn(art,f,t,y+.061,size,i===3?.542:.445,light,'#8c806c','scallop');
    f.ledge(t-.044,t+.044,y+.021,y+.072,.051,stone);
    const [x,,z]=f.point(t,y,.123);
    if(i%2===1)art.uplight(x,z,1.47,1.8);
  }
  for(let i=0;i<19;i++){
    const u=(i-9)*.218;
    q.box(u,-.02,.075,.073,.103,y+.754,light);
    art.dome(...q.at(u,-.02),.035,.035,y+.851,light,false);
  }
  for(const u of [-2.13,2.13]){
    const [x,z]=q.at(u,-.097);
    art.cylinder(x,z,.127,.24,y-.04,stucco,8);
    art.cylinder(x,z,.090,1.23,y+.16,stucco,10,.067);
    for(const h of [.27,.58,.97,1.25]){
      art.cylinder(x,z,.100,.054,y+h,light,10,.102);
      art.cylinder(x,z,.112,.025,y+h+.045,stone,10,.094);
    }
    art.cylinder(x,z,.075,.18,y+1.36,stucco,8,.049);
    art.dome(x,z,.073,.128,y+1.529,light);
    art.cylinder(x,z,.019,.11,y+1.636,'#aa8e55',9,.005);
    art.uplight(...q.at(u,.24),2.8,3.8);
  }
  yield;
  const approach:Ring=[[383.93,552.21],[384.13,551.1],[384.72,550.00],[385.29,548.50],[385.4,546.35]];
  patterns(art,approach);
  wallLine(art,[[384.79,552.29],[386.79,551.99],[386.91,550.89]],.22,'#c6b99f');
  wallLine(art,[[386.89,550.09],[387.1,547.40],[386.99,544.63]],.20,'#c8b797');
  signAt(art,384.50,551.74,-.10,.86,'OLD EIDGAH');
  for(const [x,z] of [[386.56,550.35],[386.61,545.16],[384.24,546.03]] as Ring)poleLight(art,x,z,.44);
  trees(art,[[385.51,543.91],[386.34,544.07],[387.06,545.45]],.91,.87);
  visitors(art,[[384.48,550.73],[385.07,549.98],[385.87,548.56]]);
}

export const saidabadPublicBuilders={'saidabad:cinema':cinema,'saidabad:market':market,'saidabad:eidgah':eidgah};
