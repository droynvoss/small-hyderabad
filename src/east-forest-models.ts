import * as T from 'three';
import type { CitySite } from './city-site-places';
import { addDistrictTree } from './district-tree-art';
import { forestAmenities, shanthiEntrance, shanthiTrailhead, type ForestPark as Park } from './east-park-detail';
import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { poleLight, walls } from './hitec-facade';
import survey from './east-landscape-survey.json';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { lettering } from './streetscape-model-kit';
import { createPedestrians } from './site-pedestrians';
import type { MapPoint } from './transit-data';

const green='#567053',mesh='#526e59',pathColor='#aaa08a',warm='#efcc8f';
const random=(i:number)=>{const f=Math.sin(i*78.233)*43758.5453;return f-Math.floor(f);};
const nandanavanamService:Ring=[
  [1660.77,-119.82],[1664.68,-113.13],[1665.56,-111.33],[1665.47,-110.33],[1662.74,-108.34],
  [1660.88,-105.79],[1659.77,-103.38],[1658.77,-102.10],[1651.25,-97.69],[1651.05,-96.78],
  [1660.17,-80.42],[1660.75,-80.22],[1661.37,-80.35],[1694.55,-100.61],[1694.58,-101.14],
  [1685.79,-116.25],[1684.96,-116.95],[1676.64,-112.11],[1675.80,-111.78],[1671.76,-111.16],
  [1668.62,-109.24],[1667.03,-109.19],[1665.47,-110.33],
];

export function pathDistance(x:number,z:number,path:Ring) {
  let distance=Infinity;
  for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[a,b]=path[i],dx=a-u,dz=b-v;
    const t=T.MathUtils.clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1);
    distance=Math.min(distance,Math.hypot(x-u-dx*t,z-v-dz*t));
  }
  return distance;
}

function entrance(art:SiteArt,key:Park,gate:MapPoint,approach:MapPoint) {
  const q=yard(art,...gate,Math.atan2(gate[0]-approach[0],approach[1]-gate[1]));
  const y=q.grade(0,0),tone=key==='shanthi'?'#b99a5b':key==='jatayu'?'#697849':'#9a8d71';
  const sign=key==='shanthi'?'SHANTHI VANAM':key==='jatayu'?'JATAYU URBAN PARK':'NANDANAVANAM DEER PARK';
  art.grade(q.rectangle(0,.37,2.65,1.16),.042,'#c1b7a0');
  for(const side of [-1,1]){
    const x=side*.84;
    q.box(x,0,.38,.37,.11,y+.025,'#8c8268');
    for(let i=0;i<5;i++){
      const offset=(i-2)*.053;
      art.taperedRod(q.point(x+offset,.035,y+.13),q.point(x+offset*.54,-.015,y+.73),.064,.042,tone,6);
      art.taperedRod(q.point(x+offset,0,y+.50),q.point(x+offset*2.55,-.02,y+1.02),.039,.019,tone,6);
    }
    q.box(side*1.42,.02,.76,.14,.50,y+.06,key==='shanthi'?'#658177':'#93886b');
    q.box(side*1.42,.02,.78,.19,.06,y+.52,'#a09876');
    for(let j=0;j<5;j++){
      const u=side*(1.15+.115*j);
      art.taperedRod(q.point(u,-.061,y+.14),q.point(u+.052,-.064,y+.34+j%3*.062),.012,.006,'#d0b68a',5);
    }
    for(let n=0;n<11;n++){
      const u=side*(.41+n*.039);
      q.box(u,.18,.013,.018,.361,y+.08,mesh,'metal');
    }
    for(const h of [.13,.26,.43])q.box(side*.6,.18,.41,.023,.019,y+h,mesh,'metal');
    const [gx,gz]=q.at(side*.68,-.15);
    art.lamp(gx,gz,y+.68);
  }
  q.box(0,0,2.09,.25,.086,y+.85,tone);
  q.box(0,-.14,1.98,.043,.205,y+.666,'#435c4e');
  q.box(0,.01,2.14,.31,.043,y+.941,'#8e8667');
  lettering(walls(art,q.rectangle(0,-.16,1.96,.036))[0],sign,y+.787,'#f0dfb6',.019,.5,.019);
  q.box(0,-.145,1.48,.025,.016,y+.871,warm,'lamp');
  const [x,z]=q.at(.04,-.25);
  art.glow(x,z,y+.68,1.7,2.5);
  q.box(-2,.55,.75,.53,.49,y+.05,'#b9ae92');
  q.box(-2,.55,.86,.66,.066,y+.54,'#6f8272','metal');
  q.box(-2,.28,.45,.021,.24,y+.23,'#596f69','glass');
}

