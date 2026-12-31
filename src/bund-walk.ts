// Distance along Upper Tank Bund, road centre, and usable depth towards
// Lower Tank Bund. The gap at Rotary Park contains the crossroads and shops.
// One map unit is ten metres. Keep both ends of the rail split coincident.
type Section=[number,number,number,number];
export const northWalk:Section[]=[
  [16,223.35,-211.42,1.44],[18.18,222.91,-209.29,2.1],[23.4,221.57,-204.24,2.1],
  [25.98,220.49,-201.9,2.52],[28.22,219.31,-200,2.95],[29.56,218.6,-198.86,3],
  [35,215.53,-194.37,2.27],[38,213.83,-191.9,2.39],[43,211,-187.77,2.94],
  [46,209.31,-185.3,2.05],[47.59,208.41,-183.98,1.39],
];
export const middleWalk:Section[]=[
  [64,198.32,-171.05,3.25],[69.35,194.91,-166.93,3.55],[72,193.29,-164.83,3.42],
  [76,190.85,-161.66,2.34],[80,188.41,-158.49,2.29],[94,179.88,-147.39,2.3],
  [103.03,174.37,-140.23,2.47],
];
export const southWalk:Section[]=[
  middleWalk[middleWalk.length-1],[121,163.31,-126.07,2.94],[128,159,-120.55,3.19],
  [134,155.31,-115.82,3.4],[140.34,151.41,-110.83,3.72],[145,149.14,-106.76,3.78],
  [150,146.7,-102.39,3.53],[156.15,143.7,-97.02,3.08],[163,140.15,-91.17,2.6],
  [166.17,138.5,-88.46,2.38],[172,135.27,-83.6,2.36],[179,131.48,-77.78,2.94],
  [182.4,129.51,-74.94,1.71],[193.07,123.61,-66.06,1.61],[196,122.05,-63.58,2.31],
  [199.38,120.25,-60.71,2.35],[205.52,117.16,-55.41,2.21],[211.94,113.65,-50.03,2.17],
];

// Only suppress automatic trees inside a planted strip, never across the road.
export function onStatueWalk(x:number,z:number,r:number){
  if(x<112||x>227||z<-213||z>-46)return false;
  const run=z<-180?northWalk:z<-139?middleWalk:southWalk;
  for(let i=1;i<run.length;i++){
    const [,a,b,w]=run[i-1],[,c,d,v]=run[i];
    const dx=c-a,dz=d-b,t=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz);
    if(t<0||t>1)continue;
    const inset=((x-a)*dz-(z-b)*dx)/Math.hypot(dx,dz);
    if(inset>.56-r&&inset<w+t*(v-w)+r)return true;
  }
  return false;
}
