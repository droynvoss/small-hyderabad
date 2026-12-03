import { yard } from './heritage-district-kit';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { along, litWalk, signAt, visitors, walk } from './southeast-art';
import { trace } from './lakes-parks';
import type { MapPoint } from './transit-data';

type Trace = (x:number,y:number)=>MapPoint;
const chilkur=trace([78.2971,17.3574,78.3003,17.35975],1100,809);
const ocean=trace([78.32725,17.3878,78.33075,17.3917],1000,1114);
const outline=(at:Trace,p:number[][]):Ring=>p.map(([x,z])=>at(x,z));
export { himayatDam, osmanDam } from './lakes-spillways';

function marketStall(art:SiteArt,[x,z]:MapPoint,heading:number,paint:string) {
  const q=yard(art,x,z,heading),y=q.grade(0,0)+.099;
  q.box(0,0,.27,.22,.10,y,'#9a8065');
  for(const f of [-1,1])q.box(f*.111,.074,.022,.024,.21,y+.09,'#878174');
  q.box(0,0,.34,.28,.045,y+.30,paint);
  q.box(0,.127,.29,.026,.043,y+.263,paint);
    q.box(0,.106,.11,.012,.014,y+.266,'#e7c89b','lamp');
  for(const [i,c] of ['#d9b364','#bf785c','#dac799','#b78156'].entries()){
    const [u,v]=q.at(-.083+i*.053,-.09);
    art.ellipsoid(u,v,y+.121,.031,.020,.028,c);
  }
}

export function* chilkurTemple(art:SiteArt) {
  const [x,z]=chilkur(582,362),q=yard(art,x,z,.20);
  const y=q.grade(0,0)+.098;
  const enclosure=q.rectangle(0,0,4.80,5.24);
  art.grade(enclosure,.086,'#bdb19a');
  for(const [u,v,w,d] of [[-.17,.17,2.30,1.62],[.30,-1.21,2.10,1.04],[-1.84,-.30,.78,3.15],[1.83,.17,.63,3.83]]){
    q.box(u,v,w,d,.53,y,'#d4c4a3');
    q.box(u,v,w+.089,d+.08,.111,y+.50,'#a79f92');
  }
  for(const [u,v,w,d] of [[.22,2.28,3.63,.26],[-2.37,.25,.23,4.12],[2.38,-.24,.21,4.03],[.55,-2.57,3.50,.24]]){
    q.box(u,v,w,d,.33,y,'#cdc4b5');
    q.box(u,v,w+.079,d+.05,.058,y+.32,'#8fa7af');
  }
  const [gx,gz]=chilkur(508,455),gate=yard(art,gx,gz,.18),gy=gate.grade(0,0)+.10;
  const turquoise='#639aa5',cream='#e4d5b5',gold='#c79256';
  for(const side of [-1,1]){
    gate.box(side*.552,0,.35,.57,.68,gy,cream);
    gate.box(side*.553,.285,.36,.07,.53,gy+.03,turquoise);
    gate.box(side*.552,.29,.26,.061,.07,gy+.52,'#93b4bb');
    gate.box(side*.616,.31,.15,.075,.17,gy+.093,'#b78a6f');
  }
  gate.box(0,0,1.37,.63,.154,gy+.637,turquoise);
  const colors=['#c57d64','#b4a05f','#78a289','#86a7af','#c88983'];
  for(let level=0;level<4;level++){
    const w=1.32-level*.20,h=gy+.791+level*.209,d=.57-level*.071;
    gate.box(0,0,w,d,.20,h,colors[level]);
    gate.box(0,0,w+.09,d+.057,.045,h+.162,'#d6a874');
    for(let panel=0;panel<5-level;panel++){
      const u=((panel+.5)/(5-level)-.5)*w;
      for(const side of [-1,1]){
        const [a,b]=gate.at(u,side*(d*.5+.018));
        art.arch(a,b,h+.024,w/(8-level),.129,.18,cream,false);
        art.ellipsoid(a,b,h+.082,.037,.056,.024,colors[(level+panel+1)%colors.length],.18);
      }
    }
  }
  for(let j=-3;j<=3;j++){
    const [a,b]=gate.at(j*.083,0);
    art.cylinder(a,b,.027,.09,gy+1.61,gold,7,.013);
  }
  for(const [a,b,h] of [[.05,-.77,.22],[.05,-.83,.13]]){
    const [u,v]=q.at(a,b);
    art.dome(u,v,.35,h,y+.62,'#c4ad77',false);
  }
  for(let i=1;i<=7;i++){
    const d=.22+i*.022;
    art.path([q.at(-1.72+d,-1.93+d),q.at(1.36-d,-1.93+d),q.at(1.36-d,1.59-d),
      q.at(-1.72+d,1.59-d),q.at(-1.72+d,-1.93+d)],.014,.102,i%2?'#b3a890':'#a99d85');
  }
  yield;
  const market=outline(chilkur,[[824,308],[858,318],[898,342],[939,361],[978,369]]);
  walk(art,market,.49,'#b6a382',.133);
  along(market,.56,([a,b],angle,i)=>{
    marketStall(art,[a+Math.sin(angle)*.5,b-Math.cos(angle)*.5],angle,colors[i%colors.length]);
  });
  litWalk(art,market,1.8,-.43);
  visitors(art,outline(chilkur,[[831,356],[873,365],[895,365],[909,378],[476,530],[490,542],[513,550],[502,564]]));
  for(const pt of [chilkur(458,464),chilkur(547,484),chilkur(641,390)])art.uplight(...pt,3.7,7);
}

