import { exterior, frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { CampusStructure } from './campus-site-models';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { doorOn, flutedColumn, yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { museumCentralRoof, museumWingRoof } from './salar-jung-roofs';
import { qutbBaolis } from './qutb-baolis';
import { pointInPolygon, seededRandom } from './geo.mjs';

export type MappedFeature = { id:string|number; p:Ring; name?:string };
export type SiteSurvey = {
  shapes?:Ring[];
  grounds?:Ring[];
  paths?:Ring[];
  water?:Ring[];
  features?:MappedFeature[];
  walls?:MappedFeature[];
  stairs?:Ring[];
  holes?:Ring[];
  heights?:number[];
  structures?:CampusStructure[];
  front?:MapPoint;
  courts?:Ring[];
};

const cream='#dbd1b7', trim='#eee2c5', recess='#66655b', stone='#9f967e';
const limestone=['#a9a18a','#b2a88f','#a09880','#b8ad92','#a59a81'];

function facade(art:SiteArt,points:Ring,y:number,height:number,count:number,which:'north'|'south',
  wall=cream,edge=trim,door=recess,angleAt?:number) {
  const f=frame(points);
  const side=which==='north'?-1:1;
  const face=f.d*.5+.015;
  const angle=angleAt??f.angle;
  for(let i=0;i<count;i++){
    const u=f.w*.88*((i+.5)/count-.5);
    const [x,z]=f.at(u,side*face);
    const [ix,iz]=f.at(u,side*(face+.009));
    const w=Math.min(f.w*.62/count,.68);
    art.arch(x,z,y+.08,w,height*.8,angle,edge);
    art.arch(ix,iz,y+.10,w*.74,height*.70,angle,door);
  }
  const [x,z]=f.at(0,side*face);
  art.box(x,z,f.w,.08,.06,y+height*.94,wall,f.angle);
}

function pillars(art:SiteArt,x:number,z:number,w:number,d:number,angle:number,y:number,h:number,number:number) {
  const c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<number;i++){
    const u=w*(i/(number-1)-.5);
    const bx=x+u*c+d*s,bz=z-u*s+d*c;
    art.cylinder(bx,bz,.084,h,y,trim,8,.065);
    art.box(bx,bz,.24,.24,.055,y,cream,angle);
    art.box(bx,bz,.22,.20,.07,y+h-.04,trim,angle);
  }
}

function finial(art:SiteArt,x:number,z:number,y:number,h:number,tint='#ad9765') {
  art.cylinder(x,z,h*.115,h*.38,y,tint,10);
  art.profile(x,z,y+h*.32,[[h*.10,0],[h*.22,h*.17],[h*.13,h*.31],[0,h*.65]],tint,10);
}

function domeTower(art:SiteArt,x:number,z:number,y:number,width:number,domeHeight:number,body:string,top:string) {
  art.cylinder(x,z,width*.39,.18,y,body,12);
  art.cylinder(x,z,width*.435,.105,y+.16,trim,12);
  art.dome(x,z,width*.47,domeHeight,y+.257,top);
  finial(art,x,z,y+.20+domeHeight,.20);
}

function *tombs(art:SiteArt,geo:SiteSurvey) {
  const wells=qutbBaolis.map(baoli=>({...baoli,ground:yard(art,...baoli.center,baoli.angle)}));
  art.grade(geo.grounds![0],.066,'#a5b38d',wells.map(({ground,length,width})=>ground.rectangle(0,0,length,width)));
  for(const path of geo.paths!){art.path(path,.41,.18,'#c6bb9e');yield;}
  const sizes:Record<string,{width:number;drum:number;roof:number;dome:string;oct?:boolean;tiers?:number}> = {
    '933350838':{width:4.12,drum:2.10,roof:1.95,dome:'#d6c3a5',tiers:2},
    '933350840':{width:1.72,drum:.99,roof:.86,dome:'#d7c7af'},
    '933350842':{width:1.50,drum:1.44,roof:.78,dome:'#d0c0a0',oct:true,tiers:2},
    '356420864':{width:1.73,drum:1.16,roof:.82,dome:'#d4c3a8'},
    '933350843':{width:3.23,drum:1.49,roof:1.37,dome:'#c2b899',tiers:2},
    '253509400':{width:3.10,drum:1.40,roof:1.33,dome:'#d7c7aa',tiers:2},
    '253509403':{width:3.48,drum:1.40,roof:1.56,dome:'#d4c1a4',tiers:2},
  };
  for(const feature of geo.features!){
    const f=frame(feature.p);
    const spec=sizes[feature.id]??{width:Math.max(.78,Math.min(f.w,3)*.78),drum:.62,roof:.52,dome:'#d0bfa1'};
    const {width,drum,roof,oct,tiers=1}=spec;
    const main=String(feature.id)==='933350838';
    const bodyWidth=width*.93,dept=oct?bodyWidth:width;
    const base=art.floor(f.x,f.z);
    const plinth=width*(main?1.43:1.28);
    const y=base+.16;
    art.box(f.x,f.z,plinth,plinth,.22,base-.10,'#a49d84',f.angle);
    art.box(f.x,f.z,plinth*.965,plinth*.965,.10,base+.12,'#c0b399',f.angle);
    const outline=oct?oval(f.x,f.z,bodyWidth*.55,dept*.55,8,f.angle+Math.PI/8)
      :[f.at(-bodyWidth/2,-dept/2),f.at(bodyWidth/2,-dept/2),f.at(bodyWidth/2,dept/2),f.at(-bodyWidth/2,dept/2)];
    art.prism(outline,y,drum,cream,'#beb096');
    const count=oct?1:main?5:spec.width>2.3?3:1;
    for(let i=0;i<outline.length;i++){
      const [ax,az]=outline[i], [bx,bz]=outline[(i+1)%outline.length];
      const length=Math.hypot(bx-ax,bz-az);
      const nx=(bz-az)/length,nz=-(bx-ax)/length;
      const angle=-Math.atan2(bz-az,bx-ax);
      for(let tier=0;tier<tiers;tier++){
        const story=drum/tiers, top=y+story*tier;
        for(let n=0;n<count;n++){
          const t=(n+.5)/count;
          const x=ax+(bx-ax)*t,z=az+(bz-az)*t;
          art.arch(x+nx*.016,z+nz*.016,top+.05,length*.77/count,story*.84,angle,'#eadac0');
          art.arch(x+nx*.025,z+nz*.025,top+.075,length*.53/count,story*.72,angle,'#777365');
          if(tier===0&&count>1){
            art.box(x+nx*.032,z+nz*.032,length*.42/count,.024,.051,top+.10,'#b9a789',angle);
          }
        }
        art.beam([ax,top+story*.93,az],[bx,top+story*.93,bz],.07,'#dfcbae');
      }
    }
    art.box(f.x,f.z,bodyWidth*1.05,dept*1.02,.11,y+drum,'#e2cfad',f.angle);
    const r=width*.398;
    art.cylinder(f.x,f.z,r*.92,.23,y+drum+.09,'#d6c5a8',oct?8:20);
    art.dome(f.x,f.z,r,roof,y+drum+.28,spec.dome);
    if(width>2.4){
      const q=yard(art,f.x,f.z,-f.angle);
      const [px,pz]=q.at(0,plinth*.57);
      for(let step=0;step<5;step++){
        const v=plinth*.695-step*.095;
        q.box(0,v,width*.42,.12,.035*(step+1),q.grade(0,v)+.035,'#a9a28e');
      }
      art.uplight(px,pz,3.2,7);
      for(const face of walls(art,outline)){
        face.ledge(.01,.99,y+drum-.15,y+drum-.09,.053,'#f0e0c3');
        const bays=oct?1:main?5:3;
        for(let i=0;i<bays;i++){
          const t=(i+.5)/bays;
          const [a,,b]=face.point(t,y,.043);
          for(const j of [0,1,2,3,4]){
            const turn=j*Math.PI*2/5;
            art.ellipsoid(a+face.nz*Math.cos(turn)*.038,b-face.nx*Math.cos(turn)*.038,
              y+drum-.245+Math.sin(turn)*.038,.020,.024,.018,'#ead9b9');
          }
        }
      }
      for(let i=0;i<28;i++){
        const turn=i*Math.PI/14;
        art.ellipsoid(f.x+Math.cos(turn)*r*.86,f.z+Math.sin(turn)*r*.86,y+drum+.364,.054,.075,.055,'#cab790');
      }
    }
    if(String(feature.id)==='933350843'){
      for(let i=0;i<16;i++){
        if(i%3===2)continue;
        const a=i*Math.PI/8;
        art.box(f.x+Math.cos(a)*r*.97,f.z+Math.sin(a)*r*.97,.094,.048,.10,y+drum+.58,'#719993',-a);
      }
    }
    finial(art,f.x,f.z,y+drum+roof+.25,width*.12);
    if(width>2.45&&!oct){
      for(const u of [-1,1])for(const v of [-1,1]){
        const [x,z]=f.at(u*bodyWidth*.43,v*dept*.43);
        art.cylinder(x,z,.11,.25,y+drum,'#dfd0b6',8);
        art.dome(x,z,.125,.18,y+drum+.22,'#e1d1b5');
      }
    }
    yield;
  }
  for(const [x,z,r] of [[-745.8,110,1.43],[-740,107,1.85],[-752.6,125,.86],[-729.1,99,1.25],[-704,93,1.1]]){
    art.tree(x,z,r,'#6b825a');
  }
  const gardenFrames:Ring[]=[
    [[-747.4,113.25],[-741.06,112.94],[-740.97,116.03],[-747.30,116.34]],
    [[-735.54,105.69],[-727.12,105.34],[-726.88,109.04],[-735.16,109.32]],
    [[-725.55,96.47],[-719.96,96.26],[-719.87,98.94],[-725.39,99.11]],
  ];
  for(const plot of gardenFrames){
    art.grade(plot,.094,'#9fa981');
    const edge=[...plot,plot[0]];
    art.path(edge,.12,.135,'#c2b398');
    const g=frame(plot);
    for(const u of [-.31,0,.31]) for(const v of [-.33,.33]){
      const [x,z]=g.at(u*g.w,v*g.d);
      art.tree(x,z,.47,'#72885f');
    }
  }
  const bathX=-742.19,bathZ=107.31;
  const bathFloor=art.floor(bathX,bathZ);
  const bath=yard(art,bathX,bathZ,.06);
  const core=bath.rectangle(0,0,4.66,1.76);
  art.prism(core,bathFloor-.06,.54,'#b4a68e','#bcb097');
  roofEdge(art,core,bathFloor+.47,'#c2b69d',.079);
  for(const u of [-1.4,0,1.4]){
    const [x,z]=bath.at(u,0);
    art.dome(x,z,.49,.26,bathFloor+.45,'#b8ab90',false);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      art.cylinder(x+Math.cos(a)*.24,z+Math.sin(a)*.24,.025,.044,bathFloor+.658,'#8b816f',6);
    }
    bath.box(u,-.30,.115,.09,.074,bathFloor+.48,'#9f947e');
  }
  const bathFace=edgeFacing(walls(art,core),0,1);
  for(let i=0;i<7;i++)doorOn(art,bathFace,(i+.5)/7,bathFloor+.035,.35,.332,'#cbbb9f','#756d5e','round');
  for(const {ground:q,length:w,width:d,depth,style} of wells){
    const y=q.grade(0,0),floor=y-depth;
    const opening=q.rectangle(0,0,w,d);
    art.grade(q.rectangle(0,0,w+.68,d+.67),.082,'#b1a487',[opening]);
    q.box(0,0,w-.055,d-.071,.06,floor-.075,'#756d58');
    q.box(0,0,w-.092,d-.117,.016,floor+.03,'#526d5d','glass');
    for(const side of [-1,1]){
      for(let row=0;row<7;row++){
        const lift=floor+row*(depth+.135)/7;
        const thick=.14+(row===6?.045:0);
        q.box(side*(w*.5+.026),0,thick,d+.04,(depth+.135)/7+.004,lift,limestone[(row+1)%limestone.length]);
        q.box(0,side*(d*.5+.045),w+.23,thick,(depth+.135)/7+.004,lift,limestone[(row+3)%limestone.length]);
      }
      if(style==='arcade')for(let j=0;j<5;j++){
        const [x,z]=q.at(side*(w*.48-.023),(j/4-.5)*d*.78);
        art.arch(x,z,floor+.09,.33,.47,Math.PI/2-q.turn,'#c2b59b',false);
        const [u,v]=q.at(side*(w*.476-.023),(j/4-.5)*d*.78);
        art.arch(u,v,floor+.125,.242,.354,Math.PI/2-q.turn,'#695f50',false);
      }
    }
    for(let i=0;i<11;i++){
      const rise=depth*(i+1)/11;
      q.box(-w*.33,(-.32+i*.058)*d,w*.21,d*.085,rise+.064,floor,'#a79c83');
    }
    art.uplight(...q.at(w*.20,d*.54),2.1,3.2);
    yield;
  }
  const planting=seededRandom(154392);
  const nearTrail=(x:number,z:number)=>geo.paths!.some(path=>path.some(([u,v],i)=>{
    if(!i)return false;
    const [a,b]=path[i-1],dx=u-a,dz=v-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/Math.max(.0001,dx*dx+dz*dz)));
    return (x-a-dx*t)**2+(z-b-dz*t)**2<1.22;
  }));
  for(const [west,south,east,north,spacing] of [[-760,93,-738,114,3.3],[-759,124,-716,139,3.5],[-724,108,-705,124,3.6]]){
    for(let a=west;a<east;a+=spacing)for(let b=south;b<north;b+=spacing){
      const x=a+planting()*1.32,z=b+planting()*1.32;
      if(!pointInPolygon(x,z,geo.grounds![0])||nearTrail(x,z)||Math.hypot(x-bathX,z-bathZ)<3.4)continue;
      if(wells.some(({center:[u,v]})=>Math.hypot(x-u,z-v)<2.10))continue;
      if(geo.features!.some(({p})=>p.some(([u,v])=>Math.hypot(x-u,z-v)<2.5)||pointInPolygon(x,z,p)))continue;
      art.tree(x,z,.67+planting()*.49,planting()>.60?'#7d9066':'#68835b');
    }
    yield;
  }
}

