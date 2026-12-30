import { gate, perimeter } from './campus-arrivals';
import { parking } from './campus-landscape';
import { yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, roofEdge, walls } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import { corridorBuilders } from './kompally-corridor';
import survey from './kompally-survey.json';

type Venue=keyof typeof survey;
const titles={cine:'CINE PLANET',rd:'RD CONVENTION CENTRE',shree:'SHREE CONVENTION',hyndava:'HYNDAVA NIMANTRAN'};

// The last and first vertices flank the public entrance. Keep existing
// service lanes in RD and Hyndava as the incoming carriageways.
function* court(art:SiteArt,key:Venue){
  const lot=survey[key].lot as Ring;
  const [x,z]=lot[0],[u,v]=lot.at(-1)!;
  art.grade(lot,.031,key==='cine'?'#b4ad9c':'#81935f');
  // Two existing service roads also leave RD at the back and north.
  const runs:Ring[]=key==='rd'?[
    [lot[0],lot[1],lot[2],[227.68,-1400.98]],
    [[227.01,-1401.44],lot[3],[217.59,-1403.32]],
    [[217.14,-1402.56],...lot.slice(4)],
  ]:[lot];
  yield* perimeter(art,runs);
  if(key!=='cine')gate(art,(x+u)/2,(z+v)/2,Math.atan2(v-z,u-x),Math.hypot(u-x,v-z),titles[key],'#675041');
}

function avenue(art:SiteArt,x:number,z:number,u:number,v:number,count:number,palm=false){
  for(let i=0;i<=count;i++){
    const t=i/count,X=x+(u-x)*t,Z=z+(v-z)*t;
    art.tree(X,Z,(palm?1.08:.68)+(i*7%5)*.052,['#497448','#698642','#365c46'][i%3],palm,'canopy');
  }
}

// All dimensions are estimates in map units. The local +Z side faces the court.
function* venue(art:SiteArt,key:Venue,x:number,z:number,w:number,d:number,turn:number,height:number){
  const q=yard(art,x,z,turn),plan=q.rectangle(0,0,w,d);
  const grades=plan.map(p=>art.floor(...p)),base=Math.min(...grades)-.06;
  const y=Math.max(...grades)+.078,top=y+height;
  const cinema=key==='cine',warm=key==='hyndava',trim=warm?'#984936':cinema?'#224e64':'#71584c';
  art.prism(plan,base,top-base,warm?'#dfbf91':'#ede5d5','#c7c3b4');
  roofEdge(art,plan,top+.03,'#ded9c9');
  const faces=walls(art,plan),front=edgeFacing(faces,-Math.sin(turn),Math.cos(turn));
  for(const side of faces){
    if(side===front)continue;
    side.ledge(0,1,top-.12,top-.04,.04,trim);
    const n=Math.ceil(side.length/.48);
    for(let i=1;i<n;i++){
      const a=i/n;
      side.ledge(a-.006,a+.006,y,top-.12,.035,'#ede4d4');
      side.panel(a+.012,a+.52/n,top-.34,top-.21,'#496372','glass');
    }
  }
  const n=cinema?12:9;
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n;
    const glass=cinema?i<7:i>0&&i<n-1;
    if(glass){
      const rows=cinema?5:2;
      for(let j=0;j<rows;j++){
        const rise=(height-.43)/rows;
        front.panel(a+.008,b-.008,y+j*rise,y+(j+1)*rise-.018,j?'#3b697b':'#244e59','glass');
      }
    }
    front.ledge(a,a+.009,y,top-.39,.05,cinema?'#bcb9a9':'#fcf7df');
    if(!cinema&&i%2===1)art.glowAt(front.point(a,y+.09,.12),1.12,1.05);
  }
  front.ledge(.03,.97,top-.401,top-.038,.071,trim);
  facadeMark(front,titles[key],.5,top-.22,Math.min(3.46,w*.8),.242,.081,'#fff4cd',true,null);
  const canopy=cinema?.33:.42;
  front.ledge(.25,.75,y+.41,y+.476,canopy,'#ede0c5');
  front.panel(.26,.74,y+.421,y+.444,'#ffe3b0','lamp',canopy+.006);
  for(const u of [-.22,.22]){
    const U=u*w,V=d/2+canopy-.06;
    const foot=q.grade(U,V)+.04;
    art.cylinder(...q.at(U,V),.041,.412+y-foot,foot,'#efe6d5',10);
  }
  art.glowAt(q.point(0,d/2+.16,y+.36),1.64,1.74);
  yield;
  if(cinema){
    q.box(0,-.22,w*.61,d*.61,.105,top,'#7399a9');
    for(let i=-6;i<=6;i++)q.box(i*.218,-.22,.02,d*.61,.016,top+.105,'#a9c7ce');
    // Graphic cinema hoardings with a film strip and a spotlight motif.
    for(const u of [-1.03,1.03]){
      q.box(u,-1.39,1.63,.048,.61,top+.075,'#324655');
      const board=edgeFacing(walls(art,q.rectangle(u,-1.39,1.63,.048)),-Math.sin(turn),Math.cos(turn));
      const ink=u<0?'#a84235':'#20698a';
      board.panel(.015,.985,top+.098,top+.659,ink,'solid',.008);
      for(let i=0;i<12;i++)for(const h of [.123,.594])
        board.panel(.04+i*.078,.073+i*.078,top+h,top+h+.033,'#ecd8a2','lamp',.014);
      facadeMark(board,u<0?'CINE':'PLANET',.5,top+.38,1.21,.23,.021,'#fff5ca',true,null);
      for(const dx of [-.56,.56])q.box(u+dx,-1.39,.045,.078,.63,top,'#374444');
    }
    for(let i=0;i<5;i++)q.box(-1.52,d/2+.17-i*.032,.91,.079,.026,y-.081+i*.021,'#cbbda7');
  }else{
    // Paired pitched roofs at Hyndava. The other halls have a single span.
    const spans=warm?2:1;
    for(let s=0;s<spans;s++){
      const bay=w/spans,U=bay*(s+.5)-w/2;
      for(const dir of [-1,1]){
        const ridge=top+.184,eave=top+.041;
        const at=(t:number,v:number)=>q.point(U+t*dir*(bay*.5-.038),v,ridge+(eave-ridge)*t);
        const roof=[at(0,-d*.493),at(1,-d*.493),at(1,d*.493),at(0,d*.493)];
        art.surface(dir>0?roof.reverse():roof,warm&&s===0?'#bd735f':key==='shree'?'#aaa495':'#ded9cd');
        for(let j=1;j<18;j++){
          const v=d*(j/18-.5);
          art.beam(at(0,v),at(1,v),.013,'#ece3d3');
        }
        for(const v of [-d*.493,d*.493])art.surface([at(0,v),at(1,v),q.point(U,v,eave)],'#d7ccbc');
      }
    }
  }
}

