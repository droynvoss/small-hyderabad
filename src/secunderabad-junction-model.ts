import { parkingLoop } from './rail-station-sites';
import { buildJunctionGrounds } from './junction-grounds';
import type { StationBuilder } from './rail-station-models';

const white='#e6e3d9', steel='#a6afad', frame='#4a575d', concrete='#bcbcb0';
const glass=['#607d87','#48626d','#536b76','#597b89','#627a83'];

function southTerminal(b:StationBuilder) {
  const trackEdge=-1.59,streetFace=-5.42;
  const y=b.ground(-3.45,3.815)+.04;
  // A continuous slab across both halls avoids a duplicate roof seam.
  b.box(-3.48,3.815,3.99,13.95,.13,y+1.27,white);
  b.box(-3.47,3.815,3.65,13.79,.079,y+1.37,'#c9c9bb');
  for(const at of [-3.16,2.09,10.79])b.box(-3.49,at,3.82,.082,1.20,y+.11,concrete);
  for(const [start,end,gate,name] of [[-3.16,2.09,-.44,'ARRIVALS'],[2.09,10.79,6.34,'DEPARTURES']] as const){
    const z=(start+end)*.5,length=end-start;
    b.box(-3.50,z,3.80,length,.105,y,concrete);
    b.box(trackEdge-.14,z,.32,length,1.25,y+.093,'#c0c5bf');
    const count=Math.ceil(length/.405), bay=length/count;
    for(let i=0;i<count;i++){
      const at=start+(i+.5)*bay, door=Math.abs(at-gate)<.66;
      b.glass(streetFace,at,.058,bay-.028,door?.89:1.045,y+.105,door?'#344e57':glass[i%glass.length]);
      b.box(streetFace-.043,at-bay*.5,.095,.04,1.22,y+.099,white);
      b.glass(trackEdge-.31,at,.044,bay-.089,.36,y+.607,glass[(i+2)%glass.length]);
      if(door)b.box(streetFace-.048,at+.085,.025,.04,.075,y+.57,steel);
      if(i%3===0)b.lamp(streetFace-.16,at,y+1.09,.11,.29,'gold');
    }
    const edge=start<0?-6.45:-6.77;
    b.box((edge-5.475)/2,z,-5.475-edge,length,.079,y+1.24,'#d0cfc6');
    b.box(edge-.042,z,.084,length,.176,y+1.168,'#b19770');
    b.board(edge-.091,gate,y+1.035,1.62,.153,-Math.PI/2,false,name);
    b.lightCourt(edge+.14,gate,y+.91,4.3,7.1);
    for(let at=start+.43;at<end-.06;at+=1.36){
      const ground=b.ground(edge+.13,at)+.108;
      b.box(edge+.13,at,.115,.11,y+1.22-ground,ground,white);
      b.lamp(edge+.31,at,y+1.24,.229,.078,'gold');
    }
    b.paving(edge,start,streetFace,end,'#b4b4aa',.105);
    for(let i=0;i<5;i++)b.paving(edge+.03,gate-.32+i*.14,edge+.47,gate-.278+i*.14,'#ddd8c3',.109);
    for(const sign of [-1,1]){
      const at=gate+sign*.66,base=b.ground(edge+.04,at)+.106;
      b.box(edge+.04,at,.051,.052,.227,base,'#575d55');
      b.box(edge+.04,at,.055,.056,.035,base+.14,'#cfae64');
    }
  }
  b.board(-5.51,3.69,b.ground(-5.5,3.69)+1.164,2.78,.174,-Math.PI/2,false,'SECUNDERABAD');
}

