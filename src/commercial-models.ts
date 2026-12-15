import { yard } from './heritage-district-kit';
import walks from './commercial-walks.json';
import * as T from 'three';
import type { CitySite } from './city-site-places';
import type { Street } from './commercial-places';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { walls, edgeFacing, word, type Wall } from './hitec-facade';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { createBusGeometry } from './road-vehicle-art';
import { pointInPolygon } from './geo.mjs';
import layout from './commercial-layout.json';

const plans=layout as unknown as Record<Street,[Ring,number][]>;
const district=(site:CitySite)=>site.key.slice(8) as Street;
const linens=['#a84343','#2a8075','#e69a35','#a34f73','#e7d4a3','#52638b','#74945d'];
const paint=['#dec6a7','#d2cabc','#c9baa2','#deb18a','#b9c0ba','#dccfb5','#d6bdac'];
const signs=['#205679','#9d3936','#254d52','#752e37','#4b4261','#a5572f'];
const ivory='#fff2d0',iron='#485050';
const fronts:Partial<Record<Street,[number,number,string,number,string]>>={
  CTC:[1,.09,'CHENOY TRADE CENTRE',2.33,'#d1cab6'],
  Minerva:[-.07,1,'MINERVA COMPLEX',2.12,'#d8c7ac'],
  Bible:[-.75,-.66,'BIBLE HOUSE',1.79,'#eee6d3'],
  INOX:[.14,-1,'INOX',3.54,'#b5845d'],
  Jagdish:[0,-1,'JAGDISH MARKET',1.26,'#d9c6a7'],
};
function rail(art:SiteArt,line:Ring,tall=false){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(a-x,b-z)/.61);
    for(let j=0;j<n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n,X=x+(a-x)*(j+1)/n,Z=z+(b-z)*(j+1)/n;
      const h=art.floor(u,v)+.06,H=art.floor(X,Z)+.06;
      art.surface([[u,h,v],[X,H,Z],[X,H+.19,Z],[u,h+.19,v]],tall?(j%2?'#688698':'#ded8c5'):'#a69b84');
      art.beam([u,h+.20,v],[X,H+.20,Z],.031,iron);
      art.box(u,v,.045,.045,.235,h,'#d2c7b2');
    }
  }
}
function light(art:SiteArt,x:number,z:number){
  const h=art.floor(x,z)+.07;
  art.cylinder(x,z,.016,.45,h,iron,6,.012);
  art.lamp(x,z,h+.45);
}
function trimRoof(art:SiteArt,p:Ring,top:number,solar=false){
  const f=frame(p);
  for(const face of walls(art,p))face.ledge(0,1,top-.025,top+.037,.022,'#efe5d1');
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const u=i*f.w*.26,v=j*f.d*.25;
    if(![-1,1].every(a=>[-1,1].every(b=>pointInPolygon(...f.at(u+a*.22,v+b*.145),p))))continue;
    if(solar){
      for(let k=-1;k<=1;k++)art.box(...f.at(u,v+k*.084),.415,.078,.021,top+.006,'#405766',f.angle,'metal');
    }else if(i===0||j===0){
      art.box(...f.at(u,v),.33,.22,.10,top,'#b7b3a6',f.angle);
      for(const a of [-1,1])art.cylinder(...f.at(u+.079*a,v),.063,.014,top+.10,'#585f5b',10);
    }
  }
}
function shop(art:SiteArt,face:Wall,y:number,key:Street,i:number,aisle:boolean){
  const fabric=key==='General'||key==='Sultan', phones=key==='Jagdish'||key==='CTC';
  const count=Math.max(1,Math.floor(face.length/(fabric?.53:.78)));
  for(let j=0;j<count;j++){
    const k=i+j,a=(j+.045)/count,b=(j+.955)/count,t=(a+b)/2,colour=signs[k%signs.length];
    const w=b-a,offset=aisle?.14:.056;
    face.panel(a,b,y+.015,y+.324,'#243c43','glass');
    face.panel(a+.08*w,t,y+.067,y+.271,k%3?'#ceaf78':'#749594','window-light',.018);
    face.ledge(a,b,y+.321,y+.433,.041,colour);
    const caption=fabric?['SILKS','LACE','SAREES','COTTON','BANGLES']:phones?['REPAIRS','SERVICE','MOBILE','PARTS']:['CAFE','STORES','BAKERY','TEA','OPTICS'];
    const name=key==='CTC'?['LAPTOPS','PC','PRINT','IT','CHIPS'][k%5]:caption[k%caption.length];
    word(face,name,t,y+.379,Math.min(.014,w*face.length/(4.8*name.length)),ivory,false,.046,'lamp');
    face.ledge(a,b,y+.304,y+.324,offset,linens[k%7]);
    face.panel(a,b,y+.29,y+.301,'#fce9b6','lamp',offset);
    for(const s of [a,t,b])face.panel(s-.005/count,s+.005/count,y+.012,y+.304,'#d8cbb4','metal',.027);
    if(fabric||phones){
      for(let n=0;n<6;n++){
        const t=a+n*w*.147;
        if(fabric){
          face.ledge(t,t+w*.127,y+.045,y+.187+(n%3)*.026,.061,linens[(k+n)%7]);
          face.panel(t,t+w*.127,y+.079,y+.09,'#ecd4a6','solid',.064);
        }else for(let row=0;row<3;row++){
          face.panel(t,t+w*.109,y+.054+row*.068,y+.106+row*.068,linens[(n+row+k)%7],'solid',.032);
        }
      }
    }
    if(j%3===0){
      const [x,,z]=face.point(t,0,offset);
      art.glow(x,z,y+.26,1.1,1.5);
    }
  }
}
// The west pair opens toward the metro, the rear row toward the
// cross street and the narrow eastern shop onto the service lane.
const rtcFronts:Ring=[[-.92,-.40],[-.92,-.39],[.38,-.92],[-.39,.92],[-.92,-.38]];
function* block(art:SiteArt,key:Street,p:Ring,height:number,i:number){
  const signature=!i?fronts[key]:undefined;
  const h=signature?.[3]??Math.max(.55,height);
  const ys=p.map(([x,z])=>art.floor(x,z)),y=Math.max(...ys)+.096,low=Math.min(...ys)-.026,top=y+h;
  const faces=walls(art,p),f=frame(p);
  const [dx,dz]=signature??(key==='Sultan'?[0,f.z<184?1:-1]:key==='RTC'?rtcFronts[i]:
    key==='General'?[f.x<269?-1:1,.6]:key==='Paradise'?[0,f.z<-410?1:-1]:[-.85,-.4]);
  const front=edgeFacing(faces,dx,dz);
  const church=key==='Bible'&&!i,mall=key==='INOX'&&!i,ctc=key==='CTC'&&!i;
  const tint=signature?.[4]??paint[i%paint.length];
  art.prism(p,low,y-low,'#83796c');
  art.prism(p,y,h,tint,'#bcb7a7',[],'architectural');
  const floors=Math.max(1,Math.floor(h/.40)),rise=h/floors;
  for(const face of faces){
    if(face.length<.23)continue;
    const main=face===front,n=Math.max(1,Math.round(face.length/(church?.4:.54)));
    const active=main||(key!=='RTC'&&face.length>1.12&&face.nx*dx+face.nz*dz>-.21);
    if(main&&(mall||church)){
      face.panel(.06,.94,y+.09,top-.22,'#305064','glass');
      for(let j=1;j<14;j++){
        const t=j/14;
        face.ledge(t-.004,t+.004,y+.1,top-.216,.045,'#a4acac');
      }
      if(church){
        face.ledge(.365,.635,y+.4,top,.062,'#a36b4d');
        face.panel(.484,.516,y+.76,top-.16,ivory,'lamp',.07);
        face.panel(.412,.588,top-.45,top-.37,ivory,'lamp',.07);
        face.ledge(.30,.70,y+.43,y+.49,.19,'#faf3dd');
      }else{
        for(const a of [.08,.68]){
          face.ledge(a,a+.24,y+.59,top-.46,.066,'#ae7055');
          face.panel(a+.025,a+.215,y+.78,top-.69,'#293b50','solid',.073);
          for(let k=0;k<6;k++)face.panel(a+.044,a+.193,y+.91+k*.26,y+1.12+k*.26,linens[(k+(a>.5?3:0))%7],'solid',.08);
        }
        face.ledge(.23,.77,y+.466,y+.552,.27,'#d1b58b');
        word(face,'MAHESHWARI PARMESHWARI',.5,y+.513,.012,ivory,false,.273,'lamp');
        for(let j=0;j<9;j++)face.ledge(.355,.645,y+.78+j*.21,y+.805+j*.21,.078,'#888781');
      }
      face.panel(.405,.595,y+.021,y+.323,'#17333b','glass',.078);
      face.panel(.496,.504,y+.021,y+.323,'#bfbbb0','metal',.081);
    }else{
      if(active&&face.length>.37)shop(art,face,y,key,i,!!signature);
      for(let row=active?1:0;row<floors;row++){
        const b=y+rise*row;
        face.ledge(.01,.99,b+.006,b+.048,.033,'#ebddc8');
        for(let j=0;j<n;j++){
          const a=(j+.065)/n,c=(j+.935)/n;
          face.panel(a,c,b+.066,b+rise*.83,'#36505a','glass');
          if((j*3+row+i)%5<2)face.panel(a+.02/n,c-.02/n,b+.075,b+rise*.81,'#e2bb81','window-light',.018);
          face.panel((a+c)/2-.012/n,(a+c)/2+.012/n,b+.047,b+rise*.83,iron,'metal',.021);
        }
        if(ctc||key==='Minerva'&&!i){
          face.ledge(.012,.988,b+.06,b+.134,.061,'#e1dbcc');
          face.panel(.014,.986,b+.147,b+.16,iron,'solid',.064);
          for(let k=0;k<n;k++)face.ledge((k+.04)/n,(k+.95)/n,b+rise*.59,b+rise*.81,.035,signs[(row+k)%6]);
        }
      }
    }
    if(main&&key==='RTC'){
      const eave=top-.14;
      face.ledge(.038,.962,eave-.096,eave+.091,.068,signs[(i+1)%signs.length]);
      word(face,['REFRESHMENTS','TEA','PRINTS','SNACKS','JUICE'][i],.5,eave,.026,ivory,false,.074,'lamp');
      for(const t of [.04,.96])face.ledge(t-.017,t+.017,y+.03,eave-.092,.07,'#f4dfb7');
    }
    if(main&&signature){
      const caption=signature[2],size=Math.min(mall?.049:.024,face.length/(caption.length*5));
      const h=church?y+.607:top-.14;
      face.ledge(.09,.91,h-size*3.25,h+size*3.25,.082,church?'#60483d':mall?'#172e53':'#264753');
      word(face,caption,.5,h,size,mall?'#ffbf43':ivory,false,.088,'lamp');
      if(ctc||key==='Minerva'){
        for(let j=0;j<=10;j++){
          const t=(.5+j)/11;
          face.ledge(t-.004,t+.004,y,top-.23,.082,'#ddd6c7');
        }
      }
    }
    if(face.length>3)yield;
  }
  if(key==='Paradise'&&!i){
    // Rooftop tea terrace on the broad street-facing return of the L.
    for(const face of faces)face.ledge(.008,.992,top,top+.095,.024,'#d2c3ac');
    for(let j=0;j<5;j++){
      const x=232.15+j*.575,z=-412.14-j*.029;
      art.cylinder(x,z,.021,.086,top,iron);
      art.cylinder(x,z,.13,.016,top+.083,'#d5ad73');
      for(const side of [-1,1]){
        art.box(x+side*.19,z,.092,.096,.055,top,'#784435');
        art.box(x+side*.23,z,.018,.096,.068,top+.055,'#93583c');
      }
      if(j%2)continue;
      art.cylinder(x,z,.013,.34,top,iron);
      art.cylinder(x,z,.305,.077,top+.283,linens[j],8,.041);
      art.glow(x,z,top+.175,1.35,1.45);
    }
    for(let j=0;j<4;j++){
      const z=-415.51+j*.6;
      art.box(232.45,z,.48,.31,.34,top,'#9c9b90');
      art.cylinder(232.45,z,.114,.022,top+.34,iron);
    }
  }else trimRoof(art,p,top,mall||ctc||i%4===2);
}

