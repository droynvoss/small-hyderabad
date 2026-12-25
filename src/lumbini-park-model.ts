import { lakeHull, type LakeCraft } from './sagar-boats';
import { pointInPolygon, project, seededRandom } from './geo.mjs';
import { poleLight, walls } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { lettering } from './streetscape-model-kit';
import { lumbiniEntryPath, lumbiniLanding, lumbiniPiers, lumbiniPool, lumbiniWalk } from './lumbini-layout';
import { distanceToWalk } from './lower-tank-bund-paths';

const park:Ring=[
  [69.6,-66.7],[72.3,-66.02],[74.42,-65.36],[77.96,-65.31],[78.15,-64.1],[76.03,-62.37],[76.74,-60.64],
  [78.11,-59.97],[81.45,-60.09],[84.74,-62.49],[87.06,-63.4],[89.76,-62.88],[89.95,-61.95],[95.35,-56.65],
  [96.61,-51.94],[95.72,-47.72],[93.12,-47.40],[92.62,-49.33],[91.13,-47.25],[75.08,-47.26],[69.78,-46.7],
];
const parkWalks=[lumbiniWalk,lumbiniLanding,lumbiniEntryPath,[[88.17,-61.18],[89.1,-62.73]] as Ring];
const stone='#c3b9a6',edge='#939986',lakeRailing='#59706c';
const [poolX]=lumbiniPool;
const amphZ=-56.48;
const amphPoint=(r:number,a:number):[number,number]=>[poolX+Math.sin(a)*r,amphZ+Math.cos(a)*r];
const amphRow=(r0:number,r1:number,from=-.55,to=.55):Ring=>{
  const arc=(radius:number)=>Array.from({length:15},(_,i)=>amphPoint(radius,from+(to-from)*i/14));
  return [...arc(r0),...arc(r1).reverse()];
};

function entrance(art:SiteArt){
  const [x,z]=lumbiniEntryPath[0],ground=art.floor(x,z);
  const blue='#467fa3',metal='#bac8c6';
  for(const side of [-1,1]){
    const a=z+side*.74;
    art.cylinder(x,a,.107,.69,art.floor(x,a),metal,12,.088);
    art.cylinder(x,a,.127,.078,ground+.665,'#d7dcd0',12,.119);
    for(let tooth=0;tooth<7;tooth++){
      const t=tooth*Math.PI*2/7;
      art.cylinder(x+.093*Math.cos(t),a+.093*Math.sin(t),.014,.078,ground+.714,metal,7);
    }
    art.uplight(x-.18,a,2.3,3.9);
  }
  const portal=(t:number,height:number):Point3=>[x,ground+height,z+t];
  for(let i=0;i<14;i++){
    const a=-.72+i*1.44/14,b=a+1.44/14;
    const h=(t:number)=>.785+.29*(1-(t/.75)**2);
    art.beam(portal(a,h(a)),portal(b,h(b)),.035,blue);
    art.beam(portal(a,h(a)-.146),portal(b,h(b)-.146),.025,blue);
    art.beam(portal(a,h(a)),portal(b,h(b)-.146),.016,blue);
  }
  const sign=walls(art,[[x-.035,z-.59],[x-.035,z+.59],[x+.026,z+.59],[x+.026,z-.59]])[0];
  sign.ledge(0,1,ground+.805,ground+.933,.031,'#356789');
  lettering(sign,'LUMBINI PARK',ground+.872,'#f2ead2',.021,.5,.037);
  for(const side of [-1,1]){
    for(let i=0;i<11;i++){
      const q=z+side*(.84+i*.092),y=art.floor(x,q);
      art.cylinder(x,q,.012,.235,y,'#587a76',6);
      art.cylinder(x,q,.019,.043,y+.227,'#c2af71',6,0);
    }
  }

  const cx=73.01,cz=-51.8,y=art.floor(cx,cz);
  art.cylinder(cx,cz,.72,.092,y,'#aaa990',36,.71);
  art.cylinder(cx,cz,.65,.014,y+.092,'#546f50',36);
  for(let i=0;i<36;i++){
    const a=i/36*Math.PI*2,ux=Math.cos(a),uz=Math.sin(a);
    art.ellipsoid(cx+ux*.59,cz+uz*.59,y+.113,.041,.025,.044,i%3===0?'#ca806e':'#b8ab6b');
    if(i%3===0)art.beam([cx+ux*.46,y+.116,cz+uz*.46],[cx+ux*.53,y+.116,cz+uz*.53],.019,'#ebe4c2');
  }
  art.beam([cx-.16,y+.121,cz+.17],[cx,y+.121,cz],.028,'#e6d9aa');
  art.beam([cx,y+.134,cz],[cx+.34,y+.134,cz+.19],.023,'#e6d9aa');
}

