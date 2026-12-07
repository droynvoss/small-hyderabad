import type {SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import {profiledWaterLift} from './map-geometry';
import {northEast,northWest,sailingDock,southShore,westShore} from './durgam-waterfront-paths';

export function* buildDurgamWaterfront(art:SiteArt) {
  for(const [points,width,surface,edge] of [
    [westShore,.47,'#bca78b','#8e806c'],
    [southShore,.47,'#bca78b','#8e806c'],
    [northWest,.37,'#ada193','#7c7e71'],
    [northEast,.41,'#b9a991','#8e806e'],
  ] as const){
    art.path(points,width+.14,.12,edge);
    art.path(points,width,.141,surface);
    yield;
  }

  // The approach from Doctor's Colony and the short spur to the launch.
  const approach:MapPoint[]=[[-773.23,-320.31],[-774.5,-319.65],[-775.56,-319.22],[-776.73,-318.87]];
  art.path(approach,.54,.12,'#a39a87');
  art.path([[-777.18,-315.31],sailingDock.shore],.36,.14,'#baae97');
  const [x,z]=sailingDock.shore;
  const [a,b]=sailingDock.landing;
  const [[west,north],[east,south]]=sailingDock.ends;
  const water=art.floor(a,b)+profiledWaterLift;
  const deck=water+.047;
  const landing=art.floor(x,z)+.15;
  const angle=Math.atan2(east-west,south-north);
  const ux=Math.sin(angle),uz=Math.cos(angle);
  const wx=Math.cos(angle),wz=-Math.sin(angle);
  const length=Math.hypot(east-west,south-north);
  const cx=(west+east)/2,cz=(north+south)/2;
  art.box(cx,cz,.57,length,.064,deck,'#85959c',angle);
  for(const side of [-1,1]){
    art.box(cx+wx*side*.275,cz+wz*side*.275,.038,length,.057,deck+.045,'#789bb1',angle);
    for(let offset=-length*.43;offset<length*.46;offset+=.48){
      const px=cx+wx*side*.245+ux*offset,pz=cz+wz*side*.245+uz*offset;
      art.cylinder(px,pz,.042,.2,deck+.064,'#777e76',6);
      art.box(px,pz,.083,.079,.026,deck+.25,'#ccbc81',angle);
    }
  }
  for(let offset=-length*.45;offset<length*.48;offset+=.15){
    art.box(cx+ux*offset,cz+uz*offset,.50,.014,.023,deck+.063,'#6d7f8a',angle);
  }
  const dx=a-x,dz=b-z,ramp=Math.hypot(dx,dz);
  const sx=-dz/ramp*.205,sz=dx/ramp*.205;
  art.surface([[x-sx,landing,z-sz],[x+sx,landing,z+sz],
    [a+sx,deck+.070,b+sz],[a-sx,deck+.070,b-sz]],'#a9b2ae');
  for(const side of [-1,1]){
    art.beam([x+sx*side,landing+.21,z+sz*side],[a+sx*side,deck+.28,b+sz*side],.027,'#727f7e');
    art.beam([x+sx*side,landing,z+sz*side],[x+sx*side,landing+.22,z+sz*side],.026,'#727f7e');
    art.beam([a+sx*side,deck+.068,b+sz*side],[a+sx*side,deck+.28,b+sz*side],.026,'#727f7e');
  }
  for(const [rx,rz,radius,height,stone] of [
    [-778,-312.03,.34,.29,'#aaa190'],[-778.14,-311.51,.24,.18,'#9e9587'],
    [-777.54,-312.29,.18,.16,'#938e7c'],[-778.08,-318.11,.28,.18,'#9c9788'],
    [-839.48,-263.91,.38,.31,'#a29b8a'],[-838.14,-265.02,.29,.22,'#a9a18c'],
    [-826.35,-271.28,.29,.22,'#a29885'],[-825.58,-274.58,.38,.31,'#968f80'],
  ] as const)art.rock(rx,rz,radius,height,art.floor(rx,rz),stone,rx);
  yield;
}
