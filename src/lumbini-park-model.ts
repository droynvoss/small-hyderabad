import { boatService, lakeHull, runningLights, type LakeCraft } from './sagar-boats';
import { pointInPolygon, project, seededRandom } from './geo.mjs';
import { poleLight, walls } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { lettering } from './streetscape-model-kit';
import { parkingWalk } from './reflow-model';
import { apronBend, apronCorner, gardenWalks, lumbiniEntryPath, lumbiniLanding, lumbiniPiers, lumbiniPool, lumbiniWalk } from './lumbini-layout';
import { distanceToWalk } from './lower-tank-bund-paths';

const park:Ring=[
  [69.6,-66.7],[72.3,-66.02],[74.42,-65.36],[77.96,-65.31],[78.15,-64.1],[76.03,-62.37],[76.74,-60.64],
  [78.11,-59.97],[81.45,-60.09],[84.74,-62.49],[87.06,-63.4],[89.76,-62.88],[89.95,-61.95],[92.76,-58.95],[93.47,-59.34],[94.23,-59.25],
  [95.52,-57.57],[95.89,-55.06],[97.09,-53.22],[96.43,-53.02],[96.61,-51.94],[96.22,-50.17],[95.72,-47.72],[93.12,-47.40],[92.62,-49.33],[91.13,-47.25],[76.43,-47.29],[75.83,-49.06],[74.45,-50.04],[73.65,-51.31],[69.78,-51.31],
];
const parkWalks=[lumbiniWalk,lumbiniLanding,lumbiniEntryPath,...gardenWalks];
const stone='#c3b9a6',edge='#939986',lakeRailing='#59706c';
const [poolX]=lumbiniPool;
const amphZ=-56.48;
const amphPoint=(r:number,a:number):[number,number]=>[poolX+Math.sin(a)*r,amphZ+Math.cos(a)*r];
const amphRow=(r0:number,r1:number,from=-.55,to=.55):Ring=>{
  const arc=(radius:number)=>Array.from({length:15},(_,i)=>amphPoint(radius,from+(to-from)*i/14));
  return [...arc(r0),...arc(r1).reverse()];
};

function entrance(art:SiteArt){
  const x=75.05,z=lumbiniEntryPath[0][1],ground=art.floor(x,z);
  const blue='#225985',metal='#bac8c6';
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
  lettering(sign,'LUMBINI PARK',ground+.872,'#fff5d6',.021,.5,.037);
  art.signs??=[];
  art.signs.push({caption:'T. ANJAIAH',logo:null,lit:true,color:'#fff7d8',backing:'#235179',
    a:[x-.047,ground+.936,z-.255],b:[x-.047,ground+.936,z+.255],c:[x-.047,ground+1.008,z-.255]});
  // The park view sees the return side of the entrance rather than the road.
  // Put the inner plaque below the fan canopy and reverse its reading order.
  for(const side of [-1,1]){
    const u=x+side*.112,h=ground+(side<0?.485:.32);
    const a=z+.74+side*.085,b=z+.74-side*.085;
    art.box(u,z+.74,.018,.176,.091,h-.003,metal);
    const face=u+side*.012;
    art.signs.push({caption:'HMDA',logo:'HMDA',lit:true,color:'#225985',backing:'#fff9e8',
      a:[face,h,a],b:[face,h,b],c:[face,h+.085,a]});
  }
  // Ribbed fan canopy visible from above the main entrance. The straight
  // edge sits behind the blue HMDA arch facing the approach.
  const fan=(r:number,t:number,h:number):Point3=>[x+r*Math.cos(t),ground+h,z+r*Math.sin(t)];
  const hub=fan(0,0,.721);
  for(let i=0;i<16;i++){
    const a=(i-8)*Math.PI/16,b=a+Math.PI/16;
    const left=fan(1.21,a,.524),right=fan(1.21,b,.524);
    art.surface([hub,right,left],i%2?'#7b929c':'#748892','metal');
    art.beam(left,right,.042,metal);
    if(i%2===0)art.beam(hub,left,.028,metal);
    if(i===1||i===5||i===11||i===15){
      const [u,,v]=fan(1.12,a,0);
      art.cylinder(u,v,.027,.5,art.floor(u,v)+.07,metal,8);
    }
  }
  art.cylinder(x,z,.078,.052,ground+.704,'#537380',12);
  art.glow(x+.42,z,ground+.476,1.42,.86);
  const cx=78.01,cz=-50.58,y=art.floor(cx,cz);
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
  for(const [x,z] of [[83.33,-55.2],[89.96,-55.1],[83.03,-51.49],[90.2,-51.65]] as Ring){
    poleLight(art,x,z,.64);
  }
  for(const [x,z,w,d,hue] of [[91.24,-51.71,.61,2.50,'#b7b5a3'],[92.89,-55.87,.38,1.47,'#bba687'],
    [87.17,-57.95,3.15,.47,'#81897d']] as [number,number,number,number,string][]){
    const y=art.floor(x,z);
    art.box(x,z,w,d,.34,y,'#b7aa90',.13);
    art.box(x,z,w+.10,d+.10,.065,y+.32,hue,.13);
    // Shaded windows and louvres on the long faces of the service blocks.
    const along=w>d?w:d,across=Math.min(w,d),yaw=w>d?.13:.13+Math.PI/2;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(const side of [-1,1]){
      const offset=side*(across/2+.004);
      art.box(x+offset*s,z+offset*c,along*.9,.018,.13,y+.151,'#315460',yaw,'glass');
      const n=Math.ceil(along/.28);
      for(let j=0;j<=n;j++){
        const u=along*.9*(j/n-.5);
        art.box(x+u*c+offset*s,z-u*s+offset*c,.03,.037,.16,y+.14,'#e3daca',yaw);
      }
    }
    art.box(x,z,Math.max(.18,w*.62),Math.max(.18,d*.48),.039,y+.386,'#918e83',.13);
    art.glow(x,z,y+.38,1.15,.43);
  }
}

