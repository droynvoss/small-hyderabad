import type {MapPoint} from './transit-data';
import type {Road} from './region';
import type {SiteArt} from './site-model-kit';
import {pavedRouteClearance} from './rgia-airfield';

// The existing road layer supplies the runway and taxiway axes. The polygon
// is a scenery envelope for the flying field, not a surveyed property line.
export const hakimpetBoundary:MapPoint[]=[
  [470,-1653],[559,-1661],[563,-1733],[583,-1736],[637,-1670],[752,-1674],
  [753,-1642],[696,-1635],[684,-1590],[671,-1590],[639,-1629],[597,-1630],
  [598,-1600],[585,-1594],[569,-1608],[514,-1599],[491,-1617]
];
export const hakimpetRunway:[MapPoint,MapPoint]=[[497.08,-1641.61],[721.41,-1660.96]];
export const hakimpetCenter:MapPoint=[609.245,-1651.285];
export const hakimpetStands:MapPoint[]=[535,538,541,544,547,550].map(x=>[x,-1616.4-(x-535)*.158]);
const sheds=[
  [528.4,-1612.48,8.35,4.12],[550.63,-1616.38,7.94,4.9],
  [564.1,-1618.54,7.74,4.45],[576.3,-1620,7.82,4.1],
] as const;


// HJT-16 Kiran, approximately 10.6 m long with a 10.7 m span.
// Station sections run from the nose to the exhaust. Lateral coordinates
// describe the straight wings and their paired tip tanks.
function kiran(art:SiteArt,x:number,z:number){
  const y=art.floor(x,z)+.102,a=.157,c=Math.cos(a),s=Math.sin(a);
  type P=[number,number,number];
  const p=(u:number,h:number,v:number):P=>[x+c*u+s*v,y+h,z-s*u+c*v];
  const alloy='#d4d8d3',red='#ef592e',dark='#243241',blue='#3b647a';
  function hull(u:number,rings:P[],colour:string,n=10){
    const edge=([v,h,r]:P,j:number)=>p(u+r*Math.cos(j*2*Math.PI/n),h+r*Math.sin(j*2*Math.PI/n),v);
    const faces:P[][]=[];
    for(let k=1;k<rings.length;k++)for(let j=0;j<n;j++)
      faces.push([edge(rings[k-1],j),edge(rings[k-1],j+1),edge(rings[k],j+1),edge(rings[k],j)]);
    art.surfaces(faces,colour);
  }
  hull(0,[[-.54,.146,.001],[-.49,.151,.045],[-.36,.161,.076],[-.19,.17,.087],[.07,.17,.077],[.32,.181,.045],[.498,.195,.032]],alloy);
  hull(0,[[.493,.195,.033],[.523,.195,.03],[.524,.195,0]],dark);
  hull(0,[[-.397,.191,.01],[-.322,.219,.063],[-.248,.222,.072],[-.144,.205,.052],[-.094,.196,.02]],blue);
  hull(0,[[-.308,.222,.067],[-.296,.222,.068]],alloy);
  const fin=(v:number,h:number,v2:number,h2:number,col:string)=>{
    art.surface([p(0,h,v),p(0,h,v2),p(0,h2,v2+.011),p(0,h2,v+.032)],col);
  };
  art.surface([p(0,.201,.218),p(0,.22,.509),p(0,.36,.546),p(0,.36,.444)],alloy);
  fin(.444,.36,.546,.38,red);
  for(const side of [-1,1]){
    const q=(u:number,h:number,v:number)=>p(u*side,h,v);
    const plate=(start:number,end:number,front:number,back:number,leading:number,trailing:number,h:number,col:string)=>{
      for(const dy of [0,.012])art.surface([q(start,h+dy,front),q(end,h+dy,leading),q(end,h+dy,trailing),q(start,h+dy,back)],col);
      art.surface([q(start,h,front),q(end,h,leading),q(end,h+.012,leading),q(start,h+.012,front)],col);
    };
    plate(.043,.411,-.135,.152,-.076,.106,.133,alloy);
    plate(.411,.518,-.076,.106,-.059,.093,.133,red);
    plate(.005,.217,.32,.49,.39,.498,.232,alloy);
    hull(.513*side,[[-.15,.156,.001],[-.098,.156,.031],[.093,.156,.028],[.175,.156,.001]],red,8);
    hull(.083*side,[[-.159,.164,.032],[-.061,.164,.042],[.103,.164,.003]],alloy,8);
    hull(.083*side,[[-.16,.164,0],[-.159,.164,.029]],dark,8);
    for(const [h,col] of [[.302,'#138849'],[.319,'#fffaf0'],[.336,'#ff9236']] as const)
      art.surface([q(.002,h,.456),q(.002,h,.517),q(.002,h+.017,.517),q(.002,h+.017,.456)],col);
    const [rx,,rz]=q(.326,.146,.014);
    for(const [i,col] of ['#ff872a','#fffdf3','#118844'].entries())
      art.cylinder(rx,rz,.047-i*.015,.002,y+.146+i*.002,col,14);
  }
  for(const side of [-1,0,1]){
    const v=side?.068:-.371,u=side*.124;
    art.beam(p(u,.02,v),p(u,.14,v),.01,'#778289',.01);
    const [tx,ty,tz]=p(u,.023,v);
    art.rock(tx,tz,.022,.023,ty-.009,'#202536',a+Math.PI/2);
  }
}

