import { pointInPolygon } from './geo.mjs';
import { hitecBuildingSites as sites } from './hitec-fill-places';
import { edgeFacing, equipment, letters, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { buildFrontage } from './landmark-boundaries';
import { parkingLane, parkingPortal, parkingSpaces } from './landmark-parking';
import { ikeaParking } from './mall-parking-layout';

const oxide='#9f594e';

function ikeaParkingLights(art:SiteArt,outline:Ring){
  // The northern approach begins beyond the forecourt perimeter.
  poleLight(art,-954.57,-364.27,.77);
  const placed:Ring=[];
  for(const lane of ikeaParking){
    let nextLight=1.25;
    for(let i=1;i<lane.points.length;i++){
      const [x,z]=lane.points[i-1],[u,v]=lane.points[i];
      const dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
      for(;nextLight<length;nextLight+=3.15){
        const fraction=nextLight/length,offset=lane.width*.5+.15;
        for(const side of [-1,1]){
          const px=x+dx*fraction-dz/length*offset*side;
          const pz=z+dz*fraction+dx/length*offset*side;
          if(!pointInPolygon(px,pz,sites.ikea.grounds)||pointInPolygon(px,pz,outline))continue;
          if(placed.some(([a,b])=>Math.hypot(px-a,pz-b)<1.9))break;
          poleLight(art,px,pz,.83);
          placed.push([px,pz]);
          break;
        }
      }
      nextLight-=length;
    }
  }
}

function ikeaPylon(art:SiteArt){
  // The mast sits on the verge between the forecourt and IKEA Circle.
  const x=-938.61,z=-383.96,y=art.floor(x,z);
  const head:Ring=Array.from({length:3},(_,i)=>{
    const angle=.12+i*Math.PI*2/3;
    return [x+.81*Math.cos(angle),z+.81*Math.sin(angle)];
  });
  art.cylinder(x,z,.16,.085,y,'#aaa795',14);
  art.cylinder(x,z,.10,2.70,y+.04,'#b5b3a3',14,.074);
  for(const level of [.81,1.80,2.39])art.cylinder(x,z,.104,.031,y+level,'#9b9e95',14,.097);
  art.prism(head,y+2.71,.27,'#285c8e','#305e84');
  const braces=head.map(([u,v]):Point3=>[u,y+2.685,v]);
  const collar:Point3=[x,y+2.22,z];
  for(const [i,[u,h,v]] of braces.entries()){
    const next=braces[(i+1)%3];
    art.beam([u,h,v],next,.031,'#454f50');
    art.beam(collar,[u,h,v],.036,'#485252');
    const middle:Point3=[(u+next[0])*.5,h,(v+next[2])*.5];
    art.beam(collar,middle,.028,'#525a58');
    const joint:Point3=[(x+u)*.55-x*.10,y+2.48,(z+v)*.55-z*.10];
    art.beam(joint,middle,.018,'#50595b');
  }
  for(const face of walls(art,head)){
    word(face,'IKEA',.50,y+2.841,.067,'#edc55c',false,.012,'lamp');
  }
  art.glow(x,z,y+2.78,2.35,2.1);
  art.grade(oval(x,z,.61,.36,16),.032,'#7a855e');
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    art.rock(x+Math.cos(a)*.43,z+Math.sin(a)*.25,.19,.12,y+.041,'#627c4e',a);
  }
}