// Low planting along the tea counter and the south arc of the floral clock.
// Keep the centre of the tiled walk clear for pedestrians and the queue.
function gardenDetails(art:SiteArt){
  const flowers=(line:Ring)=>{
    art.path(line,.19,.065,'#bba789');
    art.path(line,.15,.073,'#557443');
    line.forEach(([x,z],i)=>{
      const y=art.floor(x,z);
      art.rock(x,z,.091,.078,y+.091,i%3?'#4a793e':'#648347',i,'canopy');
      art.rock(x,z,.052,.036,y+.168,['#d76c49','#ffbb49','#fde6a3'][i%3],i);
    });
  };
  flowers(Array.from({length:17},(_,i)=>{
    const a=.38+i*.142;
    return [78.01+.87*Math.cos(a),-50.58+.87*Math.sin(a)];
  }));
  flowers(Array.from({length:9},(_,i)=>[73.95+i*.025,-56.26+i*.121]));
  for(const [x,z,turn] of [[75.88,-55.15,1.53],[75.88,-54.55,1.53],
    [77.64,-57.11,-.36],[78.21,-56.91,-.28],[80.41,-54.19,-1.95]]){
    const y=art.floor(x,z);
    // Extend the pad to the path edge so the seat is accessible from the walk.
    art.box(x-.05*Math.sin(turn),z-.05*Math.cos(turn),.41,.39,.068,y+.033,'#bcb49b',turn);
    for(const side of [-1,1]){
      const u=x+side*.108*Math.cos(turn),v=z-side*.108*Math.sin(turn);
      art.box(u,v,.022,.074,.053,y+.101,lakeRailing,turn);
      art.box(u+.039*Math.sin(turn),v+.039*Math.cos(turn),.013,.013,.093,y+.105,lakeRailing,turn);
    }
    art.box(x,z,.298,.083,.014,y+.154,'#96583a',turn);
    art.box(x+.034*Math.sin(turn),z+.034*Math.cos(turn),.298,.014,.041,y+.175,'#b0764e',turn);
  }
}