function taxiCanopy(b:StationBuilder) {
  // The white trussed pavilion in the aerial is on the Platform 10 apron.
  const x1=-6.88,x2=-2.78,z1=10.79,z2=14.00;
  const at=(x1+x2)/2,z=(z1+z2)/2,y=b.ground(at,z)+1.12;
  b.paving(x1,z1,x2,z2,'#a6a8a0',.071);
  // Shared valleys on a 5 by 4 tensile roof. The truss ends below the fabric.
  const w=(x2-x1)/5,d=(z2-z1)/4;
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const u=x1+i*w,v=z1+j*d;
    const corners:Vertex[]=[[u,y,v],[u,y,v+d],[u+w,y,v+d],[u+w,y,v]];
    const peak:Vertex=[u+w/2,y+.22,v+d/2];
    for(let k=0;k<4;k++)b.polygon([corners[k],corners[(k+1)%4],peak],'#fff4dd');
    b.box(peak[0],peak[2],.052,.052,.038,y+.20,steel);
  }
  for(const x of [x1,x2])b.box(x,z,.052,z2-z1,.084,y-.084,white);
  for(const p of [z1,z2])b.box(at,p,x2-x1-.052,.052,.084,y-.084,white);
  for(const x of [-6.42,-4.80,-3.13]){
    for(const p of [11.29,12.41,13.54]){
      const ground=b.ground(x,p)+.086;
      b.box(x,p,.073,.074,y-ground,ground,white);
      for(const dx of [-.32,.32])for(const dz of [-.37,.37]){
        b.beam([x,y-.26,p],[x+dx,y-.037,p+dz],.024,white);
      }
      b.lamp(x+.47,p,y-.044,.088,.12,'gold');
    }
  }
  b.board(x1-.057,z,y-.112,1.93,.106,-Math.PI/2,false,'PLATFORM 10 · PICK-UP');
  b.lightCourt(at,z,y-.071,5.5,7.8);
  b.paving(-6.72,11.08,-6.07,13.82,'#aeb2a7',.104);
}

function airConcourse(b:StationBuilder) {
  // The finished central deck covers the passenger platforms. Its southern
  // link ends inside the terminal and the western bays still expose their steelwork.
  const across=[-.88,1.22,3.78,5.88,7.70,9.82];
  const z1=-5.72,z2=.96,x1=-1.54,x2=10.85,center=(x1+x2)/2,z=(z1+z2)/2;
  const deck=Math.max(...across.map(x=>b.ground(x,z)))+1.66;
  const top=deck+.86;
  for(const x of across){
    for(const at of [-8.37,z1+.26,z2-.29]){
      const low=b.ground(x,at);
      b.box(x,at,.142,.158,deck-low,low,concrete);
      b.box(x,at,.273,.259,.11,deck-.118,white);
    }
  }
  b.box(center,z,x2-x1,z2-z1,.104,deck,'#afb1a7');
  b.box(center,z,x2-x1,z2-z1,.106,top,white);
  b.box(-2.25,-2.93,1.42,3.04,.120,deck,concrete);
  b.box(-2.25,-2.93,1.42,3.04,.102,top-.06,'#d5d5cb');
  for(const at of [z1+.056,z2-.055]){
    for(let x=x1+.47;x<x2;x+=.94)b.lamp(x,at,top-.073,.61,.13,'gold');
    for(let x=x1;x<x2-.05;x+=.47){
      const width=Math.min(.45,x2-x);
      b.glass(x+width/2,at,width,.044,.50,deck+.192,glass[Math.abs(Math.floor(x*3))%glass.length]);
      b.box(x,at,.038,.107,.78,deck+.094,steel);
    }
    b.box(center,at,x2-x1,.105,.119,top-.042,white);
    b.box(center,at,x2-x1,.128,.128,deck+.058,concrete);
  }
  for(let x=x1+.26;x<x2-.18;x+=.57)b.box(x,z,.04,z2-z1-.052,.042,top+.102,'#c0c3bd');
  for(const at of [-8.62,-7.33,-6.09]){
    b.beam([x1,deck,at],[x2,deck,at],.085,steel);
    b.beam([x1,top,at],[x2,top,at],.073,white);
    for(const x of across)b.beam([x,deck+.10,at],[x+.32,top,at],.046,steel);
  }
  for(const at of [-8.04,-6.73])for(const x of across){
    const end=x>9?10.79:x+1.04;
    b.beam([x,top,at-.53],[end,top,at+.51],.039,steel);
    b.beam([x,top,at+.51],[end,top,at-.53],.039,steel);
  }
  b.box(8.47,-7.27,4.77,2.89,.068,top+.037,'#d7d7cd');
  b.box(.32,-7.26,3.34,2.91,.067,deck,'#c7c6ba');
}