export function* buildIkea(art:SiteArt) {
  const {outline,height}=sites.ikea.parts[0];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  art.grade(sites.ikea.grounds,.015,'#b1b0a5');
  art.prism(outline,y-.16,height+.16,'#286093','#b5b3a7');
  const faces=walls(art,outline);
  const front=edgeFacing(faces,.61,.8);
  const mainSign=edgeFacing(faces,.8,-.62);
  for(const face of faces){
    face.panel(0,1,y-.06,y+.28,'#3d5363');
    face.ledge(0,1,top-.055,top+.012,.045,'#265b8a');
    if(face.length<1.3)continue;
    const bays=Math.floor(face.length/.25);
    for(let i=1;i<bays;i++){
      const t=i/bays;
      face.panel(t-.014/face.length,t+.014/face.length,y+.29,top-.07,'#306b9d','metal',.017);
    }
    const baysOfLights=Math.ceil(face.length/3.05);
    for(let i=0;i<baysOfLights;i++){
      const t=(i+.5)/baysOfLights;
      const underCanopy=face===front&&t>=.08&&t<=.92;
      const lightY=underCanopy?y+.535:y+.73;
      const depth=underCanopy?.42:.12;
      const half=.11/face.length;
      face.ledge(t-half,t+half,lightY+.018,lightY+.047,depth,'#77858a');
      face.panel(t-half*.78,t+half*.78,lightY,lightY+.024,'#e9dfbc','lamp',depth+.006);
      const [x,,z]=face.point(t,0,depth+.11);
      art.glow(x,z,lightY,3.30,underCanopy?3.9:2.9);
    }
    if(face===front){
      face.panel(.04,.63,y+.60,top-.04,'#c49a36','metal',.022);
      for(const [low,high] of [[y+.70,y+.86],[y+1.37,top-.08]]){
        for(let i=1;i<12;i++)face.panel(.05+i*.047,.052+i*.047,low,high,'#b28834','metal',.027);
      }
      face.panel(.09,.58,y+.86,y+1.37,'#4e6777','glass',.043);
      for(let i=1;i<12;i++)face.panel(.09+i*.041,.092+i*.041,y+.865,y+1.366,'#a69666','metal',.05);
      face.ledge(.08,.92,y+.55,y+.61,.49,'#bba47b');
      face.ledge(.11,.62,y+.558,y+.574,.445,'#f6ddaa');
      word(face,'ENTRANCE',.28,y+.695,.029,'#8f4037',false,.071,'lamp');
      for(let i=0;i<12;i++){
        const t=.17+i*.033;
        face.panel(t,t+.029,y+.04,y+.53,i%4===0?'#6f8e95':'#526d80','glass',.019);
        if(i%4!==3)face.panel(t+.003,t+.026,y+.11,y+.46,i%4===0?'#d1bc8a':'#b9b994','window-light',.024);
      }
      for(const t of [.18,.35,.53]){
        const [x,,z]=face.point(t,y,.37);
        art.cylinder(x,z,.06,.57,y,'#79877f',9);
        art.lamp(x,z,y+.52);
      }
      for(let i=0;i<6;i++){
        const left=.23+i*.043;
        for(let start=0;start<5;start++){
          const near=.65+start*.11;
          const p=(t:number,off:number):Point3=>{
            const [x,,z]=face.point(t,y,off);
            return [x,art.floor(x,z)+.056,z];
          };
          art.surface([p(left,near),p(left+.024,near),p(left+.024,near+.055),p(left,near+.055)],'#e2d9c5','ground');
        }
      }
    }
    yield;
  }
  word(front,'IKEA',.81,top-.44,.125,'#eac852',false,.065,'lamp');
  if(mainSign!==front)word(mainSign,'IKEA',.52,top-.48,.122,'#eac852',false,.065,'lamp');
  for(let strip=0;strip<32;strip++){
    const u=f.w*(strip/32-.483);
    for(let piece=0;piece<6;piece++){
      const v=f.d*(piece/6-.416);
      if(![-.068,.068].every(d=>pointInPolygon(...f.at(u,v+d*f.d),outline)))continue;
      art.box(...f.at(u,v),.077,f.d*.132,.013,top+.017,strip%5===0?'#a3aaa3':'#c7c2b4',f.angle,'metal');
    }
    if(strip%8===7)yield;
  }
  roofEdge(art,outline,top+.032,'#a0a8a2',.066);
  for(const u of [-f.w*.234,0,f.w*.24])for(const v of [-f.d*.20,f.d*.14]){
    if(pointInPolygon(...f.at(u,v),outline))equipment(art,f,u,v,.65,.40,top+.037,.12);
  }
  // Separate the driveways from the entrance concourse and connect both to the surface lanes.
  for(const {points,width,direction} of ikeaParking)parkingLane(art,points,width,direction);
  ikeaParkingLights(art,outline);
  parkingPortal(art,outline,[-944.211,-384.632],.78,'P1 COLLECTION','#285986');
  parkingPortal(art,outline,[-963.737,-376.105],.78,'P2 PARKING','#285986');
  parkingPortal(art,outline,[-942.737,-378.053],.74,'PARKING EXIT','#285986');
  parkingSpaces(art,[-954.263,-368.842],[-951.421,-371.158],11,1);
  parkingSpaces(art,[-942.368,-379.0],[-945.211,-376.421],10,-1);
  ikeaPylon(art);
  for(const [t,pattern] of [[.24,'india'],[.38,'sweden']] as const){
    const [x,,z]=front.point(t,0,.79),base=art.floor(x,z)+.031;
    art.cylinder(x,z,.052,.075,base,'#bfbeb2',10);
    art.cylinder(x,z,.018,2.23,base+.054,'#c1c0b4',9,.011);
    art.cylinder(x,z,.025,.033,base+2.286,'#c8c7b8',7);
    art.flag([x+.010,base+2.22,z],.345,pattern==='india'?.23:.216,.16,pattern);
  }
  for(const t of [.05,.16,.72,.85,.96]){
    const [x,,z]=front.point(t,y,1.15);
    poleLight(art,x,z,.73);
  }
  yield;
}