function* cinema(art:SiteArt){
  yield* court(art,'cine');
  yield* venue(art,'cine',220.94,-1386.87,4.71,3.34,-.673,2.34);
  art.path([[224.19,-1385.23],[224.02,-1385.44],[222.78,-1385.77],[220.07,-1383.61]],.48,.051,'#afa596');
  parking(art,218.26,-1384.28,.74,7,true);
  avenue(art,217.03,-1385.84,217.6,-1386.48,2);
}
function* rd(art:SiteArt){
  yield* court(art,'rd');
  yield* venue(art,'rd',221.14,-1398.04,5.84,1.94,-2.46,1.21);
  art.path([[222.03,-1399.33],[221.79,-1398.91]],.62,.055,'#c3a384');
  // Aprons meet the service drives at the ends of the parking rows.
  const paving='#a29986';
  art.grade(yard(art,227.14,-1392.98,.71).rectangle(0,0,4.18,1.43),.045,paving);
  art.grade(yard(art,229.45,-1396.64,.69).rectangle(0,0,3.65,1.56),.045,paving);
  art.grade(yard(art,220.38,-1402.88,.68).rectangle(0,0,3.73,1.54),.045,paving);
  art.path([[225.25,-1396.75],[224.93,-1396.24],[224.79,-1395.08],[225.67,-1394.28]],.47,.049,paving);
  art.path([[228.13,-1394.32],[228.99,-1395.37],[229.16,-1396.06]],.47,.049,paving);
  art.path([[220.14,-1400.86],[220.75,-1401.58],[221.19,-1402.08]],.47,.049,paving);
  avenue(art,222.55,-1403.65,226.67,-1400.86,6,true);
  avenue(art,225.12,-1397.36,227.47,-1395.31,3,true);
  avenue(art,229.23,-1393.85,230.14,-1393.06,1,true);
  avenue(art,226.11,-1395.34,229.79,-1392.21,5);
  avenue(art,224.08,-1392.48,227.24,-1388.37,6);
  parking(art,227.04,-1392.8,.71,12);
  parking(art,229.68,-1396.96,.69,11);
  parking(art,220.65,-1403.19,.68,11);
}
function* hyndava(art:SiteArt){
  yield* court(art,'hyndava');
  yield* venue(art,'hyndava',231.98,-1425.44,5.6,3.8,-1.45,1.16);
  art.path([[239.55,-1428.63],[238.81,-1427.82],[238.48,-1424.38],[234.17,-1425.05]],.53,.059,'#cbab8a');
  art.grade(yard(art,242.83,-1423.97,.15).rectangle(0,0,8.49,5.34),.044,'#a19b89');
  art.path([[245.94,-1427.1],[245.77,-1426.09]],.51,.051,'#a19b89');
  const q=yard(art,236.43,-1426.25,.127);
  for(let i=0;i<6;i++)for(let j=0;j<5;j++)art.grade(q.rectangle((i-2.5)*.38,(j-2)*.36,.325,.318),.046,'#cec3aa');
  avenue(art,230.05,-1422.59,238.05,-1421.41,9);
  avenue(art,234.89,-1427.72,237.94,-1427.32,5,true);
  for(let i=0;i<4;i++){
    const x=239.78+i*1.82,z=-1424.32+i*.26;
    parking(art,x,z,1.72,13);
    avenue(art,x+.76,z-1.94,x+.18,z+1.9,5);
  }
}
function* shree(art:SiteArt){
  yield* court(art,'shree');
  yield* venue(art,'shree',259.99,-1502.91,5.38,5.16,-2.9,1.23);
  art.path([[262.14,-1509.21],[261.78,-1507.53],[260.72,-1505.79]],.53,.058,'#b6a78f');
  art.grade(yard(art,260.14,-1507.41,.24).rectangle(0,0,3.82,1.67),.045,'#a5957e');
  art.grade(yard(art,260.76,-1506.09,.24).rectangle(0,0,3.15,.9),.048,'#ceb895');
  parking(art,259.81,-1507.84,.24,10);
  avenue(art,258.22,-1508.95,261.1,-1508.29,5,true);
  avenue(art,262.85,-1507.72,263.69,-1507.54,2);
}
export const kompallyBuilders={...corridorBuilders,'kompally:cine':cinema,'kompally:rd':rd,'kompally:hyndava':hyndava,'kompally:shree':shree};