const campus:MapPoint[]=[[526,-1604.5],[533,-1605.7],[539,-1606.5],[546,-1608],[552,-1608.9],
  [558,-1610],[564,-1610.9],[570,-1612],[576,-1613],[582,-1614],[588,-1615]];

function airfieldCampus(art:SiteArt){
  const a=.157;
  for(const [i,[x,z]] of campus.entries()){
    const w=i%3===0?4.4:3.3,d=i%2?1.58:2.12,h=i%3===1?.71:.49,g=art.floor(x,z);
    art.box(x,z,w,d,h+.14,g-.14,'#d6cdb6',a);
    art.box(x,z,w+.13,d+.13,.075,g+h,i%3?'#bbc3bd':'#75909c',a);
    for(const side of [-1,1])for(let j=-4;j<=4;j++){
      const u=w*j*.107,v=side*(d/2+.009);
      art.box(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a),w*.074,.027,.184,g+h-.27,'#406170',a);
    }
    for(const side of [-1,1]){
      art.box(x+side*.23,z+side*d*.54,1,.51,.058,g+.29,'#dfd9c6',a);
      art.rock(x+side*2.57,z+.35,.52,.57,g+.52,'#48764a',i,'canopy');
      art.cylinder(x+side*2.57,z+.35,.061,.65,g,'#694c38',6);
    }
  }
}

export function hakimpetClearance(roads:Road[]){
  const routes=roads.filter(({k,p})=>(k==='runway'||k==='taxiway')&&p[0]?.[0]>480&&p[0][0]<740&&p[0][1]<-1560)
    .map(({k,p})=>({p:p as MapPoint[],halfWidth:k==='runway'?5.5:1.04}));
  // Cover the strip between the parallel taxiway and runway, the display
  // apron and the sheds which replace the low-resolution building layer.
  routes.push({p:[[479.74,-1640.12],[747.66,-1663.28]],halfWidth:2.6},
    {p:[[507,-1636],[715,-1654]],halfWidth:7.4},
    {p:[[517,-1614],[593,-1626]],halfWidth:3.6});
  for(const [x,z,width,depth] of sheds)routes.push({p:[[x,z],[x+.15*depth,z+depth]],halfWidth:width*.49});
  for(const [x,z] of campus)routes.push({p:[[x-1.76,z+.27],[x+1.76,z-.27]],halfWidth:1.25});
  return pavedRouteClearance(routes);
}

export function drawHakimpet(art:SiteArt){
  for(const [i,a] of hakimpetBoundary.entries()){
    const b=hakimpetBoundary[(i+1)%hakimpetBoundary.length];
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);
    const point=(t:number):[number,number,number]=>{
      const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      return [x,art.floor(x,z)+.10,z];
    };
    for(let j=0;j<count;j++)art.beam(point(j/count),point((j+1)/count),.23,'#a39f89',.095);
  }
  art.grade([[517.32,-1617.49],[594.89,-1629.75],[595.69,-1624.13],[518.26,-1611.31]],.073,'#969991');
  const angle=.157;
  for(const [i,[x,z,w,d]] of sheds.entries()){
    const at=(u:number,v:number):MapPoint=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)];
    const g=art.floor(x,z),h=i===1?1.48:1.19;
    art.box(...at(0,d/2),w,d,h+.23,g-.23,'#dad6c0',angle);
    for(const side of [-1,1]){
      const p=(u:number,v:number,y:number):[number,number,number]=>{
        const [a,b]=at(u,v);
        return [a,y,b];
      };
      const half=side*(w/2+.08),e=g+h,r=e+.42;
      art.surface([p(0,-.12,r),p(half,-.12,e),p(half,d+.09,e),p(0,d+.09,r)],side<0?'#799199':'#a2b3b2');
      for(const v of [-.02,d+.02])art.surface([p(0,v,r),p(half,v,e),p(0,v,e)],'#cdc7af');
    }
    art.box(...at(0,-.035),w*.93,.08,h*.79,g,'#263d4a',angle);
    for(let j=0;j<10;j++){
      const u=(j-4.5)*w*.091;
      if(i%2||j<3||j>6)art.box(...at(u,-.092),w*.087,.042,h*.78,g,j%2?'#83969c':'#8fa4aa',angle);
      art.box(...at(u,-.04),w*.084,.068,.113,g+h*.831,'#446477',angle);
    }
    art.box(...at(0,-.065),w,.15,.072,g+h-.066,'#45667c',angle);
  }
  airfieldCampus(art);
  for(const [x,z] of hakimpetStands){
    kiran(art,x,z);
    art.path([[x+.18,z+1.17],[x-.18,z-1.17]],.037,.092,'#edc269');
    art.path([[x-.34,z+.88],[x+.58,z+.74]],.052,.094,'#f3dd8d');
  }
  return art.finish({value:1});
}