export function* buildDeccan(art:SiteArt) {
  const {outline,height,floors}=sites.deccan.parts[0];
  const [x,z]=middle(outline),y=art.floor(x,z),top=y+height;
  art.prism(outline,y-.18,height+.18,'#a97157','#af856d');
  roofEdge(art,outline,top+.032,'#9a644e',.12);
  const shades=['#9c654e','#a66f55','#aa765c','#a7745d'];
  for(const [edge,face] of walls(art,outline).entries()){
    const cut=edge>=9&&edge<=11;
    const bays=Math.max(2,Math.round(face.length/(cut?.46:.38)));
    const storey=(height-.19)/floors;
    for(let i=0;i<bays;i++){
      const a=(i+.075)/bays,b=(i+.925)/bays;
      const p=(i+.31)/bays,q=(i+.72)/bays;
      face.panel(a,b,y,top-.12,shades[(edge*3+i)%4], 'solid',.009);
      if(cut||edge%2!==0||i>0){
        face.panel(p-.025/bays,q+.025/bays,y+.22,top-.24,'#604d43','solid',.018);
        for(let j=0;j<floors;j++){
          const y0=y+.11+j*storey;
          const lit=(edge*5+i*9+j*3)%31<3;
          face.panel(p,q,y0+.10,y0+storey*.90,lit?'#7a7370':'#4d6268',lit?'lamp':'glass',.028);
          face.panel(p,q,y0+.092,y0+.12,'#8a7c6e','metal',.030);
        }
      }
      face.ledge(a,p-.037/bays,y+.10,top-.095,cut?.055:.112,shades[(edge+i+1)%4]);
    }
    face.ledge(0,1,top-.14,top-.045,.09,'#b98569');
    if(edge%3===2)yield;
  }
  const court:[number,number][]=[[-924.54,-436.71],[-919.30,-440.04],[-921.59,-442.72],[-925.29,-437.38]];
  art.grade(court,.037,'#b49b87');
  for(let i=0;i<7;i++){
    const x=-921.25-i*.30,z=-440.12+i*.17;
    art.rock(x,z,.19+(i%3)*.09,.075+(i%3)*.05,art.floor(x,z),'#aa917c',i*.3);
  }
  const roof=frame(outline);
  for(const [u,v] of [[-1.85,.75],[-2.05,-.24],[-1.93,-1.21],[-1.38,-1.33]]){
    const [x,z]=roof.at(u,v);
    if(pointInPolygon(x,z,outline))art.box(x,z,.57,.94,.16,top,'#ba957e',roof.angle);
  }
  const skylight=[[-924.73,-437.08],[-925.43,-437.6],[-924.08,-440.87],[-923.43,-440.35]] as [number,number][];
  art.prism(skylight,top-.02,.078,'#717779','#a5b6b3');
  for(let i=1;i<9;i++){
    const t=i/9;
    art.beam([-924.73+.65*t,top+.068,-437.08-3.27*t],[-925.43+2*t,top+.068,-437.6-2.75*t],.033,'#87766e');
  }
  for(const [x,z] of [[-919.0,-441.5],[-920.08,-443.26],[-916.8,-437.6]]){
    art.tree(x,z,.75,'#778465');
    poleLight(art,x+.22,z+.11,.38);
  }
  for(const [x,z] of [[-920.08,-439.95],[-921.42,-440.84],[-928.81,-436.60]]){
    art.uplight(x,z,3.55,12.9);
  }
  yield;
}

