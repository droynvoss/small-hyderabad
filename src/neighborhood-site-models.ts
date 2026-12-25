import { compoundGrounds } from './compound-grounds';
import { yard } from './heritage-district-kit';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { exterior, frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { SiteSurvey } from './heritage-site-models';
import type { MapPoint } from './transit-data';
import { kbrEastGateFence, kbrNorthGateFence, kbrWestParkingFence } from './kbr-visitor-layout';
import { inKbrPilot } from './kbr-pilot-area';
import { buildFrontage } from './landmark-boundaries';
import { moulaCourts,qadam } from './moula-hill-precincts';
import { moulaTerrain } from './hill-and-lake-details';
import { falaknumaApproach } from './palace-approach-models';
import { estate, palaceArrival, palacePalmCourt, palaceServiceGrounds, palaceTerraces } from './falaknuma-estate';

const lime='#e4dac0', white='#f0e6cd', mortar='#b9ac91', shadow='#746d5d';

function stair(art:SiteArt,path:Ring,width:number,landing?:number) {
  const heights=path.map(p=>art.floor(...p));
  if(landing!=null)heights[heights.length-1]=landing-.04;
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i];
    const length=Math.hypot(c-a,d-b),n=Math.ceil(length/.17);
    if(!n)continue;
    const angle=-Math.atan2(d-b,c-a)+Math.PI/2;
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t,ground=art.floor(x,z);
      const deck=Math.max(ground+.035,heights[i-1]+(heights[i]-heights[i-1])*t+.04);
      art.box(x,z,width,length/n+.023,deck-ground+.07,ground-.07,k%6===0?'#c5b99e':'#b7ad96',angle);
      if(k%6===0){
        for(const side of [-1,1]){
          const vx=x+Math.cos(angle)*width*.48*side,vz=z-Math.sin(angle)*width*.48*side;
          art.box(vx,vz,.058,.062,.29,deck,'#a9aa9b',angle);
        }
      }
    }
    for(const side of [-1,1]){
      const wr=width*.48*side,dx=Math.cos(angle)*wr,dz=-Math.sin(angle)*wr;
      art.beam([a+dx,heights[i-1]+.31,b+dz],[c+dx,heights[i]+.31,d+dz],.038,'#a0a391');
    }
  }
}

function pointedGate(art:SiteArt,x:number,z:number,angle:number,w:number,y:number,h:number,trim=white) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u:number,v:number):MapPoint=>[x+u*c+v*s,z-u*s+v*c];
  for(const side of [-1,1]){
    const [px,pz]=at(side*w*.47,0);
    art.box(px,pz,w*.16,.24,h*.86,y,trim,angle);
    art.box(px,pz,w*.185,.265,.072,y+h*.73,mortar,angle);
    art.dome(px,pz,w*.105,h*.19,y+h*.82,trim);
  }
  const nodes:Point3[]=[];
  for(let k=0;k<=12;k++){
    const u=k/6-1,[px,pz]=at(w*.40*u,.006);
    nodes.push([px,y+h*(.56+.26*(1-u*u)-.08*Math.abs(u)),pz]);
  }
  for(let i=1;i<nodes.length;i++)art.beam(nodes[i-1],nodes[i],w*.088,trim,.23);
  art.box(x,z,w,.23,.084,y+h*.89,trim,angle);
}

function summitArch(art:SiteArt,x:number,z:number,y:number,width:number,angle:number) {
  const stone='#d8cdb2', plaster='#e9dfc4', gold='#b7a173';
  const height=width*.70, cap=y+height;
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u:number,h:number,v=.11):Point3=>[x+u*c+v*s,h,z-u*s+v*c];
  const nodes:Point3[]=Array.from({length:17},(_,i)=>{
    const u=i/8-1;
    return at(width*u*.29,y+height*(.45+.34*(1-u*u)-.075*Math.abs(u)));
  });
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i];
    art.surface([a,b,[b[0],cap,b[2]],[a[0],cap,a[2]]],i%3===0?plaster:stone);
    art.beam(a,b,.043,gold);
  }
  for(const side of [-1,1]){
    const [a,,b]=at(width*.397*side,y,.02);
    art.box(a,b,width*.205,.28,height, y,plaster,angle);
    for(const [j,w] of [[-.025,.25],[.84,.232]]){
      art.box(a,b,width*w,.32,.062,y+height*j,stone,angle);
    }
    const [nx,,nz]=at(width*.401*side,y,.177);
    art.arch(nx,nz,y+.085,width*.135,height*.42,angle,'#ab9d7e',true);
    art.arch(nx+.010*s,nz+.010*c,y+.096,width*.099,height*.373,angle,'#c8ba9a',true);
    const [fx,,fz]=at(width*.468*side,y,0);
    art.cylinder(fx,fz,.065,.24,cap-.02,stone,8);
    art.dome(fx,fz,.072,.09,cap+.19,plaster);
  }
  art.box(x,z,width*1.035,.29,.078,cap,plaster,angle);
  art.box(x,z,width*.94,.24,.051,cap+.076,stone,angle);
}

