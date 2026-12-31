import { deckLight, movingJib } from './tower-crane';
import { scaffold } from './construction-frame';
import { walls } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Bay = [west:number,north:number,east:number,south:number];
type Works = {p:Bay;voids:Bay[];floors:number;shade:string};
const works:Works[]=[
  {p:[-150.26,-168.71,-148.12,-164.05],voids:[],floors:3,shade:'#bab2a2'},
  {p:[-147.06,-170.55,-141.41,-163.97],voids:[[-145.38,-168.74,-143.78,-165.61]],floors:9,shade:'#bdbab0'},
  {p:[-141.40,-169.06,-129.02,-164.06],voids:[[-137.57,-168.51,-134.24,-166.54],[-132.68,-168.31,-131.84,-166.28]],floors:10,shade:'#c3c0b5'},
  {p:[-129.03,-172.58,-123.78,-164.18],voids:[[-126.56,-170.63,-125.69,-167.87]],floors:8,shade:'#bdb9ac'},
  {p:[-140.56,-163.72,-128.64,-154.97],voids:[[-138.67,-161.46,-135.82,-157.82],[-133.57,-161.37,-131.36,-157.84]],floors:10,shade:'#c2bdb0'},
];
const cranes:[x:number,z:number,h:number,angle:number,reach:number][]=[
  // Each base sits inside a full-height courtyard, clear of the slab edges.
  [-144.59,-167.42,5.11,.81,5.9],[-136.41,-167.49,5.51,-2.57,6.55],[-132.48,-159.66,5.32,1.37,5.48],
];
const zinc='#9fa5a0',orange='#c68e50';

function outline([x,z,e,s]:Bay):Ring {return [[x,z],[e,z],[e,s],[x,s]];}

function support(art:SiteArt,x:number,z:number,y:number,shade:string,side:number,alongX:boolean){
  const a=.045,b=.045*side,top=y+.317;
  if(alongX){
    art.surface([[x-a,y,z+b],[x+a,y,z+b],[x+a,top,z+b],[x-a,top,z+b]],shade);
    art.surface([[x+a,y,z+b],[x+a,y,z-b],[x+a,top,z-b],[x+a,top,z+b]],'#a39e90');
  }else{
    art.surface([[x+b,y,z-a],[x+b,y,z+a],[x+b,top,z+a],[x+b,top,z-a]],shade);
    art.surface([[x+b,y,z+a],[x-b,y,z+a],[x-b,top,z+a],[x+b,top,z+a]],'#a39e90');
  }
}

function shell(art:SiteArt,{p,voids,floors,shade}:Works){
  const [x,z,e,s]=p,{low,high}=art.gradeRange(outline(p));
  const baseY=Math.max(art.floor((x+e)/2,(z+s)/2)+.09,high-.05);
  const base=Math.min(baseY,low)-.08;
  const holes=voids.map(outline);
  const floorHeight=.37;
  art.prism(outline(p),base,baseY-base+.14,'#a39b89','#aaa498',holes);
  for(let level=0;level<floors;level++){
    const y=baseY+level*floorHeight;
    art.prism(outline(p),y+.307,.063,shade,level===floors-1?'#b4ac9c':shade,holes);
    for(const bay of [p,...voids]){
      const [a,b,c,d]=bay;
      for(const edge of [b,d]){
        const count=Math.max(2,Math.ceil((c-a)/1.12));
        const side=edge===b?-1:1;
        for(let j=0;j<=count;j++){
          const column=a+.028+(c-a-.056)*j/count;
          support(art,column,edge-side*.032,y,shade,side,true);
          if(bay===p&&level<floors-2&&(j+level)%3!==0&&j<count){
            const gap=(c-a)*.97/count, z=edge-side*.087;
            art.surface([[column,y+.032,z],[column+gap,y+.032,z],[column+gap,y+.123,z],
              [column,y+.123,z]],level<2?'#aca797':shade);
          }
        }
      }
      for(const edge of [a,c]){
        const count=Math.max(2,Math.ceil((d-b)/1.22));
        const side=edge===a?-1:1;
        for(let j=1;j<count;j++){
          support(art,edge-side*.035,b+(d-b)*j/count,y,shade,side,false);
        }
      }
    }
  }
  const roof=baseY+floors*floorHeight;
  if(floors>=8){
    const face=walls(art,outline(p))[s>-160?2:0];
    scaffold(face,.13,.66,roof-3*floorHeight,floorHeight,3);
  }
  for(const u of [x+.51,e-.51])deckLight(art,u,(z+s)/2,roof);
  for(let j=0;j<7;j++){
    const a=x+.22+(e-x-.44)*(j%4+.45)/4,b=j>3?s-.47:z+.43;
    art.box(a,b,Math.min(1.03,(e-x)*.15),.45,.028,roof+.013,j%3===0?'#9d6d61':'#ae8270');
  }
  for(const [a,b,c,d] of voids){
    for(const u of [a-.06,c+.06]){
      art.box(u,(b+d)/2,.067,d-b+.10,.054,roof,'#85877d');
    }
  }
  for(let i=0;i<8;i++){
    art.box(x+.17+i*Math.min(.6,(e-x-.32)/8),z+.21,.021,.021,.14+(i%3)*.03,roof,'#88776d');
  }
  art.uplight(x+.32,s+.24,3.0,5.1);
}