export function* buildShilpa(art:SiteArt) {
  const [hall,annex]=sites.shilpa.parts;
  const plaster='#e4d9c5',trim='#f1e5d2',pillars='#a45b51',stone='#c1af98';
  const plaza:Ring=[[-909.30,-512.77],[-906.96,-512.69],[-899.35,-517.04],[-898.55,-519.61],
    [-899.69,-522.42],[-901.93,-523.61],[-904.48,-522.34],[-906.75,-520.38],[-909.84,-515.19]];
  art.grade(plaza,.042,'#b8aa95');
  const f=frame(hall.outline),y=art.floor(f.x,f.z),top=y+hall.height;
  art.prism(hall.outline,y-.31,hall.height+.31,plaster,'#a69886');
  const faces=walls(art,hall.outline),front=edgeFacing(faces,1,.24);
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.48));
    face.ledge(0,1,top-.112,top+.016,.094,trim);
    face.panel(0,1,y-.038,y+.135,'#a09181');
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,a=(i+.14)/bays,b=(i+.86)/bays;
      face.ledge(i/bays,i/bays+.11/bays,y+.125,top-.13,.119,pillars);
      for(let storey=0;storey<2;storey++){
        const low=y+.27+storey*.74;
        face.panel(a,b,low,low+.54,'#637b80','glass',.029);
        face.panel(t-.015/bays,t+.015/bays,low,low+.54,'#574e43','metal',.049);
        face.panel(a,b,low+.29,low+.322,'#63594b','metal',.049);
        if((i+storey)%3===0)face.panel(a+.015/bays,t-.021/bays,low+.035,low+.27,'#c4aa83','window-light',.049);
      }
      const low=top-.34;
      face.panel(a,b,low,low+.18,oxide,'solid',.033);
      art.beam(face.point(t,low+.013,.046),face.point(t,top-.069,.087),.042,trim);
    }
    yield;
  }
  const [fx,,fz]=front.point(.50,0,.68),ground=art.floor(fx,fz)+.055;
  const landing=Math.max(ground+.186,y+.066);
  front.ledge(.05,.95,ground-.07,landing,.275,stone);
  for(let j=0;j<7;j++){
    const level=ground+(landing-ground)*(j+1)/7;
    front.ledge(.045,.955,ground-.04,level,.72-j*.063,j%2?'#cbbba0':'#c2ad91');
  }
  front.ledge(.19,.81,y+.18,y+.85,.147,'#dbccb3');
  front.panel(.26,.74,y+.19,y+.80,'#704f3b','solid',.151);
  for(const t of [.37,.50,.63])front.panel(t-.007,t+.007,y+.255,y+.77,'#a17a5a','metal',.159);
  front.ledge(.16,.84,y+.86,y+1.26,.106,trim);
  word(front,'SHILPAKALA VEDIKA',.50,y+1.065,Math.min(.043,front.length*.62/68),'#c6a15d',false,.113,'lamp');
  for(const t of [.13,.47,.86]){
    const [x,,z]=front.point(t,y,.09);
    art.glow(x,z,y+.145,2.15,2.6);
  }

  const hx=-909.0,hz=-517.15;
  const roofing:[number,number][]=[[2.37,0],[2.31,.08],[2.12,.16],[1.84,.23],[1.35,.32],[.55,.38],[0,.39]];
  art.profile(hx,hz,top,roofing,'#847773',36);
  for(let rib=0;rib<20;rib++){
    const a=rib/20*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    for(let i=1;i<roofing.length-1;i++){
      const [r0,h0]=roofing[i-1],[r1,h1]=roofing[i];
      art.beam([hx+c*r0,top+h0+.009,hz+s*r0],[hx+c*r1,top+h1+.009,hz+s*r1],.021,'#998780');
    }
  }
  const [ax,az]=middle(annex.outline),ay=art.floor(ax,az),atop=ay+annex.height;
  art.prism(annex.outline,ay-.24,annex.height+.24,'#cdb59f','#b6a995');
  art.profile(ax,az,atop,[[2.54,0],[2.48,.051],[2.26,.12],[1.87,.18],[1.19,.28],[.44,.325],[0,.33]],'#ad9f90',36);
  art.cylinder(ax,az,.41,.092,atop+.33,'#c4af94',16);
  for(const [i,face] of walls(art,annex.outline).entries()){
    face.panel(.16,.84,ay+.42,ay+1.04,i%3===0?'#586f72':'#798580','glass');
    face.ledge(.76,.94,ay+.08,atop-.06,.072,'#a87563');
    face.ledge(0,1,atop-.165,atop-.08,.047,trim);
  }
  art.path([[-907.88,-511.93],[-906.61,-513.08],[-905.55,-514.78],[fx,fz]],1.12,.055,'#ccbda7');
  art.path([[-905.55,-514.78],[-903.94,-516.12],[-902.58,-518.29],[-902.72,-519.56]],.62,.056,'#c7b9a5');
  const [px,pz]=[-903.87,-516.03];
  for(let i=0;i<5;i++){
    const d=.09+i*.095;
    const diamond:Ring=[[px-d,pz],[px,pz-d],[px+d,pz],[px,pz+d],[px-d,pz]];
    art.path(diamond,.032,.059,'#ab906d');
  }
  for(const [x,z] of [[-910.54,-513.88],[-905.72,-514.12],[-903.23,-514.92],[-901.04,-516.73],[-899.41,-518.33],[-905.99,-521.39],[-904.39,-524.89]]){
    art.tree(x,z,.60,'#6b845e',true);
    poleLight(art,x-.19,z+.23,.43);
  }
  const wall={masonry:'#ac927e',cap:'#d5c0a6',iron:'#5d5350',base:.20,rail:.158,pitch:1.12,picketSpacing:.048};
  const runs:Ring[]=[
    [[-909.01,-512.62],[-910.70,-513.14],[-912.25,-513.78],[-912.64,-513.89],[-912.76,-513.903],[-912.96,-513.960],[-913.09,-514.072],[-913.57,-514.32],[-914.04,-514.95],
      [-913.25,-518.74],[-912.97,-519.88],[-912.52,-520.85],[-904.27,-527.35]],
    [[-903.29,-528.08],[-902.38,-528.71],[-899.39,-524.24],[-897.98,-521.25],[-897.63,-519.14],[-897.78,-517.65],[-901.93,-514.87],[-907.48,-511.38]],
  ];
  yield* buildFrontage(art,runs,wall);
  const gate=[[ -909.01,-512.62],[-907.48,-511.38]] as const;
  for(const [x,z] of gate){
    const floor=art.floor(x,z);
    art.box(x,z,.19,.19,.50,floor,'#ab8570');
    art.box(x,z,.24,.24,.037,floor+.50,trim);
    art.lamp(x,z,floor+.55);
  }
}

