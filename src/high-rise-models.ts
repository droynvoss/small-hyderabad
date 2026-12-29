import { hallRoof, streetElevation } from './street-elevations';
import survey from './high-rise-survey.json';
import { highRiseSites, type HighRiseKey } from './high-rise-places';
import { districtGrounds } from './district-grounds';
import { walls, facadeMark, type Wall } from './hitec-facade';
import { frame, rectangularPad, type SiteArt, type Ring, type Point3 } from './site-model-kit';

type Block={p:Ring,n:number,front:number,core:[number,number,number],depth:number};
type Layout={blocks:Block[],paint:keyof typeof palettes,office:boolean,trees:number[][],beds:Ring[][],
  plots?:Ring[],courts?:[number,number,number][],rails:Ring[],paths:[Ring,number][],parking:[number,number,number][]};
const layouts=survey as unknown as Record<string,Layout>;

// Render each development as one destination, keeping the separate block outlines
// and floor counts for both the streamed model and its distant silhouette.
const palettes={
  sand:['#eddec7','#b08568','#476876'],rust:['#f2e6d4','#ac6348','#406272'],
  ivory:['#faf6eb','#9a9a94','#4a7082'],slate:['#ede8de','#686e77','#416479'],
  lemon:['#feefce','#d2a065','#426171'],wheat:['#e3d3b9','#9e7353','#416774'],
  rose:['#f1dfd1','#bb826f','#576876'],blue:['#ced8dc','#456173','#38718c'],
  ocean:['#d5dcda','#2e5361','#266783'],stone:['#dad4c6','#918478','#3f6471'],
};

// Bay widths use the same 10 m map units as the footprint. The rhythm
// describes the deep parts of a frontage rather than changing its outline.
type Rhythm='paired'|'ribbon'|'loggia'|'frame'|'screen'|'stilt'|'curtain'|'arcade';
type Treatment=[rhythm:Rhythm,bay:number,trim:string,render?:string];
const treatments:Partial<Record<string,Treatment>>={
  'qualitas-nestilo':['ribbon',.54,'#bf9974','#faf4ea'],
  'dr-reddys-foundation':['curtain',.38,'#677881'],
  'alpine-heights':['paired',.47,'#ad7763'],
  'kanthi-shikhara':['loggia',.55,'#bc8b63'],
  'sriniketan-ameerpet':['ribbon',.49,'#c4ac90'],
  'reliance-jubilee':['paired',.51,'#93524c'],
  'rn-fort-view':['stilt',.46,'#ac735a'],
  'xeno-summit':['frame',.56,'#647383'],
  'ibm-infra-majestic':['paired',.47,'#aa7a66'],
  'madina-towers':['loggia',.51,'#977d69'],
  'chitrapuri-hig':['paired',.49,'#bea27e','#f2e8d7'],
  'chitrapuri-housing':['stilt',.46,'#b78268','#edddc8'],
  'orion-b3':['curtain',.46,'#bdc8c6'],
  'auro-kohinoor':['ribbon',.61,'#636a76','#f5efe5'],
  'hitec-staff-housing':['paired',.43,'#ad875f'],
  'smr-vinay-fountainhead':['frame',.57,'#c5a989','#fbf5e9'],
  'meenakshi-ecopark':['curtain',.48,'#9badb0'],
  'smr-vinay-symphony':['loggia',.53,'#a6886c'],
  'aditya-imperial-heights':['frame',.56,'#b7ac9c','#faf6ed'],
  'ark-towers':['ribbon',.52,'#ddac9f','#fff8ed'],
  'lakshmis-emperia':['screen',.57,'#a86b42','#f8f1e8'],
  'buddhas-virtue-heights':['paired',.51,'#b59874','#f9f0dc'],
  'candeur-40':['frame',.55,'#666b73','#f4f3eb'],
  'phoenix-285-t6':['curtain',.57,'#eef3ed'],
  'hill-ridge-springs':['loggia',.52,'#e3c88b','#fff8e6'],
  'aparna-serene-park':['ribbon',.53,'#767976'],
  'urbanrise-spring':['frame',.51,'#bd7255'],
  'phoenix-285':['curtain',.53,'#e5ece6'],
  'jayabheri-the-peak':['ribbon',.58,'#faf7eb','#fffdf7'],
  'jayabheri-the-summit':['frame',.56,'#dcd7cb','#fffdf7'],
  'trishala-saffron':['stilt',.55,'#a5724a','#f9f7f2'],
  'aparna-cyber-commune':['paired',.52,'#907466','#f6f4eb'],
  'aparna-cyberzon':['loggia',.53,'#c3a680','#f7efdd'],
  'aparna-cyberlife':['frame',.54,'#929ca0','#f6f6ec'],
  'aparna-cyberscape':['ribbon',.59,'#b7a287','#fff8ed'],
  'jains-sri-ram-gardens':['screen',.57,'#83878a','#efefe6'],
  'babukhan-estates':['arcade',.44,'#847d76'],
  'chandra-vihar-abids':['arcade',.43,'#b3aa99','#f5f0e7'],
  'amarchand-sharma':['paired',.51,'#ac8866'],
  'om-sree-brilliance':['screen',.61,'#8d8477'],
  'janapriya-kapra':['stilt',.48,'#967055','#f4ede0'],
  'mantri-celestia':['loggia',.52,'#b3b2ab','#f7f5ea'],
  'deccan-towers-basheerbagh':['arcade',.4,'#968679'],
  'manjira-heights':['paired',.52,'#bf956f'],
  'namitha-everest':['loggia',.51,'#477e9c','#eee2c7'],
  'tnr-vaishnovi-sikhara':['screen',.49,'#969da1','#f4f2ea'],
  'usd-arcade':['stilt',.46,'#927458'],
  'rv-dharmista':['paired',.51,'#caaa79'],
};