function timberSeat(art:SiteArt,[x,z]:MapPoint,angle:number){
  const y=art.floor(x,z),q=yard(art,x,z,angle);
  for(const u of [-.155,.155])q.box(u,0,.062,.21,.145,y+.018,'#948b77');
  for(const v of [-.068,0,.068])q.box(0,v,.43,.053,.038,y+.147,'#997956');
  q.box(0,.09,.43,.023,.068,y+.227,'#a5875f');
  for(const u of [-.167,.167])q.box(u,.09,.027,.031,.14,y+.149,'#777761');
}

function canopyWalk(art:SiteArt) {
  const path=survey.deer.bridge as Ring;
  const heights=path.map(([x,z],i)=>art.floor(x,z)+(i===0?.30:i===1?1.98:2.21));
  for(let p=1;p<path.length;p++){
    const [x,z]=path[p-1],[u,v]=path[p],dx=u-x,dz=v-z,span=Math.hypot(dx,dz);
    const top=(t:number,o:number,h=0):Point3=>[x+dx*t-dz*o/span,heights[p-1]+(heights[p]-heights[p-1])*t+h,z+dz*t+dx*o/span];
    const panels=Math.ceil(span/.28);
    for(let j=0;j<panels;j++){
      const a=j/panels,b=(j+1)/panels;
      art.surface([top(a,-.21),top(a,.21),top(b,.21),top(b,-.21)],j%4===0?'#8b9372':'#73876e','metal');
      art.beam(top(a,-.20,.011),top(a,.20,.011),.012,'#a1aa88');
      for(const o of [-.207,.207]){
        art.beam(top(a,o),top(b,o),.037,mesh);
        art.beam(top(a,o,.257),top(b,o,.257),.022,'#718a68');
        art.beam(top(a,o),top(a,o,.257),.019,mesh);
        art.beam(top(a,o,.036),top(b,o,.234),.008,'#769178');
        art.beam(top(a,o,.229),top(b,o,.043),.008,'#647d69');
        if(j%6===0){
          const [aX,aY,aZ]=top(a,o);
          art.beam([aX,art.floor(aX,aZ),aZ],[aX,aY,aZ],.051,mesh);
        }
      }
    }
  }
  const end=path.at(-1)!,turn=-.54,foot=yard(art,...end,turn);
  const ground=art.floor(...end),top=heights.at(-1)!;
  foot.box(0,0,.43,.47,.055,top-.048,'#7d9376','metal');
  for(let i=0;i<19;i++){
    const u=(i+1)*.088,h=top-(i+1)*(top-ground)/19;
    foot.box(u,0,.098,.398,.035,h,'#849675','metal');
    for(const v of [-.21,.21]){
      foot.box(u,v,.019,.023,.254,h+.015,mesh,'metal');
      art.beam(foot.point(u-.087,v,h+.373),foot.point(u,v,h+.258),.022,'#778f74');
    }
  }
}