// In the station frame +z points east. Both ramp mouths face the terminal
// to the west. The taxi spline and the cutaway use the same cross sections.
type Vertex=[number,number,number];
function rampSections(b:StationBuilder){
  const {mouth,bend,center,radius,run,depth}=parkingLoop;
  const low=b.ground(center,bend)-depth;
  const sections:{point:Vertex,nx:number,nz:number}[]=[];
  for(const side of [1,-1]){
    const cx=center+side*run,arm=cx+side*radius;
    const top=b.ground(arm,mouth)+.104;
    const slope=Array.from({length:9},(_,i)=>{
      const t=i/8;
      const point:Vertex=[arm,top+(low-top)*t,mouth+(bend-mouth)*t];
      return {point,nx:side,nz:0};
    });
    if(side===1)sections.push(...slope);
    for(let i=side===1?1:0;i<=(side===1?8:7);i++){
      const angle=(side===1?i:i+8)*Math.PI/16;
      const nx=Math.cos(angle),nz=Math.sin(angle);
      sections.push({point:[cx+radius*nx,low,bend+radius*nz],nx,nz});
    }
    if(side===-1)sections.push(...slope.reverse());
  }
  return sections;
}

export function parkingPath(b:StationBuilder){
  return rampSections(b).map(section=>section.point);
}

function basement(b:StationBuilder){
  const {mouth,bend,center,radius,run,half,depth}=parkingLoop;
  const outer=run+radius+half,inner=run+radius-half,end=bend+radius+half;
  const sections=rampSections(b);
  const offset=(i:number,d:number,h=0):Vertex=>{
    const {point:[x,y,z],nx,nz}=sections[i];
    return [x+d*nx,y+h,z+d*nz];
  };
  const rim=([x,,z]:Vertex):Vertex=>[x,b.ground(x,z)+.128,z];
  const floor=b.ground(center,bend)-depth-.16;
  b.box(center,(end+mouth)/2,2*outer+.5,end-mouth+.5,.08,floor-.08,concrete);
  // Seal the exposed outer edges of the terrain opening at low camera angles.
  const corners:Vertex[]=[[center-outer,0,mouth],[center-outer,0,end],[center+outer,0,end],[center+outer,0,mouth]];
  for(let i=0;i<4;i++){
    const [x,y,z]=rim(corners[i]),[u,v,w]=rim(corners[(i+1)%4]);
    const lip=i===3?.035:0;
    b.polygon([[x,floor,z],[u,floor,w],[u,v-lip,w],[x,y-lip,z]],concrete);
  }
  // Flat apron on the terminal side and a raised island between the ramps.
  b.paving(-7.24,14,center+outer+.2,mouth,'#858883',.102);
  b.paving(center-inner,mouth,center+inner,bend,'#aaa48e',.128);
  b.paving(center-run,bend,center+run,bend+radius-half,'#aaa48e',.128);
  b.paving(center-outer,end,center+outer,end+.24,concrete,.128);
  for(const side of [-1,1]){
    const x=center+side*outer;
    b.paving(Math.min(x,x+side*.16),mouth,Math.max(x,x+side*.16),end+.24,concrete,.128);
  }
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],c=sections[i];
    // Close the two quarter circles against the rectangular terrain opening.
    if(a.nx!==c.nx){
      const side=Math.sign(a.nx+c.nx);
      b.polygon([rim([center+side*outer,0,end]),rim(offset(i-1,half)),rim(offset(i,half))],concrete);
      b.polygon([rim([center+side*run,0,bend]),rim(offset(i-1,-half)),rim(offset(i,-half))],'#aaa48e');
    }
    b.polygon([offset(i-1,half),offset(i,half),offset(i,-half),offset(i-1,-half)],'#747b7c');
    for(const s of [-1,1]){
      const p=offset(i-1,s*half),q=offset(i,s*half);
      b.polygon([p,q,rim(q),rim(p)],'#bcbdb5');
      b.beam(rim(p),rim(q),.049,white);
      const edge=s*(half-.073);
      b.beam(offset(i-1,edge,.013),offset(i,edge,.013),.023,white);
      if(i%4===0)b.lamp(p[0],p[2],p[1]+.084,.035,.041,'gold');
    }
  }
  for(const side of [1,-1]){
    const x=center+side*(run+radius),y=b.ground(x,mouth)+.104;
    for(const s of [-1,1]){
      const post=x+s*(half-.04);
      b.box(post,mouth,.062,.061,.45,y,frame);
      b.box(post,mouth,.072,.068,.064,y+.28,side>0?'#73bc94':'#edaf58');
      b.beam([x+s*.101,y+.02,mouth-.39-side*.095],[x,y+.02,mouth-.39+side*.095],.028,white);
    }
    b.box(x,mouth,half*2,.095,.15,y+.44,frame);
    b.board(x,mouth-.056,y+.51,.86,.129,Math.PI,false,side>0?'PARKING IN':'EXIT');
    for(const dz of [.39,.96])b.crown(center+side*.83,mouth+dz,b.ground(center,mouth+dz)+.25,.24,'#627d49');
  }
}