function entrance(face:Wall,base:number,step:number,depth:number,trim:string,wall:string){
  const {length,ledge,panel,art,point}=face;
  const half=Math.min(.34,.29/length),left=.5-half,right=.5+half;
  const lintel=base+step*.86,roof=depth>.08?depth:.044;
  panel(left,right,base,lintel,'#1e4353','glass',.026);
  for(const t of [left,.5,right])panel(t-half*.025,t+half*.025,base,lintel,wall,'metal',.034);
  panel(left,right,base+step*.65,base+step*.69,wall,'metal',.035);
  ledge(left-half*.25,right+half*.25,lintel,base+step,roof,trim);
  panel(left-half*.22,right+half*.22,lintel+.004,lintel+.017,'#ffe7ba','window-light',roof+.005);
  if(depth<.10)return;
  // Keep the columns out of the approach, even on a narrow return wall.
  if(half*length>.206)for(const t of [left-half*.116,right+half*.116]){
    const [x,,z]=point(t,base,depth-.04),y=art.floor(x,z);
    if(lintel>y)art.box(x,z,.046,.046,lintel-y,y,wall,Math.atan2(face.nx,face.nz));
  }
  for(const t of [.5-half*.09,.5+half*.09])panel(t-.008,t+.008,base+step*.3,base+step*.53,'#c5a16e','metal',.039);
}