function watchtower(art:SiteArt,[x,z]:MapPoint) {
  const y=art.floor(x,z),q=yard(art,x,z,.38),height=2.41;
  q.box(0,0,1.18,1.16,.12,y-.018,'#a19c81');
  for(const u of [-.41,.41])for(const v of [-.39,.39]){
    q.box(u,v,.073,.073,height+.40,y+.08,green,'metal');
    art.beam(q.point(u,v,y+.30),q.point(-u,v,y+height),.037,mesh);
    art.beam(q.point(u,v,y+1.25),q.point(u,-v,y+height-.11),.036,mesh);
  }
  for(let i=0;i<19;i++){
    const a=i<10?i:18-i,s=i<10?-1:1;
    q.box(-.46+a*.101,s*.235,.101,.36,.042,y+.143+i*.126,'#898b73');
  }
  q.box(0,0,1.01,.97,.078,y+height,'#7d8b72');
  for(const side of [-1,1]){
    q.box(0,side*.436,.93,.027,.041,y+height+.29,mesh);
    q.box(side*.45,0,.027,.89,.041,y+height+.29,mesh);
  }
  art.cylinder(x,z,.79,.28,y+height+.42,'#827358',4,.02);
}

export function* forestPark(art:SiteArt,key:Park) {
  const park=survey[key],gate=key==='shanthi'?shanthiTrailhead:park.gate as MapPoint,outline=park.park as Ring;
  const paths=key==='deer'?[nandanavanamService,...(park.paths as Ring[]).slice(2)]:park.paths as Ring[];
  const approach=key==='shanthi'?shanthiEntrance:park.front as MapPoint;
  const entry:Ring=[approach,gate];
  art.grade(outline,.010,key==='deer'?'#747e59':key==='shanthi'?'#737e59':'#657757');
  if(key==='deer')art.grade(survey.deer.grove as Ring,.018,'#928c62');
  if(key!=='deer')art.path(entry,.59,.074,'#b9b098');
  for(const [i,path] of paths.entries()){
    art.path(path,i===0?.48:.33,key==='deer'&&i===0?.122:.058,i===0?'#a69c80':pathColor);
    for(let n=1;n<path.length;n+=3){
      const [x,z]=path[n],[a,b]=path[n-1],l=Math.hypot(x-a,z-b);
      if(l<.5)continue;
      const p:MapPoint=[x-.43*(z-b)/l,z+.43*(x-a)/l];
      if(pointInPolygon(...p,outline)&&paths.every(k=>pathDistance(...p,k)>.24)){
        timberSeat(art,p,Math.atan2(z-b,x-a));
        if(key!=='deer'&&i<2&&n<10)poleLight(art,...p,.64);
      }
    }
    yield;
  }
  if(key!=='deer')entrance(art,key,gate,approach);
  yield* forestAmenities(art,key,gate);
  const first=key==='deer'?survey.deer.hall as MapPoint:key==='shanthi'?[1497.80,-120.47] as MapPoint:[1618.24,27.76] as MapPoint;
  const q=yard(art,...first,key==='deer'?.53:.12),y=q.grade(0,0),w=key==='deer'?2.42:1.13;
  q.box(0,0,w,.89,.53,y+.03,'#d0c3a6');
  q.box(0,-.46,w+.09,.18,.075,y+.423,'#9d6a51');
  for(const a of [-.46,0,.46])q.box(a*w,-.51,.052,.06,.43,y+.037,'#a39372');
  for(const a of [-.26,0,.28]){
    q.box(w*a,-.45,.20,.018,.28,y+.12,'#657970','glass');
    q.box(w*a,-.468,.106,.008,.115,y+.235,warm,'window-light');
  }
  for(const s of [-1,1])art.surface([q.point(-w*.55,0,y+.82),q.point(w*.55,0,y+.82),
    q.point(w*.55,s*.53,y+.565),q.point(-w*.55,s*.53,y+.565)],key==='deer'?'#a36450':'#8f795b');
  if(key==='deer'){
    canopyWalk(art);
    watchtower(art,survey.deer.tower as MapPoint);
    for(const range of survey.deer.deerRuns as Ring[]){
      const enclosure=[...range,range[0]];
      art.path(enclosure,.066,.034,'#a9a37c');
      for(let i=1;i<enclosure.length;i++){
        const a=enclosure[i-1],b=enclosure[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.56);
        for(let j=0;j<n;j++){
          const spot=(t:number,h:number):Point3=>{
            const x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
            return [x,art.floor(x,z)+h,z];
          };
          art.beam(spot(j/n,.02),spot(j/n,.31),.033,'#8e876a');
          for(const h of [.13,.27])art.beam(spot(j/n,h),spot((j+1)/n,h),.014,mesh);
        }
      }
    }
  }
  if(key==='shanthi'){
    const gym=yard(art,1493.61,-117.54,.07),h=gym.grade(0,0);
    art.grade(gym.rectangle(0,0,3.05,1.29),.045,'#b0a082');
    for(const u of [-.92,0,.93]){
      const color=u===0?'#a77c56':'#718f75';
      for(const v of [-.27,.27]){
        gym.box(u,v,.052,.049,.41,h+.04,color,'metal');
        gym.box(u+.04,v,.17,.086,.035,h+.13,'#82786a');
        art.beam(gym.point(u,v,h+.43),gym.point(u+.19,v,h+.51),.032,color);
      }
      art.beam(gym.point(u,-.27,h+.41),gym.point(u,.27,h+.41),.036,color);
    }
  }
  yield;
  const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs);
  const w2=Math.max(...xs)-x0,d=Math.max(...zs)-z0;
  const trails=[...paths,entry],closed=[...outline,outline[0]];
  const paint=key==='shanthi'?['#76875d','#5a6d4c','#657b52','#899166']:
    key==='jatayu'?['#576c4d','#667d52','#7a8860','#596f50']:['#73825a','#667754','#859263','#56674b'];
  for(let i=0;i<1340;i++){
    const x=x0+w2*random(i+3),z=z0+d*random(i*2+217);
    if(!pointInPolygon(x,z,outline)||pathDistance(x,z,closed)<.64||
      Math.hypot(x-gate[0],z-gate[1])<(key==='deer'?4:6)||Math.hypot(x-first[0],z-first[1])<1.95||
      trails.some(p=>pathDistance(x,z,p)<.69)||
      key==='deer'&&(pathDistance(x,z,survey.deer.bridge as Ring)<1.35||
        Math.hypot(x-survey.deer.tower[0],z-survey.deer.tower[1])<1.1||
        survey.deer.deerRuns.some(p=>pointInPolygon(x,z,p))))continue;
    const y=art.floor(x,z),h=.52+random(i+300)*1.16;
    const pocket=(Math.cos(x*.29+Math.sin(z*.17))+Math.sin(z*.31+x*.12)+2)*.25;
    if(i%9===0&&pocket>.38&&pathDistance(x,z,closed)>2.4&&
      (key!=='deer'||!pointInPolygon(x,z,survey.deer.grove))){
      const patch=oval(x,z,1.7+random(i+51)*.34,1.22+random(i+81)*.57,7,i*.28);
      art.grade(patch,.024+i*.000002,paint[i%4]);
    }
    if(i%7===0||pocket<.20){
      art.rock(x,z,.18+random(i+33)*.23,.078+random(i+60)*.12,y+.009,paint[(i+1)%4],i,'canopy');
      art.rock(x+.19,z-.07,.10,.056,y+.021,'#a69b80',i);
    }else if(i%9===2&&h>1.1&&trails.some(p=>pathDistance(x,z,p)<2.56)){
      addDistrictTree(art,x,z,h,i%4,i,'oldCity');
    }else{
      art.cylinder(x,z,.034,h*.61,y,'#79694c',5,.025,'canopy');
      art.rock(x,z,h*.32,h*.38,y+h*.47,paint[i%4],i,'canopy');
      art.rock(x+.15*h,z-.10*h,h*.22,h*.27,y+h*.72,paint[(i+2)%4],i,'canopy');
      if(i%3===0)art.rock(x-.20*h,z+.095*h,h*.22,h*.19,y+h*.46,paint[(i+3)%4],i,'canopy');
    }
    if(i%21===20)yield;
  }
}

