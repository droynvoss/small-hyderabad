import type { CitySite } from './city-site-places';
import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { poleLight, walls } from './hitec-facade';
import survey from './east-landscape-survey.json';
import { pathDistance } from './east-forest-models';
import type { SiteCoverage } from './site-detail-fade';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import { createPedestrians } from './site-pedestrians';
import { lettering } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

type Lake='nalla'|'peer'|'chintal';
const nalla=survey.nalla;
const carriageways:Ring[]=[
  [[1170.07,32.09],[1177.12,31.02],[1180.23,31.21],[1183.38,31.87],[1189.11,33.44],[1197.86,35.45],
    [1200,35.95],[1215.92,39.63],[1221.34,41.28],[1226.75,42.20],[1229.93,42.41],[1233.61,42.13],
    [1235.98,41.64],[1237.22,41.31],[1239.51,39.89],[1252.69,26.11]],
  [[1172.43,32.70],[1173.20,32.38],[1176.35,32.07],[1179.57,32.16],[1182.82,32.85],[1188.70,34.62],
    [1200,37.06],[1216.10,40.53],[1223.12,43.28],[1226.56,43.85],[1229.89,43.90],[1234.08,43.28],
    [1238.15,42.29],[1239.50,41.28],[1241.20,39.61],[1245.26,34.86]],
];
const roadClearance=(x:number,z:number)=>Math.min(...carriageways.map(line=>pathDistance(x,z,line)));
const shorePaths={
  nalla:nalla.walk as Ring,
  peer:[[1347.25,84.12],[1348.9,90.08],[1351.0,96.0],[1355.0,102.5],[1359.9,104.1],
    [1366.2,100.6],[1373.3,94.2],[1378.53,89.15],[1385.04,82.75],[1391.7,76.7]] as Ring,
  chintal:survey.chintal.walk as Ring,
};