function elevation(face:Wall,block:Block,base:number,step:number,layout:Layout,id:string,entry:boolean){
  const {length,point,panel,ledge,art}=face;
  if(length<.205)return;
  const [rhythm,bayWidth,trim,wall=palettes[layout.paint][0]]=treatments[id]??
    [layout.plots?(block.n>=9?'loggia':block.n>=5?'stilt':'paired'):'paired',.48,palettes[layout.paint][1]];
  const curtain=rhythm==='curtain',arcade=rhythm==='arcade',modern=curtain||rhythm==='ribbon'||rhythm==='frame';
  const glass=id.startsWith('phoenix-285')?'#20465c':palettes[layout.paint][2];
  const reflected=curtain?'#49788c':'#63818a';
  const top=base+step*block.n,first=base+step;
  const count=Math.max(1,Math.min(20,Math.round(length/bayWidth)));
  const quad=(a:number,b:number,y:number,h:number,d:number)=>{
    const q=[point(a,y,d),point(a,y+h,d),point(b,y+h,d),point(b,y,d)];
    return face.textDirection>0?q.reverse():q;
  };
  const rails:Point3[][]=[],slabs:Point3[][]=[],shades:Point3[][]=[];
  // Single panes preserve the room attribute of the glass shader. An
  // emissive-only pane vanishes entirely in daylight.
  for(let bay=0;bay<count;bay++){
    const side=Math.min(bay,count-1-bay);
    const core=count>2&&side===Math.floor((count-1)/2);
    const pier=!curtain&&(arcade?side%4===1:core&&rhythm!=='ribbon');
    const balcony=!layout.office&&!pier&&length>.53&&(modern||side%3!==1||rhythm==='loggia');
    const margin=curtain?.023:pier?.25:balcony?.08:.176;
    const a=(bay+margin)/count,b=(bay+1-margin)/count;
    if(pier)panel(bay/count,(bay+1)/count,first,top,trim,'solid',.007);
    if(curtain&&bay>0){
      const t=bay/count,w=.012/length;
      if(bay%4===0)ledge(t-w,t+w,first,top,.051,trim);
      else panel(t-w*.55,t+w*.55,first,top,'#738d97','metal',.028);
    }
    const screen=rhythm==='screen'&&pier;
    if(screen)for(let i=1;i<5;i++){
      const t=(bay+i/5)/count;
      ledge(t-.009/length,t+.009/length,first,top,.043,wall);
    }
    const tall=balcony||curtain;
    for(let floor=1;floor<block.n;floor++){
      const y=base+floor*step;
      const bright=curtain?(bay+1)%5===0:(bay*3+floor*5)%13<2;
      art.surface(quad(a,b,y+step*(tall?.09:.21),step*(curtain?.84:balcony?.72:.54),.016),bright?reflected:glass,'glass');
      if(balcony){
        rails.push(quad(a,b,y+.03,step*.26,.046));
        if(!modern)slabs.push(quad(a,b,y,.034,.051));
      }else if(pier&&(arcade||id==='jains-sri-ram-gardens')){
        for(let k=0;k<3;k++)shades.push(quad(a,b,y+step*(.29+k*.18),.017,.023));
      }
    }
  }
  if(modern&&length>.53){
    const phoenix=id.startsWith('phoenix-285');
    for(let floor=1;floor<block.n;floor++){
      const y=base+step*floor;
      if(curtain&&(phoenix?floor%4===1:floor===1||floor===block.n-1))
        ledge(.002,.998,y-.034,y+.021,.058,trim);
      else slabs.push(quad(.002,.998,y-.006,curtain?.034:.039,.052));
    }
  }
  if(rails.length)art.surfaces(rails,modern?'#83a4aa':'#b6bcb7','metal');
  if(slabs.length)art.surfaces(slabs,curtain?'#526f7c':rhythm==='ribbon'?trim:wall);
  if(shades.length)art.surfaces(shades,wall);
  // Recessed stilt parking and glazed commercial bases, set behind the
  // front piers. Leave an opening exactly where the surveyed walk meets us.
  const commercial=layout.office||id==='jains-sri-ram-gardens';
  panel(.01,.99,base+.014,first-.018,commercial?'#294e61':'#5a5a54',commercial?'glass':'solid');
  if(length>1.25){
    const piers=Math.ceil(length/(commercial?.61:.76));
    for(let i=1;i<piers;i++){
      const t=i/piers;
      if(entry&&Math.abs(t-.5)*length<.39)continue;
      ledge(t-.025/length,t+.025/length,base,first-.018,.036,wall);
    }
  }
  if(entry){
    entrance(face,base,step,block.depth,trim,wall);
    if(curtain&&length>3){
      const half=Math.min(.22,1.21/length);
      ledge(.5-half,.5+half,base+step*1.9,base+step*2.06,Math.max(.072,block.depth*.89),trim);
      for(const side of [-1,1]){
        const t=.5+side*half;
        ledge(t-.051/length,t+.051/length,base,base+step*1.9,.078,trim);
      }
    }
  }
  if(length<.72)return;
  const framed=rhythm==='frame'||rhythm==='screen';
  const edge=Math.min(.065,(framed?.121:.064)/length);
  if(framed||curtain||count>=4){
    // The piers meet the ground and the underside of the crown. Leave
    // off hidden caps and keep the front plus the two visible returns.
    const d=framed?.068:.042,cap=top-.033;
    for(const a of [0,1-edge]){
      const side=(t:number)=>[point(t,base),point(t,cap),point(t,cap,d),point(t,base,d)];
      art.surfaces([quad(a,a+edge,base,cap-base,d),side(a),side(a+edge).reverse()],trim);
    }
  }
  ledge(0,1,top-.033,top+.046,.072,modern?wall:trim);
  if(rhythm==='frame'&&block.n>12&&length>1.4){
    for(let floor=block.n-5;floor>2;floor-=6){
      const y=base+step*floor;
      ledge(edge,1-edge,y-.027,y+.044,.067,trim);
    }
  }
  if((rhythm==='frame'||rhythm==='loggia')&&count>=5){
    for(const side of [1,count-1]){
      const t=side/count;
      ledge(t-.022/length,t+.022/length,first,top-.033,.061,trim);
    }
  }
  if(id==='chandra-vihar-abids'&&length>3){
    for(const [i,k] of [[.1,6],[.37,4],[.74,7],[.9,3]]){
      const y=base+k*step;
      ledge(i-.095/length,i+.095/length,y-.028,y+.068,.067,'#dbd6ca');
      panel(i-.063/length,i+.063/length,y-.01,y+.046,'#707879','metal',.074);
    }
  }
}

