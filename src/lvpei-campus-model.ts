import { hospitalBadge } from './hospital-signs';
import { addDistrictTree } from './district-tree-art';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { ironBoundary } from './landmark-boundary-kit';
import { yard } from './heritage-district-kit';
import { type SiteArt, type Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';

// Road No. 2 has separate openings either side of the stone entrance sign.
const westGate:MapPoint=[-393.29,-210.16];
const signWest:MapPoint=[-392.61,-210.44];
const signEast:MapPoint=[-392.28,-210.58];
const eastGate:MapPoint=[-391.64,-210.66];
const frontage:Ring=[[-400.64,-206.98],[-399.32,-207.45],[-397.15,-208.22],
  [-395.35,-208.96],[-394.27,-209.49],westGate];
const enclosure:Ring=[eastGate,[-391.76,-211.54],[-391.91,-212.52],[-391.97,-213.17],
  [-392.11,-214.80],[-392.32,-216.65],[-392.39,-217.90],[-392.61,-218.94],
  [-392.74,-219.47],[-393.16,-220.19],[-393.48,-221.08],[-393.58,-224.13],
  [-392.99,-225.45],[-392.96,-227.66],[-395.42,-228.00],[-399.8,-228.00],
  [-402.28,-227.91],[-402.18,-222.49],[-401.03,-219.94],[-401.03,-216.74],
  [-401.01,-215.04],[-400.93,-213.62],[-400.57,-210.82],frontage[0]];

const limestone='#b5b3a8', stone='#a09e90', cap='#d4d1c5', metal='#bfc6c3';
const glass=['#427784','#4f8290','#5b8a92','#436979','#4a757e'];

export function* buildLvpeiGrounds(art:SiteArt,roofHeight:number) {
  for(const [i,end] of enclosure.slice(1).entries()){
    const start=enclosure[i];
    // Break long sections so the top follows the surveyed grade.
    const n=Math.ceil(Math.hypot(end[0]-start[0],end[1]-start[1])/.90);
    const points=Array.from({length:n+1},(_,j):MapPoint=>[
      start[0]+(end[0]-start[0])*j/n,start[1]+(end[1]-start[1])*j/n,
    ]);
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1], [a,b]=points[j];
      const low=art.floor(x,z), high=art.floor(a,b);
      const height=i<3?.24:.257;
      const width=.052, length=Math.hypot(a-x,b-z), nx=(b-z)*width/length,nz=(x-a)*width/length;
      for(const side of [-1,1])art.surface([[x+nx*side,low-.028,z+nz*side],
        [a+nx*side,high-.028,b+nz*side],[a+nx*side,high+height,b+nz*side],
        [x+nx*side,low+height,z+nz*side]],i<3?'#96988b':'#a3a294');
      art.beam([x,low+height,z],[a,high+height,b],.105,cap,.037);
    }
    yield;
  }
  yield* ironBoundary(art,[frontage],{wall:stone,cap,metal,plinth:.092,height:.255,post:limestone,postPitch:.66,picketPitch:.057});

  const signCenter:MapPoint=[(signWest[0]+signEast[0])*.5,(signWest[1]+signEast[1])*.5];
  const entry=yard(art,...signCenter,-.316);
  const y=entry.grade(0,0)+.083;
  const kiosk=entry.rectangle(0,-.215,.50,.390);
  art.prism(kiosk,y-.072,.368,'#a6a295','#aaa99b');
  const sign=edgeFacing(walls(art,kiosk),.31,.95);
  sign.ledge(.015,.985,y+.014,y+.296,.028,'#354349');
  hospitalBadge(sign,'L V PRASAD EYE INSTITUTE',.5,y+.181,.448,.221,.035,'#354349','LVPEI');
  word(sign,'KALLAM ANJI REDDY CAMPUS',.50,y+.046,.0045,'#f5eddb',false,.037);
  const guard=edgeFacing(walls(art,kiosk),-.95,.31);
  guard.panel(.24,.46,y+.069,y+.246,'#536569','glass');
  guard.ledge(.19,.53,y+.239,y+.264,.025,limestone);
  drawBed(art,entry,.004,.056,.492,.081,y,.066,true);
  for(let i=0;i<8;i++){
    const [x,z]=entry.at(-.197+i*.056,-.028);
    art.cylinder(x,z,.028,.03,y+.299,'#a96a52',8,.033);
    art.ellipsoid(x,z,y+.344,.045,.025,.036,i%3===0?'#bf6981':'#77874c');
  }
  for(const [i,[a,b]] of [[westGate,signWest],[signEast,eastGate]].entries()){
    const dx=b[0]-a[0], dz=b[1]-a[1], bearing=Math.atan2(dz,dx);
    for(const [x,z] of [a,b]){
      const ground=art.floor(x,z);
      art.box(x,z,.116,.116,.275,ground-.017,limestone,-bearing);
      art.box(x,z,.146,.146,.023,ground+.257,cap,-bearing);
    }
    // Gate leaves fold back inside the driveway instead of crossing it.
    const gateDepth=i===0?.245:.215;
    const left=yard(art,...a,bearing), right=yard(art,...b,bearing);
    yield* ironBoundary(art,[[a,left.at(.009,-gateDepth)],[b,right.at(-.009,-gateDepth)]],
      {wall:stone,cap,metal,plinth:0,height:.259,postPitch:.32,picketPitch:.037});
    const [gx,gz]=a;
    art.lamp(gx,gz,art.floor(gx,gz)+.281);
  }
  // The paved gate aprons join the internal lanes on either side of the sign island.
  art.grade([[-393.21,-209.88],[-392.89,-210.02],[-392.96,-210.78],
    [-393.24,-210.78],[-393.39,-210.26]],.09,'#b9b7a9');
  art.grade([[-391.90,-210.27],[-391.64,-210.45],[-391.94,-211.41],
    [-392.15,-211.37],[-392.14,-210.86]],.09,'#b5b5ab');
  yield;

  const court=yard(art,-395.03,-216.32,.06);
  art.grade(court.rectangle(0,0,1.82,2.64),.096,'#bfc0b7');
  const base=court.grade(0,0)+.093;
  const vestibule=yard(art,-395.963,-216.37,-.016);
  const bay=vestibule.rectangle(.03,0,.47,1.56);
  // Tall green-grey atrium overlooks the eastern drop-off court.
  vestibule.box(.028,0,.51,1.59,.112,base-.02,limestone);
  vestibule.box(.025,0,.48,1.62,1.30,base+.20,'#547379','glass');
  const front=edgeFacing(walls(art,bay),1,0);
  for(let row=0;row<6;row++){
    const lo=base+.219+row*.209;
    front.ledge(.008,.992,lo-.013,lo+.012,.032,'#566667');
    for(let i=0;i<9;i++){
      const a=i/9,b=(i+1)/9;
      front.panel(a+.005,b-.005,lo+.010,lo+.193,glass[(i*3+row)%glass.length],'glass',.031);
      front.ledge(b-.009,b,lo,lo+.212,.041,'#536165');
    }
  }
  front.panel(.18,.82,base+.016,base+.213,'#364d54','glass',.043);
  front.ledge(.15,.85,base+.03,base+.057,.079,'#dad8c9');
  for(const t of [.27,.4,.53,.66,.74])front.ledge(t,t+.010,base+.055,base+.203,.062,'#899695');
  vestibule.box(.37,0,1.12,1.94,.109,base+1.514,'#d0ccc0');
  vestibule.box(.37,0,1.17,1.98,.035,base+1.621,'#cac9c1');
  for(const v of [-.803,.803]){
    vestibule.box(.83,v,.16,.16,1.427,base+.08,'#85857c');
    vestibule.box(.83,v,.222,.226,.058,base+.030,'#a6a198');
    vestibule.box(.83,v,.191,.193,.043,base+.084,'#777972');
    vestibule.box(.83,v,.198,.18,.058,base+1.466,'#6a6f69');
    const [x,z]=vestibule.at(.81,v);
    art.glow(x,z,base+.28,1.45,4.7);
  }
  for(const v of [-.70,-.38,0,.38,.70]){
    vestibule.box(.68,v,.073,.028,.012,base+1.504,'#f5eed7','lamp');
  }
  drawBed(art,court,-.11,0,.24,.85,base,.088,true);
  for(const v of [-.98,.92]){
    drawBed(art,court,-.04,v,.43,.22,base,.067,false);
    const [x,z]=court.at(.52,v);
    poleLight(art,x,z,.45);
  }
  art.path([court.at(.94,-1.07),court.at(.94,.96)],.20,.105,'#d4d1c5');
  art.path([court.at(.89,0),court.at(.26,0)],.16,.108,'#d6d3c6');
  yield;

  // Roof arrays are split by the real maintenance aisles and the eastern roof notch.
  const mainPanels=yard(art,-397.63,-214.54,-.05);
  for(const v of [-1.06,-.55,-.04,.47,.97])
    solarStrip(mainPanels,.03,v,4.82,.328,roofHeight+.027);

  // Northern parking canopy. Supports sit between the parking bays.
  const parking=yard(art,-396.74,-226.67,-.061);
  art.grade(parking.rectangle(0,0,6.42,2.73),.091,'#9fa39f');
  const deck=parking.grade(0,0)+.415;
  for(const v of [-.80,0,.80]){
    parking.box(0,v,6.33,.69,.064,deck-.055,'#747d7b');
    solarStrip(parking,0,v,6.21,.662,deck+.01);
    for(const u of [-2.83,-1.41,0,1.41,2.83]){
      const ground=parking.grade(u,v);
      parking.box(u,v,.049,.056,deck-ground,ground,'#757e7b','metal');
    }
  }
  for(const row of [-.86,.86]){
    for(let i=1;i<=18;i++){
      const u=-3.0+i*.317;
      art.path([parking.at(u,row-.31),parking.at(u,row+.31)],.019,.101,'#d0d1c6');
    }
  }
  const [kx,kz]=parking.at(-1.51,1.04),ky=art.floor(kx,kz);
  art.box(kx,kz,.35,.41,.238,ky+.05,'#cbc9b9',parking.angle);
  art.box(kx,kz,.39,.447,.034,ky+.281,'#a2a9a4',parking.angle);
  yield;

  // A service kiosk beside the east wing and planted spaces outside the vehicle paths.
  const side=yard(art,-394.72,-220.61,-.06);
  const sy=side.grade(0,0);
  side.box(0,0,.70,.76,.315,sy+.02,'#cecbb9');
  side.box(0,0,.75,.812,.040,sy+.326,'#a6aaa1');
  side.box(.37,-.155,.016,.18,.157,sy+.08,'#52686b','glass');
  const trees=[
    [-395.2,-210.33,1.03],[-396.25,-210.68,.92],[-397.33,-210.61,1.16],
    [-399.29,-207.91,.89],[-398.99,-208.65,1.15],[-397.39,-209.31,1.1],
    [-394.85,-211.05,1.06],[-394.36,-212.64,1.12],[-394.75,-213.04,.72],
    [-395.04,-217.84,.59],[-394.66,-218.11,.81],[-392.85,-215.73,.88],
    [-397.62,-222.67,1.04],[-396.34,-223.52,.85],[-399.21,-223.48,.92],
  ];
  for(const [i,[x,z,height]] of trees.entries())addDistrictTree(art,x,z,height,i%4===1?1:0,i+29,'oldCity');
  for(const [u,v] of [[-.70,-.92],[.41,-.93],[.56,.87]])
    drawBed(art,court,u,v,.31,.13,base,.056,true);
}

