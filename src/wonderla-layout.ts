import type { Point3, Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';

export const wonderlaCenter:MapPoint=[681.58,2089.28];
export const skyWheel={offset:[-4.6,6.25] as MapPoint,radius:1.87,angle:.40,deck:5};
export const jalaviharCenter:MapPoint=[1.4,-304.9];
// Separate fence runs leave the water park and banquet entrances open.
export const jalaviharFences:Ring[]=[[
  [-5.15,-308.3],[1.92,-319.25],[10.06,-315.7],[12.35,-309.7],[10,-300.1],
  [7.34,-296.25],[5.23,-293.12],[4.1,-295.82],[2.6,-296.27],[1.25,-295.05],[.98,-293.21],[2.4,-283.34],[1.23,-281.66],
  [-1.86,-282.35],[-4.15,-284.23],[-5.12,-286.24],[-5.23,-288.81],[-7.53,-292.81],
  [-9.38,-293.14],[-11.64,-297.88],
],[
  [-10.24,-300.02],[-8.6,-302.45],[-6.05,-306.87],
]];
export const jalaviharPark:Ring=jalaviharFences.flat();
export const jalaviharWalks:Ring[]=[
  [[-6.94,-2.69],[-5.8,-2.1],[-4,-1.6],[-2.2,-1.2],[-1.6,-2.4],[-1.58,-3.6],[-2.45,-5.58],[-2.17,-7.45]],
  [[-2.2,-1.2],[-1.8,.54],[-2.1,2.8],[.3,3.6],[3.95,3.62],[5.3,2.1],[6.43,-.15],[6.9,-1.48]],
  [[-1.8,.54],[-.95,1.13],[1.05,1.23],[2.6,.45],[3,-.9],[3.2,-2.65],[2.84,-4.78],[3.65,-6.4],[4.65,-7.9]],
];
// Local coordinates relative to the park's map anchor.
export const secondBeach={center:[9.03,-7.92] as MapPoint,w:3.31,d:3.17,angle:.09};
export const wavePools={
  jalavihar:{center:[6,-5] as MapPoint,w:4.96,d:3.63,angle:-.55},
  wonderla:{center:[4.5,-8.55] as MapPoint,w:4.58,d:4,angle:-.18},
};
export const equinox:MapPoint=[-3.6,13.45];
export const recoilOrigin:MapPoint=[7.1,3.83];
export const recoilProfile:Point3[]=[
  [-3.6,2.66,-1.82],[-2.62,1.65,-1.37],[-1.28,.52,-1.05],[.33,.43,-.90],
  [1.33,1.22,-.50],[.75,2.52,.09],[-.32,2.08,.74],[-.22,.56,1.08],
  [1.09,.44,1.36],[2.15,.82,1.83],[3.07,1.55,2.12],[4,2.84,2.14],
];
// From the entrance to the family midway, then around the water rides.
export const roundabouts:Ring=[[9.57,-.85],[4.93,8.64],[-2.92,10.51]];
export const river={x:2.44,z:-1.89,rx:3.09,rz:2.32};
export const wonderlaWalks:Ring[]=[
  [[-16.15,-3.5],[-13,-3.5],[-11.6,-3.96],[-9.75,-3.34],[-8.45,-1.64],[-7,-1],[-5,1],[-2.8,1.5],[1,2],[3,4.5],[5,6],[7,10.2],[7,12.9]],
  [[-5,1],[-6.65,3.5],[-6.5,5.85],[-6.1,7.7],[-3.9,8.96],[-1.8,8.9],[0,9],[2,8.20],[5,6]],
  [[-5,1],[-5.24,-2.27],[-5.18,-6.7],[-4.9,-9.3],[-1,-9.1],[1.22,-8.34],[1.47,-5.34],[4.6,-5.18],[7.4,-5.53],[10,-5.36]],
  [[-3.9,8.96],[-5.54,10.1],[-7.25,12.28],[-5.88,15.63],[-3,16.24],[.82,15.8],[3.58,14.2],[7,12.9]],
  [[1,2],[2.76,1.18],[5.43,.73],[6.56,-1.93],[6.31,-4],[7.4,-5.53]],
  [[5.43,.73],[7.9,1.06],[10.86,.96],[11.82,3.45],[11.75,7],[8.42,8.33],[7,10.2]],
  [[-1.8,8.9],[-.84,10.37],[-.52,12.88],[1.52,13.57],[3.58,14.2]],
  [[-11.6,-3.96],[-12.95,-5.35],[-12.93,-6.82],[-11.49,-8.37],[-8.63,-8.95],[-4.9,-9.3]],
];
export const wonderlaPark:Ring=[
  [-16.15,-4.2],[-15.15,-8.4],[-6.2,-11.9],[2.3,-12.7],[7,-12.7],[11.8,-9.3],[12.99,15.1],
  [9.7,17.3],[4.7,18.3],[-4,17.6],[-10.1,15.9],[-14.63,11.02],[-15.87,10.2],[-16.15,-2.8],
];
export const wonderlaParking:Ring=[
  [-18.65,-2.7],[-18.84,1.58],[-18.08,13.6],[-20.24,23.2],[-31.79,24.38],[-25.85,-3.3],[-18.52,-4.31],[-18.63,-3.96],
];
export const wonderlaParkingAisles:Ring[]=[
  [[-26.8,4.2],[-25.3,-.8]],
  [[-24.9,4.7],[-23.9,-.5]],
  [[-23.2,5],[-21.9,-2.9]],
  [[-21.5,5.4],[-20.1,-3]],
  [[-28,13.1],[-26.8,4.2]],
  [[-26.6,13.4],[-24.9,4.7]],
  [[-25,13.7],[-23.2,5]],
  [[-23.4,14.1],[-21.5,5.4]],
  [[-20.2,14.7],[-18.8,8.6]],
  [[-30.4,23.6],[-28,13.1]],
  [[-28.6,23.4],[-26.6,13.4]],
  [[-27,23.3],[-25,13.7]],
  [[-25.2,23.1],[-23.4,14.1]],
  [[-23.5,22.9],[-21.75,14.45]],
  [[-21.8,22.8],[-20.2,14.7]],
];

export const matSlides={
  jalavihar:{center:[-.58,-7.76] as MapPoint,angle:.32,scale:1.22,lanes:3},
  wonderla:{center:[-3.48,-1.52] as MapPoint,angle:Math.PI,scale:1.71,lanes:4},
};
// Same flume profile for the static troughs and moving mat riders.
export function racerPoint(park:keyof typeof matSlides,lane:number,t:number):Point3{
  const {center:[x,z],scale,angle,lanes}=matSlides[park];
  const u=(lane-(lanes-1)*.5)*.239*scale,v=(.41+3.12*t)*scale;
  const h=.19+(1.45*scale-.19)*Math.pow(Math.cos(t*Math.PI*.5),2.45);
  return [x+u*Math.cos(angle)+v*Math.sin(angle),h,z-u*Math.sin(angle)+v*Math.cos(angle)];
}