// RV Nirmaan's elevation has projecting white frames staggered across
// the balcony stacks, with ochre piers framing the two wings.
function dharmista(face:Wall,base:number,step:number){
  const W=face.length,wide=W>4,n=wide?8:3;
  for(let i=0;i<n;i++){
    const left=i/n,right=(i+1)/n;
    face.ledge(left,left+.095/n,base,base+step*15.24,.062,i%3===0?'#d4af76':'#f8f5ed');
    if(i%2===1){
      const start=base+step*(3+((i*5)%9)),end=start+step*1.19;
      const a=(i-.45)/n,b=(i+.93)/n;
      for(const y of [start,end])face.ledge(a,b,y,y+.048,.085,'#fffdf8');
      for(const x of [a,b-.043/W])face.ledge(x,x+.043/W,start,end,.085,'#fffdf8');
    }
  }
}

// Large corporate slabs have room for paired screened cooling banks.
// Both banks fit in the 2.9-unit interior of these surveyed roof plans.
function plantDeck(art:SiteArt,x:number,z:number,y:number,angle:number){
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const side of [-1,1]){
    const along=side*1.51;
    const a=x+along*c,b=z-along*s;
    art.box(a,b,1.05,2,.154,y,'#687881',angle);
    for(const t of [-.47,.47]){
      const u=a+s*t,v=b+c*t;
      art.box(u,v,.863,.865,.101,y+.154,'#acb7b8',angle);
      art.cylinder(u,v,.317,.025,y+.255,'#455963',12);
      art.cylinder(u,v,.128,.016,y+.28,'#899599',8);
    }
    for(const t of [-.48,.48]){
      art.box(a+t*c,b-t*s,.062,2,.136,y+.154,'#c9c6bd',angle);
    }
    art.box(x+side*.715*c,z-side*.715*s,.645,.22,.088,y,'#9aabae',angle);
  }
}

