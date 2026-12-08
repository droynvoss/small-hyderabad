import { gardenIron, ironBoundary } from './landmark-boundary-kit';
import { yard } from './heritage-district-kit';
import { edgeFacing, walls, word } from './hitec-facade';
import { frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import layout from './ramoji-london-survey.json';

const plots=layout.plots as Ring[];
const streets=layout.streets as Ring[];
export const londonStreetMasks=plots;

function nearestStreet([x,z]:MapPoint):MapPoint {
  let point:MapPoint=[x,z],best=Infinity;
  for(const street of streets)for(let i=1;i<street.length;i++){
    const a=street[i-1],b=street[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    const p:MapPoint=[a[0]+dx*t,a[1]+dz*t],distance=Math.hypot(x-p[0],z-p[1]);
    if(distance<best){best=distance;point=p;}
  }
  return point;
}

const render=['#b98d76','#c6b39c','#c3a58b','#989f91','#bc9c82','#b8a295','#a9a492'];
const bands=['#e0c8a8','#e5d2b6','#d6bf9c','#d0c9b2','#e2c7a8','#d8beaa','#dfcdb2'];
const doors=['#466865','#785c50','#546779','#76625e','#55736d'];
const roofs=['#7b7772','#8a786a','#81796d'];

function archWindow(art:SiteArt,point:(u:number,y:number,d?:number)=>Point3,base:number,width:number,height:number) {
  const ring:Point3[]=[point(-width*.5,base,.043),point(width*.5,base,.043)];
  for(let i=0;i<=8;i++){
    const angle=i*Math.PI/8;
    ring.push(point(width*.5*Math.cos(angle),base+height*(.74+.26*Math.sin(angle)),.043));
  }
  art.surface(ring,'#677875','glass');
  art.beam(point(0,base,.051),point(0,base+height*.92,.051),.012,'#c5b8a4');
}

const propSigns:Record<number,string>={1:'TEA ROOM',4:'HOTEL',7:'CAFE',13:'STUDIO'};

export function* londonStreet(art:SiteArt) {
  for(const street of streets){
    art.path(street,.54,.127,'#aaa498');
    art.path(street,.39,.133,'#a0998d');
    yield;
  }

  for(const [i,outline] of plots.entries()){
    const p=middle(outline),street=nearestStreet(p),dx=street[0]-p[0],dz=street[1]-p[1];
    const faces=walls(art,outline),front=edgeFacing(faces,dx,dz),back=edgeFacing(faces,-dx,-dz);
    const low=Math.min(...outline.map(v=>art.floor(...v)))-.06,y=art.floor(...p)+.14;
    const h=1.05+i%4*.125,body=render[i%render.length],trim=bands[i%bands.length];
    art.prism(outline,low,h+y-low,body,roofs[i%roofs.length]);
    for(const face of faces){
      face.ledge(0,1,y+.04,y+.088,.027,'#ae9e87');
      face.ledge(0,1,y+h-.058,y+h+.021,.053,trim);
      if(face!==front&&face!==back)face.ledge(.16,.84,y+.47,y+.51,.039,trim);
    }
    const bays=Math.max(2,Math.round(front.length/.55));
    front.ledge(0,1,y+.45,y+.536,.070,trim);
    for(let j=0;j<bays;j++){
      const t=(j+.50)/bays,half=.151/front.length;
      const at=(u:number,h:number,depth?:number)=>front.point(t+u/front.length,h,depth);
      front.ledge(t-half-.019,t+half+.019,y+h*.60,y+h*.91,.038,trim);
      archWindow(art,at,y+h*.628,.212,.24);
      front.ledge(t-half,t+half,y+h*.587,y+h*.612,.076,'#c1af92');
      front.ledge(t-.179/front.length,t-.153/front.length,y+.103,y+.455,.043,trim);
      if(j===0){
        front.panel(t-half,t+half,y+.15,y+.454,doors[i%doors.length],'solid',.038);
        front.panel(t-.009,t+.009,y+.195,y+.406,'#a1a39a','glass',.046);
      }else{
        front.panel(t-half,t+half,y+.22,y+.408,'#71807c','glass',.043);
        front.ledge(t-half,t+half,y+.188,y+.212,.080,trim);
      }
    }
    const a=front.point(.06,y,.16),b=front.point(.94,y,.16);
    art.path([[a[0],a[2]],[b[0],b[2]]],.24,.142,'#b8ad9d');
    if(i%3===1){
      const [a,b,c,d]=[front.point(.09,y+.51,.08),front.point(.91,y+.51,.08),
        front.point(.91,y+.415,.22),front.point(.09,y+.415,.22)];
      art.surface([a,b,c,d],doors[i%doors.length]);
      art.beam(c,d,.015,trim);
    }
    const sign=propSigns[i];
    if(sign){
      front.ledge(.14,.86,y+.523,y+.615,.079,doors[i%doors.length]);
      word(front,sign,.5,y+.563,Math.min(.014,front.length/(sign.length*5)), '#e7d8b9',false,.092);
    }

    // Varied rooflines and modest backstage bracing show the other side of the facades.
    const building=frame(outline);
    if(i%3===0){
      const q=yard(art,...p,-building.angle);
      q.box(0,0,building.w*.83,building.d*.71,.094,y+h,'#81796f');
      q.box(-building.w*.23,building.d*.19,.13,.18,.21,y+h+.095,'#9b7d68');
    }else if(i%3===1){
      front.ledge(.05,.95,y+h,y+h+.085,.065,trim);
      const ridge=front.point(.5,y+h+.24,.046);
      art.surface([front.point(.19,y+h,.043),front.point(.81,y+h,.043),ridge],trim);
    }
    const span=Math.min(.40,back.length*.18);
    back.panel(.50-span/back.length,.50+span/back.length,y+.055,y+.45,'#89877b','solid',.034);
    for(const t of [.22,.78]){
      const from=back.point(t,y+h*.80,.026),foot=back.point(t,y+.11,.21);
      art.beam(from,foot,.045,'#7d7b70');
    }
    yield;
  }
  yield* ironBoundary(art,[
    [[2265.40,1756.17],[2266.35,1757.08],[2267.91,1758.01]],
    [[2276.11,1758.89],[2277.64,1758.44],[2279.26,1757.76]],
    [[2285.33,1757.33],[2286.17,1756.78],[2286.82,1756.32]],
  ],{...gardenIron,wall:'#a09886',height:.22,picketPitch:.115});
}
