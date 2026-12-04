import type { MapPoint } from './transit-data';
import type { CitySite } from './city-site-places';

type WalkSection='ikea'|'station'|'knowledge';
export type RaidurgWalkKey=`raidurg-walk:${WalkSection}`;
const sections:[WalkSection,MapPoint,number][]=[
  ['ikea',[-938.5,-389.6],21],
  ['station',[-921.6,-389.4],24],
  ['knowledge',[-918.3,-341],26],
];
export const raidurgWalkContext:CitySite[]=sections.map(([part,center,radius])=>({
  key:`raidurg-walk:${part}`,id:`raidurg-${part}-walk`,center,radius,
  name:'',category:'',fact:'',span:54,angle:0,lift:0,importance:0,detailSpan:[90,155],footprintIds:[],
}));

export const raidurgArmLabels=['B','A','C','D'] as const;
export const raidurgArms={
  A:{stairs:[-935.19,-408.52],lift:[-934.75,-410.25]},
  B:{stairs:[-935.77,-419.52]},
  C:{stairs:[-929.17,-419.60],lift:[-929.55,-417.55]},
  D:{stairs:[-928.09,-408.60]},
} satisfies Record<typeof raidurgArmLabels[number],{stairs:MapPoint;lift?:MapPoint}>;

export type WalkSurface={points:MapPoint[];width:number;roadSide?:-1|1;finish?:'stone'|'pavers'|'court'};
export const ikeaWalk:WalkSurface[]=[
  {points:[raidurgArms.A.stairs,[-935.36,-405.7],[-935.66,-401.7],[-935.78,-394.9],[-935.99,-391.7],[-936.58,-389.5]],width:.23,roadSide:-1},
  {points:[[-938.05,-384.39],[-938.38,-383.77],[-938.18,-382.64],[-938.34,-381.46],[-938.75,-380.30],[-939.46,-379.23],[-940.74,-378.02],[-942.20,-376.68],[-943.62,-375.41],[-944.88,-374.34]],width:.38,roadSide:-1,finish:'pavers'},
  {points:[[-944.88,-374.34],[-945.38,-374.64],[-945.71,-375.21]],width:.52,finish:'court'},
];
export const knowledgeWalk:WalkSurface[]=[
  {points:[raidurgArms.D.stairs,[-929.34,-407.83],[-929.28,-405.45],[-929.11,-403.87]],width:.23,roadSide:1},
  {points:[[-929.14,-400.87],[-929.08,-396.17],[-928.84,-392.47],[-928.67,-389.15],[-927.92,-387.03],[-926.17,-385.11],[-922.71,-382.51],[-918.82,-379.17],[-914.76,-375.64],[-911.46,-372.66],[-909.93,-370.82]],width:.24,roadSide:1},
  {points:[[-909.72,-363.65],[-912.01,-360.61],[-915.57,-356.28],[-919.93,-351.05],[-922.88,-347.28],[-924.24,-344.69],[-925.10,-342.25],[-924.88,-339.16],[-924.44,-336.43],[-923.93,-334.60],[-923.53,-332.31],[-923.05,-329.71],[-922.74,-327.97],[-922.49,-326.39],[-922.13,-325.63],[-921.16,-324.79],[-919.97,-323.89],[-918.67,-322.89],[-917.68,-322.13]],width:.35,roadSide:1,finish:'pavers'},
  {points:[[-917.68,-322.13],[-917.44,-322.48],[-916.92,-322.22],[-916.47,-321.88]],width:.55,finish:'court'},
];

const pedestrianPaths=[...ikeaWalk,...knowledgeWalk];
export function clearsRaidurgWalks(x:number,z:number,size:number) {
  if(x<-948-size||x>-899+size||z<-421-size||z>-316+size)return true;
  for(const {points,width} of pedestrianPaths)for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],dx=c-a,dz=d-b,range=width*.5+size*.65;
    if(x<Math.min(a,c)-range||x>Math.max(a,c)+range||z<Math.min(b,d)-range||z>Math.max(b,d)+range)continue;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if((a+t*dx-x)**2+(b+t*dz-z)**2<range*range)return false;
  }
  return true;
}