// Keep the entire assembly in the building's local axes. The surveyed core
// is a safe inscribed circle on stepped roofs, but can be off-centre on slabs.
function rooftop(art:SiteArt,block:Block,top:number,layout:Layout,id:string){
  const f=frame(block.p);
  const [cx,cz,r]=block.core;
  const wall=treatments[id]?.[3]??palettes[layout.paint][0],accent=treatments[id]?.[2]??palettes[layout.paint][1];
  const slab=block.p.length===4&&block.p.every(([x,z])=>{
    const a=x-f.x,b=z-f.z,c=Math.cos(f.angle),s=Math.sin(f.angle);
    return Math.abs(Math.abs(a*c-b*s)-f.w/2)<.01&&Math.abs(Math.abs(a*s+b*c)-f.d/2)<.01;
  });
  const centres=id==='rv-dharmista'?[f.at(-f.w*.268,0),f.at(f.w*.268,0)]:slab?[[f.x,f.z]]:[[cx,cz]];
  const u=Math.cos(f.angle)*r,v=-Math.sin(f.angle)*r;
  for(const [x,z] of centres){
    if(id==='orion-b3'||id==='meenakshi-ecopark'||id.startsWith('phoenix-285'))
      plantDeck(art,x,z,top,f.angle);
    art.box(x,z,r*1.9,r*1.6,.205,top,accent,f.angle);
    art.box(x,z,r*2,r*1.68,.028,top+.205,wall,f.angle);
    if(r<=.18)continue;
    // Vent slots wrap the lift overrun, inside the same surveyed core as
    // the tanks. Use the local roof axes, including on the splayed slabs.
    const at=(a:number,b:number,h:number):Point3=>[x+u*a-v*b,top+h,z+v*a+u*b];
    for(const side of [-1,1])for(const h of [.103,.147])
      art.surface([at(-.73,side*.814,h),at(.73,side*.814,h),at(.73,side*.814,h+.022),at(-.73,side*.814,h+.022)],'#465355');
    if(id==='aparna-serene-park'){
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const a=i*.615-.92,b=j*.73-.72;
        const cell=(s:number,t:number)=>at(s,t,.3+.06*t);
        art.surface([cell(a,b),cell(a+.595,b),cell(a+.595,b+.7),cell(a,b+.7)],'#29475c','metal');
      }
      for(const b of [-.57,.57])
        art.box(x-v*b,z+u*b,r*1.72,.032,.067+.06*b,top+.233,'#909ba0',f.angle);
      continue;
    }
    if(id==='om-sree-brilliance'){
      for(const a of [-.85,.85])for(const b of [-.69,.69])
        art.box(x+u*a-v*b,z+v*a+u*b,.038,.038,.25,top+.233,accent,f.angle);
      for(const b of [-.69,.69])art.box(x-v*b,z+u*b,r*1.94,.06,.046,top+.483,accent,f.angle);
      for(let i=-4;i<=4;i++)art.box(x+u*i*.219,z+v*i*.219,.044,r*1.68,.03,top+.529,wall,f.angle);
      continue;
    }
    for(const side of [-1,1]){
      if(layout.office){
        const a=x+side*u*.48,b=z+side*v*.48;
        art.box(a,b,r*.78,r*1.26,.093,top+.233,'#879498',f.angle);
        for(const d of [-.27,.27])art.cylinder(a-v*d,b+u*d,r*.231,.018,top+.326,'#41525a',10);
      }else{
        art.cylinder(x+side*u*.43,z+side*v*.43,r*.28,.091,top+.233,'#71828a',10);
      }
    }
  }
}

function approaches(art:SiteArt,layout:Layout,trim:string){
  const ends=layout.rails.flatMap(r=>[r[0],r[r.length-1]]);
  for(const [path,width] of layout.paths){
    // Inset paving leaves a continuous kerb and follows the terrain.
    art.path(path,width,.055,'#989489');
    const [x,z]=path[path.length-1],[a,b]=path[path.length-2];
    const len=Math.hypot(x-a,z-b);
    art.grade(rectangularPad((x+a)*.5,(z+b)*.5,len,width-.057,-Math.atan2(z-b,x-a)),.064,layout.office?'#bdb6a9':'#c6b598');
    if(len<.23)continue;
    // Only cap actual fence ends flanking an opening. A short path on
    // an open court must not acquire a pair of floating gateposts.
    const dx=(x-a)/len,dz=(z-b)/len;
    for(const [u,v] of ends){
      const side=Math.abs((u-x)*dz-(v-z)*dx);
      if(side<width*.5+.055||side>width*.5+.255||Math.abs((u-x)*dx+(v-z)*dz)>.16)continue;
      const y=art.floor(u,v),angle=-Math.atan2(dz,dx);
      art.box(u,v,.092,.092,.225,y,trim,angle);
      art.box(u,v,.106,.106,.023,y+.225,'#f4ecd7',angle);
    }
  }
  // Underplant the mature trees without expanding their surveyed canopy.
  for(let i=0;i<layout.trees.length;i+=3){
    const [x,z,h]=layout.trees[i];
    if(h<.51)continue;
    const y=art.floor(x,z)+.054;
    art.rock(x,z,h*.186,.071,y,'#486b43',i);
    art.rock(x+Math.sin(i)*.055,z+Math.cos(i)*.055,h*.119,.088,y+.012,'#708b43',i+1);
  }
}