export function forestWalkers(site:CitySite,art:SiteArt,coverage:SiteCoverage,key:'shanthi'|'jatayu'){
  const path=key==='shanthi'?[[1498.74,-118.44],[1497.12,-118.84],[1493.6,-118.88],
    [1489,-118.97],[1484.36,-118.87],[1479.18,-118.2]] as Ring:(survey.jatayu.paths[1] as Ring).slice(1,8);
  const activity=createPedestrians(art,site.center,coverage,[{path,count:5,speed:.14,offset:.073}]);
  return {...activity,maxSpan:72};
}

export function deerActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage) {
  const group=new T.Group();
  group.name='site-activity';
  const material=new T.MeshStandardMaterial({color:'#ffffff',roughness:.88});
  applySiteCoverage(material,coverage,true);
  const herds=(survey.deer.deerRuns as Ring[]).map(r=>new T.CatmullRomCurve3(r.map(([x,z])=>
    new T.Vector3(x-site.center[0],art.floor(x,z)+.034,z-site.center[1])),true,'centripetal'));
  const body=new T.InstancedMesh(new T.SphereGeometry(1,7,5),material,36);
  const legs=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,36);
  group.add(body,legs);
  body.frustumCulled=legs.frustumCulled=false;
  const pose=new T.Object3D(),pos=new T.Vector3(),dir=new T.Vector3();
  const bodyColors=['#a77e52','#c09760','#715541','#d4bb8e','#896046'];
  for(let i=0;i<36;i++){
    body.setColorAt(i,new T.Color(bodyColors[i%5]));
    legs.setColorAt(i,new T.Color(i<24?'#8d6946':i%3===0?'#e6caa0':'#ad906d'));
  }
  function update(time:number){
    for(let i=0;i<6;i++){
      const herd=herds[i%2],t=(i/6+time*(.007+i*.0004))%1,phase=time*2.3+i*1.65;
      herd.getPointAt(t,pos);herd.getTangentAt(t,dir);
      const x=pos.x+site.center[0],z=pos.z+site.center[1];
      pos.y=art.floor(x,z)+.030;
      const turn=Math.atan2(dir.x,dir.z),nod=(1+Math.sin(phase*.4))*.5;
      const size=i===1||i===4?.76:1;
      const place=(model:T.InstancedMesh,index:number,u:number,h:number,v:number,w:number,d:number,l:number,tilt=0)=>{
        pose.position.copy(pos).addScaledVector(dir,v*size);
        pose.position.x+=Math.cos(turn)*u*size;pose.position.z-=Math.sin(turn)*u*size;
        pose.position.y+=h*size;pose.rotation.set(tilt,turn,0,'YXZ');
        pose.scale.set(w*size,d*size,l*size);pose.updateMatrix();model.setMatrixAt(index,pose.matrix);
      };
      place(body,i*6,0,.108,0,.038,.048,.093);
      place(body,i*6+1,0,.144-.031*nod,.065,.024,.055,.023,.63+nod*.65);
      place(body,i*6+2,0,.177-.042*nod,.095,.024,.024,.040);
      place(body,i*6+3,0,.107,-.087,.019,.024,.021);
      for(const s of [-1,1])place(body,i*6+(s===-1?4:5),s*.019,.191-.040*nod,.078,.013,.020,.008);
      for(let k=0;k<4;k++)place(legs,i*4+k,k%2===0?-.02:.02,.054,k<2?-.053:.058,.013,.107,.013,Math.sin(phase+k*2.1)*.43);
      for(const s of [-1,1])place(legs,24+i*2+(s===1?1:0),s*.013,.213-.04*nod,.081,.008,i%3===0?.054:.012,.009,.3);
    }
    body.instanceMatrix.needsUpdate=legs.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return {group,update,maxSpan:75};
}