function mast(art:SiteArt,x:number,z:number,height:number){
  const y=art.floor(x,z),h=.136;
  art.box(x,z,.61,.63,.16,y,'#a69a86');
  for(const u of [-h,h])for(const v of [-h,h]){
    art.box(x+u,z+v,.041,.041,height,y+.12,orange);
  }
  for(let i=.17;i<height-.23;i+=.31){
    for(const side of [-1,1]){
      art.beam([x-h,y+i,z+h*side],[x+h,y+i+.31,z+h*side],.018,orange);
      art.beam([x+h*side,y+i,z-h],[x+h*side,y+i+.31,z+h],.018,orange);
    }
  }
  art.box(x,z,.33,.32,.13,y+height,orange);
}

export function* nimsExpansion(art:SiteArt){
  const yard:Ring=[[-150.87,-169.38],[-148.55,-172.07],[-142.61,-172.76],[-137.68,-173.53],[-129.15,-173.86],
    [-124.70,-173.18],[-121.78,-171.5],[-121.81,-167.31],[-122.99,-163.72],[-123.82,-160.06],
    [-126.59,-155.93],[-128.29,-154.11],[-132.49,-153.52],[-140.53,-154.23],[-142.13,-156.65],[-142.49,-159.82],
    [-146.93,-161.30],[-150.28,-162.68],[-151.01,-165.24]];
  art.grade(yard,.038,'#af9f87');
  const serviceRoutes:Ring[]=[
    [[-151.10,-168.21],[-150.94,-165.24],[-150.50,-162.98],[-147.68,-161.86],[-143.25,-160.40]],
    [[-148.3,-171.28],[-145.0,-171.46],[-141.96,-171.3],[-137.07,-170.37],[-133.37,-170.57]],
    [[-122.38,-172.05],[-121.96,-169.10],[-122.37,-165.59],[-123.37,-162.82],[-125.21,-159.09],[-127.89,-155.87]],
  ];
  for(const road of serviceRoutes)art.path(road,.74,.053,'#bcab91');
  for(const work of works){shell(art,work);yield;}
  for(const [x,z,w,d] of [[-136.5,-173.24,3.22,1.11],[-143.42,-159.62,2.63,1.12],[-126.28,-161.8,2.45,.52]]){
    const y=art.floor(x,z);
    art.box(x,z,w,d,.22,y,'#9c9e94');
    art.box(x,z,w+.10,d+.09,.055,y+.22,'#7896a4');
    art.lamp(x+w*.45,z+d*.42,y+.24);
  }
  for(const [x,z,h,angle,reach] of cranes){
    mast(art,x,z,h);
    movingJib(art,x,z,art.floor(x,z)+h+.15,angle,reach,orange);
    yield;
  }
  for(const [x,z] of [[-142.6,-161.2],[-125.55,-164.54],[-141.65,-170.39],[-129.15,-154.46]] as MapPoint[]){
    const y=art.floor(x,z);
    art.box(x,z,.034,.57,.034,y,'#959789');
    art.box(x,z,.048,.047,.79,y,zinc);
    art.box(x,z,.18,.081,.042,y+.789,'#fff2d1',0,'lamp');
    art.glow(x,z,y+.78,2.4,7.4);
  }
}