// Padded mechanical bull ring on the play court beside the small basin.
function bullRide(art:SiteArt){
  const x=79.43,z=-54.06,y=art.floor(x,z)+.105;
  art.cylinder(x,z,.48,.063,y-.064,'#cec0a4',24);
  art.cylinder(x,z,.36,.024,y,'#386478',24);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    art.box(x+.327*Math.sin(a),z+.327*Math.cos(a),.132,.072,.064,y+.014,i%2?'#e6a647':'#ac4c39',a);
  }
  art.cylinder(x,z,.044,.108,y+.024,'#363c40',8);
  art.ellipsoid(x,z,y+.145,.105,.053,.052,'#713b29');
  art.ellipsoid(x-.012,z,y+.183,.053,.024,.049,'#c18d52');
  art.ellipsoid(x+.099,z,y+.176,.038,.045,.039,'#442e28');
  for(const side of [-1,1]){
    art.taperedRod([x+.094,y+.191,z+side*.024],[x+.116,y+.233,z+side*.072],.013,.002,'#f6e3bf',6);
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
    const px=80.21+Math.sin(i*.73)*.17,pz=-54.84-i*.19,y=art.floor(px,pz);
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
      const place=(geometry:ReturnType<typeof lakeHull>)=>
        geometry.scale(scale,scale,scale).rotateX(pitch).rotateY(angle).translate(x,(bow+stern)/2,z);
      art.moored(boatService(kind),()=>art.coloredGeometry(place(lakeHull(kind))));
      const lights=runningLights(kind);
      if(lights)art.moored('lights',()=>art.coloredGeometry(place(lights),'window-light'));
    };
    boat('launch',.42,.72,.49);
    if(index===0)boat('speedboat',-.36,.54,.295);
    else boat('cruiser',-.59,.64,.74);
    const y=art.floor(ax,az)+.102,deck=surface(bx,bz)+.13;
    if(index===0){
      // Turn out beyond the railings, leaving the launch room to turn.
      const dx=84.86-bx,dz=-67.01-bz;
      art.box(bx+dx/2,bz+dz/2,Math.hypot(dx,dz)+.07,.244,.088,deck-.089,'#a7aaa0',-Math.atan2(dz,dx));
      art.box(85,-67.025,.44,.23,.088,deck-.086,'#948e7d');
      for(let i=0;i<4;i++)art.box(84.83+i*.11,-67.025,.009,.226,.004,deck+.002,'#695f52');
    }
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

// The shaded parking forecourt is accessible from NTR Marg without
// passing the ticket gate. The park rail follows the back of the pavement.
const westCourt:Ring=[[69.82,-60.05],apronCorner,apronBend,[73.48,-58.41],
  [74.46,-53.41],[75.05,-51.59],[76.7,-51.99],[77.18,-51.4],[76.66,-50.16],[75.87,-49.57],
  [74.58,-49.55],[73.63,-51.29],[69.82,-51.29]];
const southWall:Ring=[[75.05,-50.02],[75.48,-49.7],[76.02,-49.21],[76.55,-48.16],
  [76.64,-47.52],[91.14,-47.57],[92.48,-49.45]];
const eastWall:Ring=[[93.63,-49.29],[94.09,-47.7],[95.57,-47.96],[96.39,-51.98],[96.27,-53.03],[96.64,-53.38]];
const clubWall:Ring=[[96.46,-53.78],[95.78,-55.1],[95.4,-57.5],[94.15,-59.14],[93.48,-59.23],
  [92.76,-58.82],[89.91,-61.51],[89.32,-62.48]];
const westWall:Ring=[[84.46,-62.18],[81.37,-60.32],[78.26,-60.18],[76.94,-60.81],
  [76.33,-62.38],[77.89,-64.15],[77.76,-65.13],[74.41,-65.17],[69.88,-66.35],
  ...westCourt.slice(0,6)];
const rails=[westWall,southWall,eastWall,clubWall,[[85.12,-62.51],[85.97,-62.96],[87.12,-63.25],[88.85,-62.88]] as Ring];

function* parkEdges(art:SiteArt){
  for(const [k,rail] of rails.entries()){
    for(let i=1;i<rail.length;i++){
      const [x,z]=rail[i-1],[u,v]=rail[i];
      const count=Math.ceil(Math.hypot(u-x,v-z)/.63);
      const stonework=k===1||(k===0&&i>8);
      const post=(j:number,h:number):Point3=>{
        const a=x+(u-x)*j/count,b=z+(v-z)*j/count;
        return [a,art.floor(a,b)+h,b];
      };
      for(let j=0;j<count;j++){
        const [a,y,b]=post(j,0);
        art.box(a,b,.057,.057,.24,y,stonework?'#e1cfac':lakeRailing);
        art.beam(post(j,.079),post(j+1,.079),.079,stonework?'#b29a79':'#989a89',.062);
        for(const h of [.145,.204])art.beam(post(j,h),post(j+1,h),.016,lakeRailing);
        if(stonework)for(const f of [.25,.5,.75])art.beam(post(j+f,.09),post(j+f,.21),.014,lakeRailing);
      }
    }
    yield;
  }
}

