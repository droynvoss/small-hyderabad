import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { CampusStructure } from './campus-site-models';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { doorOn, flutedColumn, yard } from './heritage-district-kit';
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

function terraceRing(points:Ring,amount:number):Ring {
  const [x,z]=middle(points);
  return exterior(points).map(([a,b])=>[x+(a-x)*amount,z+(b-z)*amount]);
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
    art.prism(footprint,y,height,'#ddd3bd','#c2bba7');
    art.box(f.x,f.z,f.w*1.012,f.d*1.009,.10,y+height-.04,'#e0d8c3',f.angle);
    const bays=i===0?5:Math.min(12,Math.max(4,Math.round(f.w/.61)));
    facade(art,footprint,y+.06,height*.56,bays,'north','#e1d5bc','#f0e5cb','#68695d');
    facade(art,footprint,y+.06,height*.56,bays,'south','#e1d5bc','#f0e5cb','#68695d');
    if(i===0||i===5){
      const [x,z]=f.at(0,-f.d*.49);
      pillars(art,x,z,f.w*.86,0,f.angle,y+.07,height*.55,8);
      art.box(x,z,f.w*.96,.48,.08,y+height*.58,'#eee2c8',f.angle);
      const w=f.w*.54;
      art.box(f.x,f.z,w,f.d*.65,.29,y+height-.01,'#dbd1ba',f.angle);
      for(const side of [-1,1]){
        const [tx,tz]=f.at(side*f.w*.44,-f.d*.33);
        domeTower(art,tx,tz,y+height-.02,.48,.26,'#e2d7bf','#d6c8ad');
      }
      facade(art,footprint,y+height*.61,height*.35,5,'north','#d9ceb6','#f0e4c9','#77766a');
      for(let j=0;j<=18;j++){
        const [tx,tz]=f.at((j/18-.5)*f.w*.93,-f.d*.46);
        art.box(tx,tz,.055,.07,.126,y+height+.075,'#e7d7b8',f.angle);
      }
      const front=edgeFacing(walls(art,footprint),.11,-1),q=yard(art,f.x,f.z,-f.angle);
      const arches=i===0?5:7;
      for(let bay=0;bay<arches;bay++){
        const t=(bay+.5)/arches,w=front.length/arches;
        doorOn(art,front,t,y+.11,w*.82,height*.57,'#eee3c7','#77786b','scallop',bay%2===1);
        front.ledge(t-.36/arches,t+.36/arches,y+height*.695,y+height*.73,.09,'#b6a88d');
        doorOn(art,front,t,y+height*.736,w*.48,height*.17,'#ebdec2','#8a8677','round');
        const [x,,z]=front.point((bay+.1)/arches,y,.091);
        flutedColumn(art,x,z,y+.12,height*.54,.040,'#e5d4b7','#e9dec5');
        if(bay%2===0){
          const [u,,v]=front.point(t,y,.40);
          art.uplight(u,v,3.2,6.2);
        }
      }
      front.ledge(.012,.988,y+height*.673,y+height*.714,.124,'#f1e6ca');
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
  wallRun(art,grounds[4],.12,.38,false);
  const x=64.31,z=507.6,y=art.floor(x,z);
  art.box(x,z,.64,.72,1.38,y,'#d4c3a8',-.1);
  art.box(x,z,.78,.84,.08,y+1.34,'#ede2c8',-.1);
  art.dome(x,z,.29,.43,y+1.41,'#d4c7ad');
  art.arch(x,z-.37,y+1.02,.22,.22,-.1,'#eee3c7',false);
  art.beam([x,y+1.12,z-.374],[x+.041,y+1.168,z-.376],.012,'#7a7460');
  finial(art,x,z,y+1.79,.30);
  for(const v of [-.26,.26]){
    art.box(x+v,z-.372,.047,.031,1.02,y+.145,'#e5d9bd');
    art.uplight(x+v,z-.57,2.4,5);
  }
}

function *museum(art:SiteArt,geo:SiteSurvey) {
  const [central,...wings]=geo.shapes!;
  const white='#e1dfd2', band='#c4c2b5', blue='#54727d';
  const y=art.floor(163.7,373.8);
  art.prism(central,y-.12,1.70,white,'#c0bdaf');
  art.prism(terraceRing(central,.885),y+1.58,.12,'#dcd8ca','#c5c4b9');
  for(const wing of [
    [[157.64,374.28],[161.29,373.09],[162.47,375.98],[160.60,377.64]],
    [[165.20,372.32],[169.88,371.01],[170.84,374.00],[167.46,375.27]],
  ] satisfies Ring[]){
    const f=frame(wing);
    art.prism(wing,y+1.69,.087,'#c1bfb0','#bcbcaf');
    for(let i=0;i<10;i++){
      const u=(i/9-.5)*f.w*.88;
      const [x,z]=f.at(u,0);
      if(pointInPolygon(x,z,wing))art.box(x,z,.045,f.d*.62,.026,y+1.778,'#ccc9ba',f.angle);
    }
  }
  // The main elevation follows the river-facing chord of the curved gallery.
  const left:MapPoint=[157.58,373.69],right:MapPoint=[166.92,369.69];
  const dx=right[0]-left[0],dz=right[1]-left[1],length=Math.hypot(dx,dz);
  const angle=-Math.atan2(dz,dx), nx=dz/length,nz=-dx/length;
  const [x,z]:MapPoint=[(left[0]+right[0])/2,(left[1]+right[1])/2];
  art.box(x,z,length+.18,.30,1.91,y-.12,'#e0ded2',angle);
  for(let i=0;i<15;i++){
    const t=(i+.5)/15,px=left[0]+dx*t,pz=left[1]+dz*t;
    if(i>=6&&i<=8)continue;
    for(const h of [.24,.91]){
      art.arch(px+nx*.171,pz+nz*.171,y+h,.29,.48,angle,blue,false,'glass');
    }
    art.box(px+nx*.19,pz+nz*.19,.044,.026,1.61,y,white,angle);
  }
  art.box(x,z,length+.28,.37,.09,y+1.72,'#ede7d6',angle);
  const ax=x+nx*.27,az=z+nz*.27;
  art.box(ax,az,1.88,.63,2.01,y,white,angle);
  art.arch(ax+nx*.333,az+nz*.333,y+.06,1.43,1.55,angle,'#efe8d6');
  art.arch(ax+nx*.348,az+nz*.348,y+.10,1.09,1.33,angle,'#56717a',false,'glass');
  domeTower(art,ax,az,y+1.97,1.64,.64,'#e8e1d0','#839ea8');
  const front=yard(art,x,z,-angle);
  for(const side of [-1,1]){
    const [px,pz]=front.at(side*.58,-.60);
    flutedColumn(art,px,pz,y+.062,1.62,.074,'#ddd7c9','#f1e9d9');
  }
  const facadePanel=edgeFacing(walls(art,front.rectangle(0,-.495,1.86,.13)),nx,nz);
  facadePanel.panel(.16,.84,y+1.67,y+1.792,'#8d9a99','solid',.03);
  word(facadePanel,'SALAR JUNG MUSEUM',.5,y+1.73,.020,'#f1e6d0',false,.033,'lamp');
  for(let i=0;i<15;i++){
    if(i>=6&&i<=8)continue;
    const t=(i+.5)/15,px=left[0]+dx*t,pz=left[1]+dz*t;
    for(const h of [.237,.907]){
      art.arch(px+nx*.161,pz+nz*.161,y+h,.40,.506,angle,'#ece5d6',false);
      art.box(px+nx*.177,pz+nz*.177,.019,.020,.32,y+h+.041,'#c7c6b9',angle);
      if(i%5===2)art.arch(px+nx*.181,pz+nz*.181,y+h+.064,.148,.33,angle,'#b7ac89',false,'lamp');
    }
  }
  for(const t of [.067,.931]){
    const tx=left[0]+dx*t,tz=left[1]+dz*t;
    domeTower(art,tx,tz,y+1.69,.76,.35,white,'#d8cfbd');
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
  for(const wing of wings){
    const w=frame(wing),hy=art.floor(w.x,w.z);
    art.prism(wing,hy-.12,1.71,'#cecabc','#bcb9ad');
    const faces=walls(art,wing),main=edgeFacing(faces,.08,-1);
    const q=yard(art,w.x,w.z,-w.angle);
    q.box(0,-w.d*.23,w.w*.81,w.d*.39,.09,hy+1.645,'#d8d3c6');
    q.box(0,w.d*.245,w.w*.82,w.d*.36,.10,hy+1.64,'#c4c4b6');
    q.box(0,0,w.w*.41,w.d*.20,.16,hy+1.67,'#d0cabc');
    roofEdge(art,wing,hy+1.627,'#e2dac8',.071);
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

