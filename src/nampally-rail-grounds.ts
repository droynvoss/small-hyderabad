import type { StationBuilder } from './rail-station-models';
import type { MapPoint } from './transit-data';

const brick='#9a5142',stone='#ebd9ae',iron='#364448',blue='#285479';

// All dimensions are station-local. Split long edges so the posts, coping
// and infill use the same terrain samples even at the drop-off bend.
function enclosure(b:StationBuilder,line:MapPoint[],works=false){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z;
    const count=Math.ceil(Math.hypot(dx,dz)/(works?.43:.74));
    for(let j=0;j<=count;j++){
      const u=x+dx*j/count,v=z+dz*j/count,y=b.ground(u,v);
      if(!works){
        b.box(u,v,.089,.089,.341,y,brick);
        b.box(u,v,.106,.106,.043,y+.326,stone);
      }else b.box(u,v,.041,.041,.432,y,'#7191a5');
      if(j===count)continue;
      const a=u+dx/count,c=v+dz/count,h=b.ground(a,c);
      if(works){
        b.box((u+a)/2,(v+c)/2,Math.abs(a-u)+.025,Math.abs(c-v)+.025,.409,Math.min(y,h)+.015,blue);
        for(let k=1;k<=4;k++)b.box(u+(a-u)*k/5,v+(c-v)*k/5,.032,.032,.377,(y+h)/2+.041,'#3b6984');
      }else{
        b.beam([u,y+.096,v],[a,h+.096,c],.108,stone);
        b.beam([u,y+.294,v],[a,h+.294,c],.026,iron);
        for(let k=1;k<7;k++)b.box(u+(a-u)*k/7,v+(c-v)*k/7,.015,.015,.169,y+(h-y)*k/7+.126,iron);
      }
    }
  }
}

function rainTree(b:StationBuilder,x:number,z:number,r:number){
  const y=b.ground(x,z),h=y+r*1.56;
  b.box(x,z,.083,.083,h-y,y,'#704f39');
  b.crown(x,z,h,r*.93,'#467840');
  b.crown(x+r*.47,z-r*.26,h-.086,r*.73,'#658e3b');
  b.crown(x-r*.46,z+r*.24,h-.15,r*.76,'#386747');
}

function auto(b:StationBuilder,x:number,z:number){
  const y=b.ground(x,z)+.081;
  b.box(x,z,.17,.274,.064,y,'#33393a');
  b.box(x,z,.168,.24,.063,y+.047,'#e6ac32');
  b.box(x,z+.079,.16,.096,.074,y+.103,'#254939');
  b.glass(x,z-.083,.151,.035,.074,y+.104,'#48606b');
  b.box(x,z+.013,.181,.225,.034,y+.169,'#344a3e');
  b.box(x,z-.128,.057,.014,.027,y+.071,'#f7e9a9');
  for(const s of [-1,1])b.box(x+s*.081,z+.079,.03,.055,.055,y-.011,iron);
}

export function worksYard(b:StationBuilder){
  // Leave the old service loop outside the hoarding, including its
  // diagonal north-east turn. The excavator needs room to slew in the south.
  b.paving(3.08,7.18,6.19,14.1,'#b79672',.055);
  enclosure(b,[[6.19,12.93],[6.19,14.1],[3.08,14.1],[3.08,7.18],[6.19,7.18],[6.19,11.98]],true);
  b.board(6.23,10.52,b.ground(6.19,10.52)+.266,1.32,.19,Math.PI/2,false,'Railway works');
  for(const [x,z] of [[5.36,12.9],[3.68,10.97]]){
    const y=b.ground(x,z)+.061;
    b.dome(x,z,y,.42,.247,'#ac8e63');
    b.dome(x+.21,z+.32,y,.32,.18,'#c6a783');
  }
  const slab=b.ground(4.6,8.85)+.735;
  for(const x of [3.47,4.52,5.73])for(const z of [7.68,8.82,9.98]){
    const y=b.ground(x,z);
    b.box(x,z,.39,.40,.084,y+.053,'#bbb6aa');
    b.box(x,z,.145,.15,slab-y-.12,y+.12,'#a9a69a');
    for(const dx of [-.045,.045])for(const dz of [-.044,.044])b.box(x+dx,z+dz,.018,.018,.28,slab,'#815741');
    for(const h of [.17,.25])b.box(x,z,.126,.12,.016,slab+h,iron);
  }
  b.box(4.6,8.82,2.68,2.79,.095,slab-.01,'#bdb7a7');
  for(let i=0;i<7;i++){
    const z=7.51+i*.439;
    b.box(5.96,z,.054,.409,.173,slab-.062,i%2?'#f0e8ce':brick);
    b.box(6.005,z,.024,.026,slab-b.ground(6,z)+.34,b.ground(6,z),'#897766');
    for(const h of [.27,.55,.85])b.box(6,z,.032,.44,.021,b.ground(6,z)+h,'#696962');
  }
  for(let k=0;k<5;k++)b.box(5.47,10.8+k*.138,.81,.109,.113,b.ground(5.47,10.8)+.056,'#888c89');
}