function *moula(art:SiteArt,geo:SiteSurvey) {
  const ring=geo.shapes![0], f=frame(ring);
  const y=Math.max(art.floor(f.x,f.z),...ring.map(p=>art.floor(...p)))+.06;
  const bottom=Math.min(...ring.map(p=>art.floor(...p)))-.1;
  const green='#6f927b';
  art.prism(ring,bottom,y-bottom+.20,'#a09d8a','#c3baa3');
  art.prism(ring,y+.17,1.23,'#e0d9c1','#b0b3a0');
  const outline=exterior(ring);
  for(let i=0;i<outline.length;i++){
    const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length];
    const length=Math.hypot(c-a,d-b),heading=-Math.atan2(d-b,c-a);
    if(length<.44)continue;
    art.box((a+c)/2,(b+d)/2,length,.090,.070,y+1.39,white,heading);
    for(let k=1;k<Math.ceil(length/.18);k++){
      const f=k/Math.ceil(length/.18), x=a+(c-a)*f,z=b+(d-b)*f;
      art.box(x,z,.066,.083,.10,y+1.454,k%3===0?'#d5c9aa':'#e3d8bb',heading);
    }
  }
  // Follow each straight wall, including the two setbacks on the north face.
  for(const [i,[x,z]] of outline.entries()){
    const [ex,ez]=outline[(i+1)%outline.length],len=Math.hypot(ex-x,ez-z);
    if(len<.74)continue;
    const face=yard(art,x,z,Math.atan2(ez-z,ex-x));
    const bays=Math.max(1,Math.floor(len/.72));
    for(let b=0;b<bays;b++){
      const u=len*(b+.5)/bays,w=Math.min(.6,len/bays*.78);
      art.arch(...face.at(u,.012),y+.2,w,.91,face.angle,white);
      art.arch(...face.at(u,.027),y+.23,w*.8,.82,face.angle,'#44655a',true,'glass');
      for(let k=-2;k<=2;k++)face.box(u+w*.126*k,.043,.021,.022,.69-.071*Math.abs(k),y+.24,green);
      face.box(u,.045,w*.78,.028,.029,y+.6,green);
    }
    face.box(len/2,.012,len,.105,.076,y+1.31,white);
    face.box(len/2,.012,len,.117,.036,y+1.38,green);
    if(len>=1.7){
      art.cylinder(x,z,.119,.34,y+1.39,white,8,.103);
      art.dome(x,z,.109,.165,y+1.72,green);
    }
    yield;
  }
  // Roof bays over the west wing and a raised court around the small dome.
  for(let i=0;i<3;i++){
    const x=972.29+i*.573;
    art.box(x,-708.06,.548,1.44,.093,y+1.404,'#d4c9af');
    for(const side of [-1,1])art.box(x+side*.242,-708.06,.035,1.43,.046,y+1.497,white);
  }
  for(const side of [-1,1]){
    art.box(973.33+side*.565,-709.39,.044,1.106,.119,y+1.4,white);
    art.box(973.33,-709.39+side*.534,1.12,.044,.119,y+1.4,white);
  }
  art.box(974.26,-707.56,1.21,.88,.079,y+1.409,white);
  art.box(975.39,-707.56,.93,.88,.079,y+1.405,'#94a497');
  for(let i=0;i<5;i++)art.box(974.98+i*.202,-707.56,.029,.85,.025,y+1.484,green);
  const [dx,dz]=f.at(-f.w*.18,-f.d*.10);
  art.cylinder(dx,dz,.33,.15,y+1.37,white,16);
  art.dome(dx,dz,.31,.28,y+1.48,'#d2d0b8');
  art.cylinder(dx,dz,.019,.141,y+1.759,'#cca14c',7);
  art.glowAt([974.15,y+1.22,-706.46],3.82,4.25);
  const court:Ring=[[971.84,-706.96],[976.47,-706.99],[976.36,-706.16],[975.68,-705.94],[972.12,-705.91]];
  const courtBase=Math.min(...court.map(p=>art.floor(...p)))-.12;
  art.prism(court,courtBase,y+.18-courtBase,'#aba998','#c4c0ab');
  pointedGate(art,974.15,-706.7,0,1.52,y+.18,1.12);
  for(const [a,b] of [[972.15,973.01],[974.12,975.65]]){
    for(let i=0;i<=6;i++)art.box(a+(b-a)*i/6,-705.94,.038,.044,.25,y+.18,green);
    art.box((a+b)/2,-705.94,b-a,.045,.039,y+.41,green);
  }
  // Offset the foot shelter from the stair. Step the long arcade with the rock.
  const shelter:Ring=[[974.96,-700.42],[975.96,-700.42],[975.96,-699.75],[974.96,-699.75]];
  for(const shape of [geo.shapes![1],geo.shapes![3],shelter]){
    const wing=frame(shape),n=Math.ceil(wing.w/1.33);
    for(let k=0;k<n;k++){
      const w=wing.w/n,at=yard(art,...wing.at((k+.5)*w-wing.w/2,0),-wing.angle);
      const levels=at.rectangle(0,0,w,wing.d).map(p=>art.floor(...p));
      const bottom=Math.min(...levels)-.06,deck=Math.max(...levels)+.05;
      at.box(0,0,w,wing.d,deck-bottom,bottom,'#ae9e85');
      at.box(0,0,w,wing.d+.09,.079,deck+.51,white);
      for(const side of [-1,1]){
        for(const u of [-.45,0,.45])at.box(u*w,side*wing.d*.41,.059,.062,.51,deck,lime);
        at.box(0,side*wing.d*.41,w,.068,.072,deck+.45,'#c5b497');
      }
    }
    yield;
  }
  const annexes:Ring[]=[];
  // Mosque at the upper flight and smaller wayside prayer halls.
  for(const [x,z,w,d,angle] of [[972.6,-703.02,1.46,1,-.045],[982.42,-685.31,1.42,.65,.02],[976.74,-700.24,1.05,.72,-.08]]){
    const q=yard(art,x,z,angle),base=q.rectangle(0,0,w,d);
    annexes.push(base);
    const levels=base.map(p=>art.floor(...p)),low=Math.min(...levels)-.07,floor=Math.max(...levels)+.064;
    q.box(0,0,w,d,floor-low,low,mortar);
    q.box(0,-.061,w-.06,d-.122,.603,floor,lime);
    q.box(0,0,w+.05,d+.04,.072,floor+.593,white);
    for(const u of [-.315,0,.315]){
      art.arch(...q.at(w*u,d/2-.105),floor+.02,w*.24,.49,q.angle,'#47685d');
      q.box(u*w,d/2-.09,w*.205,.023,.032,floor+.27,green);
    }
    for(const side of [-1,1]){
      const pos=q.at(w*.45*side,d*.43);
      art.cylinder(...pos,.073,.853,floor,white,8,.064);
      art.cylinder(...pos,.086,.046,floor+.72,green,8);
      art.dome(...pos,.078,.126,floor+.85,green);
    }
    art.cylinder(x,z,.204,.083,floor+.665,white,16);
    art.dome(x,z,.205,.197,floor+.747,green);
    art.cylinder(x,z,.019,.114,floor+.93,'#c1974a',6);
    yield;
  }
  // Small stepped graves along the granite shelf west of the mosque.
  for(let row=0;row<2;row++)for(let j=0;j<4;j++){
    const q=yard(art,971.025+j*.422,-704.22-row*.71,.075);
    const slab=q.rectangle(0,0,.327,.54),levels=slab.map(p=>art.floor(...p));
    annexes.push(slab);
    const top=Math.max(...levels)+.049,low=Math.min(...levels)-.04;
    q.box(0,0,.327,.54,top-low,low,mortar);
    q.box(0,0,.26,.45,.064,top,lime);
    q.box(0,0,.17,.37,.061,top+.064,white);
    q.box(0,-.19,.176,.046,.181,top+.064,lime);
  }
  art.path([[970.61,-705.55],[970.67,-703.87],[971.37,-703.6],[971.51,-702.17],[973.59,-701.77]],.246,.108,'#bdaa8e');
  for(const [x,z] of [[971.11,-703.1],[971.53,-701.53],[976.41,-698.06],[978.4,-696.45]])
    art.tree(x,z,1.02,'#637745');
  yield;
  const path=geo.paths![0];
  art.path(path,.56,.159,'#b2aa95');
  yield;
  for(const [x,z,a] of [[979.44,-691.63,.033],[978.01,-697.34,1.47]]){
    summitArch(art,x,z,art.floor(x,z)+.075,1.13,a);
  }
  for(const [x,z] of [[979.96,-690.91],[978.99,-693.54],[980.31,-695.36],[978.89,-697.68],[976.16,-696.65],[974.95,-698.53]]){
    const h=art.floor(x,z);
    art.cylinder(x,z,.023,.65,h,mortar,7);
    art.lamp(x,z,h+.65);
  }
  for(const flight of geo.stairs!){
    const section:Ring=[...flight.slice(0,-1),[973.55,-705.96]];
    stair(art,section,.62,y+.18);
    for(const [i,[x,z]] of section.slice(1,-1).entries()){
      if(i===2)summitArch(art,x,z,art.floor(x,z)+.04,1.24,-.17);
      else pointedGate(art,x,z,-.17,.83,art.floor(x,z),.84,'#d5c4a3');
      const base=art.floor(x+.66,z);
      art.cylinder(x+.66,z,.019,.60,base,mortar,7);
      art.lamp(x+.66,z,base+.60);
    }
    for(const side of [-1,1])for(let i=1;i<section.length;i++){
      const [ax,az]=section[i-1],[bx,bz]=section[i], steps=Math.ceil(Math.hypot(bx-ax,bz-az)/.20);
      for(let j=0;j<steps;j++){
        const t=(j+.5)/steps,x=ax+(bx-ax)*t+side*.48,z=az+(bz-az)*t;
        const g=art.floor(x,z);
        art.box(x,z,.17,.221,.18,g-.04,((j+i)%4===0?'#aaa393':'#bbb09a'),.09);
      }
    }
    yield;
  }
  const [gx,gz]=middle(geo.features![0].p);
  summitArch(art,gx,gz,art.floor(gx,gz),1.25,.80);
  yield* moulaCourts(art);
  yield* moulaTerrain(art,[path,...geo.stairs!],[...geo.shapes!,court,shelter,...annexes]);
}