function wallRun(art:SiteArt,points:Ring,width:number,height:number,teeth:boolean) {
  let length=0;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i];
    const l=Math.hypot(a-x,b-z);
    if(l<.03)continue;
    const fragments=Math.ceil(l/3), dx=(a-x)/l,dz=(b-z)/l;
    const nx=dz*width/2,nz=-dx*width/2;
    for(let n=0;n<fragments;n++){
      const t=l*n/fragments,k=l*(n+1)/fragments;
      const px=x+t*dx,pz=z+t*dz,qx=x+k*dx,qz=z+k*dz;
      const py=art.floor(px,pz),qy=art.floor(qx,qz);
      const h=height*(.84+.16*Math.cos((length+t)*.11));
      const light=limestone[(i+n)%limestone.length];
      art.surface([[px+nx,py-.18,pz+nz],[qx+nx,qy-.18,qz+nz],[qx+nx,qy+h,qz+nz],[px+nx,py+h,pz+nz]],light);
      art.surface([[px-nx,py-.18,pz-nz],[px-nx,py+h,pz-nz],[qx-nx,qy+h,qz-nz],[qx-nx,qy-.18,qz-nz]],'#938b75');
      art.surface([[px-nx,py+h,pz-nz],[px+nx,py+h,pz+nz],[qx+nx,qy+h,qz+nz],[qx-nx,qy+h,qz-nz]],'#bcb093');
      if(teeth){
        for(let course=0;course<4;course++){
          const low=.022+course*h*.235,high=low+h*.214;
          const count=Math.ceil((k-t)/.39);
          for(let j=0;j<count;j++){
            const u=(j+.025)/count,v=(j+.966)/count;
            const at=(q:number,y:number):[number,number,number]=>[px+(qx-px)*q+nx*1.035,py+(qy-py)*q+y,pz+(qz-pz)*q+nz*1.035];
            art.surface([at(u,low),at(v,low),at(v,high),at(u,high)],limestone[(j*3+course+i+n)%limestone.length]);
          }
        }
      }
      if(teeth){
        for(let step=t+.22;step<k;step+=.62){
          const cx=x+dx*step,cz=z+dz*step,cy=art.floor(cx,cz);
          art.box(cx,cz,.26,width*.71,.14,cy+h,light,-Math.atan2(dz,dx));
        }
      }
    }
    length+=l;
  }
}