function* shore(art:SiteArt,walk:Ring,ring:Ring,urban:boolean) {
  // Break the walking route wherever a segment was omitted by a water or road clearance check.
  let visible:Ring=[];
  for(let i=1;i<walk.length;i++){
    const [a,b]=[walk[i-1],walk[i]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const n=Math.ceil(l/(urban?.46:.78));
    const p=(t:number,side:number,h:number):Point3=>{
      const x=a[0]+dx*t-dz/l*side,z=a[1]+dz*t+dx/l*side;
      return [x,art.floor(x,z)+h,z];
    };
    for(let j=0;j<n;j++){
      const t=j/n,e=(j+1)/n,c=(t+e)*.5;
      const [x,,z]=p(c,0,0),[lx,,lz]=p(c,-.48,0),[rx,,rz]=p(c,.48,0);
      if(pointInPolygon(x,z,ring)||pathDistance(x,z,ring)<(urban?.28:.21)||urban&&roadClearance(x,z)<.90){
        if(!urban&&visible.length)art.lakeWalk(visible,.041);
        visible=[];
        continue;
      }
      const left=pathDistance(lx,lz,ring)<pathDistance(rx,rz,ring);
      const inside=left?-.225:.225;
      const ap=p(t,0,0),bp=p(e,0,0);
      if(!urban){
        if(!visible.length)visible.push([ap[0],ap[2]]);
        visible.push([bp[0],bp[2]]);
      }
      art.path([[ap[0],ap[2]],[bp[0],bp[2]]],urban?.37:.30,urban?.060:.041,
        urban?(j%3===0?'#bdb4a3':'#c5bba7'):(j%3===0?'#aa9a7b':'#b1a283'));
      if(urban){
        art.beam(p(t,inside,.072),p(e,inside,.072),.086,'#aa9b87',.093);
        art.beam(p(t,inside,.293),p(e,inside,.293),.022,'#798780');
        art.beam(p(t,inside,.111),p(t,inside,.293),.019,'#798780');
        if(j%2===0)art.beam(p(c,inside,.115),p(c,inside,.292),.009,'#8c968b');
        art.beam(p(c,-.182,.071),p(c,.182,.071),.010,'#aaa08f');
      }else if((j+i)%3===0){
        const [x,y,z]=p(c,inside*.99,.026);
        art.rock(x,z,.105,.056,y,'#9c957c',i+j);
      }
      if((j+i)%7===1){
        const [u,y,v]=p(c,inside*1.84,.026);
        if(!pointInPolygon(u,v,ring))for(let k=0;k<5;k++){
          const offset=(k-2)*.023;
          art.beam([u+offset,y,v],[u+offset*2.3,y+.13+(k%3)*.042,v+.06],.012,k%2?'#8d9366':'#7f8b5e');
        }
      }
    }
    if(urban&&l>2.8&&i%3!==1){
      const [x,y,z]=p(.54,0,0),left=pathDistance(x-.51*dz/l,z+.51*dx/l,ring)
        <pathDistance(x+.51*dz/l,z-.51*dx/l,ring);
      const q=yard(art,x,z,Math.atan2(dz,dx));
      const v=left?-.45:.45;
      if(roadClearance(...q.at(0,v))<1.05||pathDistance(...q.at(0,v),ring)<.16)continue;
      for(const u of [-.15,.15])q.box(u,v,.042,.132,.141,y+.034,'#b8ab92');
      q.box(0,v,.43,.149,.034,y+.168,'#9c7d60');
      q.box(0,v+Math.sign(v)*.063,.43,.023,.070,y+.239,'#a48364');
      if(i%3===2)poleLight(art,...q.at(.42,v*.98),.67);
    }
    yield;
  }
  if(!urban&&visible.length)art.lakeWalk(visible,.041);
}

function shelter(art:SiteArt,[x,z]:MapPoint,i:number) {
  const q=yard(art,x,z,Math.PI/4+i*.37),y=q.grade(0,0),r=.51;
  art.cylinder(x,z,r,.091,y+.009,'#b7ac97',8,.50);
  for(let n=0;n<8;n++){
    const a=n*Math.PI/4;
    const pillar=q.at(Math.cos(a)*.401,Math.sin(a)*.401);
    art.cylinder(...pillar,.026,.424,y+.094,'#bcaa88',7);
    if(n%2===0)art.beam(q.point(Math.cos(a)*.41,Math.sin(a)*.41,y+.249),
      q.point(Math.cos(a+.56)*.41,Math.sin(a+.56)*.41,y+.249),.041,'#8c7d69');
  }
  art.cylinder(x,z,.569,.194,y+.493,i%3===0?'#9f725a':'#9e8165',8,.064);
  art.cylinder(x,z,.573,.028,y+.483,'#c7ab8d',8);
  art.lamp(x,z,y+.435);
  art.glow(x,z,y+.46,1.6,2.45);
}

export function* lakeBank(art:SiteArt,key:Lake) {
  const {entry}=survey[key],ring=survey[key].ring as Ring;
  yield* shore(art,shorePaths[key],ring,key==='nalla');
  if(key!=='nalla')return;
  for(const pad of nalla.hard)art.grade(pad as Ring,.073,'#b6ad98');
  for(const [i,p] of (nalla.gazebos as Ring).entries())
    if(pathDistance(...p,ring)>.57&&roadClearance(...p)>1.24)shelter(art,p,i);
  const q=yard(art,...entry as MapPoint,.93),y=q.grade(0,0);
  for(const x of [-.35,.35])q.box(x,0,.12,.122,.494,y+.065,'#bba381');
  q.box(0,0,1.12,.145,.161,y+.529,'#647e70');
  lettering(walls(art,q.rectangle(0,-.074,1.11,.026))[0],
    'UPPAL NALLA CHERUVU',y+.623,'#f0e3c6',.017,.50,.021);
  poleLight(art,...q.at(.81,.45),.82);
  for(const [i,[x,z]] of shorePaths.nalla.entries()){
    if(i%2!==0)continue;
    for(const side of [-1,1]){
      const u=x+side*.62,v=z+.43;
      if(pointInPolygon(u,v,ring)||pathDistance(u,v,ring)<.23||pathDistance(u,v,shorePaths.nalla)<.42||roadClearance(u,v)<.88)continue;
      const h=art.floor(u,v);
      for(let j=0;j<4;j++)art.rock(u+j*.047,v-j*.029,.078,.059,h+.014,j%2?'#7b9168':'#8a9d70',i+j);
    }
  }
}

export function lakeWalkers(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const path=shorePaths.nalla.slice(12,20);
  return createPedestrians(art,site.center,coverage,[{path,count:5,speed:.095,offset:.068}]);
}
