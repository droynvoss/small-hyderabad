import { gate, perimeter } from './campus-arrivals';
import { parking, promenade } from './campus-landscape';
import { edgeFacing, facadeMark, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { Factory, FactoryKey } from './factory-places';
import { factorySites } from './factory-places';
import survey from './factory-plans.json';

type Block=[outline:Ring,heightOrFloors:number,style:string,direction:MapPoint];
type Campus={
  ring:Ring;blocks:Block[];walks:Ring[];drives:Ring[];walls:Ring[];gates:[number,number,number,number][];
  trees:Ring;landscape:Ring[][];details:[number,number,number?][];bays:[number,number,number,number,number][];
};
// Surveyed in map units. Roof pitches, floor counts and finishes are visual estimates.
const plans=survey as unknown as Record<Factory,Campus>;
type Finish=[caption:string,stone:string,glass:string,accent:string,cladding:string,roof:string];
const finishes:Record<Factory,Finish>={
  gland:['GLAND','#f5f2e6','#527481','#df6728','#e4e5dd','#dbdad1'],
  toshiba:['TOSHIBA','#dedfdf','#4b6876','#bb2437','#aaaeb1','#c7c5bc'],
  msn:['MSN LABS','#e9e6dc','#6d9096','#265d93','#c8d5d4','#e2ddd1'],
  paint:['ASIAN PAINTS','#eee9d9','#517897','#9b365b','#7c9db8','#b8c6d0'],
  aragen:['ARAGEN','#e7ebeb','#346377','#204765','#a6b6bb','#c9cecd'],
  coke:['COCA COLA','#4281ad','#214967','#c62b31','#5294bd','#e4e1d2'],
  hetero:['HETERO','#dedfdd','#3d6578','#135690','#c5d0dd','#87a7be'],
  vimta:['VIMTA','#ece9dc','#436c83','#197562','#c7c5bc','#dfdace'],
  aizant:['AIZANT','#e6ded2','#416474','#176a77','#a7bdbf','#c6caca'],
  cyient:['CYIENT DLM','#dfcfad','#366481','#294b62','#b1b4ae','#d7d3c3'],
  ncl:['NCL','#e5e4dd','#405c72','#276897','#c7c8c0','#e2dfd0'],
  gcet:['GCET','#f3ce69','#4a6169','#903d26','#c9c7be','#ded6bf'],
  hitam:['HITAM','#bc734e','#344d4c','#236d4b','#b98966','#d9cdbb'],
  teja:['TEJA','#eee3ce','#485e67','#215a93','#98b1c1','#c1bfb8'],
  myntra:['MYNTRA','#ebe9da','#495767','#d42664','#dfdbcf','#e8e2d3'],
  delhi:['DELHIVERY','#e6e6de','#354d52','#34383a','#b6bbbc','#d7d6c9'],
  sgm:['SGM','#efb691','#525151','#8b4331','#ccab88','#e2d4bf'],
  veer:['VEERAMANI','#f5e5ca','#405f70','#b02e30','#d2c5a9','#b8b7ab'],
  vem:['VEM','#e6e7df','#365d77','#255892','#bbcbd5','#e0dbcc'],
  vnr:['VNR VJIET','#edece5','#335678','#284c78','#cfcdb9','#d1cbbf'],
};
const ivory='#f6f3df';

function signage(face:Wall,caption:string,top:number,accent:string){
  if(caption==='VEERAMANI'){
    const h=Math.min(.412,face.length*.24),half=h*1.42/face.length;
    face.ledge(.5-half,.5+half,top-h*1.16,top+.01,.083,'#fffafa');
    facadeMark(face,caption,.5,top-h*.55,h*2.45,h,.095,'#b71c21');
    return;
  }
  if(caption==='COCA COLA'){
    // Fit the script to the plaque at its actual 3.19:1 aspect ratio.
    const height=Math.min(.46,face.length*.72/3.19),half=height*1.84/face.length;
    face.ledge(.5-half,.5+half,top-height*1.18,top+height*.05,.083,accent);
    facadeMark(face,caption,.5,top-height*.565,height*3.19,height,.095,'#fff9ed');
    return;
  }
  const size=Math.min(.054,face.length*.78/(caption.length*4));
  const half=size*(caption.length*2+1)/face.length;
  face.ledge(.5-half,.5+half,top-size*6.5,top+size*.5,.083,accent);
  word(face,caption,.5,top-size*3,size,ivory,false,.092,'lamp');
}

function* offices(art:SiteArt,key:Factory,p:Ring,levels:number,front:MapPoint,main:boolean){
  const [name,stone,glass,accent,,roof]=finishes[key];
  const f=frame(p),ground=p.map(pt=>art.floor(...pt));
  const base=Math.min(...ground)-.04,y=Math.max(...ground)+.028,step=key==='cyient'?.57:.406;
  const top=y+step*levels+.22;
  const college=key==='gcet'||key==='sgm'||key==='hitam'||key==='vnr';
  const arcade=key==='hitam'||key==='sgm';
  const faces=walls(art,p),entrance=edgeFacing(faces,...front);
  art.prism(p,base,top-base,stone,roof);
  roofEdge(art,p,top+.022,ivory,.05);
  for(const [i,face] of faces.entries()){
    const n=Math.max(1,Math.floor(face.length/(key==='aragen'?.46:.56)));
    for(let j=0;j<levels;j++){
      const lo=y+step*j;
      const ribbon=key==='aragen'||key==='cyient'||key==='aizant'||key==='delhi'||key==='vem';
      if(arcade&&face.length>1.55){
        face.panel(.018,.982,lo+.03,lo+step-.04,'#493e37');
        face.ledge(.018,.982,lo+.012,lo+.116,.056,key==='hitam'?'#ac6245':ivory);
      }
      if(ribbon)face.panel(0,1,lo+.05,lo+step-.049,'#354d59','solid',.012);
      for(let k=0;k<n;k++){
        if(main&&entrance===face&&!j&&Math.abs((k+.5)/n-.5)*face.length<.58)continue;
        const gap=ribbon?.036:.13,lit=(j*3+i*7+k*5)%13===3;
        const tint=key==='vimta'&&k%3===1?'#48837b':glass;
        face.panel((k+gap)/n,(k+1-gap)/n,lo+step*(ribbon?.15:.26),lo+step*.84,
          lit?'#ffd696':tint,lit?'window-light':'glass',.019);
        if(key==='gland'||key==='paint')face.panel((k+gap)/n,(k+1-gap)/n,lo+.036,lo+.085,accent);
      }
      face.ledge(.002,.998,lo+step-.05,lo+step-.01,key==='gland'?.085:.042,ivory);
    }
    if(college&&face.length>2)face.ledge(.01,.99,top-.091,top-.052,.071,ivory);
    if(key==='vem'||key==='delhi'){
      for(const t of [.045,.955])face.ledge(t-.035,t+.035,y,top,.061,key==='delhi'?'#338272':accent);
    }
    for(let k=1;k<n;k+=college?1:key==='cyient'?4:3){
      if(face===entrance&&Math.abs(k/n-.5)*face.length<.68)continue;
      const w=.036/face.length;
      face.ledge(k/n-w,k/n+w,y,top-.05,.062,key==='paint'?'#538ab3':stone);
    }
    yield;
  }
  if(main){
    const hw=Math.min(.52/entrance.length,.34);
    entrance.ledge(.5-hw,.5+hw,y-.04,y+.41,.06,glass);
    entrance.panel(.5-hw*.5,.5+hw*.5,y,y+.38,'#223a48','glass',.07);
    entrance.ledge(.5-hw,.5+hw,y+.407,y+.465,.184,ivory);
    if(college){
      for(const side of [-1,1]){
        const t=.5+side*hw*.87;
        const [x,,z]=entrance.point(t,y,.135),base=art.floor(x,z)-.02;
        art.cylinder(x,z,.032,y+.407-base,base,key==='vnr'?'#374653':ivory,8);
        art.cylinder(x,z,.043,.124,base,accent,8);
      }
      for(let i=0;i<3;i++){
        const [x,,z]=entrance.point(.5,y,.038+i*.053);
        art.box(x,z,hw*entrance.length*1.52,.053,.026,y-.009-i*.012,ivory,Math.atan2(entrance.nx,entrance.nz));
      }
    }
    // Clear the lower wing in front of the VNR parapet.
    signage(entrance,name,key==='vnr'?top+.125:top,accent);
    const [x,,z]=entrance.point(.5,y,.18);
    art.glow(x,z,y+.36,1.6,1.9);
    if(key==='toshiba')signage(edgeFacing(faces,-front[0],-front[1]),name,top,accent);
  }
  const q=yard(art,f.x,f.z,-f.angle);
  for(let i=0;i<Math.max(1,Math.floor(f.w/3));i++){
    const u=-f.w*.28+i*1.73;
    q.box(u,0,.46,.32,.12,top+.012,'#999d98');
    for(const s of [-1,1])art.cylinder(...q.at(u+s*.11,0),.085,.022,top+.131,'#525d5b',10);
  }
}

function* production(art:SiteArt,key:Factory,[p,h,style,direction]:Block){
  const [name,,glass,accent,metal,roof]=finishes[key],f=frame(p),q=yard(art,f.x,f.z,-f.angle);
  const heights=p.map(pt=>art.floor(...pt)),lo=Math.min(...heights)-.035,y=Math.max(...heights)+.02,top=y+h;
  if(style==='tank'||style==='rotunda'){
    const r=Math.min(f.w,f.d)*.48;
    if(style==='tank'){
      art.cylinder(f.x,f.z,r,top-lo,lo,'#bbbcb2',24);
      art.cylinder(f.x,f.z,r*.99,.092,top,'#d8d3c2',24,r*.65);
      art.cylinder(f.x,f.z,r*.12,.044,top+.092,'#646e71',12);
      for(const z of [.2,.78])art.cylinder(f.x,f.z,r+.015,.036,y+h*z,'#969a96',24);
    }else{
      const shell=oval(f.x,f.z,r,r,24),height=y+h*.411;
      art.prism(shell,lo,height-lo,ivory,'#d4d3c4');
      for(let i=0;i<h;i++){
        const level=y+.411*i;
        art.cylinder(f.x,f.z,r+.01,.292,level+.06,glass,32);
        art.cylinder(f.x,f.z,r+.105,.071,level+.35,ivory,32);
      }
      for(const [x,z] of oval(f.x,f.z,r+.017,r+.017,20))art.cylinder(x,z,.033,height-y,y,ivory,5);
      art.cylinder(f.x,f.z,r*.57,.185,height,ivory,24);
      art.cylinder(f.x,f.z,r*.43,.04,height+.186,glass,24);
      const entry=edgeFacing(walls(art,q.rectangle(0,0,1.96*r,1.96*r)),...direction);
      entry.ledge(.29,.71,y+.42,y+.51,.39,accent);
      for(const t of [.32,.68]){
        const [x,,z]=entry.point(t,0,.32),floor=art.floor(x,z);
        art.cylinder(x,z,.024,y+.42-floor,floor,ivory,6);
      }
      entry.ledge(.34,.66,height-.31,height+.105,.16,accent);
      word(entry,name,.5,height-.09,.047,ivory,false,.171,'lamp');
    }
    return;
  }
  const faces=walls(art,p),front=edgeFacing(faces,...direction);
  art.prism(p,lo,top-lo,metal,roof);
  for(const face of faces){
    const n=Math.max(1,Math.floor(face.length/.77));
    face.panel(0,1,y+.022,y+h*.14,'#969c98');
    face.panel(0,1,top-.085,top-.018,accent);
    for(let i=0;i<n;i++){
      face.panel((i+.065)/n,(i+.935)/n,y+h*.725,y+h*.86,i%8===3?'#fad18b':glass,i%8===3?'window-light':'glass',.019);
      if(i)face.ledge((i-.025)/n,(i+.025)/n,y,top-.04,.045,ivory);
    }
  }
  const hub=key==='delhi'||key==='myntra';
  if(hub&&f.w>6){
    const long=faces.filter(side=>side.length>f.w*.96);
    for(const side of long){
      const n=Math.floor(side.length/.82);
      for(let i=0;i<n;i++){
        const a=(i+.17)/n,b=(i+.83)/n;
        side.ledge(a,b,y,y+.51,.062,'#32383b');
        side.panel(a+.05/n,b-.05/n,y+.085,y+.47,'#879296','metal',.069);
        for(const u of [a,b])side.panel(u-.013/n,u+.013/n,y,y+.12,'#ffd356','lamp',.073);
      }
      side.ledge(.003,.997,y+.51,y+.559,.105,'#ece9de');
    }
    const end=faces.filter(side=>!long.includes(side));
    for(const side of end){
      signage(side,name,top-.035,accent);
      side.ledge(.12,.88,y+.52,y+.56,.073,'#e2e0d7');
      for(let i=1;i<19;i++)side.panel(i/20-.003,i/20+.003,y+.15,y+.52,'#9fa9ab');
    }
  }
  const docks=hub&&f.w>6?0:Math.min(5,Math.max(1,Math.floor(front.length/1.56)));
  for(let i=0;i<docks;i++){
    const t=(i+.5)/docks,d=Math.min(.31/docks,.313/front.length);
    front.ledge(t-d,t+d,y,y+h*.67,.062,'#566264');
    for(let j=0;j<5;j++)front.panel(t-d*.89,t+d*.89,y+h*(.024+j*.124),y+h*(.14+j*.124),'#909b9d','metal',.072);
    front.ledge(t-d,t+d,y+h*.653,y+h*.689,.094,ivory);
  }
  if(style.startsWith('ridge')){
    const n=Number(style.slice(-1)),depth=f.d/n,rise=Math.min(.28,depth*.068);
    for(let i=0;i<n;i++){
      const v=-f.d*.5+depth*(i+.5);
      for(const sign of [-1,1]){
        const at=(u:number,t:number)=>q.point(u,v+sign*depth*.5*t,top+.017+rise*(1-t));
        const strip=(a:number,b:number,color:string)=>{
          const points=[at(-f.w/2,a),at(f.w/2,a),at(f.w/2,b),at(-f.w/2,b)];
          art.surface(sign===1?points.reverse():points,color);
        };
        strip(0,.34,roof);strip(.34,.43,'#91aeb2');strip(.43,1,roof);
      }
      for(const u of [-f.w/2,f.w/2])art.surface([q.point(u,v-depth/2,top),q.point(u,v,top+rise+.017),q.point(u,v+depth/2,top)],metal);
    }
  }else{
    roofEdge(art,p,top+.016,ivory,.047);
    const solar=style==='solar',cols=Math.max(1,Math.floor(f.w/1.44)),rows=Math.max(1,Math.floor(f.d/1.07));
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const u=((i+.5)/cols-.5)*f.w,v=((j+.5)/rows-.5)*f.d;
      if(solar)q.box(u,v,f.w/cols*.92,f.d/rows*.81,.044,top+.023,(i+j)%4?'#354f62':'#445e72','glass');
      else if(i%2===0&&j%2===0)q.box(u,v,.26,.19,.101,top+.006,'#a3a8a4');
    }
  }
  yield;
}

