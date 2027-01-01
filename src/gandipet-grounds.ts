import { gate, perimeter, shuttleBay } from './campus-arrivals';
import { basketball, football, volleyball } from './college-courts';
import { yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import data from './gandipet-layout.json';

type Plot=[number,number,number,number];
type Grounds={
  walls:Ring[];divider?:Ring;walks:Ring[];aisles:Ring[];trees:[number,number,number][];
  parking:Plot[];buses:Plot[];pitch?:[number,number,number,number,number];
};
const layouts=data as unknown as Record<'cbit'|'mgit',Grounds>;
const leaves=['#527536','#387456','#769544','#3e7541','#587d35','#688c4c'];
const chalk='#f8e7c7';

function cricket(art:SiteArt,outline:Ring,x:number,z:number,angle:number,a:number,b:number){
  const q=yard(art,x,z,angle);
  art.grade(outline,.047,'#c5ae7e');
  const boundary=Array.from({length:48},(_,i)=>q.at(a*Math.cos(i*Math.PI/24),b*Math.sin(i*Math.PI/24)));
  art.grade(boundary,.061,'#b9b374');
  art.path([...boundary,boundary[0]],.023,.073,chalk);
  art.grade(q.rectangle(0,0,.43,2.32),.077,'#b58d59');
  for(const d of [-1,1]){
    for(const v of [.87,1.02])art.path([q.at(-.22,d*v),q.at(.22,d*v)],.018,.09,chalk);
    for(const u of [-.017,0,.017])q.box(u,d*1.02,.01,.012,.082,q.grade(u,d*1.02)+.083,chalk);
  }
}

function border(art:SiteArt,x:number,z:number,angle:number,length:number){
  const q=yard(art,x,z,angle);
  const n=Math.ceil(length/.22);
  art.grade(q.rectangle(0,0,length+.075,.244),.054,'#d5b891');
  for(let i=0;i<n;i++){
    const u=length*((i+.5)/n-.5),y=q.grade(u,0);
    art.ellipsoid(...q.at(u,0),y+.12,.132,.113,.107,leaves[i%3],-angle);
    if(i%3!==0)q.box(u,0,.081,.057,.044,y+.213,i%2?'#efa037':'#df6046');
  }
}

function frontGarden(art:SiteArt,cbit:boolean){
  if(cbit){
    border(art,-1550.17,142.05,.224,4.2);
    border(art,-1539.45,144.63,.245,3.91);
    const lawn=yard(art,-1545.07,135.13,.219);
    art.grade(lawn.rectangle(0,0,1.47,4.44),.046,'#699745');
    for(const u of [-.603,.603])border(art,...lawn.at(u,0),1.79,4.15);
    for(const v of [-1.48,-.51,.51,1.48])art.tree(...lawn.at(0,v),.55,'#44753c',false,'solid',.046);
    // Narrow planting beds between the paired cross drives.
    for(const [x,z] of [[-1545.42,148.08],[-1546.32,151.54],[-1547.15,154.92]]){
      const bed=yard(art,x,z,.237);
      art.grade(bed.rectangle(0,0,1.85,1.53),.042,'#7e9f4f');
      for(const v of [-.534,.534]){
        border(art,...bed.at(0,v),.237,1.32);
        bed.box(0,v*.52,.466,.112,.055,bed.grade(0,v*.52)+.045,'#b48759');
      }
    }
    // Paired lanes from the highway. Keep the palms off both carriageways.
    const q=yard(art,-1542.83,135.36,.218);
    art.grade(q.rectangle(0,0,.39,11.82),.046,'#7e9f4f');
    for(let i=-4;i<=4;i++){
      const v=i*1.28;
      art.tree(...q.at(0,v),1.03+.07*(i%2),'#759336',true,'solid',.045);
      if(i%2===0)poleLight(art,...q.at(0,v+.47),.62);
    }
    for(const x of [-2.46,-1.72,1.72,2.46]){
      const [u,v]=yard(art,-1545.11,143.21,.245).at(x,-.67);
      art.cylinder(u,v,.15,.117,art.floor(u,v)+.04,'#b87a52',10,.182);
      art.tree(u,v,.88,'#79993d',true,'solid',.143);
    }
  }else{
    // The small traffic island is centred inside the existing service loop.
    const x=-1515.97,z=149.92,y=art.floor(x,z);
    art.cylinder(x,z,.486,.111,y,'#bc9c75',24);
    art.cylinder(x,z,.46,.035,y+.111,'#8aab50',24);
    art.cylinder(x,z,.317,.074,y+.144,chalk,24);
    art.cylinder(x,z,.277,.012,y+.219,'#51aeb7',24);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      art.ellipsoid(x+.386*Math.sin(t),z+.386*Math.cos(t),y+.179,.084,.083,.087,leaves[i%3]);
      if(i%2===0)art.beam([x+.22*Math.sin(t),y+.23,z+.22*Math.cos(t)],[x,y+.423,z],.012,'#bee0e2');
    }
    art.cylinder(x,z,.036,.246,y+.23,'#c7e8ee',8,.013,'lamp');
    art.glow(x,z,y+.49,1.55,2);
    art.grade([[-1521.73,147.75],[-1518.55,144.29],[-1527.02,139.55],[-1527.54,142.8],[-1528.65,145.16]],.04,'#b9a271');
    volleyball(art,yard(art,-1522.4,144.37,.54));
    const q=yard(art,-1525.55,143.51,.54);
    for(let i=-1;i<=1;i++){
      art.grade(q.rectangle(i*.57,0,.49,2.68),.066,'#94a55c');
      for(const side of [-1,1]){
        const u=i*.57+side*.264;
        for(const v of [-1.34,1.34])q.box(u,v,.017,.018,.36,q.grade(u,v)+.059,'#53625f');
        q.box(u,0,.009,2.68,.014,q.grade(u,0)+.406,'#6d7876');
      }
    }
    // Walk through the shaded Retreat between the entrance and the practice area.
    art.grade(oval(-1518.77,146.57,1.1,.64,20),.053,'#69954d');
    for(const [u,v] of [[-1518.13,146.54],[-1519.33,146.44],[-1518.72,146.89]]){
      art.tree(u,v,.74,'#427642',false,'solid',.055);
    }
    border(art,-1518.22,148.54,.267,1.39);
    border(art,-1518.08,150.14,.62,1.57);
    border(art,-1515.41,151.71,.62,1.62);
    for(const [u,v] of [[-1514.36,147.69],[-1516.05,150.82],[-1519.67,149.5],[-1514.17,152.99]])poleLight(art,u,v,.51);
    for(const [u,v] of [[-1515.68,147.59],[-1514.96,146.41],[-1514.31,145.4],[-1513.35,148.2],[-1512.67,147.08]]){
      art.tree(u,v,.85,'#4a8441',true,'solid',.035);
    }
  }
}