function *falak(art:SiteArt,geo:SiteSurvey) {
  const rings=geo.shapes!,fullPlan=rings[0],holes=[...geo.holes!,estate.serviceCourt,estate.poolCourt];
  const plan=estate.core;
  const y=Math.max(...fullPlan.map(p=>art.floor(...p)))+.14;
  const low=Math.min(...fullPlan.map(p=>art.floor(...p)));
  art.prism(plan,low-.09,y-low+.18,'#b0ada0','#d0c9bb',holes);
  art.prism(plan,y+.11,1.62,'#d8d4c8','#b0aea1',holes);
  for(const [k,outline] of [plan,...holes].entries()){
    const ring=exterior(outline);
    const net=ring.reduce((s,[x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];return s+x*b-z*a;},0);
    const sign=Math.sign(net)*(k===0?1:-1);
    for(let i=0;i<ring.length;i++){
      const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
      const len=Math.hypot(c-a,d-b);
      if(len<.46||(k===0&&Math.max(b,d)<816.78))continue;
      const angle=-Math.atan2(d-b,c-a),nx=sign*(d-b)/len,nz=sign*(a-c)/len;
      art.box((a+c)/2+nx*.046,(b+d)/2+nz*.046,len,.13,.075,y+1.65,white,angle);
      const count=Math.max(1,Math.round(len/.54));
      for(let m=0;m<count;m++){
        const t=(m+.5)/count,x=a+(c-a)*t,z=b+(d-b)*t;
        for(const [row,[floor,h]] of [[.25,.51],[.98,.43]].entries()){
          const lit=(i+m*3+row*5+k)%8<3;
          art.arch(x+nx*.022,z+nz*.022,y+floor,.34,h,angle,white,false);
          art.arch(x+nx*.042,z+nz*.042,y+floor+.016,.237,h*.86,angle,lit?'#b19b77':'#777e73',false,lit?'lamp':'glass');
          art.box(x+nx*.053,z+nz*.053,.299,.092,.036,y+floor-.020,lime,angle);
          if(row===1&&len>1.5&&m%3===2){
            art.box(x+nx*.084,z+nz*.084,.34,.18,.043,y+floor-.069,'#c9bea6',angle);
            art.box(x+nx*.148,z+nz*.148,.31,.030,.093,y+floor-.027,'#a49a82',angle);
          }
        }
      }
      if(i%3===0)yield;
    }
  }
  const nx=26.9,nz=815.75;
  yield* palaceArrival(art,nx,nz,y);
  yield* falaknumaApproach(art,geo.grounds![2]);
  yield* palacePalmCourt(art,holes[0]);
  for(const [x,z,w,d,h] of [[25.53,817.30,1.02,1.08,.24],[28.82,817.09,.73,1.07,.26],
    [26.9,818.02,3.35,1.80,.28],[24.33,823.42,.52,4.78,.20],[17.63,827.33,1.28,3.03,.19],
    [28.92,829.80,.48,3.55,.21],[26.58,833.16,2.20,1.35,.23]]){
    art.box(x,z,w,d,h,y+1.73,'#a9aa9e');
    art.box(x,z,w*1.02,d*1.02,.051,y+1.73+h,'#c8c6b7');
  }
  yield;

  const cx=26.58;
  // The south terrace retains the open ironwork and glazed roof of Gol Bungalow.
  const z=834.50, deck=y+.83, cap=y+1.76;
  const iron='#727b78';
  art.box(cx,z,1.12,.92,deck-low+.11,low-.09,'#b9b4a5');
  art.box(cx,z,1.18,.92,.112,deck,'#d7cbb4');
  art.box(cx,z,1.18,.94,.060,cap,iron);
  art.box(cx,z,1.115,.89,.027,cap+.052,'#7e999e',0,'glass');
  art.box(cx,z,.42,.28,.031,cap+.065,'#bca57b',0,'glass');
  for(const side of [-1,1]){
    for(const x of [cx-.51,cx-.17,cx+.17,cx+.51]){
      const q=z+side*.391;
      art.cylinder(x,q,.024,cap-deck-.11,deck+.112,iron,8,.017);
      art.box(x,q,.057,.057,.039,deck+.099,white);
    }
    const x=cx+side*.532;
    art.beam([x,deck+.31,z-.40],[x,deck+.31,z+.43],.024,iron);
    for(let i=0;i<7;i++)
      art.beam([x,deck+.113,z-.35+i*.126],[x,deck+.31,z-.39+i*.126],.016,iron);
  }
  art.beam([cx-.543,deck+.31,z+.433],[cx+.54,deck+.31,z+.433],.024,iron);
  for(let i=0;i<10;i++){
    const x=cx-.504+i*.11;
    art.beam([x,deck+.118,z+.433],[x+.042,deck+.31,z+.433],.016,iron);
  }
  for(let i=0;i<8;i++)art.beam([cx-.55,cap+.077,z-.414+i*.118],[cx+.55,cap+.077,z-.414+i*.118],.020,iron);
  art.box(cx,z,.22,.15,.029,cap-.05,'#cbaf78',0,'lamp');
  art.glow(cx,z,cap-.22,2.6,8.8);
  yield;
  for(const [i,ring] of rings.slice(1).entries()){
    const f=frame(ring),g=art.floor(f.x,f.z);
    art.prism(ring,g-.16,.83,lime,'#a89e8d');
    art.box(f.x,f.z,f.w*.95,f.d*.83,.17,g+.62,'#bdb09a',f.angle);
    for(let k=0;k<9;k++){
      const [x,z]=f.at((k/8-.5)*f.w*.87,f.d*.51);
      art.arch(x,z,g-.02,.32,.52,f.angle,white,false);
      art.arch(x,z+.012,g+.015,.236,.445,f.angle,shadow,false);
    }
    if(i===0)art.dome(f.x,f.z,.32,.28,g+.78,'#baa994',false);
    for(const off of [-.28,0,.28]){
      const [x,z]=f.at(off*f.w,f.d*.56);
      art.glow(x,z,g+.48,2.8,7.9);
    }
    yield;
  }
  const [formalLawn,lowerGarden]=geo.grounds!;
  yield* palaceTerraces(art,formalLawn,lowerGarden);
  yield* palaceServiceGrounds(art);

}