function bikeShop(art:SiteArt,p:Ring){
  const f=frame(p),h=Math.max(...p.map(([x,z])=>art.floor(x,z)))+.10;
  const bay=(u:number,v:number,w:number,d:number,height:number,y:number,color:string,finish:'solid'|'metal'|'lamp'='solid')=>
    art.box(...f.at(u,v),w,d,height,h+y,color,f.angle,finish);
  const bottom=Math.min(...p.map(([x,z])=>art.floor(x,z)))-.02;
  art.prism(p,bottom,h-bottom,'#79766e','#c9bfab');
  bay(0,.418,2.36,.036,.44,0,'#384146');
  bay(0,.102,2.38,.67,.04,.437,'#e0dfd7');
  for(const u of [-1.17,-.38,.38,1.17])bay(u,.103,.045,.673,.45,0,'#c1bcae');
  for(const [i,name] of ['MOTORS','BIKES','GARAGE'].entries()){
    const u=(i-1)*.78;
    const panel=walls(art,[f.at(u-.38,-.266),f.at(u+.38,-.266),f.at(u+.38,-.225),f.at(u-.38,-.225)]);
    const face=edgeFacing(panel,-Math.sin(f.angle),-Math.cos(f.angle));
    bay(u,-.245,.766,.048,.122,.348,signs[i]);
    word(face,name,.5,h+.41,.017,ivory,false,.009,'lamp');
    for(const a of [-.33,0,.33])bay(u+a,-.196,.012,.02,.34,0,iron,'metal');
    for(const a of [-.205,.205]){
      bay(u+a,.089,.198,.064,.017,.413,'#fff1bf','lamp');
      bay(u+a,.028,.267,.19,.028,0,'#615e57');
    }
    for(let k=0;k<3;k++){
      bay(u,.362,.64,.068,.014,.096+k*.095,'#bcc0b9');
      for(let j=0;j<6;j++)bay(u-.26+j*.101,.36,.068,.062,.056,.11+k*.095,linens[(k+j+i)%7]);
    }
    art.glow(...f.at(u,-.17),h+.33,1.13,2.35);
    for(let k=0;k<4;k++)bay(u-.26+k*.166,.11,.157,.366,.053,.475,'#4a646c','metal');
  }
  rail(art,[p[0],p[1],p[2],p[3]]);

}