function* laserAuditorium(art:SiteArt){
  const [fx,fz]=lumbiniPool;
  const poolEdge=oval(fx,fz,3.04,1.52,46);
  art.grade(poolEdge,.067,'#a3a696');
  art.water(oval(fx,fz,2.86,1.35,46),.097,'#58908c');
  art.path([...poolEdge,poolEdge[0]],.18,.113,'#c0b6a0');
  for(const z of [-.73,.04,.67]){
    art.path([[fx-1.98,fz+z],[fx+1.98,fz+z]],.042,.113,'#515e57');
    for(let i=0;i<9;i++){
      const x=fx+(i-4)*.43;
      art.cylinder(x,fz+z,.023,.045,art.floor(x,fz+z)+.11,'#a2bbb4',8,.015);
    }
  }
  // A level foundation must clear the finished park surface across the entire fan.
  let bottom=Infinity,first=-Infinity;
  for(let i=0;i<=12;i++){
    for(let j=0;j<=28;j++){
      const [x,z]=amphPoint(3.9+i*.34,-.55+1.1*j/28);
      const y=art.floor(x,z);
      bottom=Math.min(bottom,y-.05);
      first=Math.max(first,y+.145-Math.max(0,i-1)*.065);
    }
  }
  art.prism(amphRow(3.90,7.96),bottom,first-bottom,'#928c80','#c5bcaa');
  for(let row=0;row<10;row++){
    const radius=4.16+row*.355,y=first+row*.065;
    art.prism(amphRow(radius-.17,radius+.17),bottom,y+.042-bottom,'#a9a091','#c3b9a5');
    const seat=row<3?'#bda25e':row<7?'#64859a':'#b79770';
    for(let bay=0;bay<66;bay++){
      if(bay%16<2||bay>63)continue;
      const a=-.533+bay*.01635;
      const [x,z]=amphPoint(radius,a);
      art.box(x,z,.071,.105,.042,y+.044,bay%5===0?'#c0b18b':seat,a);
      art.box(x,z,.075,.031,.071,y+.061,bay%5===0?'#c0b18b':seat,a);
    }
    yield;
  }
  for(const a of [-.51,0,.51])for(const row of [0,3,6,9]){
    const [x,z]=amphPoint(4.16+row*.355,a);
    art.cylinder(x,z,.018,.24,first+.09+row*.065,'#888e84',7);
    art.box(x,z,.057,.037,.028,first+.287+row*.065,'#ddc799',0,'lamp');
  }
  for(const [x,z] of [[83.62,-55.2],[89.65,-55.1],[83.2,-50.95],[90.3,-51.65]] as Ring){
    poleLight(art,x,z,.64);
  }
  for(const [x,z,w,d,hue] of [[91.00,-51.71,.66,2.50,'#b7b5a3'],[92.22,-56.18,.38,2.35,'#bba687'],
    [91.63,-58.2,2.17,1.35,'#ad895f'],[87.17,-57.95,3.15,.47,'#81897d']] as [number,number,number,number,string][]){
    const y=art.floor(x,z);
    art.box(x,z,w,d,.34,y,'#b7aa90',.13);
    art.box(x,z,w+.10,d+.10,.065,y+.32,hue,.13);
    art.lamp(x,z,y+.269);
  }
}

function playground(art:SiteArt){
  const [x,z]=[77.65,-54.37];
  art.grade(oval(x,z,1.75,1.35,36,.28),.069,'#819071');
  art.grade(oval(x-.51,z+.10,.92,1.04,32,.22),.079,'#aa735d');
  for(const [u,v,h] of [[-.66,-.21,.55],[.05,.28,.42],[.63,-.34,.48]]){
    const y=art.floor(x+u,z+v)+.083;
    for(const dx of [-.17,.17])for(const dz of [-.17,.17])
      art.cylinder(x+u+dx,z+v+dz,.024,h+.27,y,'#a9a477',7);
    art.box(x+u,z+v,.35,.35,.054,y+h,'#c4ac67');
    art.profile(x+u,z+v,y+h+.25,[[.27,0],[.252,.043],[.025,.18],[0,.18]],'#547962',4);
    art.beam([x+u+.16,y+h+.024,z+v],[x+u+.39,y+h*.61,z+v+.18],.038,'#c99454',.14);
    art.beam([x+u+.39,y+h*.61,z+v+.18],[x+u+.61,y+.045,z+v+.29],.034,'#c99454',.14);
    const low=x+u-.42;
    for(const offset of [-.10,.10])art.beam([low,y+.041,z+v+offset],[x+u-.16,y+h,z+v+offset],.019,'#958e6c');
    for(let step=1;step<=5;step++){
      const t=step/6,p=low+t*.26;
      art.beam([p,y+h*t,z+v-.10],[p,y+h*t,z+v+.10],.018,'#c5af69');
    }
  }
  const rx=79.51,rz=-55.23;
  const basin=oval(rx,rz,.74,.55,32);
  art.water(basin,.098,'#8da8a2');
  art.path([...basin,basin[0]],.10,.133,'#c2c0a7');
  art.grade(oval(rx,rz,.55,.37,24),.106,'#658984');
  for(let i=0;i<5;i++){
    const px=80.15+i*.18,pz=-54.95-i*.19,y=art.floor(px,pz);
    art.rock(px,pz,.19,.11,y,'#9b9079',i);
  }
  poleLight(art,76.06,-53.8,.48);poleLight(art,79.41,-56.56,.48);
}

