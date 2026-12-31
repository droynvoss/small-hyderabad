import { onRoof } from './roof-clearance';
import { edgeFacing, roofEdge, walls } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { court, villa } from './residential-buildings';
import { frame, middle, oval, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { Precinct, SathamraiKey } from './sathamrai-places';
import data from './sathamrai-plans.json';

type Block=[Ring,number,MapPoint,'tower'|'villa'|'club'|'mall'|'hotel'|'plaza'|'shed'|'solar'];
type Site={blocks:Block[];drives:Ring[];fence:Ring[];lawn:Ring[];parking:[number,number,number][];trees:Ring};
const plans=data as unknown as Record<Precinct,Site>;

// Local survey polygons, checked against Esri World Imagery at z17. The 125
// tower fragments are dissolved into 13 envelopes, retaining the recessed bays.
// Fence runs stop at drives and road reserves. Elevations and planting are illustrative.
function base(art:SiteArt,p:Ring,h:number,color:string,cap:string){
  const {low,high}=art.gradeRange(p);
  const y=high+.052;
  art.prism(p,low-.045,y-low+.045,'#9e9688');
  art.prism(p,y,h,color,cap);
  return y;
}

function* apartment(art:SiteArt,[p,h,entry]:Block,i:number){
  const y=base(art,p,h,'#e2ddd0','#bebeb8');
  const faces=walls(art,p), [x,z]=middle(p);
  const door=edgeFacing(faces,entry[0]-x,entry[1]-z);
  roofEdge(art,p,y+h+.02,'#f0e9d8',.08);
  const rise=(h-.44)/42;
  for(const [j,w] of faces.entries()){
    if(w.length<.46)continue;
    const broad=w.length>1.18;
    w.panel(.04,.96,y+.06,y+.36,'#72685f');
    if(!broad){
      w.panel(.21,.79,y+.38,y+h-.06,'#ab9183');
      if(w.length>.68){
        for(let n=0;n<42;n++){
          const sill=y+.52+n*rise;
          w.panel(.29,.71,sill,sill+.14,'#475f6b','glass',.019);
        }
      }
      continue;
    }
    // A recessed glazed stack and a raised divider read as two balcony bays.
    w.ledge(.46,.54,y+.41,y+h+.05,.052,(i+j)%3?'#bfa99a':'#eee2ce');
    for(let n=0;n<42;n++){
      const floor=y+.41+n*rise;
      w.panel(.082,.46,floor+.105,floor+rise-.009,'#516778','glass');
      w.panel(.54,.918,floor+.105,floor+rise-.009,'#516778','glass');
      if(n%7===0)w.ledge(.058,.942,floor,floor+.041,.074,'#f4eade');
      w.panel(.04,.96,floor,floor+.044,'#e9e0d1','solid',.034);
      w.panel(.08,.92,floor+.045,floor+.105,'#82969d','metal',.031);
    }
    yield;
  }
  door.panel(.17,.83,y+.02,y+.32,'#445f6c','glass',.027);
  door.ledge(.08,.92,y+.31,y+.37,.202,'#cfb599');
  const f=frame(p);
  if(onRoof(p,f.x,f.z,.64,.43,f.angle)){
    art.box(f.x,f.z,.54,.31,.24,y+h,'#c7bfb3',f.angle);
    art.box(f.x,f.z,.59,.35,.03,y+h+.24,'#f8f2dc',f.angle);
  }
  for(const side of [-1,1]){
    const at=f.at(side*f.w*.28,0);
    if(onRoof(p,...at,.79,.55,f.angle)){
      art.box(...at,.71,.46,.114,y+h,'#acaaa1',f.angle);
      art.box(...at,.63,.39,.021,y+h+.114,'#62767b',f.angle,'metal');
    }
  }
}

function building(art:SiteArt,[p,h,entry,kind]:Block,index:number){
  const scaffold=kind==='mall'||kind==='hotel';
  const glazed=kind==='club'||kind==='plaza';
  const trim=glazed?'#886049':['#496b72','#915d3d','#697060'][index%3];
  const y=base(art,p,h,scaffold?'#767b79':glazed?'#efe2cb':'#d1cbbf',kind==='club'?'#ab6648':glazed?'#cec1a7':'#c6c6c2');
  const top=y+h,[x,z]=middle(p),faces=walls(art,p);
  const door=edgeFacing(faces,entry[0]-x,entry[1]-z);
  const rows=scaffold?Math.round(h/.38):glazed?3:1;
  const club=kind==='club';
  for(const w of faces){
    if(w.length<.29)continue;
    const bays=Math.max(1,Math.round(w.length/(club?.59:glazed?.46:.86)));
    if(club)for(let i=1;i<bays;i++)w.ledge(i/bays-.029/w.length,i/bays+.029/w.length,y,top,.08,'#f3e7d3');
    for(let n=0;n<rows;n++){
      const a=y+n*h/rows,b=y+(n+1)*h/rows;
      w.ledge(0,1,b-.059,b,.04,scaffold?'#b7ad9b':trim);
      for(let i=0;i<bays;i++){
        const left=(i+.06)/bays,right=(i+.94)/bays;
        if(scaffold){
          w.panel(left,right,a+.025,b-.057,'#48545a');
          if((i+n)%3!==0)w.panel(left,right,b-.16,b-.06,'#467e75','metal',.02);
        }else if(!glazed&&w===door&&i===Math.floor(bays/2)){
          w.panel(left,right,y+.01,y+.5,'#5a6466','metal');
          for(let j=1;j<7;j++)w.panel(left,right,y+j*.069,y+j*.069+.009,'#99a4a5','metal',.018);
          w.ledge(left,right,y+.5,y+.55,.25,trim);
        }else {
          const low=glazed?a+.035:b-.248;
          if(club&&n===0){
            const [u,,v]=w.point((left+right)/2,low,.016);
            art.arch(u,v,low,Math.min(.312,w.length*.77/bays),b-low-.067,Math.atan2(w.nx,w.nz),'#325263',false,'glass');
          }else w.panel(left,right,low,b-.072,'#466475','glass');
          const mid=(i+.5)/bays;
          w.panel(mid-.018/bays,mid+.018/bays,low,b-.07,'#c8c9bd','metal',.019);
        }
      }
    }
  }
  if(glazed){
    door.ledge(.25,.75,y+.325,y+.378,.28,trim);
    door.panel(.41,.59,y+.012,y+.32,'#314f59','glass',.03);
    door.panel(.497,.503,y+.01,y+.32,'#d7cfb6','metal',.04);
    const [u,,v]=door.point(.5,y,.26);
    art.glow(u,v,y+.31,1.5,.8);
  }
  roofEdge(art,p,top+.024,scaffold?'#bfb6a9':'#eee6d5',.047);
  const f=frame(p);
  const solar=kind==='solar',pitch=solar?.74:.94;
  for(let v=-f.d*.5+pitch*.65;v<f.d*.5;v+=pitch){
    for(let u=-f.w*.5+.57;u<f.w*.5;u+=1){
      const q=f.at(u,v);
      if(!onRoof(p,...q,1.02,pitch,f.angle))continue;
      if(club){
        art.box(...q,.965,.863,.054,top,'#bd7951',f.angle);
        art.box(...q,.961,.053,.036,top+.054,'#e5a374',f.angle);
      }else if(scaffold){
        if(Math.abs(v)<f.d*.3)art.box(...q,.057,.057,.28,top,'#b4a99b',f.angle);
      }else if(solar){
        art.box(...q,.965,.66,.04,top,'#38546a',f.angle,'metal');
      }else if(!glazed){
        art.box(...q,1,.043,.03,top,'#e9e1d1',f.angle,'metal');
        if(Math.abs(v)<.45)art.box(...q,.72,.29,.07,top,'#9cafb0',f.angle,'roof-glazing');
      }
    }
  }
}

function gardens(art:SiteArt,lawns:Ring[]){
  for(const p of lawns)art.grade(p,.027,'#91aa62');
  court(art,rectangularPad(-505.9,1096.15,3.31,1.66),'tennis','#628b76');
  court(art,rectangularPad(-509.8,1096.15,3.16,1.66),'basketball','#739897');
  for(const [x,z,w,d] of [[-492,1096,2.8,1.33],[-514.8,1096,2.28,1.04]]){
    const path=oval(x,z,w+.23,d+.23,25);
    art.path([...path,path[0]],.16,.038,'#dcc9a1');
    for(let i=0;i<7;i++)art.tree(...path[i*3],.48+i*.048,'#688846');
  }
  art.grade(rectangularPad(-492,1096,4.34,1.53),.055,'#e7d9bb');
  art.grade(rectangularPad(-492,1096,4.1,1.31),.067,'#4ca8b7');
  for(let i=-2;i<=2;i++)art.path([[-493.96,1096+i*.242],[-490.04,1096+i*.242]],.024,.078,'#bce3db');
}

function* build(art:SiteArt,key:Precinct){
  const site=plans[key],estate=key==='prestige';
  if(estate)gardens(art,site.lawn);
  for(const run of site.drives)art.path(run,estate?.55:.51,.041,estate?'#918e84':'#b4aa9b');
  yield* buildFrontage(art,site.fence,{masonry:'#c1b49e',cap:'#e5d6bc',iron:'#465957',
    base:.15,rail:.085,pitch:1.37,picketSpacing:.15});
  for(const [i,b] of site.blocks.entries()){
    if(b[3]==='tower')yield* apartment(art,b,i);
    else if(b[3]==='villa')villa(art,{p:b[0],h:b[1],f:b[2]},i);
    else building(art,b,i);
    yield;
  }
  for(const [i,[x,z]] of site.trees.entries()){
    art.tree(x,z,.52+(i*11%18)*.023,['#58814a','#698947','#477448','#7c9548'][i%4],estate&&i%9===0);
    if(i%18===0)yield;
  }
  for(const [i,[x,z,angle]] of site.parking.entries())
    art.parkVehicle(i%3===2?'truck':'car',x,z,angle,i%3===2?.59:.4,.042,['#a45938','#d6d6cc','#63798a'][i%3]);
}

export const sathamraiBuilders=Object.fromEntries((Object.keys(plans) as Precinct[])
  .map(key=>[`sathamrai:${key}`,(art:SiteArt)=>build(art,key)])) as Record<SathamraiKey,(art:SiteArt)=>Generator<void>>;