function parkCourts(art:SiteArt){
  // Parking is outside the gate, between NTR Marg and the wooded apron.
  art.grade(westCourt,.058,'#bbae97');
  // Paved drop kerb through the verge and a flush landing at the fan gate.
  art.grade([[69.53,-54.05],[69.92,-54.05],[69.92,-52.49],[69.54,-52.49]],.066,stone);
  art.grade([[69.85,-53.85],[71.23,-53.85],[72.61,-53.42],[73.36,-51.88],
    [73.58,-51.33],[69.85,-51.33]],.069,'#a39d91');
  for(let j=0;j<=10;j++){
    const a=70.08+j*.309;
    art.path([[a,-51.47],[a,-52.05]],.016,.078,'#d9d3bc');
    if(j===0||j===3||j===7||j===8)art.parkVehicle('car',a+.154,-51.76,1.57,.434,.081,
      ['#e1ded5','#9f493b','#454d5c','#aeb4b9'][j%4]);
  }
  // Level access from the parking court through the break in the garden rail.
  art.grade([[71.56,-51.60],[71.98,-51.60],[71.98,-51.06],[71.56,-51.06]],.081,stone);
  for(let j=0;j<10;j++){
    if(j===6||j===7)continue;
    const a=70.12+j*.263;
    art.cylinder(a,-52.42,.023,.17,art.floor(a,-52.42)+.071,'#53635e',8);
  }
  parkingWalk(art);
  // Gate forecourt and queuing rails alongside the ticket booth.
  for(let i=0;i<4;i++){
    const b=-51.55+i*.137;
    for(const a of [74.29,74.69])art.cylinder(a,b,.012,.14,art.floor(a,b)+.06,lakeRailing,6);
    art.beam([74.29,art.floor(74.29,b)+.20,b],[74.69,art.floor(74.69,b)+.20,b],.013,lakeRailing);
  }
  // North shore shelter, entrance pavilion and ticket windows.
  for(const [x,z,w,d,turn] of [[72.76,-64.35,3.34,1.26,-.31],[77.24,-48.29,1.04,.58,.03],
    [75.32,-52.02,.64,.41,-.27],[94.78,-50.42,.83,.55,-.12]]){
    const y=art.floor(x,z),c=Math.cos(turn),s=Math.sin(turn);
    const local=(u:number,v:number)=>[x+c*u+s*v,z-s*u+c*v] as const;
    art.box(x,z,w,d,.12,y,'#b6a58e',turn);
    art.box(x,z,w*.91,d*.68,.39,y+.12,'#e2d6be',turn);
    for(const side of [-1,1]){
      art.box(...local(0,side*d*.348),w*.88,.021,.172,y+.215,'#305668',turn,'glass');
      const bays=Math.ceil(w/.35);
      for(let i=0;i<=bays;i++)
        art.box(...local((i/bays-.5)*w*.91,side*d*.408),.046,.046,.42,y+.12,'#ece1c2',turn);
    }
    art.box(x,z,w+.17,d+.19,.065,y+.522,'#8b775e',turn);
    art.box(x,z,w+.11,d+.12,.063,y+.58,'#ead8ad',turn);
    for(let i=-1;i<=1;i++)
      art.box(...local(i*w*.25,0),.036,d+.1,.018,y+.643,'#bba784',turn);
  }
  art.path([[77.24,-48.29],[77.53,-49.32]],.21,.086,stone);
  art.path([[94.78,-50.42],[93.79,-50.84],[92.84,-50.75]],.22,.082,stone);
  // Open tree pits along the edge of the apron.
  for(const [x,z] of [[70.35,-59.67],[71.02,-59.35],[71.13,-58.74],[71.42,-58.12],[72.03,-54.81],[72.21,-54.13],[72.41,-53.69]] as Ring){
    art.grade(oval(x,z,.217,.217,12),.069,'#d8c9ae');
    art.grade(oval(x,z,.172,.172,12),.074,'#857953');
  }
  // Mature trees frame the public walk. Leave the counter and doors
  // visible from the Secretariat and keep trunks off the paved strip.
  const grove:Ring=[
    [70.35,-59.67],[71.17,-60.19],[71.02,-59.35],[71.13,-58.74],[71.42,-58.12],
    [72.03,-59.89],[72.63,-60.37],[73.46,-59.53],[74.1,-59.08],[74.65,-58.77],
    [73.81,-58.36],[74.1,-57.88],[74.21,-57.25],[74.29,-56.58],[74.21,-55.93],
    [73.83,-55.16],[73.95,-54.56],[74.14,-53.99],[74.31,-53.28],[74.84,-52.69],
    [72.03,-54.81],[72.21,-54.13],[72.41,-53.69],[73.02,-58.82],[74.41,-53.69],
    [74.74,-57.86],[74.64,-56.93],[75.08,-55.49],[75.13,-54.52],
    [76.26,-55.99],[77.31,-56.29],[78.4,-56.42],[79.3,-56.33],[80.02,-54.36],
    [79.13,-52.94],[78.59,-52.88],[76.44,-52.86],[76.92,-52.42],[76.49,-49.8],[78.79,-49.02],
  ];
  grove.forEach(([a,b],i)=>{
    const height=1.08+.135*((i*7)%5);
    art.tree(a,b,height,['#305b49','#436e4c','#48794a','#326554'][i%4]);
  });
}