export function* buildTWorks(art:SiteArt) {
  const {outline,height}=sites.tworks.parts[0];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  art.prism(outline,y-.17,height+.17,'#424951','#d8d5c5');
  const faces=walls(art,outline),front=edgeFacing(faces,-.65,.76);
  for(const [e,face] of faces.entries()){
    const bays=Math.floor(face.length/.22);
    face.ledge(0,1,top-.084,top,.054,'#313d43');
    for(let i=0;i<bays;i++){
      const a=(i+.08)/bays,b=(i+.92)/bays;
      const glass=face===front?i>bays*.12:i<Math.floor(bays*.55);
      if(glass){
        face.panel(a,b,y+.12,top-.13,['#466776','#52747d','#577781','#3c5968'][(i+e*3)%4],'glass');
        face.panel(a,b,y+.18,y+.78,'#d0b48a','window-light',.019);
        if(i%3!==0)face.panel(a+.017,b-.015,y+.98,top-.21,'#b2aa8d','window-light',.020);
        face.panel(a,b,y+.86,y+.892,'#8c9895','metal',.021);
      }else{
        face.panel(a,b,y+.06,top-.13,i%3===1?'#8c9d9d':'#78898f','metal');
      }
    }
    yield;
  }
  const lettering=front.textDirection>0?.84:.16;
  front.ledge(lettering-.10,lettering+.10,y-.05,top+.07,.083,'#333c40');
  word(front,'T-WORKS',lettering,y+1.00,.057,'#cf524c',true,.097);
  front.ledge(.35,.68,y+.47,y+.55,.32,'#40494c');
  roofEdge(art,outline,top+.033,'#b4b7aa');
  for(let i=0;i<28;i++){
    const u=f.w*((i+.5)/28-.5)*.92;
    art.box(...f.at(u,0),.024,f.d*.89,.011,top+.009,'#c4c4b5',f.angle,'metal');
  }
  for(const v of [.30,.97])for(let i=0;i<11;i++){
    const u=f.w*((i+.5)/11-.5)*.76;
    art.box(...f.at(u,v),.078,.34,.035,top+.011,'#939f9d',f.angle,'metal');
    art.box(...f.at(u,v),.053,.276,.009,top+.046,'#708589',f.angle,'glass');
  }
  // The roof lettering sits over the western strip seen in the aerial.
  const caption='T-WORKS',cell=.195;
  for(const [i,ch] of [...caption].entries()){
    for(const [row,line] of letters[ch].entries())for(const [col,pixel] of [...line].entries()){
      if(pixel==='0')continue;
      const u=(i*4+col-(caption.length*4-2)/2)*cell;
      const v=-.86+(row-2)*cell;
      art.box(...f.at(u,v),cell+.004,cell+.004,.007,top+.032,'#834f46',f.angle);
    }
  }
  const terrace=[front.point(.11,y,.08),front.point(.85,y,.08),front.point(.85,y,.66),front.point(.11,y,.66)];
  art.grade(terrace.map(([x,,z])=>[x,z]),.043,'#b7b0a3');
  for(const t of [.10,.26,.75,.89]){
    const [x,,z]=front.point(t,y,.56);
    art.cylinder(x,z,.11,.071,art.floor(x,z),'#b2ac9e',10);
    art.rock(x,z,.13,.12,art.floor(x,z)+.09,'#768a66');
  }
  for(const t of [.24,.61]){
    const [x,,z]=front.point(t,y,.42);
    art.uplight(x,z,3.15,9.4);
  }
  yield;
}