export async function addShopDetails(model:T.Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal,site:CitySite){
  if(district(site)!=='Ramkote')return;
  const p=plans.Ramkote[0][0],f=frame(p);
  const h=Math.max(...p.map(([x,z])=>art.floor(x,z)))+.10;
  const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
  const pose=new T.Object3D();
  // Open service bay at the north end. Two glazed sales bays face the bike lane.
  const pane=new T.Mesh(new T.BoxGeometry(1.51,.33,.006),new T.MeshBasicMaterial({color:'#88b4c6',transparent:true,opacity:.15,depthWrite:false}));
  const [x,z]=f.at(-.39,-.19);
  pane.position.set(x-site.center[0],h+.175,z-site.center[1]);pane.rotation.y=f.angle;
  applySiteCoverage(pane.material,coverage,true);model.add(pane);
  const bikes=['ktm-duke-390','ktm-790-adventure','ktm-450-exc'] as const;
  await Promise.all(bikes.map(async (id,i)=>{
    const asset=await loadPaintedAsset(id).catch(()=>undefined);
    if(!asset)return;
    if(signal.aborted){disposePaintedAsset(asset);return;}
    const parked=new T.InstancedMesh(asset.geometry,asset.material,3);
    parked.name='Ramkote '+id;
    for(const [j,[u,v,a]] of [[-.205,.028,2.04],[.205,.028,2.35],[.08,-.345,1.46]].entries()){
      const [X,Z]=f.at((i-1)*.78+u,v);
      pose.scale.setScalar(.1);
      pose.position.set(X-site.center[0],h+(j===2?.002:.029)-asset.geometry.boundingBox!.min.y*.1,Z-site.center[1]);
      pose.rotation.y=f.angle+a;
      pose.updateMatrix();parked.setMatrixAt(j,pose.matrix);
    }
    parked.computeBoundingSphere();
    applySiteCoverage(asset.material,coverage,true);model.add(parked);
  }));
}