function freight(art:SiteArt,x:number,z:number,a:number,n:number){
  const q=yard(art,x,z,a),width=n*.51;
  art.grade(q.rectangle(0,0,width+.08,1.28),.055,'#858982');
  for(let i=0;i<=n;i++){
    const u=i*.51-width*.5;
    art.path([q.at(u,-.6),q.at(u,.6)],.016,.069,'#efd99e');
    if(i<n&&i!==2)art.parkVehicle('truck',...q.at(u+.255,0),a+Math.PI/2,1.02,.073);
  }
}

// The recreation grounds occupy clearings reserved in the campus plans.
function recreation(art:SiteArt,key:Factory){
  const chalk='#f1eada';
  if(key==='vnr'){
    const q=yard(art,-834.9,-1487.38,.239);
    art.grade(q.rectangle(0,0,8.31,11.56),.041,'#b19b72');
    art.grade(q.rectangle(0,0,7.64,10.9),.05,'#9d9f60');
    const line=(u:number,v:number,w:number,d:number)=>art.path([q.at(u,v),q.at(w,d)],.031,.062,chalk);
    for(const side of [-1,1]){
      line(3.36*side,-5,3.36*side,5);
      line(-3.36,5*side,3.36,5*side);
      art.path([q.at(-1.95,5*side),q.at(-1.95,3.48*side),q.at(1.95,3.48*side),q.at(1.95,5*side)],.032,.062,chalk);
      for(const u of [-.37,.37])q.box(u,5*side,.028,.028,.25,q.grade(u,5*side)+.05,chalk);
      q.box(0,5*side,.77,.032,.03,q.grade(0,5*side)+.299,chalk);
    }
    line(-3.36,0,3.36,0);
    const circle=oval(-834.9,-1487.38,.9,.9,24);
    art.path([...circle,circle[0]],.031,.062,chalk);
  }
  if(key==='gcet'){
    const x=1776.48,z=-1288.17;
    for(let i=0;i<5;i++){
      const ring=oval(x,z,2.565-i*.09,1.265-i*.09,36,-.47);
      art.grade(ring,.04+i*.006,i===4?'#779552':'#b67954');
      if(i)art.path([...ring,ring[0]],.017,.071,chalk);
    }
    const q=yard(art,1769.43,-1285.07,.47);
    art.grade(q.rectangle(0,0,1.75,3.22),.041,'#b26c50');
    art.grade(q.rectangle(0,0,1.48,2.8),.052,'#596a88');
    const edges=q.rectangle(0,0,1.48,2.8);
    art.path([...edges,edges[0]],.02,.065,chalk);
    art.path([q.at(-.74,0),q.at(.74,0)],.02,.065,chalk);
    for(const v of [-1.45,1.45]){
      q.box(0,v,.026,.026,.34,q.grade(0,v)+.046,'#495a63');
      q.box(0,v,.185,.021,.11,q.grade(0,v)+.36,chalk);
    }
  }
}

