import { isStreet, isHall, streetFront, streetFinishes } from './central-street-fronts';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { cross, doorOn, yard } from './heritage-district-kit';
import { parkingSpaces } from './landmark-parking';
import { shrub } from './alwal-scenery';
import type { Ring, SiteArt } from './site-model-kit';
import { centralDistrictSites, type CentralDistrictKey } from './central-district-places';
import survey from './central-district-survey.json';

type Key=keyof typeof survey;
const ivory='#fff4df',glass='#295063',iron='#3e5557',stone='#c4b7a2';
const elevations: Record<Key,readonly [render:string,trim:string,bay:number]>={
  ...streetFinishes,
  library:['#eac698','#a64231',.49],
  transco:['#e6e3d9','#af635f',.39],
  lic:['#f6dfb8','#12649e',.48],
  telugu:['#e9dcca','#926d52',.41],
  study:['#edd4be','#bd927d',.48],
  rnra:['#e9e4d9','#8c4640',.62],
  epfo:['#e9dfca','#344e80',.48],
  nursing:['#f9f6ec','#4c3971',.52],
  esra:['#c6afa2','#24654f',.43],
  durga:['#f6c498','#af5537',.4],
  minar:['#fff5e2','#936847',.38],
  press:['#efdfbe','#994733',.53],
  lacones:['#e1c39d','#764431',.43],
  pingali:['#f7eada','#96513b',.55],
  nirman:['#e4ceb3','#7e5442',.41],
  church:['#b98b67','#773e34',.63],
};

function siteGrounds(art:SiteArt,key:Key,front:Wall){
  const {yard,approach,width,fence,parking,trees,forecourt,door}=survey[key];
  const garden=key==='kanchan'||key==='saif'||key==='modern'||key==='library'||key==='lacones'||key==='telugu'||key==='church';
  art.grade(yard as Ring,.041,garden?'#56955c':'#c9c1b0');
  const path=approach as Ring;
  art.path(path,width+.065,.059,'#d9cba9');
  art.path(path,width,.074,width>.45?'#878880':'#c4b090');
  // The market shops and the temple steps meet the pavement directly.
  for(const line of fence as Ring[]){
    const solid=isHall(key)||key==='saif'||key==='kanchan'||key==='tappa'||key==='library'||key==='press'||key==='rnra'||key==='telugu';
    if(import.meta.env.SSR)art.audit?.boundaries.push(line);
    const height=key==='minar'||key==='durga'?.09:solid?.247:.184;
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z);
      if(len<.003)continue;
      const a=art.floor(x,z),b=art.floor(u,v);
      const rail=(y:number,w:number,c:string)=>{
        art.beam([x,a+y,z],[u,b+y,v],w,c);
      };
      const wall=key==='habeeb'?'#ebc0c7':isHall(key)||key==='tappa'||key==='kanchan'||key==='saif'?ivory:key==='library'?'#69b6be':key==='press'?'#cca261':stone;
      rail(.066,.06,wall);
      if(solid){
        const alpha=Math.atan2(z-v,u-x);
        art.box((x+u)/2,(z+v)/2,len+.009,.061,height-.043+Math.abs(a-b),Math.min(a,b)+.043,wall,alpha);
      }else rail(height*.76,.012,iron);
      rail(height,.024,solid?ivory:iron);
      const count=Math.ceil(len/(solid?.97:.55));
      for(let j=0;j<count;j++){
        const t=j/count,px=x+(u-x)*t,pz=z+(v-z)*t;
        if(j===0&&i>1&&len<.2)continue;
        art.box(px,pz,.054,.054,height+.025,art.floor(px,pz),solid?stone:iron);
      }
    }
    for(const [x,z] of [line[0],line[line.length-1]]){
      const y=art.floor(x,z);
      art.box(x,z,.095,.095,height+.103,y,ivory);
      art.box(x,z,.109,.109,.034,y+height+.103,elevations[key][1]);
    }
  }
  const point=(t:number,d:number):Ring[number]=>{
    const [x,,z]=front.point(t,0,d);return [x,z];
  };
  if(parking.length){
    const [a,b,d,count]=parking;
    const start=point(a,d),end=point(b,d);
    const side=Math.sign((end[0]-start[0])*front.nz-(end[1]-start[1])*front.nx);
    art.grade([point(Math.min(a,door),d-.04),point(Math.max(b,door),d-.04),
      point(Math.max(b,door),d+.54),point(Math.min(a,door),d+.54)],.056,'#9b9b91');
    parkingSpaces(art,start,end,count,side,.071);
    for(let j=0;j<count;j++){
      if(j%4===1)continue;
      const [x,z]=point(a+(b-a)*(j+.5)/count,d+.225);
      art.parkVehicle('car',x,z,Math.atan2(front.nz,front.nx),.384,.075,['#d3d9da','#703d37','#3e596a','#f1ede3'][j%4]);
    }
  }
  // Leave a clear sightline between the road and the sign.
  trees.forEach(([x,z,h],i)=>{
    const [a,,b]=front.point(.5,0);
    const depth=(x-a)*front.nx+(z-b)*front.nz;
    if(depth>0&&Math.abs((x-a)*front.nz-(z-b)*front.nx)<Math.min(1.18,front.length*.39)&&key!=='esra'){
      shrub(art,x,z,.126,i,i%3===0);return;
    }
    art.tree(x,z,h,['#376441','#497643','#366c55','#547c43'][i%4],key==='esra'&&depth>0);
    if(i%4===0&&h>.7)shrub(art,x,z,.142,i,true);
  });
  if(forecourt>.39){
    const [x,z]=point(door+width*.67/front.length,.197);
    art.cylinder(x,z,.012,.42,art.floor(x,z),iron,6);
    art.cylinder(x,z,.036,.041,art.floor(x,z)+.418,'#ffe2a4',8,.038,'lamp');
  }
}