function *fort(art:SiteArt,geo:SiteSurvey) {
  for(const trail of geo.paths??[]){
    art.path(trail,.36,.126,'#aea085');
    art.path(trail,.24,.137,'#c4b59b');
    yield;
  }
  for(const wall of geo.walls!){
    const isInner=[238304708,766063231,766064473,766064474,357623164].includes(Number(wall.id));
    wallRun(art,wall.p,isInner?.37:.46,isInner?.69:.74,isInner);
    yield;
  }
  for(const stairs of geo.stairs!){
    art.path(stairs,.35,.16,'#b1a183');
    for(let i=1;i<stairs.length;i++){
      const [x,z]=stairs[i-1],[a,b]=stairs[i];
      const l=Math.hypot(a-x,b-z);
      const pitch=.38;
      for(let v=.15;v<l;v+=pitch){
        const tx=x+v*(a-x)/l,tz=z+v*(b-z)/l;
        art.box(tx,tz,.42,.125,.075,art.floor(tx,tz)+.12,'#c1b197',Math.atan2(a-x,b-z));
      }
    }
  }
  const features=geo.features!;
  const specs=[2.15,1.65,1.23,1.17,.84,1.02,.92,.81,.75,.67,.77,.84];
  for(let i=0;i<features.length;i++){
    const points=features[i].p,f=frame(points);
    const y=art.floor(f.x,f.z)-.16,height=specs[i];
    if(i===0){
      art.box(f.x,f.z,f.w*1.13,f.d*1.18,.32,y,'#9c9379',f.angle);
      art.prism(points,y+.29,height,'#b8ad8e','#a49d81');
      for(const side of ['north','south'] as const){
        facade(art,points,y+.40,.70,4,side,stone,'#ccbf9d','#676455');
        facade(art,points,y+1.31,.90,4,side,stone,'#d2c4a2','#655f51');
      }
      for(const u of [-1,1])for(const v of [-1,1]){
        const [x,z]=f.at(u*f.w*.44,v*f.d*.45);
        art.cylinder(x,z,.18,.22,y+height+.27,'#bdaf8e',8);
        art.dome(x,z,.198,.14,y+height+.47,'#c8bb9a',false);
      }
      const q=yard(art,f.x,f.z,-f.angle);
      for(const face of walls(art,points)){
        if(face.length<.5)continue;
        for(const h of [.31,1.08,1.17,2.36])face.ledge(0,1,y+h,y+h+.039,.077,'#c7b99b');
        for(let j=1;j<Math.ceil(face.length/.66);j++){
          const t=j/Math.ceil(face.length/.66);
          face.ledge(t-.013,t+.013,y+.37,y+height+.23,.048,'#b0a082');
          face.panel(t-.012,t+.012,y+.36,y+.48,'#d6c099','lamp',.063);
        }
      }
      for(const u of [-1,1])for(const v of [-1,1])art.uplight(...q.at(u*f.w*.43,v*f.d*.58),4.8,11);
    }else if(i===1){
      art.prism(points,y,height,'#b6a98d','#a39b7c');
      for(const side of ['north','south'] as const)facade(art,points,y+height*.04,height*.83,1,side,stone,'#d0be97','#655c4c');
      for(let v=-f.w*.42;v<=f.w*.43;v+=.29){
        const [x,z]=f.at(v,f.d*.45);
        art.box(x,z,.15,.19,.21,y+height-.02,'#b4a585',f.angle);
      }
      for(const face of walls(art,points)){
        face.ledge(.04,.96,y+height*.83,y+height*.87,.05,'#c5b497');
        if(face.length>1)for(let q=1;q<6;q++){
          const t=q/6;
          face.ledge(t-.012,t+.012,y+.09,y+height*.8,.023,'#ab9d81');
        }
      }
    }else{
      art.prism(points,y,height,limestone[i%limestone.length],'#aaa084');
      const bays=Math.max(2,Math.min(7,Math.round(f.w/.76)));
      facade(art,points,y+.13,height*.84,bays,'south',stone,'#bfb091','#696151');
      if(i===6||i===7){
        for(const u of [-1,1]){
          const [x,z]=f.at(u*f.w*.4,f.d*.36);
          art.cylinder(x,z,.13,.40,y+height-.03,'#b1a083',8);
          art.dome(x,z,.15,.15,y+height+.33,'#b8a98a');
        }
      }
    }
    yield;
  }
  const granite:Ring=[[-706.7,241.3],[-704.3,238.3],[-700.1,237.2],[-696.6,239.5],
    [-693.7,243.9],[-695.3,248.5],[-696.4,249.42],[-701.3,250.6],[-705.2,247.4]];
  art.grade(granite,.078,'#a8a08a');
  const sample=([x,z]:MapPoint)=>art.floor(x,z);
  let n=0;
  for(const [x,z] of granite){
    for(let step=0;step<9;step++){
      const angle=(step/9)*Math.PI*2;
      const ax=x+Math.cos(angle)*(step%4)*.46,az=z+Math.sin(angle)*(step%4)*.53;
      const y=sample([ax,az]), slope=Math.abs(sample([ax+.52,az])-y)+Math.abs(sample([ax,az+.52])-y);
      if(slope>.105)art.rock(ax,az,.58+(n%6)*.094,.32+(n%5)*.13,y-.16,limestone[n%5],n*.51);
      n++;
    }
    yield;
  }
  for(const garden of geo.grounds!)art.grade(garden,.08,'#9ea982');
}