function* slide(art:SiteArt,points:Ring,top:number,bottom:number,paint:string) {
  const count=points.length,start=art.floor(...points[0]);
  let previous:Point3|undefined;
  for(let i=0;i<count;i++){
    const [x,z]=points[i],y=Math.max(art.floor(x,z)+.072,start+top+(bottom-top)*i/(count-1));
    const p:Point3=[x,y,z];
    if(previous){
      art.taperedRod(previous,p,.091,.091,paint,9);
      art.beam([previous[0],previous[1]+.047,previous[2]],[x,y+.047,z],.119,'#b9cbd3',.022);
    }
    if(i%3===0){
      art.cylinder(x,z,.053,y-art.floor(x,z),art.floor(x,z),'#d7ceb6',6,.044);
      art.box(x,z,.29,.24,.057,y-.12,'#869395');
    }
    previous=p;
    if(i%9===8)yield;
  }
}

function pool(art:SiteArt,points:Ring,color='#639ea5') {
  art.grade(points,.110,color);
  art.water(points,.119,color);
  art.path([...points,points[0]],.12,.128,'#c9c6ac');
}

export function* oceanPark(art:SiteArt) {
  const upper=outline(ocean,[[635,145],[682,131],[712,146],[741,179],[723,220],[692,253],[662,236],[635,200],[618,173]]);
  const splash=outline(ocean,[[746,220],[784,221],[810,252],[811,287],[794,316],[765,327],[728,303],[728,267]]);
  const lower=outline(ocean,[[474,669],[520,672],[525,711],[505,731],[469,729],[463,700]]);
  for(const p of [upper,splash,lower])pool(art,p);
  const path=outline(ocean,[[341,794],[383,744],[440,704],[448,651],[445,618],[477,568],[496,529],[512,489],
    [538,452],[565,416],[594,381],[619,343],[655,312],[680,281],[698,250]]);
  walk(art,path,.41,'#bca27f',.124);
  litWalk(art,path,2.9,.42);
  yield;
  yield* slide(art,outline(ocean,[[621,193],[610,207],[590,219],[562,219],[544,203],[534,187],[538,174],[555,171],
    [570,182],[581,198],[582,215],[569,235],[548,245],[527,244],[520,231],[527,219],[543,221],[554,241],
    [559,261],[553,279],[538,288],[520,297],[500,319],[482,349],[470,379]]),1.63,.086,'#cf8757');
  yield* slide(art,outline(ocean,[[643,224],[658,246],[667,266],[666,284],[657,299],[653,317],[646,341],
    [635,359],[622,370],[605,377],[585,382],[567,399],[553,421],[552,445]]),1.40,.07,'#7597a7');
  const [x,z]=ocean(492,571),y=art.floor(x,z)+.12;
  const q=yard(art,x,z,.34);
  art.cylinder(x,z,1.28,.074,y,'#989784',24);
  art.cylinder(x,z,1.13,.076,y+.07,'#aca28f',24);
  art.cylinder(x,z,.84,.054,y+.155,'#c1b09b',20);
  for(const [a,b] of oval(x,z,.72,.72,10))art.cylinder(a,b,.038,.58,y+.21,'#b2a389',6);
  art.cylinder(x,z,.91,.25,y+.77,'#ad7d64',16,.06);
  q.box(0,0,.11,.11,.18,y+1.01,'#ddd0a8');
  for(const p of [[403,755],[483,751],[584,643],[635,565],[673,455],[739,367],[783,327],[611,299]]){
    const [a,b]=ocean(...p as [number,number]);
    art.tree(a,b,.92,'#748658',true);
  }
  signAt(art,...ocean(392,740),1.4,1.45,'OCEAN PARK','#517c88');
}

export { golkondaResort } from './lakes-resort';
