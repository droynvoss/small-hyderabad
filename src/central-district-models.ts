import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { shrub } from './alwal-scenery';
import type { Ring, SiteArt } from './site-model-kit';
import { centralDistrictSites, type CentralDistrictKey } from './central-district-places';
import survey from './central-district-survey.json';

type Key=keyof typeof survey;
const ivory='#fff4df',glass='#295063',iron='#3e5557',stone='#c4b7a2';
const elevations: Record<Key,[render:string,trim:string,sign:string,bay:number]>={
  library:['#eac698','#a64231','CITY CENTRAL LIBRARY',.49],
  transco:['#e6e3d9','#af635f','TG TRANSCO   TG GENCO',.39],
  lic:['#f6dfb8','#12649e','LIC',.48],
  telugu:['#e9dcca','#926d52','TELUGU UNIVERSITY',.41],
  study:['#edd4be','#bd927d','TG STUDY CIRCLE',.48],
  rnra:['#e9e4d9','#8c4640','RAVI NARAYANA REDDY',.62],
  epfo:['#e9dfca','#344e80','BHAVISHYA NIDHI BHAVAN',.48],
  nursing:['#f9f6ec','#4c3971','AADYA HOSPITAL',.52],
  esra:['#c6afa2','#24654f','PRINCESS ESRA HOSPITAL',.43],
  durga:['#f6c498','#af5537','KANAKA DURGA',.4],
  minar:['#fff5e2','#936847','EK MINAR',.38],
  press:['#efdfbe','#994733','PRESS CLUB HYDERABAD',.53],
  lacones:['#e1c39d','#764431','LaCONES',.43],
  pingali:['#f7eada','#96513b','PINGALI HALL',.55],
  nirman:['#e4ceb3','#7e5442','NIRMAN BHAVAN',.41],
  church:['#b68a6c','#773e34','CENTENARY METHODIST',.63],
};

function siteGrounds(art:SiteArt,key:Key,front:Wall){
  const {yard,approach,width,fence,parking,trees,forecourt,door}=survey[key];
  const garden=key==='library'||key==='lacones'||key==='telugu'||key==='church';
  art.grade(yard as Ring,.041,garden?'#56955c':'#c9c1b0');
  const path=approach as Ring;
  art.path(path,width+.065,.059,'#d9cba9');
  art.path(path,width,.074,width>.45?'#878880':'#c4b090');
  // The market shops and the temple steps meet the pavement directly.
  for(const line of fence as Ring[]){
    const solid=key==='library'||key==='press'||key==='rnra'||key==='telugu';
    art.audit?.boundaries.push(line);
    const height=key==='minar'||key==='durga'?.09:solid?.247:.184;
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z);
      if(len<.003)continue;
      const a=art.floor(x,z),b=art.floor(u,v);
      const rail=(y:number,w:number,c:string)=>{
        art.beam([x,a+y,z],[u,b+y,v],w,c);
      };
      const wall=key==='library'?'#69b6be':key==='press'?'#cca261':stone;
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
    const [x,,z]=f.point(.64,0,-.49);
    art.cylinder(x,z,.161,1.23,top,'#958271',16,.123);
    for(const h of [.51,1.16]){
      art.cylinder(x,z,.153,.11,top+h,ivory,16,.214);
      art.cylinder(x,z,.214,.065,top+h+.11,'#e0c8a0',16);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        art.cylinder(x+.158*Math.cos(a),z+.158*Math.sin(a),.017,.122,top+h+.175,ivory,6);
      }
    }
    art.cylinder(x,z,.108,.36,top+1.24,ivory);
    art.dome(x,z,.149,.171,top+1.59,ivory);
    art.cylinder(x,z,.023,.14,top+1.75,'#bd9041',6,.004);
    const [u,,v]=f.point(.32,0,-.68);
    art.dome(u,v,.31,.245,top,ivory,false);
  }else if(key==='durga'){
    const [x,,z]=f.point(.48,0,-.31);
    const hues=['#eb9563','#ffcf79','#7bbcae','#f4b49d','#fce7ac'];
    for(let i=0;i<5;i++){
      const w=.57-i*.081,y=top+i*.113;
      art.box(x,z,w,w*.76,.108,y,hues[i],bearing);
      art.box(x,z,w+.06,w*.76+.045,.027,y+.095,ivory,bearing);
      for(const t of [-.37,0,.37]){
        const [a,,b]=f.point(.48+t*w/f.length,0,-.31+w*.38);
        art.dome(a,b,.037,.052,y+.112,hues[(i+2)%5]);
      }
    }
    art.dome(x,z,.099,.11,top+.56,'#eab754');
    const [a,,b]=f.point(.24,0,-1.46);
    art.box(a,b,.87,.72,.21,top,'#417899',bearing);
    art.box(a,b,.96,.81,.037,top+.21,'#5f9caa',bearing);
  }else if(key==='church'){
    const [x,,z]=f.point(.5,0,-.26);
    art.box(x,z,.56,.55,.59,top,'#c7936a',bearing);
    art.box(x,z,.63,.62,.062,top+.57,ivory,bearing);
    art.cylinder(x,z,.39,.371,top+.62,'#784937',4,.042);
    art.box(x,z,.031,.03,.225,top+.982,ivory,bearing);
    art.box(x,z,.16,.03,.032,top+1.109,ivory,bearing);
    const [u,,v]=f.point(.5,0,-2.49);
    art.box(u,v,2.04,3.75,.08,top,'#9f583f',bearing);
    for(const s of [-1,1]){
      const p=(w:number,h:number,d:number)=>f.point(.5+s*w/f.length,top+h,-d);
      art.surface([p(0,.46,.57),p(1.05,.08,.57),p(1.05,.08,4.35),p(0,.46,4.35)],'#a45439');
    }
  }
}

