import type {Point3,SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';

type Shelf=[x:number,z:number,halfLength:number,halfWidth:number,rise:number,heading:number];
const rings=[{radius:1,height:-.12},{radius:.92,height:.05},{radius:.55,height:.66}];
const colors=['#a69b89','#b4a794','#a99e8d','#b8ad9b','#9a8f80'];

export function graniteShelf(art:SiteArt,[x,z,length,width,rise,heading]:Shelf,number:number) {
  const c=Math.cos(heading),s=Math.sin(heading),sides=10;
  const levels=rings.map(({radius,height},level)=>Array.from({length:sides},(_,index):Point3=>{
    const a=index*2*Math.PI/sides,uneven=.96+.09*Math.sin(index*7.87+number*2.55);
    const u=Math.cos(a)*length*radius*uneven+(level===2?.11*length:0);
    const v=Math.sin(a)*width*radius*uneven;
    const px=x+c*u-s*v,pz=z+s*u+c*v;
    return [px,art.floor(px,pz)-.36+(height<0?height:height*rise),pz];
  }));
  const peak:Point3=[x+c*length*.13,0,z+s*length*.13];
  peak[1]=art.floor(peak[0],peak[2])-.36+rise;
  for(let i=0;i<sides;i++){
    const j=(i+1)%sides;
    for(let level=0;level<2;level++){
      art.surface([levels[level][i],levels[level][j],levels[level+1][j],levels[level+1][i]],
        colors[(i+number+level)%colors.length],'granite');
    }
    art.surface([levels[2][i],levels[2][j],peak],colors[(number+i%3)%colors.length],'granite');
  }
}

const moulaShelves:Shelf[]=[
  [962.7,-718.5,2.5,.81,.30,1.42],[964.0,-714.8,2.2,1.08,.37,1.62],[965.7,-712.0,1.66,.67,.28,1.25],
  [967.7,-716.9,2.31,.84,.36,1.19],[969.0,-712.0,2.52,1.05,.28,.89],[970.8,-717.8,2.58,.84,.24,1.02],
  [973.8,-719.9,2.65,1.12,.34,.54],[975.4,-717.2,1.76,.89,.34,.64],[978.9,-718.1,2.93,.86,.32,.45],
  [982.6,-718.6,1.92,.72,.25,.72],[982.3,-714.4,2.38,.68,.25,.61],[980.7,-711.2,2.72,.72,.27,1.27],
  [977.2,-725.8,2.29,.99,.29,1.33],[971.6,-728.2,2.12,.75,.31,1.27],[966.8,-725.4,1.48,.65,.25,1.41],
  [960.9,-705.8,2.15,.63,.28,1.62],[962.2,-702.1,2.43,.71,.34,1.47],[965.9,-701.3,1.65,.68,.24,.90],
  [968.2,-698.4,1.94,.63,.21,.91],[963.1,-695.3,1.75,.81,.28,1.37],
  [974.8,-682.5,2.1,.83,.24,.53],[976.1,-678.1,2.45,.99,.41,.77],[980.4,-677.6,1.85,.67,.29,.45],
];

const pahadiShelves:Shelf[]=[
  [68.3,1523.4,1.55,.57,.38,.95],[66.7,1523.2,.92,.46,.28,1.24],[66.1,1525.6,1.43,.68,.42,.61],
  [67.3,1527.05,1.32,.62,.43,.54],[65.1,1528.6,1.78,.70,.39,.70],[64.8,1531.0,1.61,.81,.36,.57],
  [66.9,1533.3,1.66,.62,.41,.63],[68.35,1534.5,1.27,.58,.32,.84],[69.75,1535.1,1.67,.69,.42,.72],
  [71.5,1534.85,1.41,.62,.35,.29],[72.8,1535.8,1.38,.53,.33,.28],[73.9,1536.65,1.50,.53,.38,.51],
  [75.7,1535.5,1.17,.60,.31,.61],[78.2,1534.65,1.54,.50,.31,.24],[79.7,1535.8,1.57,.60,.36,.34],
  [82.1,1534.6,2.22,.92,.46,.27],[85.1,1535.0,1.44,.74,.44,.83],[87.9,1536.34,1.92,.73,.48,.54],
  [79.75,1528.25,1.15,.58,.33,.59],[82.45,1529.8,1.47,.68,.40,.43],[86.14,1530.72,1.69,.81,.45,.59],
  [70.02,1521.82,1.25,.49,.32,.67],[70.0,1524.1,1.02,.51,.25,.79],
];

export function* hillShelves(art:SiteArt,hill:'moula'|'pahadi',clear:(point:MapPoint,radius:number)=>boolean) {
  const shelves=hill==='moula'?moulaShelves:pahadiShelves;
  for(const [index,shelf] of shelves.entries()){
    const [x,z,length,width]=shelf;
    if(clear([x,z],Math.hypot(length,width)*1.10)){
      const [,,u,v,rise,heading]=shelf;
      graniteShelf(art,[x,z,u,v,rise*(hill==='moula'?.68:1),heading],index);
    }
    if(index%6===5)yield;
  }
}

export function distanceToRoute(point:MapPoint,path:MapPoint[]) {
  let nearest=Infinity;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z,length=dx*dx+dz*dz;
    if(length===0)continue;
    const t=Math.max(0,Math.min(1,((point[0]-x)*dx+(point[1]-z)*dz)/length));
    nearest=Math.min(nearest,Math.hypot(point[0]-x-dx*t,point[1]-z-dz*t));
  }
  return nearest;
}