function *vihara(art:SiteArt,geo:SiteSurvey) {
  yield* compoundGrounds(art,'mahabodhi-buddha-vihara');
  const ring=geo.shapes![0],f=frame(ring), y=Math.max(...ring.map(p=>art.floor(...p)))+.04;
  const low=Math.min(...ring.map(p=>art.floor(...p)))-.16;
  const cream='#cdb394', border='#dbc09c', window='#667d78';
  const court:Ring=[f.at(-f.w*.66,-f.d*.64),f.at(f.w*.52,-f.d*.71),f.at(f.w*.83,f.d*.13),
    f.at(f.w*.63,f.d*.64),f.at(-f.w*.76,f.d*.52),f.at(-f.w*.86,-f.d*.20)];
  art.grade(court,.09,'#bfb397');
  art.prism(ring,low,y-low+.14,'#b9a085','#c7b297');
  art.prism(ring,y+.13,1.03,cream,border);
  const end=f.d*.5;
  const roof=(u:number,v:number,h:number):Point3=>{const [x,z]=f.at(u,v);return[x,y+h,z];};
  for(let i=0;i<14;i++){
    const a=Math.PI*i/14,b=Math.PI*(i+1)/14;
    const u=f.w*.48*Math.cos(a),v=f.w*.48*Math.cos(b);
    const h=1.07+.90*Math.sin(a),j=1.07+.90*Math.sin(b);
    art.surface([roof(u,-end,h),roof(v,-end,j),roof(v,end,j),roof(u,end,h)],['#96775e','#a18068','#a6886d'][i%3]);
    for(const sign of [-1,1]){
      const e=end*sign;
      art.surface([roof(0,e,1.06),roof(u,e,h),roof(v,e,j)],cream);
      art.beam(roof(u,e,h),roof(v,e,j),.055,border);
    }
  }
  const [x,z]=f.at(0,end+.011);
  art.arch(x,z,y+.16,f.w*.66,1.66,f.angle,border,false);
  const [gx,gz]=f.at(0,end+.026);
  art.arch(gx,gz,y+.22,f.w*.46,1.46,f.angle,window,false,'glass');
  for(const u of [-.13,.13]){
    const [a,b]=f.at(u*f.w,end+.041);
    art.box(a,b,.034,.046,.656,y+.245,'#a99578',f.angle);
  }
  for(const sign of [-1,1])for(let i=0;i<6;i++){
    const [a,b]=f.at(sign*f.w*.503,(i/5-.5)*f.d*.72);
    art.arch(a,b,y+.30,.222,.62,f.angle+sign*Math.PI/2,window,false,'glass');
  }
  yield;
  const sx=598.28,sz=-479.60;
  const stupaY=art.floor(sx,sz)+.095,stone='#e6dcc5',carving='#b6a68e';
  art.grade(oval(sx,sz,1.22,1.21,24),.086,'#c2ae8c');
  art.profile(sx,sz,stupaY,[[0,0],[1.10,0],[1.10,.10],[.98,.10],[.98,.18],[.86,.18],[.86,.29],[.80,.29],[.80,.61],[.85,.61],[.85,.65],[.72,.65]],stone,28);
  art.dome(sx,sz,.73,.75,stupaY+.64,'#f5edd8',false);
  art.box(sx,sz,.37,.37,.12,stupaY+1.35,stone,f.angle);
  for(let i=0;i<3;i++)art.cylinder(sx,sz,.25-.06*i,.06,stupaY+1.51+i*.093,carving,16);
  art.cylinder(sx,sz,.032,.44,stupaY+1.41,carving,10,.026);
  for(let i=0;i<28;i++){
    const a=i/28*Math.PI*2,x=sx+.87*Math.cos(a),z=sz+.87*Math.sin(a);
    art.box(x,z,.045,.046,.217,stupaY+.40,i%2===0?'#ae9578':'#b29b7d',-a);
  }
  const px=604.29,pz=-483.33;
  const treeY=art.floor(px,pz);
  for(let i=0;i<3;i++)art.cylinder(px,pz,.88-i*.118,.08,treeY+i*.08,'#bda486',20);
  art.tree(px,pz,1.54,'#397447',false,'canopy');
  // Project the entry and gallery clear of the vault's spring line.
  art.box(...f.at(0,end+.06),.58,.09,.68,y+.154,'#654839',f.angle);
  art.box(...f.at(0,end+.23),1.90,.45,.064,y+.91,'#ecce9e',f.angle);
  for(const u of [-.78,-.53,.53,.78]){
    const [a,b]=f.at(u,end+.38);
    art.cylinder(a,b,.056,.79,y+.124,'#dfc29d',10);
    art.box(a,b,.149,.149,.078,y+.836,border,f.angle);
  }
  const stairs:Ring=[f.at(0,end+1.025),f.at(0,end+.04)];
  stair(art,stairs,.94,y+.168);
  const [lx,lz]=stairs[0], ly=art.floor(lx,lz);
  for(const u of [-.59,.59]){
    const [ax,az]=f.at(u,end+1.025);
    art.box(ax,az,.12,.15,1.16,ly,cream,f.angle);
    art.lamp(ax,az,ly+1.16);
  }
  for(let i=0;i<3;i++){
    art.box(lx,lz,1.47-.08*i,.16,.074,ly+.85+i*.163,border,f.angle);
  }
  // Raised circumambulation walk and carved rail around the lower stupa.
  const circle=oval(sx,sz,1.13,1.13,32);
  art.path([...circle,circle[0]],.19,.108,'#d9c5a6');
  for(let i=0;i<26;i++){
    const t=i*Math.PI/13;
    if(Math.cos(t)>.94)continue;
    const a=sx+1.26*Math.cos(t),b=sz+1.26*Math.sin(t),h=art.floor(a,b);
    art.box(a,b,.078,.083,.35,h+.07,stone,-t);
    art.box(a,b,.093,.313,.052,h+.401,stone,-t);
    for(const k of [.158,.281])art.box(a,b,.042,.305,.041,h+k,stone,-t);
  }
  // The torana faces down the path to the prayer hall. Its three
  // stone crossbars sit on pairs of short carved supports.
  const tx=sx+1.28;
  for(let i=0;i<5;i++)art.box(tx+.39-i*.094,sz,.097,.535,.046+i*.036,stupaY,stone);
  for(const sign of [-1,1]){
    const z=sz+sign*.342;
    art.box(tx,z,.135,.129,.89,stupaY,stone);
    for(const h of [.11,.67,.79])art.box(tx,z,.168,.16,.061,stupaY+h,carving);
    for(let i=0;i<4;i++)art.cylinder(tx+.078,z,.034,.019,stupaY+.226+i*.114,carving,8);
    const x=tx+.47;
    art.cylinder(x,z,.089,.134,stupaY,'#984e38',9,.069);
    art.ellipsoid(x,z,stupaY+.157,.093,.093,.093,'#457044');
  }
  for(let i=0;i<3;i++){
    const base=stupaY+.865+i*.212;
    art.box(tx,sz,.152,1.32,.12,base,stone);
    for(let j=-4;j<=4;j++)art.box(tx+.079,sz+j*.136,.013,.068,.058,base+.031,carving);
    if(i<2)for(const j of [-2,-1,0,1,2])art.box(tx,sz+j*.19,.109,.081,.096,base+.12,stone);
  }
  for(const [a,b] of [[597.39,-482.55],[598.14,-483.08],[600.22,-484.41],[601.34,-485.01]]){
    const h=art.floor(a,b);
    art.cylinder(a,b,.14,.07,h+.045,border,10);
    art.cylinder(a,b,.046,.43,h+.11,cream,8);
    art.lamp(a,b,h+.56);
  }
}