function* build(art:SiteArt,key:Key,height:number){
  const data=survey[key],outline=data.outline as Ring;
  const [paint,trim,title,bay]=elevations[key],faces=walls(art,outline);
  const front=faces[data.face],levels=data.levels,step=height/levels;
  const base=outline.map(p=>art.floor(...p)),y=Math.max(...base)+.079,low=Math.min(...base)-.05,top=y+height;
  art.prism(outline,low,y-low,stone);
  art.prism(outline,y,height,paint,key==='durga'?'#efd2a1':'#c6c2b5');
  roofEdge(art,outline,top+.024,ivory,.052);
  yield;
  for(const f of faces){
    if(f.length<.245)continue;
    const n=Math.max(1,Math.round(f.length/bay));
    const arch=key==='church'||key==='minar';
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
  f.panel(t-sw,t+sw,y+.006,y+.312,glass,'glass',.054);
  for(const s of [-1,0,1])f.ledge(t+sw*(s-.03),t+sw*(s+.03),y,y+.312,.061,ivory);
  if(canopy>.08){
    f.ledge(t-sw,t+sw,y+.31,y+.355,canopy,trim);
    f.panel(t-sw*.87,t+sw*.87,y+.323,y+.332,'#ffe2ab','lamp',canopy+.003);
  }
  if(key==='minar'){
    ['ANWAR & CO','A.H. TRADERS','A.H. & CO'].forEach((label,i)=>{
      const a=.01+i*.329;
      f.ledge(a,a+.32,y+.25,y+.39,.047,i===0?'#65332b':'#203657');
      facadeMark(f,label,a+.16,y+.321,.598,.084,.054,ivory);
    });
  }else if(key!=='durga'){
    const roof=key==='transco';
    const logo=key==='esra'||key==='nursing'||key==='lic';
    const wide=key==='lic'?1.03:key==='esra'?3.83:key==='transco'?3.47:2.64;
    const w=Math.min(f.length*.93,wide),h=Math.min(.38,logo?w*(key==='lic'?.48:key==='nursing'?.38:.18):.22);
    const centre=roof?top+.184:logo&&key!=='lic'?y+.58:top-.113;
    if(roof)for(let j=0;j<5;j++){
      const [x,,z]=f.point(.5+(j-2)*w*.22/f.length,0,-.072);
      art.box(x,z,.023,.023,.32,top,iron);
    }
    f.ledge(.5-w*.5/f.length,.5+w*.5/f.length,centre-h*.5,centre+h*.5,.074,logo||roof?ivory:trim);
    facadeMark(f,title,.5,centre,w*.938,h*.82,.083,roof?'#b53636':logo?iron:ivory,true);
  }
  specialRoof(art,key,f,top);
  yield;
  siteGrounds(art,key,f);
}

export const centralDistrictBuilders=Object.fromEntries(centralDistrictSites.map(site=>{
  const key=site.key.slice('central-district:'.length) as Key;
  return [site.key,(art:SiteArt)=>build(art,key,site.footprintHeights![0])];
})) as Record<CentralDistrictKey,(art:SiteArt)=>Generator<void>>;