function specialRoof(art:SiteArt,key:Key,f:Wall,top:number){
  const bearing=Math.atan2(f.nx,f.nz);
  for(const [i,[x,z,r]] of survey[key].roof.entries()){
    if(i===0){
      const w=Math.min(1.06,r*1.25),depth=w*.71;
      art.box(x,z,w,depth,.24,top,stone,bearing);
      art.box(x,z,w+.036,depth+.036,.036,top+.24,ivory,bearing);
      for(const t of [-.25,.25]){
        const u=x+f.nz*t*w,v=z-f.nx*t*w;
        if(key==='library'||key==='press'||key==='study'){
          art.cylinder(u,v,w*.165,.193,top+.276,'#485760',10);
          art.cylinder(u,v,w*.132,.017,top+.469,'#34424a',10);
        }else{
          art.box(u,v,w*.419,depth*.65,.097,top+.276,'#8c9695',bearing);
          art.cylinder(u,v,w*.14,.012,top+.373,'#4c6167',10);
        }
      }
    }else{
      art.box(x,z,r*1.45,r*.9,.067,top,'#adb0a6',bearing);
      for(let j=-2;j<=2;j++){
        art.box(x+f.nz*r*j*.28,z-f.nx*r*j*.28,r*.25,r*.85,.026,top+.067,'#425d6c',bearing);
      }
    }
  }
  if(key==='minar'){
    const [x,,z]=f.point(.786,0,-.421);
    art.cylinder(x,z,.161,1.23,top,'#c3c1a9',20,.123);
    for(const h of [.067,.717])for(let i=0;i<20;i++){
      const rad=h>.7?.144:.162;
      const point=(j:number)=>[x+rad*Math.cos(j*Math.PI/10),top+h+(j%2?.081:0),z+rad*Math.sin(j*Math.PI/10)] as [number,number,number];
      art.beam(point(i),point(i+1),.019,'#384c48');
    }
    for(const h of [.51,1.16]){
      art.cylinder(x,z,.153,.11,top+h,ivory,16,.214);
      art.cylinder(x,z,.214,.065,top+h+.11,'#e0c8a0',16);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        art.cylinder(x+.158*Math.cos(a),z+.158*Math.sin(a),.017,.122,top+h+.175,ivory,6);
      }
    }
    art.cylinder(x,z,.108,.36,top+1.24,ivory);
    art.dome(x,z,.149,.171,top+1.59,'#c4d4ac');
    art.cylinder(x,z,.023,.14,top+1.75,'#bd9041',6,.004);
    const [u,,v]=f.point(.319,0,-.53);
    art.cylinder(u,v,.436,.137,top,ivory,24);
    art.cylinder(u,v,.456,.041,top+.134,'#88a68d',24);
    art.dome(u,v,.421,.367,top+.175,ivory,false);
    art.cylinder(u,v,.021,.121,top+.538,'#bd9041',8,.004);
  }else if(key==='durga'){
    const [x,,z]=f.point(.5,0,-.31);
    const hues=['#eb9563','#ffcf79','#7bbcae','#f4b49d','#fce7ac'];
    for(let i=0;i<5;i++){
      const w=.57-i*.081,y=top+i*.113;
      art.box(x,z,w,w*.76,.108,y,hues[i],bearing);
      art.box(x,z,w+.06,w*.76+.045,.027,y+.095,ivory,bearing);
      for(const t of [-.37,0,.37]){
        const [a,,b]=f.point(.5+t*w/f.length,0,-.31+w*.38);
        art.dome(a,b,.037,.052,y+.112,hues[(i+2)%5]);
      }
    }
    art.dome(x,z,.099,.11,top+.56,'#eab754');
    const [a,,b]=f.point(.5-.921/f.length,0,-1.465);
    art.box(a,b,.448,.823,.106,top,'#417899',bearing);
    art.box(a,b,.483,.86,.037,top+.106,'#5f9caa',bearing);
  }else if(key==='church'){
    // The bell tower sits on the porch axis. A closed pitched roof follows
    // the nave behind it and terminates before the polygonal apse.
    const [x,,z]=f.point(.5,0,0),q=yard(art,x,z,-bearing);
    q.box(0,-.296,.595,.583,.639,top,'#c7936a');
    for(const face of walls(art,q.rectangle(0,-.296,.595,.583))){
      for(const t of [.316,.684])doorOn(art,face,t,top+.169,.18,.347,ivory,'#453d35');
      face.ledge(0,1,top+.057,top+.102,.027,ivory);
    }
    q.box(0,-.296,.677,.672,.061,top+.632,ivory);
    const tip=q.point(0,-.296,top+1.101);
    for(let j=0;j<4;j++){
      const p=(i:number)=>q.point(i%4<2?.343:-.343,-.296+(i%4===1||i%4===2?.343:-.343),top+.692);
      art.surface([p(j),p(j+1),tip],j%2?'#925439':'#744230');
    }
    cross(art,q,0,-.296,top+1.095,.256,ivory);
    for(const d of [.383,4.64]){
      art.surface([q.point(-1.139,-d,top),q.point(1.139,-d,top),q.point(0,-d,top+.464)],'#c7936a');
    }
    for(const side of [-1,1]){
      const p=(u:number,d:number)=>q.point(side*u,-d,top+.464-u*.392);
      art.surface([p(0,.383),p(1.18,.383),p(1.18,4.64),p(0,4.64)],side===1?'#a45439':'#8c4733');
      for(let j=0;j<=13;j++){
        const d=.383+j*4.257/13;
        art.beam(p(0,d),p(1.18,d),.014,'#ac6649');
      }
    }
    art.beam(q.point(0,-.383,top+.463),q.point(0,-4.64,top+.463),.047,'#d49066');
  }
}