function *palace(art:SiteArt,geo:SiteSurvey) {
  const grounds=geo.grounds!;
  const palaceWall='#ddd5c6',palaceTrim='#eee9dd',roofDeck='#bdbdb1';
  for(let i=0;i<4;i++){
    art.grade(grounds[i],.12,i===3?'#9da980':'#8da47b');
    const f=frame(grounds[i]);
    for(const u of [-.39,.39]){
      for(const v of [-.32,0,.32]){
        const [x,z]=f.at(u*f.w,v*f.d);
        const y=art.floor(x,z);
        art.box(x,z,f.w*.11,f.d*.22,.045,y+.128,'#b6aa8e',f.angle);
        art.box(x,z,f.w*.079,f.d*.18,.096,y+.158,'#6e8762',f.angle);
      }
    }
    const path:Ring=[f.at(-f.w*.5,-f.d*.5),f.at(f.w*.5,-f.d*.5),f.at(f.w*.5,f.d*.5),f.at(-f.w*.5,f.d*.5),f.at(-f.w*.5,-f.d*.5)];
    art.path(path,.46,.16,'#c9b8a0');
    for(const [u,v] of [[-.44,-.37],[.44,-.37],[-.44,.37],[.44,.37]]){
      const [x,z]=f.at(f.w*u,f.d*v);
      art.tree(x,z,.91,'#758d65');
    }
    yield;
  }
  for(const pond of geo.water??[]){
    const f=frame(pond),y=art.floor(f.x,f.z);
    art.box(f.x,f.z,f.w+.28,f.d+.26,.085,y+.11,'#d4c3a5',f.angle);
    art.box(f.x,f.z,f.w,f.d,.025,y+.19,'#77a0a1',f.angle,'glass');
    const court=yard(art,f.x,f.z,-f.angle);
    for(const side of [-1,1]){
      const u=side*(f.w*.50+.34);
      art.path([court.at(u,-f.d*.52),court.at(u,f.d*.52)],.33,.145,'#c0af94');
      for(let i=0;i<7;i++){
        const v=(i/6-.5)*f.d*.96,[x,z]=court.at(u+side*.42,v);
        art.tree(x,z,.50,i%2===0?'#6a815d':'#81936b');
        if(i%3===0)art.uplight(x,z,1.65,3.7);
      }
    }
    for(const u of [-.28,0,.28]){
      const [x,z]=f.at(f.w*u,0);
      art.cylinder(x,z,.19,.052,y+.207,'#d1be9b',12);
      art.cylinder(x,z,.021,.19,y+.25,'#9bc2bc',8);
    }
  }
  for(let i=0;i<geo.shapes!.length;i++){
    const footprint=geo.shapes![i], f=frame(footprint);
    const y=art.floor(f.x,f.z)-.07;
    const height=i===0?1.78:i===5?1.14:.82;
    art.prism(footprint,y,height,palaceWall,roofDeck,[],'architectural');
    roofEdge(art,footprint,y+height+.028,palaceTrim,i===0?.088:.064);
    // Satellite shows pale terrace panels and smaller raised bays on the long galleries.
    const roof=yard(art,f.x,f.z,-f.angle);
    if(i===0||i===5){
      art.prism(roof.rectangle(0,0,f.w*.60,f.d*.54),y+height,.094,'#b6b5aa','#d2cec0',[],'architectural');
      for(const u of [-.20,0,.20])roof.box(f.w*u,0,.015,f.d*.50,.004,y+height+.094,'#b2b0a5','architectural');
    }else{
      const count=Math.max(2,Math.min(9,Math.round(f.w/.64)));
      for(let n=0;n<count;n++){
        const outline=roof.rectangle(f.w*((n+.5)/count-.5),0,f.w/count*.75,f.d*.48);
        if(outline.every(([x,z])=>pointInPolygon(x,z,footprint))){
          art.prism(outline,y+height,.034,'#a5a69b','#d2cfc2',[],'architectural');
        }
      }
    }
    const bays=i===0?5:Math.min(12,Math.max(4,Math.round(f.w/.61)));
    facade(art,footprint,y+.06,height*.56,bays,'north',palaceWall,palaceTrim,'#64675f');
    facade(art,footprint,y+.06,height*.56,bays,'south',palaceWall,palaceTrim,'#64675f');
    for(const face of walls(art,footprint)){
      if(face.length<.72||Math.abs(face.nx*Math.cos(f.angle)-face.nz*Math.sin(f.angle))<.72)continue;
      const count=Math.max(2,Math.round(face.length/.55));
      face.ledge(.012,.988,y+height-.17,y+height-.124,.066,palaceTrim);
      for(let bay=0;bay<count;bay++){
        const t=(bay+.5)/count,[x,,z]=face.point(t,y,.041);
        const angle=Math.atan2(face.nx,face.nz),post=(bay+.08)/count;
        art.arch(x,z,y+.111,face.length/count*.61,height*.32,angle,'#b9b6aa',false);
        face.ledge(post,post+.075/count,y+.08,y+height-.19,.041,palaceTrim);
        if(i===0||i===5){
          doorOn(art,face,t,y+height*.61,face.length/count*.51,height*.177,palaceTrim,'#777b74','round');
        }
      }
    }
    if(i===0||i===5){
      const [x,z]=f.at(0,-f.d*.49);
      pillars(art,x,z,f.w*.86,0,f.angle,y+.07,height*.55,8);
      art.box(x,z,f.w*.96,.48,.08,y+height*.58,'#eee2c8',f.angle);
      for(const side of [-1,1])for(const depth of i===0?[-.33,.33]:[-.33]){
        const [tx,tz]=f.at(side*f.w*.40,f.d*depth);
        domeTower(art,tx,tz,y+height-.025,.46,.236,palaceWall,'#e0ded2');
      }
      facade(art,footprint,y+height*.61,height*.35,5,'north',palaceWall,palaceTrim,'#77766a');
      for(let j=0;j<=18;j++){
        const [tx,tz]=f.at((j/18-.5)*f.w*.93,-f.d*.46);
        art.box(tx,tz,.055,.07,.126,y+height+.075,'#e7d7b8',f.angle);
      }
      const front=edgeFacing(walls(art,footprint),.11,-1),q=yard(art,f.x,f.z,-f.angle);
      const arches=i===0?5:7;
      for(let bay=0;bay<arches;bay++){
        const t=(bay+.5)/arches,w=front.length/arches;
        doorOn(art,front,t,y+.11,w*.82,height*.57,palaceTrim,'#656860','scallop',bay%2===1);
        front.ledge(t-.36/arches,t+.36/arches,y+height*.695,y+height*.73,.09,'#bbb3a2');
        doorOn(art,front,t,y+height*.736,w*.48,height*.17,palaceTrim,'#858579','round');
        const [x,,z]=front.point((bay+.1)/arches,y,.091);
        flutedColumn(art,x,z,y+.12,height*.54,.040,palaceWall,palaceTrim);
        if(bay%2===0){
          const [u,,v]=front.point(t,y,.40);
          art.uplight(u,v,3.2,6.2);
        }
      }
      front.ledge(.012,.988,y+height*.673,y+height*.714,.124,palaceTrim);
      for(let i=0;i<28;i++)front.ledge(i/28,(i+.49)/28,y+height+.075,y+height+.142,.044,'#d1c2a7');
      if(i===0)for(let i=0;i<5;i++){
        q.box(0,-f.d*.55-.096*i,f.w*.49,.22,.036,y+.139-i*.019,'#cabba0');
      }
    }else for(const face of walls(art,footprint)){
      if(face.length<.76)continue;
      const n=Math.ceil(face.length/.62);
      for(let i=0;i<n;i++){
        const t=(i+.5)/n;
        face.ledge(t-.40/n,t+.40/n,y+.64,y+.701,.034,'#e1d5bd');
        if(i%3===1)face.panel(t-.13/n,t+.13/n,y+.17,y+.34,'#d2bd95','lamp',.026);
      }
    }
    yield;
  }
  const compound=exterior(grounds[4]);
  const northCorner=compound.findIndex(([x,z])=>x===68.668&&z===507.23);
  const gateWest:MapPoint=[68.61,507.77],gateNorth:MapPoint=[69.69,507.33];
  // The visitor approach enters through the northwest corner. The clock gate on
  // Motigalli remains a marked, closed part of the same compound wall.
  const boundary=northCorner>=0?[gateWest,...compound.slice(northCorner+1),...compound.slice(0,northCorner),gateNorth]
    :[...compound,compound[0]];
  yield* buildFrontage(art,[boundary],{masonry:'#bcb4a5',cap:'#ded4c1',iron:'#545445',base:.39,rail:0,pitch:1.10});
  for(const [x,z] of [gateWest,gateNorth]){
    const y=art.floor(x,z);
    art.box(x,z,.225,.218,.49,y,palaceWall,0,'architectural');
    art.box(x,z,.26,.257,.04,y+.47,palaceTrim,0,'architectural');
  }
  const x=65.16,z=521.23,y=art.floor(x,z),gate=yard(art,x,z,Math.PI/2+.09);
  gate.box(0,0,1.04,.63,.91,y,palaceWall,'architectural');
  gate.box(0,0,.56,.55,.56,y+.88,palaceWall,'architectural');
  gate.box(0,0,.66,.64,.07,y+1.41,palaceTrim,'architectural');
  art.dome(x,z,.257,.321,y+1.47,'#d9d3c4');
  const clockFace=edgeFacing(walls(art,gate.rectangle(0,0,1.04,.63)),-1,0);
  doorOn(art,clockFace,.50,y+.04,.69,.69,palaceTrim,'#63574e','scallop');
  const [cx,cz]=gate.at(0,.287);
  art.arch(cx,cz,y+1.08,.202,.225,gate.angle,'#eee9da',false);
  art.beam([cx,y+1.17,cz],[cx-.003,y+1.22,cz+.046],.011,'#655f52');
  finial(art,x,z,y+1.79,.30);
  for(const v of [-.39,.39])art.uplight(...gate.at(v,.44),2.4,5);
}