function entryRailings(b:StationBuilder){
  // Two breaks in the perimeter line up with the metro walk and vehicle spur.
  enclosure(b,[[2.73,22.06],[2.82,22.32],[4.54,22.32],[5.55,21.24],[6.6,20.58],[7.39,20.08]]);
  enclosure(b,[[8.37,19.48],[10.47,18.15],[9.3,16.61]]);
  enclosure(b,[[8.45,15.51],[8.02,15.03],[5.54,15.09],[3.07,15.16],[2.31,16.42],[1.65,16.45]]);
  // The west wall stops at the bend in the lane beyond the platform ends.
  enclosure(b,[[-8.16,-9.61],[-8.16,2.44],[-8.13,11.59],[-7.47,11.83]]);
  for(const z of [-8.85,-7.68,-4.87,-3.54,-2.76,1.3,2.32,5.79,6.94,9.46])rainTree(b,-8.61,z,.38);
  enclosure(b,[[1.28,15.47],[1.34,6.21],[2.37,5.74]]);
  enclosure(b,[[3.7,5.68],[6.87,5.71],[8.88,8.47],[13.58,8.4]]);
  enclosure(b,[[9.02,15.05],[11.18,17.64],[12.09,16.94]]);
  enclosure(b,[[13.42,14.46],[13.23,11.45],[13.51,9.41],[9,9.49]]);
  for(const [x,z] of [[7.43,20.05],[8.34,19.5],[9.3,16.61],[8.45,15.51]]){
    const y=b.ground(x,z);
    b.box(x,z,.152,.151,.479,y,brick);
    b.box(x,z,.182,.191,.041,y+.45,stone);
    b.lamp(x,z,y+.519,.091,.087,'gold');
  }
}

// Round the head of the existing angled spur. Keep the neck open and
// let passengers cross the flush section on the way to the street gate.
function dropOff(b:StationBuilder){
  const point=(r:number,a:number,lift:number):[number,number,number]=>{
    const x=7.49+r*Math.cos(a),z=17.96+r*Math.sin(a);
    return [x,b.ground(x,z)+lift,z];
  };
  const start=-.95,n=24,step=2*Math.PI/n;
  for(let k=0;k<n;k++){
    const a=start+k*step;
    b.polygon([point(0,0,.091),point(.64,a+step,.091),point(.64,a,.091)],'#656875');
    if(k<2||k>=n-2)continue;
    b.beam(point(.624,a,.112),point(.624,a+step,.112),.042,k%2?'#e5bc59':iron);
  }
  const y=b.ground(7.49,17.96);
  b.box(7.49,17.96,.37,.37,.089,y+.09,stone);
  b.box(7.49,17.96,.33,.33,.04,y+.173,'#668840');
  b.crown(7.49,17.96,y+.242,.161,'#598742');
  b.box(7.49,17.96,.036,.036,.67,y+.2,iron);
  b.lamp(7.49,17.96,y+.857,.169,.091,'gold');
}