const yardEdge:Ring=[[217.9,-310.9],[235.35,-305.68],[233.65,-299.5],[231.1,-293.3],[230.4,-291.55],[229.68,-291.63],[217.27,-307.66]];
const parkingRows=[[-8.51,-.90,.52,9],[-3.85,.51,.49,2],[.10,4.36,.48,5]];
function* ranigunj(art:SiteArt){
  art.grade(yardEdge,.026,'#968f80');
  rail(art,[[219.77,-310.28],[235.35,-305.68],[233.65,-299.5],[231.1,-293.3]],true);
  rail(art,[[228.8,-292.81],[217.27,-307.66],[217.9,-310.9]],true);
  const q=yard(art,228.85,-305.60,.279);
  for(const [start,v,step,count] of parkingRows){
    for(let j=0;j<=count;j++){
      const u=start+(j-.5)*step;
      art.grade(q.rectangle(u,v,.018,1.29),.034,'#ded3b4');
      if(j<count)q.box(u+step*.5,v-.63,step*.98,.048,.045,q.grade(u,v-.63)+.031,'#d4c7a9');
    }
  }
  for(const s of [-1,1]){
    const u=s*1.52,h=Math.max(...q.rectangle(u,0,3,3.15).map(([x,z])=>art.floor(x,z)))+.73;
    for(const v of [-1,1]){
      const z=v*.816;
      q.box(u,z,3.03,1.64,.073,h,s===v?'#91675a':'#98715d');
      for(let k=0;k<18;k++)q.box(u-1.43+k*.167,z,.019,1.64,.01,h+.073,'#b18c78');
      for(let k=-1;k<=1;k++)q.box(u+k*.83,z,.24,1.21,.025,h+.084,'#b1bebb','metal');
      for(let k=0;k<=4;k++){
        const x=u-1.5+k*.75,b=q.grade(x,1.57*v);
        q.box(x,1.57*v,.078,.084,h-b,b,'#ded1ab');
        if(k===4)continue;
        q.box(x+.375,1.56*v,.65,.066,.029,h-.058,'#ffebad','lamp');
        if(v===-1)q.box(x+.375,1.57*v,.69,.05,h-b-.08,b,'#88928b');
        else art.glow(...q.at(x+.375,1.48),h-.11,2,2.4);
      }
      yield;
    }
  }
  const sign=walls(art,q.rectangle(0,1.663,3.17,.06))[2];
  const base=q.grade(0,1.66)+.57;
  art.prism(q.rectangle(0,1.663,3.17,.06),base,.156,'#8a3b32');
  word(sign,'TGSRTC RANIGUNJ',.5,base+.08,.022,ivory,false,.01,'lamp');
  for(const [x,z] of [[218.22,-310.51],[223.9,-308.65],[225.86,-301.18],[229.86,-293.99],[232.6,-299.21]])light(art,x,z);
  for(let i=0;i<7;i++)art.tree(224+i*.42,-308.81+i*.13,.42+i%2*.15,'#436b48',false,'canopy');
  // Bus stop and covered boarding island, west of the workshop.
  const stop=yard(art,222,-306.68,.938),h=stop.grade(0,0);
  stop.box(0,0,2.57,.34,.09,h,'#d5cebb');
  for(const u of [-1.13,-.39,.39,1.13])stop.box(u,0,.036,.036,.41,h+.08,iron);
  stop.box(0,0,2.61,.42,.038,h+.49,'#4c8391');
  stop.box(0,.21,2.61,.017,.022,h+.471,ivory,'lamp');
  yield;
}
function returnWalls(art:SiteArt,p:Ring,heading:[number,number]){
  const faces=walls(art,p),entrance=edgeFacing(faces,...heading);
  for(const face of faces){
    const point=(t:number):[number,number]=>{const [x,,z]=face.point(t,0);return [x,z];};
    if(face===entrance){
      rail(art,[point(0),point(.31)]);
      rail(art,[point(.69),point(1)]);
      for(const t of [.31,.69])light(art,...point(t));
    }else rail(art,[point(0),point(1)]);
  }
}
export function* buildDistrict(art:SiteArt,_survey:unknown,site:CitySite){
  const key=district(site);
  if(key==='Depots'){yield* ranigunj(art);return;}
  for(const [i,[plot,height]] of plans[key].entries()){
    if(!i&&key==='Clearing'){
      art.grade(plot,.033,'#aa916f');
      returnWalls(art,plot,[.3,-1]);
      const f=frame(plot);
      for(let j=0;j<34;j++){
        const pt=f.at(1.73*Math.sin(17*j),1.44*Math.cos(13*j));
        if(!pointInPolygon(...pt,plot))continue;
        if(j%4===0)art.tree(...pt,.48+j%5*.105,'#567852',false,'canopy');
        else art.rock(...pt,.08+.06*(j%3),.058,art.floor(...pt)+.034,'#987f65');
      }
      continue;
    }
    if(!i&&key==='Ramkote'){bikeShop(art,plot);continue;}
    const entry=!i&&fronts[key];
    const scale=entry?(key==='Bible'?.68:key==='INOX'?.81:key==='CTC'?.9:.93):.956;
    const {x,z}=frame(plot);
    const shell:Ring=plot.map(([u,v])=>[x+(u-x)*scale,z+(v-z)*scale]);
    art.grade(plot,.058,key==='General'||key==='Sultan'?'#c1ac8e':'#b7afa2');
    if(entry&&(key==='Bible'||key==='INOX')){
      returnWalls(art,plot,[entry[0],entry[1]]);
      const face=edgeFacing(walls(art,plot),entry[0],entry[1]);
      for(const t of [.12,.23,.78,.91]){
        const [a,,b]=face.point(t,0,-.155);
        art.tree(a,b,key==='Bible'?.41:.68,'#487753',true,'canopy');
      }
    }
    yield* block(art,key,shell,height,i);
    yield;
  }
}

