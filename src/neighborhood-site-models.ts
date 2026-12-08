import { pointInPolygon, seededRandom } from './geo.mjs';
import { exterior, frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { SiteSurvey } from './heritage-site-models';
import type { MapPoint } from './transit-data';
import { flutedColumn } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { inKbrPilot } from './kbr-pilot-area';
import { buildFrontage } from './landmark-boundaries';
import { clearMoulaApproach, moulaTerrain } from './hill-and-lake-details';
import { falaknumaApproach } from './palace-approach-models';

const lime='#e4dac0', white='#f0e6cd', mortar='#b9ac91', shadow='#746d5d';

function stair(art:SiteArt,path:Ring,width:number) {
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i];
    const length=Math.hypot(c-a,d-b),n=Math.ceil(length/.17);
    if(!n)continue;
    const angle=-Math.atan2(d-b,c-a)+Math.PI/2, heights=path.map(p=>art.floor(...p));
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
  for(const side of [-1,1]){
    const bays=side===1?3:5;
    for(let i=0;i<bays;i++){
      const u=(i/(bays-1)-.5)*f.w*.61, [x,z]=f.at(u,side*f.d*.493);
      const [a,b]=f.at(u,side*f.d*.506);
      const width=side===1?.61:.43;
      art.arch(x,z,y+.26,width,.82,f.angle,white);
      art.arch(a,b,y+.29,width*.72,.73,f.angle,'#738777',true,'glass');
      const [gx,gz]=f.at(u,side*(f.d*.52+.013));
      const slats=side===1?7:5;
      for(let k=0;k<slats;k++){
        const dx=width*.60*(k/(slats-1)-.5);
        const [px,pz]=f.at(u+dx,side*(f.d*.52+.021));
        art.box(px,pz,.022,.037,.47+.19*(1-Math.abs(k/(slats-1)-.5)*2),y+.31,green,f.angle);
      }
      art.box(gx,gz,width*.67,.044,.031,y+.57,green,f.angle);
    }
    const [x,z]=f.at(0,side*f.d*.505);
    art.box(x,z,f.w*.94,.10,.092,y+1.36,white,f.angle);
    art.box(x,z,f.w*.92,.08,.054,y+1.43,green,f.angle);
    for(const u of [-.42,.42]){
      const [a,b]=f.at(f.w*u,side*f.d*.44);
      art.cylinder(a,b,.135,.34,y+1.39,white,8,.113);
      art.dome(a,b,.11,.18,y+1.71,green);
    }
  }
  const [dx,dz]=f.at(-f.w*.18,-f.d*.10);
  art.cylinder(dx,dz,.33,.15,y+1.37,white,16);
  art.dome(dx,dz,.31,.28,y+1.48,'#d2d0b8');
  const [px,pz]=f.at(0,f.d*.55);
  pointedGate(art,px,pz,f.angle,1.55,y-.08,1.12);
  const court=oval(px,pz,f.w*.52,.89,12,f.angle);
  art.prism(court,Math.min(...court.map(p=>art.floor(...p)))-.08,.44,'#aba998','#c4c0ab');
  for(const side of [-1,1]){
    const a=f.at(f.w*.43*side,f.d*.38),b=f.at(f.w*.43*side,f.d*.73);
    const edge=art.floor(...a)+.24;
    art.beam([a[0],edge,a[1]],[b[0],edge,b[1]],.046,green);
    for(let i=0;i<7;i++){
      const t=i/6,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      art.box(x,z,.043,.046,.29,edge-.255,green,f.angle);
    }
  }
  for(const ring of geo.shapes!.slice(1)){
    const f=frame(ring),y=art.floor(f.x,f.z);
    const long=f.w>=1.1;
    art.prism(ring,y-.10,long?.18:.62,'#ccc5ad','#b5b39f');
    art.box(f.x,f.z,f.w*1.04,f.d*1.05,.079,y+.58,white,f.angle);
    if(long){
      const columns=Math.max(3,Math.ceil(f.w/.31));
      for(const side of [-1,1])for(let j=0;j<columns;j++){
        const [a,b]=f.at((j/(columns-1)-.5)*f.w*.90,side*f.d*.43);
        art.box(a,b,.065,.081,.51,y+.09,'#e3d8bd',f.angle);
      }
      for(const side of [-1,1]){
        const [a,b]=f.at(0,side*f.d*.47);
        art.box(a,b,f.w*.965,.066,.087,y+.51,'#d9ccb0',f.angle);
      }
    }
    yield;
  }
  const path=geo.paths![0];
  for(let i=1;i<path.length;i++){
    art.path([path[i-1],path[i]],.54,.115,'#b2aa95');
    if(i%4===0)yield;
  }
  for(const section of geo.stairs!){
    stair(art,section,.62);
    for(const [i,[x,z]] of section.slice(1,-1).entries()){
      if(i===2)summitArch(art,x,z,art.floor(x,z)+.04,1.24,-.17);
      else pointedGate(art,x,z,-.17,.83,art.floor(x,z),.84,'#d5c4a3');
      art.lamp(x+.55,z,art.floor(x+.55,z)+.60);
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
  yield* moulaTerrain(art,path);
  const random=seededRandom(241527);
  const shelves:Ring[]=[
    [[961.7,-699.1],[962.4,-711.9],[966.8,-716.9],[970.7,-715.9],[968,-709.3],[966.7,-702.4],[967,-694.8],[964.3,-692.6]],
    [[978.2,-711.7],[983.9,-710.6],[986.3,-706.1],[984.1,-702.7],[980.4,-704.1],[977.5,-706.8]],
  ];
  for(const [i,ledge] of shelves.entries()){
    art.grade(ledge,.075,i===0?'#aba695':'#aaa38f');
    for(let n=0;n<85;n++){
      const [x,z]=middle(ledge), a=x+(random()-.5)*9.3, b=z+(random()-.5)*19;
      if(!pointInPolygon(a,b,ledge)||!clearMoulaApproach(a,b,.91))continue;
      const size=.72+random()*1.38;
      art.rock(a,b,size,.13+size*.18,art.floor(a,b)-.04,['#a19c8d','#afa694','#a59b8c','#b3ab96'][n%4],n*.39);
    }
    yield;
  }
  for(let i=0;i<56;i++){
    const angle=random()*Math.PI*2,r=5+random()*18, x=f.x+Math.cos(angle)*r*.72,z=f.z+Math.sin(angle)*r;
    if((z>-700&&x>972&&x<981)||(Math.abs(x-974)<2&&z>-707&&z<-699)||!clearMoulaApproach(x,z,.66))continue;
    const a=.18+random()*.54;
    art.rock(x,z,a,.10+a*.27,art.floor(x,z)-.08,['#a3a194','#a99f8b','#979183','#b2aa97'][i%4],angle);
    if(i%7===0)art.tree(x+a*.8,z-a*.6,.59+random()*.91,'#768869');
    if(i%13===0)yield;
  }
}

function *falak(art:SiteArt,geo:SiteSurvey) {
  const rings=geo.shapes!,fullPlan=rings[0],holes=geo.holes!;
  const plan=fullPlan.filter(([,z])=>z<834.5);
  const y=Math.max(...fullPlan.map(p=>art.floor(...p)))+.14;
  const low=Math.min(...fullPlan.map(p=>art.floor(...p)));
  art.prism(fullPlan,low-.09,y-low+.18,'#b0a18b','#d3c4ac',holes);
  art.prism(plan,y+.11,1.62,'#dad0b9','#b8b19f',holes);
  for(const [k,outline] of [plan,...holes].entries()){
    const ring=exterior(outline);
    const net=ring.reduce((s,[x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];return s+x*b-z*a;},0);
    const sign=Math.sign(net)*(k===0?1:-1);
    for(let i=0;i<ring.length;i++){
      const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
      const len=Math.hypot(c-a,d-b);
      if(len<.46)continue;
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
  const nx=26.9,nz=812.84;
  art.box(nx,nz,7.75,.86,.22,y+.07,'#d4c5ab',.002);
  art.box(nx,nz-.16,7.48,1.04,.147,y+1.59,white,.002);
  for(let i=0;i<10;i++){
    const x=nx+(i-4.5)*.74;
    art.cylinder(x,nz-.60,.073,1.31,y+.24,white,10,.062);
    art.box(x,nz-.60,.20,.20,.07,y+.21,lime);
    art.box(x,nz-.60,.196,.189,.043,y+1.52,lime);
  }
  for(const side of [-1,1]){
    const x=nx+side*2.41;
    art.beam([x,y+1.90,nz-.68],[nx,y+2.76,nz-.68],.127,white);
    art.box(nx+side*3.83,nz,.34,1.0,.13,y+1.71,lime);
  }
  art.surface([[nx-2.42,y+1.92,nz-.67],[nx+2.42,y+1.92,nz-.67],[nx,y+2.75,nz-.67]],'#ded4bb');
  art.surface([[nx-2.42,y+1.92,nz-.60],[nx+2.42,y+1.92,nz-.60],[nx,y+2.75,nz-.60]],'#b6ac98');
  art.cylinder(nx,nz-.64,.082,.19,y+2.70,'#bc9b61',10,.061);
  art.beam([nx,y+2.69,nz-.642],[nx,y+2.98,nz-.642],.038,'#a48959');
  for(const [x,z,w,d,h] of [[23.65,814.6,1.32,2.65,.24],[30.0,814.44,1.22,2.43,.27],
    [27.0,814.28,3.81,1.62,.37],[24.31,823.42,.79,4.81,.20],[18.37,826.76,2.81,4.08,.29],
    [28.72,829.80,.70,3.55,.24],[26.58,833.09,2.20,1.55,.26]]){
    art.box(x,z,w,d,h,y+1.73,'#b4af9f');
    art.box(x,z,w*1.02,d*1.03,.058,y+1.73+h,'#c8c1ac');
  }
  for(const x of [23.35,24.86,26.05,27.73,28.96,30.17]){
    art.box(x,812.14,.097,.087,.037,y+.17,'#dfbf94',0,'lamp');
  }
  for(const x of [24.31,29.42])art.glow(x,812.31,y+.71,4.30,12.3);
  yield* falaknumaApproach(art,nx,nz,y+.29,geo.grounds![2]);

  // The courtyard lies inside the surveyed void, with a central basin and palms.
  const court=holes[0], cx=26.58;
  art.grade(court,.137,'#c7bca8');
  const lawns:Ring[]=[
    [[25.01,822.94],[25.20,826.21],[26.14,825.99],[26.01,822.53],[25.24,822.51]],
    [[26.84,823.01],[27.02,826.28],[27.96,826.05],[27.83,822.59],[27.06,822.58]],
    [[24.94,827.29],[25.13,830.56],[26.07,830.33],[25.94,826.87],[25.17,826.85]],
    [[26.83,827.41],[27.01,830.68],[27.95,830.45],[27.82,826.99],[27.05,826.98]],
  ];
  for(const lawn of lawns)art.grade(lawn,.157,'#859269');
  art.path([[26.42,821.56],[26.47,831.46]],.32,.168,'#d2c4ad');
  for(const x of [25.48,27.50]){
    for(const [j,z] of [822.89,825.06,828.03,830.08].entries()){
      art.tree(x,z,1.14+(j%2)*.12,'#778b67',true);
      art.box(x+.28,z,.059,.061,.047,art.floor(x+.28,z)+.19,'#dbbd8c',0,'lamp');
    }
  }
  for(const [x,z] of [[25.50,824.03],[27.52,828.66]])art.glow(x,z,art.floor(x,z)+1.1,3.1,11.6);
  art.path([[25.05,826.50],[28.13,826.50]],.22,.169,'#d8ccb9');
  const [poolX,poolZ]=[cx,826.43],poolY=art.floor(poolX,poolZ);
  art.cylinder(poolX,poolZ,.61,.105,poolY+.15,'#b9aa90',24);
  art.cylinder(poolX,poolZ,.526,.032,poolY+.253,'#6f9a9a',24);
  art.cylinder(poolX,poolZ,.11,.22,poolY+.267,'#c3baa5',12,.06);
  art.cylinder(poolX,poolZ,.18,.063,poolY+.472,'#bcaf96',16,.16);
  art.glow(poolX,poolZ,poolY+.38,1.65,4.3);
  yield;

  // The south terrace retains the open ironwork and glazed roof of Gol Bungalow.
  const z=834.50, deck=y+.83, cap=y+1.76;
  const iron='#727b78';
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
  art.grade(formalLawn,.11,'#879b71');
  const basin:MapPoint=[27.08,804.25],basinLevel=art.floor(...basin);
  art.cylinder(...basin,.48,.114,basinLevel+.075,'#bfb396',20);
  art.cylinder(...basin,.384,.035,basinLevel+.188,'#7f9e94',20);
  art.cylinder(...basin,.081,.067,basinLevel+.215,'#c8b89a',12);
  const ornament:MapPoint=[26.87,809.90];
  art.cylinder(...ornament,.089,.065,art.floor(...ornament)+.108,'#d7c9ac',10);
  for(const [x,z] of [[24.20,805.0],[24.19,808.75],[29.38,805.25],[29.31,809.12]]){
    art.tree(x,z,.44,'#768a63');
  }
  yield;
  art.grade(lowerGarden,.11,'#8a9d74');
  const f=frame(lowerGarden);
  for(let m=0;m<24;m++){
    const [x,z]=f.at((m%12/11-.5)*f.w*.80,(m<12?-1:1)*f.d*.31);
    if(!pointInPolygon(x,z,lowerGarden))continue;
    art.tree(x,z,.79+(m%5)*.05,'#788b64',m%3===0);
  }
  const basinY=art.floor(f.x,f.z);
  art.cylinder(f.x,f.z,.43,.16,basinY+.12,'#bcab90',20);
  art.cylinder(f.x,f.z,.38,.04,basinY+.27,'#7ca09e',20);
  art.cylinder(f.x,f.z,.065,.26,basinY+.26,'#c9c3ac',10);
  yield;
  for(const x of [22.76,30.82]){
    for(const z of [813.36,815.68]){
      const h=art.floor(x,z);
      flutedColumn(art,x,z,Math.min(y+.13,h+.59),1.32,.062,white,lime);
    }
  }
}

function *vihara(art:SiteArt,geo:SiteSurvey) {
  const ring=geo.shapes![0],f=frame(ring), y=Math.max(...ring.map(p=>art.floor(...p)))+.04;
  const low=Math.min(...ring.map(p=>art.floor(...p)))-.16;
  const cream='#cdb394', border='#dbc09c', window='#667d78';
  const court:Ring=[f.at(-f.w*.66,-f.d*.64),f.at(f.w*.52,-f.d*.71),f.at(f.w*.83,f.d*.13),
    f.at(f.w*.63,f.d*.64),f.at(-f.w*.76,f.d*.52),f.at(-f.w*.86,-f.d*.20)];
  art.grade(court,.09,'#bfb397');
  art.prism(ring,low,y-low+.14,'#b9a085','#c7b297');
  art.prism(ring,y+.13,1.03,cream,border);
  const end=f.d*.387;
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
    art.box(a,b,.034,.046,1.06,y+.245,'#a99578',f.angle);
  }
  for(const sign of [-1,1])for(let i=0;i<6;i++){
    const [a,b]=f.at(sign*f.w*.475,(i/5-.5)*f.d*.72);
    art.arch(a,b,y+.30,.222,.62,f.angle+Math.PI/2,window,false,'glass');
  }
  yield;
  const [sx,sz]=f.at(-f.w*.76,-f.d*.34);
  const stupaY=art.floor(sx,sz)+.095;
  art.grade(oval(sx,sz,1.22,1.21,24),.086,'#c2ae8c');
  art.profile(sx,sz,stupaY,[[0,0],[1.10,0],[1.10,.10],[.98,.10],[.98,.18],[.86,.18],[.86,.29],[.80,.29],[.80,.61],[.85,.61],[.85,.65],[.72,.65]],cream,28);
  art.dome(sx,sz,.71,.62,stupaY+.64,'#d8c09d',false);
  art.box(sx,sz,.37,.37,.12,stupaY+1.21,border,f.angle);
  for(let i=0;i<3;i++)art.cylinder(sx,sz,.25-.06*i,.06,stupaY+1.40+i*.093,'#a68b68',16);
  art.cylinder(sx,sz,.032,.43,stupaY+1.29,'#a28667',10,.026);
  for(let i=0;i<28;i++){
    const a=i/28*Math.PI*2,x=sx+.87*Math.cos(a),z=sz+.87*Math.sin(a);
    art.box(x,z,.045,.046,.217,stupaY+.40,i%2===0?'#ae9578':'#b29b7d',-a);
  }
  const [px,pz]=f.at(f.w*.67,-.14);
  const treeY=art.floor(px,pz);
  for(let i=0;i<3;i++)art.cylinder(px,pz,.88-i*.118,.08,treeY+i*.08,'#bda486',20);
  art.tree(px,pz,1.54,'#78936b');
  const stairs:Ring=[f.at(0,end+1.65),f.at(0,end+.28)];
  stair(art,stairs,.94);
  const [lx,lz]=stairs[0], ly=art.floor(lx,lz);
  for(const u of [-.59,.59]){
    const [ax,az]=f.at(u,end+1.65);
    art.box(ax,az,.12,.15,1.16,ly,cream,f.angle);
    art.lamp(ax,az,ly+1.16);
  }
  for(let i=0;i<3;i++){
    art.box(lx,lz,1.47-.08*i,.16,.074,ly+.85+i*.163,border,f.angle);
  }
  for(let i=0;i<5;i++){
    const [a,b]=f.at(-f.w*.71+i*.17,-f.d*.76);
    art.cylinder(a,b,.035,.64,art.floor(a,b),'#bf9b73',8);
  }
  for(const [i,[u,v]] of [[-1.16,-.35],[-1.02,.51],[-.58,.85],[.81,.61],[.92,-.49],[.69,-.90]].entries()){
    const [x,z]=f.at(u*f.w,v*f.d), y=art.floor(x,z);
    art.rock(x,z,.41+i%3*.19,.34+i%2*.18,y-.07,'#a79e8b',i*.75);
    const [a,b]=f.at(u*f.w+.37,v*f.d+.38);
    art.tree(a,b,.66+i%3*.25,['#7c8e65','#738762','#819267'][i%3],i%3===1);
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
  const [gx,gz]=geo.features![0].p[0];
  const gy=art.floor(gx,gz);
  const gate=([x,z]:MapPoint)=>{art.box(x,z,.32,.30,.57,gy,'#ad9c83',.75);art.box(x,z,.37,.35,.08,gy+.55,white,.75);};
  for(const u of [-.58,.58])gate([gx+u*.73,gz-u*.68]);
  const side=(u:number):MapPoint=>[gx+u*.73,gz-u*.68];
  const grounds=exterior(forest);
  const gateEast=grounds.findIndex(([x,z])=>x>-410&&x<-409&&z>-199&&z<-198);
  const compound=[...grounds.slice(gateEast),...grounds.slice(0,gateEast)];
  const finish={masonry:'#948572',cap:'#c1ae90',iron:'#444f44',base:.115,rail:.236,pitch:1.16,picketSpacing:.072};
  if(gateEast>=0){
    // Turn the wall into the entrance forecourt and close the rest of the ring.
    yield* buildFrontage(art,[[side(.73),side(2.64),...compound.slice(0,-1),[-414.80,-200.84],
      [-414.28,-196.22],side(-2.64),side(-.73)]],finish);
    yield;
  }
  art.box(gx,gz,1.55,.28,.076,gy+.53,'#9b9c85',.75);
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

export const neighborhoodSiteBuilders={moula,falak,vihara,kbr,avenue};