function distance2(x:number,z:number,path:Ring) {
  let best=Infinity;
  for(let i=1;i<path.length;i++){
    const [ax,az]=path[i-1],[bx,bz]=path[i], a=bx-ax,b=bz-az;
    const t=Math.max(0,Math.min(1,((x-ax)*a+(z-az)*b)/Math.max(.001,a*a+b*b)));
    best=Math.min(best,(x-ax-t*a)**2+(z-az-t*b)**2);
  }
  return best;
}

function parkPeafowl(art:SiteArt,x:number,z:number,angle:number,male:boolean,height=0) {
  const q=yard(art,x,z,angle),y=q.grade(0,0)+height;
  const neck=male?'#236789':'#52674c';
  const back=male?'#687e4e':'#85765d';
  art.ellipsoid(x,z,y+.065,.064,.036,.036,back,q.angle);
  art.taperedRod(q.point(-.035,0,y+.073),q.point(-.062,0,y+.133),.023,.013,neck,8);
  art.ellipsoid(...q.at(-.069,0),y+.139,.023,.015,.015,neck,q.angle);
  art.ellipsoid(...q.at(-.089,0),y+.138,.010,.006,.006,'#ab9a77',q.angle);
  for(const side of [-1,1]){
    art.beam(q.point(.014,side*.017,y+.058),q.point(.019,side*.017,y+.006),.006,'#877456');
    art.ellipsoid(...q.at(-.071,side*.010),y+.143,.009,.004,.005,'#dfd7bf',q.angle);
  }
  for(let i=0;i<3;i++)art.beam(q.point(-.072,0,y+.144),q.point(-.063,(i-1)*.008,y+.166),.003,neck);
  for(let i=0;i<5;i++){
    const v=(i-2)*.012,length=(male?.220:.131)-Math.abs(i-2)*.016;
    art.beam(q.point(.030,v*.33,y+.081),q.point(length,v,y+.043),.014,back);
    if(male)art.ellipsoid(...q.at(length-.022,v),y+.053,.016,.004,.006,i%2?'#31868a':'#b69962',q.angle);
  }
}