export function districtActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const key=district(site);
  const paths=(walks as Partial<Record<Street,Ring[]>>)[key]??[];
  const routes:PedestrianRoute[]=paths.map((path,i)=>({
    path,count:5+i%4,speed:.09+i*.013,offset:.09,
  }));
  if(key==='Depots')routes.push({path:[[221.28,-307.55],[222.62,-305.74]],speed:.018,count:6,offset:.037});
  if(!routes.length)return;
  const people=createPedestrians(art,site.center,coverage,routes);
  if(key!=='Depots')return {...people,maxSpan:56};

  // All parked buses and both live runs share one pair of draw calls.
  const garage=yard(art,228.85,-305.60,.279);
  const bays:Ring=[];
  for(let i=0;i<8;i++)for(const v of [-.73,.68]){
    if((i===2||i===5)&&v>0)continue;
    bays.push(garage.at((i-3.5)*.75,v));
  }
  for(const [start,v,step,count] of parkingRows){
    for(let i=0;i<count;i++)bays.push(garage.at(start+i*step,v));
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.73});
  applySiteCoverage(material,coverage,true);
  const fleet=Object.values(createBusGeometry(0,true)).map(geometry=>{
    const mesh=new T.InstancedMesh(geometry,material,bays.length+2);
    mesh.frustumCulled=false;
    people.group.add(mesh);
    return mesh;
  });
  const pose=new T.Object3D();
  function place(i:number,x:number,z:number,yaw:number){
    pose.position.set(x-site.center[0],art.floor(x,z)+.05,z-site.center[1]);
    pose.rotation.y=yaw;
    pose.updateMatrix();
    for(const mesh of fleet)mesh.setMatrixAt(i,pose.matrix);
  }
  bays.forEach(([x,z],i)=>place(i,x,z,-.279));
  const path=new T.CatmullRomCurve3([[223.55,-305.15],[225.69,-301.94],[229.48,-296.6],
    [230.38,-297.37],[231.7,-301.35],[231.31,-302.39],[226,-303.96],[223.62,-305.8]]
    .map(([x,z])=>new T.Vector3(x,0,z)),true);
  const position=new T.Vector3(),direction=new T.Vector3();
  const update=(time:number)=>{
    people.update(time);
    for(let i=0;i<2;i++){
      const t=Math.max(0,((time+i*26)%52-9)/43);
      path.getPointAt(t,position);
      path.getTangentAt(t,direction);
      place(i+bays.length,position.x,position.z,Math.atan2(direction.x,direction.z));
    }
    for(const mesh of fleet)mesh.instanceMatrix.needsUpdate=true;
  };
  update(0);
  return {group:people.group,update,maxSpan:74};
}