export function* buildFactory(art:SiteArt,key:Factory){
  const plan=plans[key],[name,,,trim]=finishes[key];
  for(const [i,[p,...holes]] of plan.landscape.entries()){
    art.grade(p,.024,i%3?'#869f61':'#79965f',holes);
    if(i%8===7)yield;
  }
  recreation(art,key);
  for(const lane of plan.drives){
    art.path(lane,.706,.036,'#b4ab95');
    art.path(lane,.618,.045,'#828179');
  }
  for(const block of plan.blocks){
    const [p,h,kind,direction]=block;
    if(kind==='main'||kind==='lab')yield* offices(art,key,p,h,direction,kind==='main');
    else yield* production(art,key,block);
  }
  yield* perimeter(art,plan.walls);
  for(const [x,z,a,w] of plan.gates)gate(art,x,z,a,w,name,trim);
  for(const [x,z,a,n,kind] of plan.bays){
    if(kind===2)freight(art,x,z,a,n);
    else parking(art,x,z,a,n,kind===1);
  }
  for(const p of plan.walks)promenade(art,p);
  for(const [x,z,light] of plan.details){
    if(light)poleLight(art,x,z,.55);
    else art.rock(x,z,.129,.132,art.floor(x,z)+.045,'#57753b',x);
  }
  const compact=key==='teja'||key==='veer'||key==='vem';
  const small=key==='aragen'||key==='hetero'||key==='vimta';
  for(const [i,[x,z]] of plan.trees.entries()){
    const h=(compact?.435:small?.54:.71)+.032*(i%5);
    art.tree(x,z,h,['#3c714f','#486542','#738c49','#608454'][i%4],i%11===1,'canopy');
    if(i%24===23)yield;
  }
}

export const factoryBuilders:Partial<Record<FactoryKey,(art:SiteArt)=>Generator<void>>>=
  Object.fromEntries(factorySites.map(({key})=>[key,(art:SiteArt)=>buildFactory(art,key.slice(8) as Factory)]));