function *museum(art:SiteArt,geo:SiteSurvey) {
  const [central,...wings]=geo.shapes!;
  const white='#e1dfd2', band='#c4c2b5', blue='#54727d';
  const y=art.floor(163.7,373.8);
  museumCentralRoof(art,central,y);
  yield;
  // The main elevation follows the river-facing chord of the curved gallery.
  const left:MapPoint=[157.58,373.69],right:MapPoint=[166.92,369.69];
  const dx=right[0]-left[0],dz=right[1]-left[1],length=Math.hypot(dx,dz);
  const angle=-Math.atan2(dz,dx), nx=dz/length,nz=-dx/length;
  const [x,z]:MapPoint=[162.55,372.60];
  const [east,riverTurn,riverEast,riverWest,...rear]=exterior(geo.grounds![0]);
  const gates:Ring=[[160.28,368.23],[161.71,367.59]];
  yield* buildFrontage(art,[[riverWest,[154.87,370.68],gates[0]],
    [gates[1],[165.22,366.01],[170.65,363.59],riverEast,riverTurn,east]],
  {masonry:'#c5b69e',cap:'#dbd0b9',iron:'#4e5143',base:.163,rail:.089,pitch:.66});
  // The rear compound wall follows the cadastral turns around the adjoining plots.
  yield* buildFrontage(art,[[riverWest,...rear,east]],
    {masonry:'#afa38e',cap:'#cfc3ab',iron:'#4e5143',base:.245,rail:0,pitch:1.06});
  for(const [a,b] of gates){
    const floor=art.floor(a,b);
    art.box(a,b,.205,.211,.354,floor,'#b3a288',angle);
    art.box(a,b,.247,.251,.037,floor+.335,'#ddd4bd',angle);
  }
  const sign=yard(art,162.26,367.54,-angle),signY=art.floor(162.26,367.54);
  const nameplate=edgeFacing(walls(art,sign.rectangle(0,0,1.0,.12)),nx,nz);
  nameplate.panel(0,1,signY+.082,signY+.228,'#a38c72','solid',.026);
  word(nameplate,'SALAR JUNG MUSEUM',.5,signY+.129,.018,'#eae0c8',false,.019);
  for(const [a,b] of [[162.53,367.62],[162.76,367.52],[163.03,367.41]]){
    const floor=art.floor(a,b);
    art.ellipsoid(a,b,floor+.196,.23,.11,.16,'#687f51');
    art.ellipsoid(a,b-.028,floor+.242,.18,.063,.104,'#a95772');
  }
  const ax=x+nx*.27,az=z+nz*.27;
  art.box(ax,az,1.88,.63,2.01,y,white,angle);
  art.arch(ax+nx*.333,az+nz*.333,y+.06,1.43,1.55,angle,'#efe8d6');
  art.arch(ax+nx*.348,az+nz*.348,y+.10,1.09,1.33,angle,'#56717a',false,'glass');
  domeTower(art,ax,az,y+1.97,1.64,.64,'#e8e1d0','#d8dfdb');
  const front=yard(art,x,z,-angle);
  for(const side of [-1,1]){
    const [px,pz]=front.at(side*.58,-.60);
    flutedColumn(art,px,pz,y+.062,1.62,.074,'#ddd7c9','#f1e9d9');
  }
  const facadePanel=edgeFacing(walls(art,front.rectangle(0,-.495,1.86,.13)),nx,nz);
  facadePanel.panel(.16,.84,y+1.67,y+1.792,'#8d9a99','solid',.03);
  word(facadePanel,'SALAR JUNG MUSEUM',.5,y+1.73,.020,'#f1e6d0',false,.033,'lamp');
  for(const face of walls(art,central)){
    if(face.length<.68)continue;
    const riverFacing=face.nx*nx+face.nz*nz>.60;
    face.ledge(0,1,y+1.48,y+1.523,riverFacing?.078:.042,'#e7e4d9');
    face.ledge(0,1,y+.535,y+.559,.035,band);
    const count=Math.max(1,Math.round(face.length/(riverFacing?.41:.55)));
    for(let bay=0;bay<count;bay++){
      const t=(bay+.5)/count,[px,,pz]=face.point(t,y);
      if(Math.hypot(px-ax,pz-az)<.91)continue;
      const width=face.length/count*.62;
      for(const h of [.14,.60,1.04])doorOn(art,face,t,y+h,width,.30,'#ece8dc',blue,'round',(bay+Math.round(h*2))%7===0);
    }
  }
  for(const t of [.067,.931]){
    const tx=left[0]+dx*t,tz=left[1]+dz*t;
    domeTower(art,tx-nx*.14,tz-nz*.14,y+1.58,.76,.35,white,'#e0dfd4');
  }
  for(let step=0;step<4;step++){
    art.box(ax+nx*(.46+step*.10),az+nz*(.46+step*.10),1.72,.31,.068,y+.08-step*.036,'#c4beb1',angle);
  }
  const approach:Ring=[front.at(0,-.92),front.at(0,-1.68),front.at(0,-2.34)];
  art.path(approach,1.48,.097,'#bdb8a6');
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const [px,pz]=front.at(side*(.82+i*.07),-.98-i*.40);
    art.uplight(px,pz,3.2,6);
    front.box(side*(.82+i*.07),-.98-i*.40,.057,.057,.14,art.floor(px,pz)+.101,'#87918a');
  }
  yield;
  const links:Ring[]=[[[155.48,374.99],[157.75,374.88]],[[167.81,371.01],[169.30,368.80]]];
  for(const [a,b] of links){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const link=yard(art,(a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.atan2(dz,dx));
    const base=link.rectangle(0,0,length,.58);
    art.prism(base,y+.62,.51,'#d6d3c6','#c4b79f',[],'architectural');
    art.prism(link.rectangle(0,0,length,.63),y+1.13,.055,'#ddd5c2','#c1b196',[],'architectural');
    for(const face of walls(art,base).filter(face=>face.length>1)){
      const count=Math.round(length/.33);
      for(let cell=0;cell<count;cell++)doorOn(art,face,(cell+.5)/count,y+.765,.19,.21,'#ded8c9',blue,'round');
    }
  }
  for(const wing of wings){
    const w=frame(wing),hy=art.floor(w.x,w.z);
    art.prism(wing,hy-.12,1.71,'#d8d5c9','#c6c3b8',[],'architectural');
    museumWingRoof(art,wing,hy);
    const faces=walls(art,wing),main=edgeFacing(faces,.08,-1);
    for(const face of faces){
      if(face.length<.70)continue;
      face.ledge(.017,.983,hy+1.55,hy+1.60,.061,'#e7e1d3');
      face.ledge(0,1,hy+.76,hy+.816,.049,band);
      const n=Math.max(2,Math.round(face.length/.58));
      for(let bay=0;bay<n;bay++){
        const t=(bay+.5)/n;
        for(const h of [.21,.96]){
          if(face===main&&bay===Math.floor(n/2)&&h<.50)continue;
          const lit=(bay+Math.round(h))%4===1;
          doorOn(art,face,t,hy+h,face.length/n*.67,.366,'#ded7c8',lit?'#b7ad8c':'#6b858a','round',lit);
        }
        face.ledge(t-.46/n,t-.37/n,hy+.16,hy+1.53,.043,'#dad4c7');
      }
    }
    doorOn(art,main,.5,hy+.045,.52,.58,'#e3dccd','#657f83','round',true);
    const [px,,pz]=main.point(.5,hy,.32);
    art.uplight(px,pz,3.1,5.9);
    yield;
  }
  for(const [px,pz] of [[157,371.62],[160.7,369.36],[164.3,367.98],[169,367.1],[151.8,374.1]]){
    art.tree(px,pz,1.16,'#698461',true);
    const y=art.floor(px,pz);
    art.box(px+.35,pz+.31,1.08,.511,.07,y+.042,'#b0ab8f',angle);
    art.box(px+.35,pz+.31,.951,.427,.081,y+.070,'#7f936a',angle);
  }
}

export const heritageBuilders={tombs,fort,palace,museum};