function *kbr(art:SiteArt,geo:SiteSurvey) {
  const forest=geo.grounds![0], random=seededRandom(19641024), waters=geo.water!;
  const canopy=['#667f59','#71885d','#789064','#698660','#82956d','#8a9d73'];
  for(const [i,path] of geo.paths!.entries()){
    art.path(path,i<2?.58:.31,.165,i<2?'#adab8e':'#b7ab8d');
    if(i<2)art.path(path,.31,.182,'#c2b596');
    if(i<4){
      for(let n=3;n<path.length-1;n+=i<2?9:6){
        const [x,z]=path[n],a=path[n-1],b=path[n+1];
        const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
        if(len<.3||!pointInPolygon(x,z,forest))continue;
        const bx=x-dz/len*.68,bz=z+dx/len*.68,y=art.floor(bx,bz);
        const angle=-Math.atan2(dz,dx);
        art.box(bx,bz,.38,.115,.051,y+.16,'#938369',angle);
        art.box(bx,bz,.38,.044,.115,y+.195,'#a39376',angle);
        art.cylinder(bx,bz,.045,.17,y,'#77756c',6);
      }
    }
    yield;
  }
  for(const [x,z,angle,male] of [
    [-411.6,-192.1,.83,true],[-413.4,-189.8,-.30,false],[-421.5,-185.9,1.25,true],
    [-422.4,-183.8,-1.50,false],[-440.4,-173.0,2.44,true],[-442.1,-171.4,1.48,false],
  ] as const){
    if(pointInPolygon(x,z,forest)&&waters.every(water=>!pointInPolygon(x,z,water))&&
      geo.paths!.every(path=>distance2(x,z,path)>.22)){
      parkPeafowl(art,x,z,angle,male);
    }
  }
  const palace=geo.shapes![0],f=frame(palace), y=art.floor(f.x,f.z);
  art.prism(palace,y-.09,1.25,'#d2c6a9','#bab29a');
  for(const side of [-1,1]){
    const [a,b]=f.at(0,side*f.d*.42);
    art.box(a,b,f.w*.82,.18,.13,y+1.1,lime,f.angle);
    const [x,z]=f.at(f.w*.29*side,0);
    art.box(x,z,f.w*.29,f.d*.50,.16,y+1.14,'#b8b09b',f.angle);
    for(let i=0;i<7;i++){
      const [wx,wz]=f.at(f.w*(i/6-.5)*.72,f.d*.46*side);
      art.arch(wx,wz,y+.18,.24,.52,f.angle,shadow,false);
    }
  }
  const grounds=exterior(forest);
  const east=grounds.findIndex(([x,z])=>x>-384&&x<-383&&z>-174&&z<-173);
  const north=grounds.findIndex(([x,z])=>x>-499&&x<-498&&z>-234&&z<-232);
  const gateNine=grounds.findIndex(([x,z])=>x>-381&&x<-380&&z>-152&&z<-151);
  const lotEight=grounds.findIndex(([x,z])=>x>-503&&x<-502&&z>-134&&z<-133);
  const finish={masonry:'#948572',cap:'#c1ae90',iron:'#444f44',base:.115,rail:.236,pitch:1.16,picketSpacing:.072};
  if(east>=0&&gateNine>east&&lotEight>gateNine&&north>=0){
    const outer:Ring[]=[
      kbrEastGateFence[0],
      [...kbrEastGateFence[1],...grounds.slice(east+1,gateNine+1),[-380.78,-150.34]],
      [[-380.77,-149.47],...grounds.slice(gateNine+1,lotEight+1),[-506.22,-134.43]],
    ];
    let start=lotEight+1;
    let run:Ring=[[-506.95,-134.55]];
    for(const {a,b,runs} of kbrWestParkingFence){
      const from=grounds.findIndex(([x,z])=>x===a[0]&&z===a[1]);
      const to=grounds.findIndex(([x,z])=>x===b[0]&&z===b[1]);
      if(from<start||to<=from)continue;
      run.push(...grounds.slice(start,from+1),...runs[0]);
      outer.push(run,...runs.slice(1,-1));
      run=[...runs[runs.length-1]];
      start=to;
    }
    run.push(...grounds.slice(start),...grounds.slice(0,north+1));
    outer.push(run);
    yield* buildFrontage(art,[...outer,...kbrNorthGateFence],finish);
  }
  for(const pond of waters){
    if(!pointInPolygon(...middle(pond),forest))continue;
    art.water(pond,.115,'#889f90');
    art.path([...exterior(pond),pond[0]],.13,.148,'#a7a88f');
    yield;
  }
  let planted=0;
  for(let i=0;i<2380&&planted<500;i++){
    const x=-575+random()*180,z=-238+random()*148;
    const cover=Math.sin(x*.13-z*.035)+Math.cos(z*.17+x*.16);
    if(cover<-.54||!pointInPolygon(x,z,forest)||waters.some(w=>pointInPolygon(x,z,w)))continue;
    if((x-f.x)**2+(z-f.z)**2<42||geo.paths!.some(p=>distance2(x,z,p)<.65))continue;
    if(planted%13===0){
      const r=.47+random()*1.21;
      art.rock(x,z,r,r*.38,art.floor(x,z)-.09,'#aaa18e',x);
    }
    const h=.91+random()*1.06;
    if(!inKbrPilot(x,z))art.tree(x,z,h,canopy[planted%canopy.length],planted%31===0);
    if(++planted%10===0)yield;
  }
  // The east edge lies beyond the original canopy survey. Keep the jogging path and Gate 9 apron open.
  const edgeShade=seededRandom(19641025);
  let eastTrees=0;
  for(let i=0;i<240&&eastTrees<76;i++){
    const x=-397+edgeShade()*17.3,z=-182+edgeShade()*47;
    const height=.58+edgeShade()*.98;
    if(!pointInPolygon(x,z,forest)||geo.paths!.some(path=>distance2(x,z,path)<1.02))continue;
    if(x>-382.15&&z>-154.52&&z<-148.55)continue;
    art.tree(x,z,height,canopy[eastTrees%canopy.length],eastTrees%27===0);
    if(++eastTrees%12===0)yield;
  }

}