// Divided estates use a separate gate and drive per parcel. Public lanes
// between them keep their original road surface and pedestrian access.
function* community(art:SiteArt,layout:Layout){
  for(const rim of layout.plots!){
    art.grade(rim,.026,'#d6d0bd');
    yield;
  }
  for(const rail of layout.rails){
    for(const [x,z] of [rail[0],rail[rail.length-1]]){
      const y=art.floor(x,z)+.027;
      art.box(x,z,.13,.13,.243,y,'#b99f81');
      art.box(x,z,.16,.16,.028,y+.243,'#f5edd7');
      art.cylinder(x,z,.043,.055,y+.271,'#ede4bf',8);
    }
  }
  for(const [x,z,r] of layout.courts??[]){
    art.grade(rectangularPad(x,z,r*1.4,r*1.4,0),.046,'#709658');
    art.path([[x-r*.7,z],[x+r*.7,z]],.144,.056,'#d2ba94');
    for(const sign of [-1,1]){
      const u=x+sign*r*.37,v=z+sign*r*.34;
      art.tree(u,v,r*.76,'#558245',false);
      const a=x-sign*r*.31,b=z+sign*r*.26;
      const floor=art.floor(a,b);
      art.box(a,b,.24,.071,.034,floor+.085,'#aa794e');
      for(const dx of [-.087,.087])art.box(a+dx,b,.027,.058,.05,floor+.04,'#595b58');
    }
    art.uplight(x,z,r*.7,2);
    yield;
  }
}

function* build(art:SiteArt,id:string,heights:number[]){
  const layout=layouts[id];
  if(layout.plots)yield* community(art,layout);
  const treatment=treatments[id];
  const wall=treatment?.[3]??palettes[layout.paint][0];
  for(const [outer,...holes] of layout.beds)art.grade(outer,.032,'#659957',holes);
  if(treatment)approaches(art,layout,treatment[2]);
  else for(const [path,width] of layout.paths)art.path(path,width,.055,'#99968b');
  for(const [i,[x,z,angle]] of layout.parking.entries()){
    art.grade(rectangularPad(x,z,.48,.248,-angle),.061,'#bdb8aa');
    art.parkVehicle('car',x,z,angle,.4,.077,['#d4d9da','#763324','#3e596a','#f1ede3'][i%4]);
  }
  districtGrounds(art,{beds:[],trees:layout.trees,rails:layout.rails});
  yield;
  for(const [i,block] of layout.blocks.entries()){
    const [x,z]=block.core;
    const base=art.floor(x,z);
    // Source roof IDs and the rebuilt wings need not correspond one to one.
    const height=layout.plots?block.n*.32:heights[i],top=base+height;
    const foot=Math.min(base,...block.p.map(([u,v])=>art.floor(u,v)))-.035;
    art.prism(block.p,foot,top-foot,wall,'#cbc8be');
    const faces=walls(art,block.p);
    if(!hallRoof(id,faces,top,i))rooftop(art,block,top,layout,id);
    for(const [j,face] of faces.entries()){
      if(!streetElevation(id,face,base,height,j===block.front,i))
        elevation(face,block,base,height/block.n,layout,id,j===block.front);
      if(id==='rv-dharmista'&&face.length>2){
        dharmista(face,base,height/block.n);
        if(j===block.front){
          face.panel(.18,.39,base,base+.30,'#26333c','solid',.023);
          face.ledge(.15,.42,base+.30,base+.34,.106,'#ede3c9');
        }
      }
      if(j%8===7)yield;
    }
    if(id==='candeur-40'&&i===1){
      const f=faces[block.front];
      const w=Math.min(1.34,f.length*.75);
      if(w>.62){
        f.ledge(.08,.92,top-.31,top-.045,.064,'#324759');
        facadeMark(f,'CANDEUR',.5,top-.18,w,.135,.078,'#faf3e1',false,null);
      }
    }
    yield;
  }
}

export const highRiseBuilders=Object.fromEntries(highRiseSites.map(site=>
  [site.key,(art:SiteArt)=>build(art,site.id,site.footprintHeights!)]
)) as Record<HighRiseKey,(art:SiteArt)=>Generator<void>>;
