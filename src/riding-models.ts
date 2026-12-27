import * as T from 'three';
import type { CitySite } from './city-site-places';
import { shops,type Shop } from './riding-places';
import type { Point3, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { applySiteCoverage,type SiteCoverage } from './site-detail-fade';

const ivory='#eee9d9',ink='#282e33',steel='#52606a',orange='#ff7319',blue='#1868bc';
function plot(art:SiteArt,key:Shop){
  const [x,z,turn,w,d,set,h]=shops[key];
  const c=Math.cos(turn),s=Math.sin(turn),depth=d-set;
  const at=(u:number,v:number):MapPoint=>[x+c*u+s*(d/2-set+v),z-s*u+c*(d/2-set+v)];
  const y=art.floor(...at(0,set/2))+(['begumpet','garage','kompally','jubilee'].includes(key)?.143:.069);
  const point=(u:number,v:number,r:number):Point3=>{
    const [a,b]=at(u,v);
    return [a,y+r,b];
  };
  const cafe=key==='flower',gear=['jubilee','hitex','garage'].includes(key);
  const tower=key==='begumpet',bajaj=key==='kondapur';
  const levels=tower||bajaj||key==='sainikpuri'||key==='uppal'?2:1;
  const step=Math.min(h/levels,tower?.55:cafe?.49:key==='garage'?.49:.45);
  return {x,z,turn,w,d,set,h,depth,at,y,point,cafe,gear,tower,bajaj,levels,step};
}

// All dimensions are measured in the shop frame. v=0 is the glazing line,
// and the forecourt, steps and planting stay within the surveyed parcel.
function* build(art:SiteArt,key:Shop){
  const {turn,w,set,h,depth,at,y,point,cafe,gear,tower,bajaj,levels,step}=plot(art,key);
  const box=(u:number,v:number,r:number,width:number,d:number,height:number,color:string,
    finish:Parameters<SiteArt['box']>[8]='solid')=>art.box(...at(u,v),width,d,height,y+r,color,turn,finish);
  const sign=(caption:string,u:number,v:number,r:number,width:number,height:number,color:string,backing:string)=>{
    (art.signs??=[]).push({caption,color,backing,lit:true,a:point(u-width/2,v,r),
      b:point(u+width/2,v,r),c:point(u-width/2,v,r+height)});
  };
  const pot=(u:number,v:number,size:number)=>{
    art.cylinder(...at(u,v),size*.78,size*1.42,y,'#ae6247',8,size);
    art.cylinder(...at(u,v),size*1.34,size*2.3,y+size*1.42,'#46753f',7,size*.62);
    art.cylinder(...at(u,v),size*.63,size*.85,y+size*3.7,'#759f43',7,.002);
  };
  const base=Math.min(...[-1,1].flatMap(s=>[set,-depth].map(v=>art.floor(...at(s*w/2,v)))))-.04;
  box(0,-depth/2,base-y,w,depth,y-base,steel);
  box(0,set/2,base-y,w,set,y-base-.016,'#c0b7a5');
  for(const s of [-1,1]){
    box(s*(w/2-.012),set/2,-.016,.024,set,.053,steel);
    box(s*(w/2-.018),-depth/2,0,.036,depth,h,cafe?'#cab997':ivory);
    box(s*(w/2-.01),-depth/2,h,.02,depth,.036,ivory);
    if(key!=='garage'&&!cafe)pot(s*(w/2-.093),set*.52,.042);
  }
  box(0,.038,-.016,w-.28,.076,.016,'#ded5c1');
  box(0,-depth+.015,0,w-.07,.03,h,ivory);
  // Surveyed depth of the gap to the pavement. At the other sites
  // the front edge already meets the sidewalk or service lane.
  const gaps:Partial<Record<Shop,number>>={flower:.72,hitex:1.48,sainikpuri:.91,kondapur:1.03,
    nagole:.88,uppal:1.08,madhapur:.54,kukatpally:.46};
  const gap=gaps[key];
  if(gap){
    const width=key==='nagole'?w-.53:w-.064;
    const mid=key==='nagole'?.21:0;
    const end=art.floor(...at(mid,set+gap))+.021-y;
    const length=Math.min(.12,gap/3);
    for(let i=0;i<3;i++)box(mid,set+(i+.5)*length/3,end-.062,width,length/3,
      .062+(-.016-end)*(3-i)/4,'#d3cabb');
    const start=set+length;
    box(mid,(start+set+gap)/2,end-.055,width,gap-length,.055,'#c4bdab');
    for(const s of [-1,1]){
      const u=mid+s*(width/2-.042);
      box(u,(start+set+gap)/2,end,.072,gap-length,.025,'#a89680');
      for(let v=start+.074;v<set+gap-.055;v+=.107)
        art.cylinder(...at(u,v),.054,.081,y+end+.025,v%1>.5?'#508647':'#68974b',7,.035);
    }
    if(width>1.1)for(let i=0;i<3;i++)
      box(mid-width*.5+.19+.129*i,set+gap-.157,end,.008,.242,.002,ivory);
  }
  const top=levels*step;
  if(h-top>.015){
    const rows=Math.max(1,Math.round((h-top)/.34)),pitch=(h-top)/rows;
    box(0,-depth/2,top,w-.07,depth-.03,h-top,gear?'#bfb5a4':ivory);
    for(let j=0;j<rows;j++){
      const r=top+pitch*(j+.19);
      box(0,-.006,r,w-.14,.024,pitch*.65,tower?'#234257':'#345466','glass');
      const cols=Math.ceil(w/.23);
      for(let i=1;i<cols;i++)box((w-.14)*(i/cols-.5),.011,r,.016,.013,pitch*.65,steel);
      box(0,.01,r-.021,w-.079,.064,.021,ivory);
    }
  }
  box(0,-depth/2,h-.012,w,depth,.012,'#dbd8cc');
  for(const v of [-.011,-depth+.011])box(0,v,h,w,.022,.036,ivory);
  box(-w*.19,-depth*.72,h,.26,.18,.096,'#b0b1aa');
  for(let i=0;i<6;i++)box(-w*.19,-depth*.72+(i-2.5)*.024,h+.096,.218,.012,.006,steel);
  art.cylinder(...at(w*.22,-depth*.67),.066,.12,y+h,'#333633',10);
  yield;

  for(let level=0;level<levels;level++){
    const r=step*level,band=step*(gear?.29:.245),lintel=r+step-band;
    const bays=Math.max(3,Math.ceil((w-.08)/.27));
    box(0,-depth/2,r,w-.06,depth,.016,cafe?'#ad8064':gear?'#8d8273':'#8b9093');
    if(!gear&&!cafe)box(0,-.16,r+.016,w-.11,.265,.002,'#6b7276');
    box(0,gear?-.276:-.405,r+.016,w-.072,.022,step-.02,cafe?'#f8ad78':tower&&!level?'#dde9ed':ink);
    for(let i=0;i<=bays;i++){
      const u=(w-.08)*(i/bays-.5);
      box(u,.001,r+.016,.012,.022,step-band-.016,ink);
      if(i<bays)box(u+(w-.08)/bays/2,-.133,lintel-.019,.064,.025,.012,'#fff1cf','lamp');
    }
    box(0,-.017,lintel-.013,w-.06,.175,.013,steel);
    const fascia=(u:number,width:number,color:string)=>box(u,.007,lintel,width,.057,band,color);
    const mark=(label:string,u:number,width:number,color:string,bg:string)=>
      sign(label,u,.037,lintel+.011,width,band-.022,color,bg);
    if(cafe){
      fascia(0,w,'#f7dfbd');
      mark('LITTLE FLOWER',.089,.60,'#85352c','#f7dfbd');
      // Painted mural, street stair and outdoor seating.
      for(let i=0;i<14;i++){
        const r=i*.032;
        box(-.38,.16-i*.038,r,.174,.043,.026,ink);
        box(-.466,.16-i*.038,r,.009,.014,.108,ink);
        box(-.466,.16-i*.038,r+.105,.013,.045,.011,ink);
      }
      for(let i=0;i<10;i++)box(-.26+i*.07,-.165,.019,.07,.012,.09+.05*Math.sin(i*.9),'#c96052');
      for(const u of [-.14,.265]){
        art.cylinder(...at(u,.147),.011,.069,y,'#653e2e',6);
        art.cylinder(...at(u,.147),.058,.012,y+.069,'#bf8347');
        for(const du of [-.095,.095])box(u+du,.147,0,.052,.056,.048,'#98543f');
      }
      for(let i=0;i<4;i++)pot(.42,.055*i+.033,.021);
    }else if(gear){
      fascia(0,w,ink);
      mark('DYNAMIC RYDERZ',0,Math.min(w*.83,.8),ivory,ink);
      box(0,.036,lintel,w,.008,.009,'#cc3b31');
      for(let j=0;j<3;j++){
        box(0,-.215,.045+.084*j,w-.12,.092,.012,steel);
        const n=Math.floor((w-.16)/.097);
        for(let i=0;i<n;i++){
          const u=.097*(i-(n-1)/2),r=.058+.084*j;
          art.cylinder(...at(u,-.212),.035,.06,y+r,[ivory,'#be3a2c','#dad851',steel][(i+j)%4],8,.026);
          box(u,-.18,r+.024,.046,.012,.022,ink,'glass');
        }
      }
      box(-w*.315,-.09,.016,w*.22,.085,.097,'#96694c');
    }else if(tower&&!level){
      fascia(w*.075,w*.85,ivory);
      fascia(-w*.425,w*.15,blue);
      mark('VINFAST V',-w*.425,.145,ivory,blue);
      mark('VINFAST',w*.298,.48,blue,ivory);
      for(const u of [-.76,0,.76]){
        // Compact crossover silhouettes recessed into the ground-floor window.
        const paint=u===0?'#438ebb':'#ededeb';
        box(u,-.211,.047,.187,.356,.074,paint);
        box(u,-.031,.049,.17,.009,.023,ink);
        box(u,-.025,.055,.046,.006,.012,ivory);
        art.surface([point(u-.083,-.111,.177),point(u+.083,-.111,.177),
          point(u+.086,-.067,.119),point(u-.086,-.067,.119)],'#294458','glass');
        box(u,-.23,.12,.168,.232,.061,'#254355','glass');
        box(u,-.229,.181,.164,.219,.009,paint);
        for(const s of [-1,1]){
          for(const v of [-.32,-.107])box(u+s*.078,v,.016,.034,.064,.063,ink);
          box(u+s*.058,-.031,.095,.068,.006,.009,ivory,'lamp');
        }
        sign('VINFAST V',u,-.029,.078,.05,.029,ivory,blue);
      }
    }else if(bajaj&&!level){
      fascia(0,w,blue);
      mark('VARUN BAJAJ',0,.55,ivory,blue);
    }else if(level===levels-1){
      const paired=tower||key==='kukatpally'||key==='uppal'||key==='nagole';
      if(paired){
        fascia(-w/4,w/2,tower?ink:'#182e46');
        mark(tower?'TRIUMPH':'HUSQVARNA',-w/4,.51,ivory,ink);
      }
      const u=paired?w/4:0;
      fascia(u,paired?w/2:w,orange);
      mark('KTM',u,.26,ink,orange);
    }else{
      fascia(0,w,ink);
      box(0,.038,lintel+.02,w,.008,.016,orange);
    }
    if(!level){
      const du=(w-.08)/bays;
      const door=(w-.08)*.5-du*1.5;
      box(door,.018,.115,.009,.014,.078,ivory);
      box(door,.073,lintel-.021,du*1.53,.146,.017,steel);
    }
    yield;
  }
}

export const ridingBuilders=Object.fromEntries((Object.keys(shops) as Shop[]).map(key=>
  ['riding:'+key,(art:SiteArt)=>build(art,key)]));

export async function addRidingDetails(model:T.Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal,site:CitySite){
  const key=site.key.slice(7) as Shop;
  const {w,at,y,turn,cafe,gear,tower,bajaj,levels,step}=plot(art,key);
  const glass=new T.MeshBasicMaterial({color:'#70b3ca',transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide});
  applySiteCoverage(glass,coverage,true);
  const [x,z]=at(0,-.003);
  const pane=new T.Mesh(new T.PlaneGeometry(w-.08,levels*step),glass);
  pane.rotation.y=turn;
  pane.position.set(x-model.position.x,y+levels*step/2,z-model.position.z);
  model.add(pane);
  if(cafe||gear&&key!=='garage')return;
  const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
  const makes=['ktm-duke-390','showroom-triumph'] as const;
  await Promise.all(makes.map(async (name,i)=>{
    if(i&&!tower)return;
    const asset=await loadPaintedAsset(name).catch(()=>undefined);
    if(!asset)return;
    if(signal.aborted){disposePaintedAsset(asset);return;}
    const width=tower?w/2:w,n=gear?1:Math.max(2,Math.floor((width-.1)/.324));
    const floor=tower||bajaj?1:0;
    const mesh=new T.InstancedMesh(asset.geometry,asset.material,n*(levels-floor));
    const pose=new T.Object3D();
    pose.scale.setScalar(.1);
    for(let j=floor;j<levels;j++)for(let k=0;k<n;k++){
      const u=(tower?(i?-1:1)*w/4:0)+(width-.113)*((k+.5)/n-.5);
      const [a,b]=at(u,gear?-.093:-.162);
      pose.rotation.y=turn+(i?1:-1)*Math.PI/2+(gear?1.44:j?.82:-.76)+(k%3-1)*.17;
      pose.position.set(a-model.position.x,y+j*step+(gear?.016:.018)-asset.geometry.boundingBox!.min.y*.1,b-model.position.z);
      pose.updateMatrix();
      mesh.setMatrixAt((j-floor)*n+k,pose.matrix);
    }
    applySiteCoverage(asset.material,coverage,true);
    mesh.name=name;
    model.add(mesh);
  }));
}