export function deccanApproach(b:StationBuilder){
  entryRailings(b);
  b.paving(1.39,5.93,2.06,15.82,'#c4bba8',.054);
  b.paving(7.92,16.59,9.26,18.65,'#c2b59d',.045);
  b.paving(5.93,19.1,7.49,19.99,'#c4bba8',.047);
  b.paving(3.02,15.21,8.06,18.51,'#c9bda5',.049);
  b.paving(6.37,18.45,8.79,19.16,'#c9bda5',.051);
  b.paving(4.48,18.49,7.63,19.71,'#c7baa2',.053);
  b.paving(11.48,9.58,13.02,12.87,'#afa99a',.052);
  b.paving(8.99,9.58,11.48,14.91,'#afa99a',.052);
  b.paving(6.38,9,7.99,14.08,'#bcb09b',.059);
  // Covered walk along the platform side of the loop.
  for(let i=0;i<5;i++){
    const z=6.96+i*1.96,y=b.ground(1.72,z)+.59;
    b.roof(1.72,z,.598,1.96,y,.078,'#53859b',3);
    for(const x of [1.468,1.961])for(const v of [z-.95,z+.11]){
      const g=b.ground(x,v);
      b.box(x,v,.035,.034,y-g,g,iron);
    }
    b.lamp(1.71,z,y-.056,.127,.072,'gold');
  }
  dropOff(b);
  // Perpendicular pedestrian connection to the existing station-side path.
  for(let i=4;i<9;i++){
    const x=3.05+i*.417,y=b.ground(x,17.91);
    b.paving(x,17.66,x+.222,18.19,'#eadabb',.076);
    b.box(x,17.38,.04,.04,.257,y,'#383e3d');
    b.box(x,17.38,.046,.046,.059,y+.157,'#e5bc59');
  }
  // Small porter shelter with luggage benches and waiting autos.
  const g=b.ground(4.98,15.92);
  b.box(4.98,15.92,2.15,.83,.397,g+.032,'#a5c4ae');
  b.box(4.98,15.94,2.27,.965,.064,g+.424,'#e3dec8');
  for(let i=-2;i<=2;i++){
    const x=4.98+i*.397;
    b.glass(x,16.344,.306,.026,i===0?.304:.175,g+(i===0?.077:.186),'#345454');
    b.box(x,16.38,.36,.138,.026,g+.368,'#35746e');
  }
  for(const x of [4.7,5.51]){
    b.box(x,16.85,.545,.129,.049,g+.112,'#977353');
    b.box(x,16.79,.545,.029,.171,g+.125,'#a47f56');
  }
  for(let k=0;k<5;k++)auto(b,7.61,11.62+k*.435);
  for(let k=0;k<3;k++)auto(b,6.86,15.69+k*.406);
  // Parked two-wheelers in paired bays, separated by an open aisle.
  for(const x of [9.61,10.12,11.62,12.09]){
    for(let k=0;k<(x>11?8:11);k++){
      const z=10.47+k*.293,y=b.ground(x,z)+.056;
      b.box(x,z,.348,.018,.01,y,'#ddd5bc');
      if((Math.floor(x)+k)%5===0)continue;
      for(const dx of [-.074,.074])b.box(x+dx,z+.143,.054,.042,.056,y,iron);
      b.box(x,z+.143,.17,.061,.057,y+.042,[brick,iron,'#477586','#d7d0b6'][k%4]);
      b.box(x+.048,z+.143,.106,.056,.023,y+.096,iron);
      b.box(x-.074,z+.143,.021,.091,.046,y+.088,iron);
    }
  }
  for(const [x,z] of [[9.32,10.06],[10.61,10.08],[12.56,10.05],[9.81,14.25],[11.02,14.26],[12.56,12.33],
    [7.59,10.24],[7.27,9.25],[6.98,8.43],[4.65,19.97],[7.01,19.51],[9.25,18.41],[7.58,15.88],[3.42,15.84],
    [4.16,5.29],[4.24,4.17],[4.72,3.56]])rainTree(b,x,z,.375+.104*Math.cos(x*7));
  for(const [x,z] of [[10.53,13.89],[11.21,10.18],[6.59,17.36],[7.88,19.19],[6.73,13.24],[4.42,5.46]]){
    const y=b.ground(x,z);
    b.box(x,z,.042,.042,.77,y,iron);
    b.box(x,z,.224,.075,.044,y+.75,iron);
    b.lamp(x,z,y+.733,.194,.069);
  }
}