// The intervening wall is built once, on the CBIT side. Retain a separate
// opening for the smaller service entrance west of the twin CBIT drives.
export function* gandipetGrounds(art:SiteArt,key:'cbit'|'mgit'){
  const cbit=key==='cbit',plan=layouts[key];
  // Both lawns follow the same surveyed dogleg. Only CBIT builds its wall.
  const boundary=cbit?plan.walls.flat():[...plan.walls[0],...plan.divider!,...plan.walls[1]];
  art.grade(boundary,.018,cbit?'#91ad63':'#89a859');
  yield* perimeter(art,plan.walls);
  const [x,z]=boundary[0],[u,v]=boundary[boundary.length-1];
  gate(art,(x+u)/2,(z+v)/2,Math.atan2(v-z,u-x),Math.hypot(u-x,v-z),cbit?'CBIT':'MGIT',cbit?'#765143':'#953e3c');
  for(const lane of plan.aisles)art.path(lane,.524,.052,'#979b94');
  for(const [x,z,angle,n] of plan.buses)shuttleBay(art,x,z,angle,n,true);
  for(const [x,z,angle,n] of plan.parking){
    const q=yard(art,x,z,angle);
    art.grade(q.rectangle(0,0,n*.31,.65),.045,'#b2ad9c');
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*.31;
      art.path([q.at(u-.148,-.3),q.at(u-.148,.3)],.015,.064,chalk);
      if(j%4!==1)art.parkVehicle('car',...q.at(u,0),angle+Math.PI/2,.434,.063);
    }
  }
  yield;
  frontGarden(art,cbit);
  if(cbit){
    cricket(art,[[-1551.7,160.16],[-1564.42,156.65],[-1567.02,166.51],[-1554.59,169.78]],-1559.32,163.27,.257,6.09,4.72);
    for(const side of [-1,1])volleyball(art,yard(art,-1547.05+1.07*side,162.52+.25*side,.234));
    const [x,z,t,w,d]=plan.pitch!;
    football(art,yard(art,x,z,t+Math.PI/2),d,w,'#739a4a');
  }else{
    cricket(art,[[-1522.91,169.18],[-1513.73,174.77],[-1506.84,167.19],[-1512.68,162.26],[-1515.07,160.86],[-1517.32,160.38]],-1515.1,167.37,.57,4.95,4.58);
    basketball(art,yard(art,-1513.47,160.08,.511),1.83,3.14,true);
    basketball(art,yard(art,-1511.09,161.39,.519),1.69,3.24);
  }
  for(const [i,walk] of plan.walks.entries()){
    art.path(walk,.192,.068,'#d4bf96');
    if(i<3)art.lakeWalk(walk,.071);
    if(i%2===0){
      const [[x,z],[a,b]]=walk,t=Math.atan2(b-z,a-x);
      poleLight(art,(a+x)*.5-.18*Math.sin(t),(b+z)*.5+.18*Math.cos(t),.56);
    }
  }
  // Clearance-filtered against the local extension tiles, including vehicles,
  // walking routes and courts. No spatial queries during pan or zoom.
  for(const [i,[x,z,h]] of plan.trees.entries()){
    if(i%16===0)yield;
    art.tree(x,z,h,leaves[i%leaves.length],i%19===0,'solid',.017);
  }
}