function forecourtCar(b:StationBuilder,x:number,z:number,paint:string) {
  const y=b.ground(x,z)+.105;
  b.box(x,z,.168,.404,.073,y,paint);
  b.box(x,z-.024,.15,.23,.065,y+.073,paint);
  for(const at of [-.132,.08])b.glass(x,z+at,.141,.017,.044,y+.071,'#52676d');
  for(const side of [-1,1])for(const axle of [-1,1]){
    b.dome(x+side*.078,z+axle*.13,y-.02,.047,.078,'#3c4140');
    b.box(x+side*.056,z+axle*.205,.029,.011,.022,y+.032,axle<0?'#e2daba':'#aa503b');
  }
}

function southApproach(b:StationBuilder) {
  basement(b);
  // Light the kerb, the taxi rank and both ends of the parking ramp.
  for(const z of [-9.92,-7.5,-5.07,-2.5,.14,2.78,5.42,8.06,10.7,13.32,15.95,18.58,20.8]){
    const x=z<-4?-3.44:z<13?-6.51:-6.09;
    b.lightCourt(x,z,b.ground(x,z)+.68,3.33,4.25);
  }
  b.paving(-8.07,11.02,-7.64,21.46,'#717574',.105);
  b.paving(-7.64,11.02,-6.94,13.22,'#a7a698',.101);
  for(const z of [11.35,11.54,11.73,11.92,12.11,12.30])b.paving(-7.60,z,-6.95,z+.075,'#e1ddcb',.114);
  b.paving(-8.11,13.22,-8.045,21.44,'#bdb7a7',.113);
  b.paving(-7.67,13.22,-7.24,21.46,'#717574',.10);
  b.paving(-7.61,13.22,-7.24,13.61,'#a7a698',.121);
  for(const at of [14.04,14.78,17.08,17.91,20.28])b.paving(-8.04,at,-8.01,at+.34,'#e9dbaf',.119);
  b.paving(-7.32,20.89,-6.81,21.57,'#717574',.097);
  // One rank at the west end of Platform 10, with a separate pedestrian kerb.
  b.paving(-4.63,-10.99,-2.17,-4.23,'#9a9c95',.08);
  b.paving(-3.13,-10.93,-2.35,-4.38,'#b7b6a9',.11);
  for(let i=0;i<7;i++){
    const z=-10.14+i*.76;
    b.paving(-4.04,z-.34,-3.23,z-.31,'#e3d9b6',.097);
    if(i!==2&&i!==5)forecourtCar(b,-3.64,z,i%3?'#e5dfcc':'#818f94');
  }
  for(const at of [-9.95,-8.32,-6.67,-5.08])b.box(-2.55,at,.064,.071,.46,b.ground(-2.55,at)+.09,steel);
  b.box(-2.72,-7.55,.67,5.37,.055,b.ground(-2.72,-7.55)+.55,'#8c9da4');
  b.board(-3.065,-7.55,b.ground(-2.72,-7.55)+.48,1.57,.148,-Math.PI/2,false,'TAXI STAND');
  for(const at of [-.54,6.29]){
    for(let i=0;i<6;i++)b.paving(-7.49,at-.39+i*.141,-6.77,at-.314+i*.141,'#dcd8cb',.119);
  }
  for(const [start,end] of [[.46,2.08],[2.59,4.87],[5.52,7.08],[7.71,10.68]]){
    const x=-7.08;
    b.beam([x,b.ground(x,start)+.105,start],[x,b.ground(x,end)+.105,end],.051,concrete,.046);
    b.paving(-7.046,start,-6.80,end,'#a4aaa5',.108);
  }
  for(const [x,z,paint] of [[-6.84,.97,'#e4e0d2'],[-6.89,4.36,'#b6c5ca'],
    [-6.91,8.82,'#d9d4c7']] as const)
    forecourtCar(b,x,z,paint);
  for(const [z,text] of [[1.45,'DROP-OFF'],[8.16,'PICK-UP']] as const){
    const y=b.ground(-6.68,z)+.107;
    b.box(-6.68,z,.052,.05,.335,y,steel);
    b.board(-6.719,z,y+.306,.88,.116,-Math.PI/2,false,text);
  }
}