function* parkGroves(art:SiteArt){
  // Plant in belts along the promenade and behind the amphitheatre.
  // The clearance radius follows the actual canopy, including at bends.
  const random=seededRandom(42968);
  const planted:Ring=[];
  const clear=(x:number,z:number,r:number)=>{
    if(!pointInPolygon(x,z,park)||pointInPolygon(x,z,westCourt))return false;
    if(x>91.8||(x<76.68&&z>-60.8)||(x<79.3&&z>-52.75)||
      (x>82.18&&x<93.66&&z>-58.97&&z<-48.78)||(x>75.6&&x<80.57&&z>-56.3&&z<-50)||
      (x<75&&z<-63.35)||(x>93.39&&z>-51.44)||(x>73.39&&x<75.53&&z>-50.55))return false;
    return !parkWalks.some(p=>distanceToWalk(x,z,p)<r+.22)&&!rails.some(p=>distanceToWalk(x,z,p)<.13)
      &&!planted.some(([a,b])=>(a-x)**2+(b-z)**2<.19);
  };
  for(const [left,top,w,d,n] of [[69.95,-65.57,26.2,17.95,440],
    [76.28,-61.63,6.7,4.6,103],[81.36,-58.59,2.11,8.87,83]]){
    for(let i=0;i<n;i++){
      const x=left+random()*w,z=top+random()*d,h=.65+random()*.79;
      if(!clear(x,z,h*.31))continue;
      planted.push([x,z]);
      art.tree(x,z,h,['#426f4f','#59805b','#457463','#699356','#648451'][i%5]);
      if(planted.length%15===0)yield;
    }
  }
  art.tree(80.61,-51.2,1.14,'#478154');
  for(const [x,z] of [[76.5,-51.87],[79.71,-51.46],[82.65,-49.49],
    [90.29,-49.31]] as Ring)art.tree(x,z,.93,'#69815a',true);
  // Shade belts flank the seating fan and the projection building. Keep
  // the central water and the sightline from the seats unobstructed.
  for(const [x,z] of [[83.96,-58.92],[84.73,-59.31],[85.5,-59.37],[86.16,-60.02],
    [86.94,-59.68],[87.81,-60.04],[88.64,-59.2],[89.56,-58.68],[90.35,-57.52],
    [90.69,-56.64],[90.75,-55.68],[90.83,-54.83],[90.36,-54.05],[83.16,-56.57],
    [83.05,-54.48],[82.67,-52.39],[82.39,-51.68],[82.19,-50.65],[82.29,-49.86],
    [82.68,-49.25],[90.81,-49.48],[91.73,-49.71]] as Ring)
    art.tree(x,z,.74+random()*.39,'#4b794e');
  for(let i=0;i<25;i++){
    const x=78.27+i*.526,z=-47.91;
    art.tree(x,z,.61+random()*.29,i%3?'#477653':'#53845c');
  }
}

export function* buildLumbiniPark(art:SiteArt){
  art.grade(park,.037,'#618650');
  parkCourts(art);
  yield* parkEdges(art);
  for(const [i,walk] of parkWalks.entries()){
    art.path(walk,i<=1?.51:i===2?.43:.335,.091,edge);
    art.path(walk,i<=1?.44:i===2?.36:.28,.103,stone);
  }
  for(const [x,z] of [[71.54,-57.78],[72.42,-54.45],[73.94,-50.33],[75.99,-52.52],[77.28,-57.13],[80.56,-58.1],[84.75,-61.25],[87.42,-62.42],
    [89.76,-60.48],[92.03,-57.28],[92.78,-51.84],[76.95,-49.22]] as Ring)poleLight(art,x,z,.49);
  yield;
  entrance(art);gardenDetails(art);
  yield;
  playground(art);bullRide(art);
  yield;
  docks(art);
  yield;
  yield* laserAuditorium(art);
  yield* parkGroves(art);
}