function docks(art:SiteArt) {
  const [lakeX,lakeZ]=project(78.4756,17.4228);
  const lake=art.floor(lakeX,lakeZ)+.12;
  // The draped water rises towards the shore above the flat lake mesh.
  const surface=(x:number,z:number)=>Math.max(lake,art.floor(x,z)-.02);
  for(const [index,pier] of lumbiniPiers.entries()){
    for(let i=1;i<pier.length;i++){
      const [x,z]=pier[i-1],[u,v]=pier[i],w=.28,l=Math.hypot(x-u,z-v);
      const y=i===1?art.floor(x,z)+.103:surface(x,z)+.13,end=surface(u,v)+.13;
      art.beam([x,y-.044,z],[u,end-.044,v],w,'#a7aaa0',.088);
      for(const side of [-1,1]){
        const ox=(v-z)*side*w*.46/l,oz=(x-u)*side*w*.46/l;
        art.beam([x+ox,y+.165,z+oz],[u+ox,end+.165,v+oz],.022,lakeRailing);
        const count=Math.ceil(l/.40);
        for(let j=0;j<=count;j++){
          const t=j/count;
          art.cylinder(x+(u-x)*t+ox,z+(v-z)*t+oz,.014,.167,y+(end-y)*t,lakeRailing,6);
        }
      }
    }
    const [ax,az]=pier[0],[sx,sz]=pier[1],[bx,bz]=pier.at(-1)!;
    const length=Math.hypot(bx-sx,bz-sz),angle=Math.atan2(bx-sx,bz-sz);
    const hu=(bz-sz)/length,hv=(sx-bx)/length;
    const boat=(kind:LakeCraft,offset:number,along:number,scale:number)=>{
      const x=sx+(bx-sx)*along+hu*offset,z=sz+(bz-sz)*along+hv*offset;
      const bow=surface(x-hv*scale,z+hu*scale),stern=surface(x+hv*scale,z-hu*scale);
      const pitch=Math.atan2(stern-bow,2*scale);
      art.coloredGeometry(lakeHull(kind).scale(scale,scale,scale).rotateX(pitch).rotateY(angle).translate(x,(bow+stern)/2,z));
    };
    boat('launch',.42,.72,.49);
    if(index===0)boat('speedboat',-.36,.54,.295);
    else boat('cruiser',-.59,.64,.74);
    const y=art.floor(ax,az)+.102,deck=surface(bx,bz)+.13;
    art.box(ax,az,.47,.47,.043,y,'#7d8881',angle);
    art.glow(ax,az,y+.31,2.8,5);
    for(const side of [-1,1]){
      const x=bx+hu*side*.12,z=bz+hv*side*.12;
      art.cylinder(x,z,.032,.21,deck+.01,'#697673',8);
      art.cylinder(x,z,.043,.030,deck+.201,'#b9a97b',8);
      art.box(x,z,.054,.051,.027,deck+.17,'#e2c58c',angle,'lamp');
    }
    for(let i=0;i<5;i++){
      const along=.12+i*.095;
      art.box(ax-hv*along,az+hu*along,.63,.11,.05,y+.112-i*.025,'#c6b69d',angle);
    }
    art.glow(bx,bz,deck+.23,1.55,2.8);
  }
}

export function* buildLumbiniPark(art:SiteArt){
  art.grade(park,.037,'#71885d');
  for(const [i,walk] of parkWalks.entries()){
    art.path(walk,i<=1?.51:.43,.091,edge);
    art.path(walk,i<=1?.44:.36,.103,stone);
  }
  for(const [x,z] of [[71.6,-53.52],[75.8,-52.7],[77.5,-57.23],[81.1,-58.4],[84.75,-61.25],[87.42,-62.42],
    [89.76,-60.48],[91.92,-56.91],[92.78,-51.84],[75.29,-49.45]] as Ring)poleLight(art,x,z,.49);
  entrance(art);playground(art);docks(art);
  yield;
  yield* laserAuditorium(art);
  for(const [x,z] of [[80.7,-56.6],[82.1,-58.1],[89.37,-59.65],[90.4,-54.5],[81.86,-51.18],[77.35,-52],
    [73.55,-58.38],[76.2,-61.1],[95.05,-54.04]] as Ring)art.tree(x,z,.81,'#69815a',true);
  const random=seededRandom(42968);
  for(let i=0;i<295;i++){
    const x=69.95+random()*26.2,z=-65.57+random()*17.95;
    if(!pointInPolygon(x,z,park)||parkWalks.some(path=>distanceToWalk(x,z,path)<.54))continue;
    if((x>82.2&&x<91.65&&z>-58.45)||(Math.hypot(x-78.1,z+54.55)<2.22)||(Math.hypot(x-73,z+51.7)<1.00))continue;
    const height=.42+random()*.72;
    art.tree(x,z,height,['#546d4e','#69865c','#58775c','#768d59'][i%4]);
    if(i%13===0)yield;
  }
}