function *avenue(art:SiteArt,geo:SiteSurvey) {
  const palette=['#c9c0a9','#b8b6a7','#d4c5b1','#b9c3b4','#bdab9a','#c8b8a1'];
  for(const [i,ring] of geo.shapes!.entries()){
    const f=frame(ring), y=art.floor(f.x,f.z), color=palette[i%palette.length], next=palette[(i+2)%palette.length];
    const height=Math.max(.56,Math.min(2.85,geo.heights![i])), floors=Math.max(1,Math.round(height/.32));
    art.prism(ring,y-.12,height+.12,color,next);
    const side=geo.paths!.reduce((n,path)=>Math.min(n,distance2(...f.at(0,f.d*.55),path)),Infinity)
      <geo.paths!.reduce((n,path)=>Math.min(n,distance2(...f.at(0,-f.d*.55),path)),Infinity)?1:-1;
    const face=f.d*.50, [x,z]=f.at(0,side*(face+.017));
    const windows=Math.max(2,Math.floor(f.w/.28));
    for(let row=0;row<floors;row++){
      const floor=y+height/floors*row+.05;
      for(let k=0;k<windows;k++){
        const u=f.w*.86*((k+.5)/windows-.5);
        const [x,z]=f.at(u,side*(face+.027));
        art.box(x,z,f.w/windows*.61,.047,.14,floor+.018,
          ['#677e78','#76857e','#848575'][(k+row)%3],f.angle,'glass');
        if((i*5+k*3+row)%11===0)art.box(x,z,f.w/windows*.54,.050,.118,floor+.028,'#d0a477',f.angle,'lamp');
      }
      if(row>0&&i%3!==2)art.box(x,z,f.w*.93,.19,.036,floor-.029,'#cfc4ac',f.angle);
    }
    const [rx,rz]=f.at(f.w*.22,-f.d*.15);
    art.box(rx,rz,.27,.31,.15,y+height,'#b2a78f',f.angle);
    if(i%3===1)art.cylinder(rx+.17,rz,.095,.13,y+height,'#777f77',10);
    yield;
  }
}

export const neighborhoodSiteBuilders={moula,qadam,falak,vihara,kbr,avenue};