function* build(art:SiteArt,key:Key,height:number){
  const data=survey[key],outline=data.outline as Ring;
  const [paint,trim,bay]=elevations[key],faces=walls(art,outline);
  const front=faces[data.face],levels=data.levels,step=height/levels;
  const base=outline.map(p=>art.floor(...p)),y=Math.max(...base)+.079,low=Math.min(...base)-.05,top=y+height;
  art.prism(outline,low,y-low,stone);
  art.prism(outline,y,height,paint,key==='durga'?'#efd2a1':'#c6c2b5');
  if(key!=='church')roofEdge(art,outline,top+.024,ivory,.052);
  yield;
  for(const f of faces){
    if(f===front&&(isStreet(key)||key==='church'))continue;
    if(isHall(key)||key==='mahal'){
      const count=Math.ceil(f.length/.73);
      for(let i=0;i<count;i++){
        const u=i/count;
        f.panel(u+.08/count,u+.92/count,top-.239,top-.114,glass,'glass');
        f.ledge(u,u+.031/count,y,top-.043,.027,ivory);
      }
      continue;
    }
    if(f.length<.245)continue;
    const n=Math.max(1,Math.round(f.length/bay));
    const arch=key==='church'||key==='minar'||key==='pyaru'||key==='nizam';
    const gallery=key==='study'||key==='rnra'||key==='press';
    for(let j=0;j<levels;j++){
      const slab=y+step*j;
      if(gallery){
        f.panel(.025,.975,slab+.092,slab+step-.073,'#45433c','glass');
        f.ledge(0,1,slab+.012,slab+.101,.062,paint);
      }
      for(let i=0;i<n;i++){
        const t=(i+.5)/n;
        if(f===front&&!j&&Math.abs(t-data.door)*f.length<.36)continue;
        if(arch){
          const [x,,z]=f.point(t,0,.014);
          art.arch(x,z,slab+.041,f.length/n*.78,step-.078,Math.atan2(f.nx,f.nz),glass,true,'glass');
          f.panel(t-.014/n,t+.014/n,slab+.043,slab+step*.74,ivory,'solid',.021);
        }else if(gallery){
          f.ledge(t-.041/n,t+.041/n,slab,slab+step,.049,ivory);
        }else{
          const w=(key==='telugu'?.212:key==='esra'?.397:.326)/n;
          f.panel(t-w,t+w,slab+.09,slab+step-.078,glass,(i+3*j)%7?'glass':'window-light');
          f.panel(t-.017/n,t+.017/n,slab+.09,slab+step-.078,ivory,'metal',.017);
          f.ledge(t-w-.036/n,t+w+.036/n,slab+step-.078,slab+step-.047,.047,ivory);
          if(key==='esra'&&j===0)for(let k=1;k<=5;k++){
            f.panel(t-w,t+w,slab+.089+.04*k,slab+.103+.04*k,stone,'metal',.022);
          }
        }
      }
      if(!gallery&&!arch)f.ledge(0,1,slab,slab+.039,.026,j===0?trim:paint);
    }
    if(f.length>2.9)yield;
  }
  const f=front,t=data.door,sw=Math.min(.41/f.length,t*.91,(1-t)*.91);
  const canopy=Math.min(.41,data.forecourt*.59);
  if(isStreet(key)){
    streetFront(f,key,y,top,t,step,data.forecourt);
  }else if(key==='church'){
    doorOn(art,f,.5,y+.028,.744,.6,ivory,'#552c23','round');
    f.ledge(.172,.828,y+.638,y+.691,.106,ivory);
    for(const u of [.141,.5,.859])doorOn(art,f,u,y+.733,.317,.401,ivory,glass);
    for(const u of [.084,.916])f.ledge(u-.037,u+.037,y,top,.072,ivory);
  }else{
    f.panel(t-sw,t+sw,y+.006,y+.312,glass,'glass',.054);
    for(const s of [-1,0,1])f.ledge(t+sw*(s-.03),t+sw*(s+.03),y,y+.312,.061,ivory);
    if(canopy>.08){
      f.ledge(t-sw,t+sw,y+.31,y+.355,canopy,trim);
      f.panel(t-sw*.87,t+sw*.87,y+.323,y+.332,'#ffe2ab','lamp',canopy+.003);
    }
    if(key==='minar'){
      // Fabric counters share an arcade along the foot of the mosque.
      for(let j=0;j<3;j++){
        const a=.014+j*.329;
        f.ledge(a,a+.315,y+.276,y+.325,.047,j===0?'#65332b':'#203657');
        for(let i=0;i<6;i++)f.panel(a+.014+i*.049,a+.047+i*.049,y+.041,y+.106,
          ['#da9452','#387582','#8f4742'][i%3],'solid',.057);
      }
    }else if(key==='transco'){
      for(const u of [.26,.74]){
        const w=Math.min(1.37,f.length*.38);
        for(const s of [-1,0,1]){
          const [x,,z]=f.point(u+s*w*.39/f.length,0,-.072);
          art.box(x,z,.018,.018,.192,top,iron);
        }
        f.ledge(u-w*.5/f.length,u+w*.5/f.length,top+.074,top+.197,.028,ivory);
        facadeMark(f,u<.5?'TG TRANSCO':'TG GENCO',u,top+.134,w*.84,.106,.035,'#b53636',false);
      }
    }else if(key==='esra'||key==='nursing'||key==='lic'){
      const logo=key==='lic'?'LIC':key==='nursing'?'AADYA HOSPITAL':'PRINCESS ESRA HOSPITAL';
      const w=Math.min(f.length*.65,key==='lic'?.56:key==='esra'?1.57:.71);
      const h=key==='lic'?.233:key==='esra'?.241:.197;
      const centre=key==='lic'?top-.14:y+.518;
      f.ledge(.5-w*.5/f.length,.5+w*.5/f.length,centre-h*.5,centre+h*.5,.067,ivory);
      facadeMark(f,logo,.5,centre,w*.93,h*.87,.076,iron,false);
    }
  }
  specialRoof(art,key,f,top);
  yield;
  siteGrounds(art,key,f);
}

export const centralDistrictBuilders=Object.fromEntries(centralDistrictSites.map(site=>{
  const key=site.key.slice('central-district:'.length) as Key;
  return [site.key,(art:SiteArt)=>build(art,key,site.footprintHeights![0])];
})) as Record<CentralDistrictKey,(art:SiteArt)=>Generator<void>>;