function northWorks(b:StationBuilder) {
  const x=12.03,z=-.54,y=b.ground(x,z);
  b.box(x,z,2.22,19.54,.78,y,'#b9bdb1');
  b.glass(x+1.125,z,.064,19.1,.47,y+.16,glass[2]);
  const roof='#d6d5cc';
  for(let i=0;i<3;i++){
    const slab=y+.78+i*.38;
    b.box(x,z,2.31,19.75,.071,slab,roof);
    b.box(x,3.78,1.96,11.02,.32,slab+.065,concrete);
    for(let at=-9.9;at<9.2;at+=.66)for(const a of [x-1.05,x+1.04]){
      b.box(a,at,.095,.105,.355,slab,white);
      if(at>-1.30)b.glass(a+(a>x?.058:-.058),at+.29,.028,.54,.192,slab+.113,glass[i+1]);
    }
  }
  b.box(x,3.79,2.31,11.18,.104,y+1.924,roof);
  for(const z of [-3.99,-.39]){
    b.glass(13.20,z,.045,.86,.44,y+.14,'#384e56');
    b.box(13.31,z,.38,1.03,.058,y+.64,white);
    b.board(13.222,z,y+.736,1.22,.129,Math.PI/2,false,'PLATFORM 1');
    for(const side of [-1,1])b.box(13.26,z+side*.455,.055,.059,.58,y+.084,steel);
    b.lamp(13.44,z,y+.60,.06,.82,'gold');
  }
  b.board(x+1.185,3.11,y+.744,3.55,.152,Math.PI/2,false,'SECUNDERABAD');
  b.lightCourt(x+1.18,3.1,y+.62,5.3,8.3);
  // Structural work stands within the north construction plot.
  const carParkX=14.88,carParkZ=-11.35,base=b.ground(carParkX,carParkZ)+.025;
  b.paving(14.22,-13.18,15.38,-8.41,'#9f9784',.046);
  b.box(carParkX,carParkZ,1.01,4.52,.084,base,concrete);
  for(const a of [14.48,15.27])for(let at=-13.24;at<-8.60;at+=1.16){
    b.box(a,at,.146,.15,.90,base,'#b2b1a7');
    b.box(a,at,.069,.078,.163,base+.895,'#857463');
  }
  b.box(carParkX,-12.36,1.01,2.03,.074,base+.476,'#c4c5ba');
  b.board(15.391,-11.17,base+.181,2.42,.117,Math.PI/2,false,'PARKING CONSTRUCTION');
}

export function buildSecunderabadRedevelopment(b:StationBuilder) {
  southTerminal(b);
  taxiCanopy(b);
  southApproach(b);
  northWorks(b);
  airConcourse(b);
  buildJunctionGrounds(b);
}
