import { pointInPolygon } from './geo.mjs';
import { hitecBuildingSites as sites } from './hitec-fill-places';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, middle, oval, type Point3, type SiteArt } from './site-model-kit';

const cream='#ded4c0',oxide='#9f594e',slate='#58666d';

export function* buildIkea(art:SiteArt) {
  const {outline,height}=sites.ikea.parts[0];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  art.grade(sites.ikea.grounds,.037,'#b1b0a5');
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
      }
      for(const t of [.18,.35,.53]){
        const [x,,z]=face.point(t,y,.37);
        art.cylinder(x,z,.06,.57,y,'#79877f',9);
        art.lamp(x,z,y+.52);
        const [gx,,gz]=face.point(t,y,.62);
        art.uplight(gx,gz,4.05,11);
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
  word(front,'IKEA',.81,top-.44,.125,'#eac852',false,.065);
  if(mainSign!==front)word(mainSign,'IKEA',.52,top-.48,.122,'#eac852',false,.065);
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
  art.grade(sites.shilpa.grounds,.056,'#b4ab9a');
  const f=frame(hall.outline),y=art.floor(f.x,f.z);
  const top=y+hall.height;
  art.prism(hall.outline,y-.1,hall.height+.10,'#ded7c7','#b8aa97');
  const faces=walls(art,hall.outline);
  const front=edgeFacing(faces,1,.28);
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.49));
    face.ledge(0,1,top-.11,top+.005,.066,'#e2d5bc');
    face.panel(0,1,y-.025,y+.15,'#af8e7b');
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,step=.5/bays;
      const left=t-step*.72,right=t+step*.72;
      face.ledge(left-step*.20,left,y+.13,top-.18,.087,oxide);
      for(let storey=0;storey<3;storey++){
        const h=y+.28+storey*.55;
        face.panel(left,right,h,h+.345,'#7d8a87','glass');
        face.panel(t-.026/bays,t+.026/bays,h,h+.345,'#9d9382','metal',.020);
      }
    }
    yield;
  }
  front.ledge(.15,.88,y+.89,y+.97,.41,'#bfb2a1');
  front.panel(.26,.72,y+.10,y+.85,'#69483a','solid',.031);
  for(let j=0;j<6;j++){
    const level=y+.022+j*.037;
    front.ledge(.11,.92,y-.038,level,.54-j*.060,'#cabca6');
  }
  word(front,'SHILPAKALA VEDIKA',.50,y+1.264,Math.min(.036,front.length*.95/72),'#a28252',false,.033);

  const hx=-909.0,hz=-517.15;
  const roofing:[number,number][]=[[2.38,0],[2.37,.09],[2.23,.16],[1.95,.26],[1.49,.36],[.91,.42],[.38,.45],[0,.45]];
  art.profile(hx,hz,top,roofing,'#877369',36);
  for(let rib=0;rib<24;rib++){
    const a=rib/24*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    for(let i=1;i<roofing.length-1;i++){
      const [r0,h0]=roofing[i-1],[r1,h1]=roofing[i];
      art.beam([hx+c*r0,top+h0+.008,hz+s*r0],[hx+c*r1,top+h1+.008,hz+s*r1],.025,'#9c8577');
    }
  }
  art.cylinder(hx,hz,.51,.035,top+.45,'#ad8d70',24,.39);
  const [ax,az]=middle(annex.outline),ay=art.floor(ax,az),atop=ay+annex.height;
  art.prism(annex.outline,ay-.09,annex.height+.09,'#d0c4ad','#b9ab93');
  art.profile(ax,az,atop,[[2.52,0],[2.51,.065],[2.29,.095],[1.86,.20],[1.30,.32],[.52,.38],[0,.40]],'#b29c81',40);
  art.profile(ax,az,atop+.4,[[.46,0],[.42,.06],[.26,.16],[.12,.19],[0,.19]],'#a98d71',20);
  for(const [i,face] of walls(art,annex.outline).entries()){
    face.panel(.21,.79,ay+.48,ay+1.11,i%3===0?'#566d70':'#778781','glass');
    face.ledge(.75,.86,ay+.08,atop-.06,.085,'#a5755d');
  }
  art.path([[-904.04,-512.44],[-905.3,-514.12],[-905.66,-516.50]],1.24,.067,'#c9bcaa');
  art.path([[-905.20,-514.15],[-908.0,-512.72],[-911.4,-513.12]],.49,.068,'#bbb19e');
  for(const t of [.19,.52,.80]){
    const [x,,z]=front.point(t,y,.63);
    art.uplight(x,z,3.8,13);
  }
  for(const [x,z] of [[-905.1,-513.2],[-906.6,-512.7],[-909.1,-513.2],[-900.98,-519.2],[-901.61,-517.99]]){
    art.tree(x,z,.8,'#75896b',true);
    poleLight(art,x-.15,z+.36,.44);
  }
  yield;
}

export function* buildTWorks(art:SiteArt) {
  const {outline,height}=sites.tworks.parts[0];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  art.prism(outline,y-.12,height+.12,'#343d41','#7d8381');
  const faces=walls(art,outline),front=edgeFacing(faces,.42,.91);
  for(const [e,face] of faces.entries()){
    const bays=Math.floor(face.length/.22);
    face.ledge(0,1,top-.084,top,.054,'#313d43');
    for(let i=0;i<bays;i++){
      const a=(i+.08)/bays,b=(i+.92)/bays;
      const glass=face===front?i>bays*.24:i<Math.floor(bays*.52);
      if(glass){
        face.panel(a,b,y+.12,top-.13,['#3f5b66','#52747d','#577781','#3c5968'][(i+e*3)%4],'glass');
        face.panel(a,b,y+.16,y+.36,i%4===2?'#8e8d72':'#526b74',i%4===2?'lamp':'glass',.015);
        face.panel(a,b,y+.86,y+.892,'#8c9895','metal',.021);
      }else{
        face.panel(a,b,y+.06,top-.13,i%3===1?'#465159':'#36434a','metal');
      }
    }
    yield;
  }
  const lettering=front.textDirection>0?.84:.16;
  front.ledge(lettering-.10,lettering+.10,y-.05,top+.07,.083,'#333c40');
  word(front,'T-WORKS',lettering,y+1.00,.057,'#cf524c',true,.097);
  front.ledge(.35,.68,y+.47,y+.55,.32,'#40494c');
  roofEdge(art,outline,top+.035,'#6e7673');
  for(let i=0;i<12;i++){
    const u=f.w*(i/12-.46);
    art.box(...f.at(u,0),.042,f.d*.88,.026,top+.033,'#969c95',f.angle,'metal');
  }
  for(const u of [-1.28,1.08])equipment(art,f,u,-.45,.54,.50,top+.035,.17);
  const terrace=[front.point(.06,y,.075),front.point(.95,y,.075),front.point(.95,y,1.03),front.point(.06,y,1.03)];
  art.grade(terrace.map(([x,,z])=>[x,z]),.043,'#b7b0a3');
  for(const t of [.10,.26,.75,.89]){
    const [x,,z]=front.point(t,y,.79);
    art.cylinder(x,z,.11,.071,art.floor(x,z),'#b2ac9e',10);
    art.rock(x,z,.13,.12,art.floor(x,z)+.09,'#768a66');
  }
  for(const t of [.24,.61]){
    const [x,,z]=front.point(t,y,.42);
    art.uplight(x,z,3.15,9.4);
  }
  yield;
}