function solarStrip(panel:ReturnType<typeof yard>,u:number,v:number,width:number,depth:number,y:number) {
  panel.box(u,v,width,depth,.027,y,'#546262');
  const count=Math.ceil(width/.30), pitch=width/count;
  for(let i=0;i<count;i++){
    const c=u+(i+.5-count/2)*pitch;
    panel.box(c,v,pitch-.014,depth-.012,.009,y+.027,i%4===0?'#354e60':'#294552');
    for(const step of [-1,1])panel.box(c,v+step*depth*.17,pitch-.016,.004,.002,y+.036,'#72858c');
  }
}

function drawBed(art:SiteArt,site:ReturnType<typeof yard>,u:number,v:number,w:number,d:number,y:number,height:number,flower:boolean){
  site.box(u,v,w,d,height,y,'#94948b');
  site.box(u,v,w*.93,d*.86,.013,y+height-.01,'#70664f');
  const count=Math.max(3,Math.round(Math.max(w,d)/.096));
  for(let i=0;i<count;i++){
    const t=(i+.5)/count-.5;
    const [x,z]=site.at(u+(w>d?t*w:0),v+(d>w?t*d:0));
    art.ellipsoid(x,z,y+height+.027,.04,.033,.044,i%3===0?'#879452':'#627c48');
    if(flower&&i%2===0)art.ellipsoid(x+.016,z-.004,y+height+.054,.023,.017,.025,i%4===0?'#be738d':'#e4be64');
  }
}
