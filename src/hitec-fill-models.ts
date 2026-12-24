import { deloitteCourt } from './office-courts';
import { ShapeUtils, Vector2 } from 'three';
import { deloitteSkywalk, hitecBuildingSites as sites } from './hitec-fill-places';
import { buildDeccan, buildIkea, buildShilpa, buildTWorks } from './hitec-fill-civic';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls } from './hitec-facade';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { HitecFillKey } from './hitec-fill-places';

const glassOffice=['#4d6a78','#567b8d','#4d7485','#608590','#688791'];
const glassBlue=['#496f83','#548198','#5d869e','#49798f','#6a8ea1'];

function scaleRing(outline:Ring,factor:number):Ring {
  const [x,z]=middle(outline);
  return outline.map(([u,v])=>[x+(u-x)*factor,z+(v-z)*factor]);
}

function* buildDeloitte(art:SiteArt) {
  const parts=sites.deloitte.parts;
  for(const [tower,{outline,height,floors}] of parts.entries()){
    const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
    const step=(height-.23)/floors;
    art.prism(outline,y-.22,height+.22,tower===0?'#647d83':'#5c7179','#a6a398');
    const faces=walls(art,outline);
    for(const [side,face] of faces.entries()){
      const bays=Math.max(1,Math.round(face.length/.37));
      for(let floor=0;floor<floors;floor++){
        const low=y+floor*step;
        const tint=glassOffice[(Math.floor(floor/5)+side+tower)%glassOffice.length];
        face.panel(0,1,low+.05,low+step-.035,tint,'glass');
        for(let i=0;i<bays;i++){
          const a=(i+.07)/bays,b=(i+.947)/bays;
          const lit=(floor*7+i*5+side*11+tower*17)%53<4;
          const glass=glassOffice[(i+Math.floor(floor/4)+side*2+tower)%glassOffice.length];
          face.panel(a,b,low+.104,low+step-.058,lit?'#7a8985':glass,lit?'lamp':'glass',.020);
          face.panel(b,b+.023/bays,low+.052,low+step-.032,'#637b80','metal',.023);
        }
        if(floor<2||floor%4===2){
          face.ledge(0,1,low,low+.056,floor<2?.084:.028,'#a0a5a0');
        }
        if(floor%4===3)yield;
      }
      if(face.length>4){
        const places=tower===0?[.07,.41,.92]:[.045,.91];
        for(const t of places){
          face.ledge(t,t+.037,y-.03,top-.02,.058,tower===0?'#89847c':'#adb0a6');
        }
      }
      face.ledge(0,1,top-.20,top+.065,.054,tower===0?'#566d71':'#84918f');
      yield;
    }
    const front=edgeFacing(faces,.59,.71);
    if(tower===1){
      // The eastern tower carries the white letters on the dark return facing
      // the forecourt. Keep them clear of glazing fins and the skywalk.
      const panel=edgeFacing(faces,-.85,-.52);
      panel.ledge(.765,.989,y+1.16,top+.016,.102,'#354759');
      for(let row=0;row<7;row++)for(let col=0;col<4;col++){
        const t=.794+col*.052,low=y+1.54+row*.555;
        panel.panel(t,t+.012,low,low+.19,'#7794a1','glass',.107);
      }
      facadeMark(panel,'DELOITTE',.877,top-.627,2.93,.55,.119,'#f8f9ed');
    }
    front.ledge(.22,.76,y+.57,y+.636,.34,'#abad9f');
    for(const t of [.26,.55,.72]){
      const [x,,z]=front.point(t,y,.29);
      art.cylinder(x,z,.051,.61,art.floor(x,z),'#92978d');
      art.lamp(x,z,y+.56);
      const [gx,,gz]=front.point(t,y,.54);
      art.uplight(gx,gz,3.8,11.5);
    }
    for(const u of [-.29*f.w,.28*f.w])equipment(art,f,u,0,1.06,1.23,top+.024,.24);
  }

  const x=-1013.81,z=-408.54,y=art.floor(x,z)+3.96;
  art.prism(deloitteSkywalk,y,.64,'#829595','#abb0a6');
  art.glow(x,z+.29,y-.06,3.5,9.5);
  for(const face of walls(art,deloitteSkywalk)){
    const n=Math.max(1,Math.round(face.length/.31));
    for(let i=0;i<n;i++){
      const a=(i+.055)/n,b=(i+.945)/n;
      face.panel(a,b,y+.092,y+.56,i%5===0?'#75949b':'#567a86','glass');
    }
    face.ledge(0,1,y-.046,y+.067,.05,'#adada1');
    face.ledge(0,1,y+.569,y+.667,.05,'#a0a79f');
  }
  yield* deloitteCourt(art);
  yield;
}

function* buildGowra(art:SiteArt) {
  const {outline,height,floors}=sites.gowra.parts[0];
  const f=frame(outline),ground=art.floor(f.x,f.z),top=ground+height;
  const faces=walls(art,outline),entry=edgeFacing(faces,.53,.83);
  art.prism(scaleRing(outline,1.028),ground-.10,.23,'#8f9694','#aaa99c');
  art.prism(outline,ground,height,'#5e7883','#a4a8a1');
  const step=(height-.29)/floors;
  for(const [side,face] of faces.entries()){
    const bays=Math.max(1,Math.round(face.length/.31));
    const stepped=side===1||side===4;
    for(let j=0;j<floors;j++){
      const y=ground+j*step;
      face.panel(0,1,y+.028,y+step-.027,j<3?'#5a6c75':'#5d7987','glass');
      for(let i=0;i<bays;i++){
        const a=(i+.06)/bays,b=(i+.94)/bays;
        const lit=(i*5+j*13+side*7)%53<4&&j>=2;
        face.panel(a,b,y+.08,y+step-.051,lit?'#82938f':glassBlue[(Math.floor(j/3)+i*3+side)%glassBlue.length],lit?'lamp':'glass',.018);
        if((i*7+j*3)%23===0)face.panel(a,b,y+.087,y+.14,'#496a79','metal',.026);
      }
      if(j<3||j%6===0){
        face.ledge(.01,.99,y+.02,y+.068,j<3?.092:.039,j<3?'#aeb1a3':'#8598a1');
      }
      if(j%4===3)yield;
    }
    if(stepped){
      for(const t of [.12,.63]){
        const a=face.point(t,ground+step*3,.052);
        const b=face.point(t+.17,ground+step*9,.052);
        const c=face.point(t+.17,top-.28,.052);
        art.beam(a,b,.069,'#a0a9a4');
        art.beam(b,c,.069,'#a0a9a4');
      }
    }
    face.ledge(0,1,top-.24,top+.023,.052,'#74878c');
    yield;
  }
  entry.ledge(.12,.88,ground+.48,ground+.55,.31,'#898d86');
  for(let i=0;i<7;i++){
    const t=.15+i*.117;
    entry.panel(t,t+.06,ground+.10,ground+.45,i%3===0?'#889797':'#4f6e7f','glass',.029);
  }
  const roof=scaleRing(outline,.74);
  art.prism(roof,top,.15,'#8c989a','#a5a69b');
  roofEdge(art,roof,top+.137,'#677779',.061);
  equipment(art,f,.48,-.36,1.48,1.0,top+.15,.175);
  for(const t of [.12,.81,.93]){
    const [x,,z]=entry.point(t,ground,.63);
    poleLight(art,x,z,.52);
  }
  for(const t of [.20,.68]){
    const [x,,z]=entry.point(t,ground,.45);
    art.uplight(x,z,3.8,11.5);
  }
  yield;
}

function* buildGateway(art:SiteArt) {
  const parts=sites.gateway.parts;
  for(const [wing,{outline,height,floors}] of parts.entries()){
    const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
    art.prism(outline,y-.15,height+.15,'#c0bfb0','#a6a89d');
    const faces=walls(art,outline);
    for(const [edge,face] of faces.entries()){
      const bays=Math.max(1,Math.round(face.length/.47)),step=(height-.18)/floors;
      for(let floor=0;floor<floors;floor++){
        const h=y+floor*step;
        face.panel(.012,.988,h+.13,h+step*.81,floor===0?'#606f6e':'#647c83','glass',.015);
        for(let bay=0;bay<bays;bay++){
          const a=(bay+.095)/bays,b=(bay+.91)/bays;
          const light=(bay*5+floor*3+edge*7)%43<2;
          face.panel(a,b,h+.148,h+step*.77,light?'#929189':glassOffice[(bay+edge+wing)%glassOffice.length],light?'lamp':'glass',.021);
          face.panel(b,b+.064/bays,h+.13,h+step*.81,'#b7b8aa','solid',.024);
        }
        if(face.length>.37)face.ledge(0,1,h+step*.82,h+step*.97,.073,'#c9c6b5');
      }
      face.ledge(0,1,top-.11,top+.032,.068,'#d3d0be');
      if(edge%4===3)yield;
    }
    for(const v of [-.15,.22])equipment(art,f,f.w*.19*(wing?1:-1),f.d*v,1.69,.74,top+.035,.12);
  }
  const origin:[number,number]=[-946.58,-466.65];
  const y=art.floor(...origin);
  const p=(u:number,v:number,h:number):Point3=>[
    origin[0]+.295*u-.955*v,y+h,origin[1]-.955*u-.295*v,
  ];
  // The east portal opens directly into the length of the western wing's court.
  // Its crosspiece has five round openings, ahead of the repeated roof ties.
  for(const side of [-1,1]){
    art.surface([p(side*1.025,-.13,.02),p(side*.98,-.13,1.74),p(side*1.49,-.13,1.74),p(side*1.49,-.13,.02)],'#cfcfc4');
    art.surface([p(side*.98,-.13,1.74),p(side*.68,-.13,3.66),p(side*1.38,-.13,3.66),p(side*1.49,-.13,1.74)],'#dedbd0');
    art.surface([p(side*1.025,-.13,.02),p(side*1.025,.39,.02),p(side*.98,.39,1.74),p(side*.98,-.13,1.74)],'#b8bcb4');
    art.surface([p(side*.98,-.13,1.74),p(side*.98,.39,1.74),p(side*.68,.39,3.66),p(side*.68,-.13,3.66)],'#c4c7bc');
  }
  const crossbar=[new Vector2(-1.38,3.56),new Vector2(1.38,3.56),new Vector2(1.38,3.94),new Vector2(-1.38,3.94)];
  const holes=Array.from({length:5},(_,i)=>Array.from({length:14},(_,j)=>{
    const a=j/14*Math.PI*2;
    return new Vector2((i-2)*.287+Math.cos(a)*.090,3.76+Math.sin(a)*.091);
  }));
  const triangles=ShapeUtils.triangulateShape(crossbar,holes);
  const points=[...crossbar,...holes.flat()];
  for(const d of [-.13,.39]){
    for(const triangle of triangles)art.surface(triangle.map(i=>p(points[i].x,d,points[i].y)),'#d4d4c9');
  }
  for(const outline of [crossbar,...holes]){
    for(let i=0;i<outline.length;i++){
      const {x,y}=outline[i],b=outline[(i+1)%outline.length];
      art.surface([p(x,-.13,y),p(b.x,-.13,b.y),p(b.x,.39,b.y),p(x,.39,y)],'#aaafa8');
    }
  }
  for(let i=0;i<9;i++){
    const v=.76+i*.91,h=3.83-(i%2)*.034;
    for(const dy of [-.12,0]){
      art.beam(p(-1.05,v,h+dy),p(1.05,v,h+dy),.060,'#c1c2b8',.093);
    }
    for(const u of [-.86,0,.86]){
      art.beam(p(u,v,h-.13),p(u,v,h+.025),.075,'#bbbfb6');
    }
  }
  art.path([-1.55,0,8.0].map(v=>{
    const [x,,z]=p(0,v,0);
    return [x,z];
  }),.70,.043,'#bdbbad');
  for(const v of [1.13,3.15,5.63,7.25]){
    for(const sign of [-1,1]){
      const [x,,z]=p(sign*.75,v,0);
      art.tree(x,z,.67,'#788e64',true);
      poleLight(art,x+sign*.12,z+.22,.39);
    }
  }
  for(const u of [-.86,.86]){
    const [x,,z]=p(u,-.25,0);
    art.uplight(x,z,3.8,13.2);
  }
  yield;
}

function* buildTrident(art:SiteArt) {
  const {outline,height,floors}=sites.trident.parts[0];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  art.prism(outline,y-.18,height+.18,'#59666c','#8f9694');
  const faces=walls(art,outline);
  const step=(height-.20)/floors;
  for(const [side,face] of faces.entries()){
    const large=face.length>3;
    const bays=Math.max(2,Math.round(face.length/.28));
    if(!large)face.panel(0,1,y+.17,top-.07,'#a6adb0','metal');
    for(let floor=0;floor<floors;floor++){
      const h=y+floor*step;
      const service=floor<6;
      if(large||service){
        face.panel(0,1,h+.012,h+step-.013,service?'#57636a':'#41565f');
        for(let i=0;i<bays;i++){
          const b=(i+.89)/bays,a=(i+.095)/bays;
          const lit=(floor*7+i*11+side*5)%29<5&&!service;
          face.panel(a,b,h+(service?.118:.05),h+step*.83,
            lit?'#8d8d7c':['#456575','#576f7e','#516f7a','#5a7787'][(i+Math.floor(floor/3)+side)%4],lit?'lamp':'glass',.021);
        }
      }else{
        face.panel(0,1,h+.024,h+.036,'#7f8c8f','metal',.018);
        face.panel(.46,.54,h+.055,h+step-.03,'#73818a','glass',.025);
      }
      if((large&&floor>=6&&floor%3===0)||floor<6){
        face.ledge(0,1,h+.014,h+(large&&floor>=6?.125:.065),floor>=6?.17:.087,
          floor>=6?'#424f55':'#7a8280');
      }
      if(floor%4===3)yield;
    }
    face.ledge(0,1,top-.18,top+.09,.10,large?'#5b6669':'#b1b4ac');
    if(large)for(const t of [.026,.953])face.ledge(t,t+.022,y+step*6,top-.155,.15,'#596567');
  }
  const face=edgeFacing(faces,.9,.2);
  face.ledge(.16,.66,y+.59,y+.68,.36,'#b8b6aa');
  const half=Math.min(.31,.98/face.length);
  face.ledge(.63-half,.63+half,top-.865,top-.455,.166,'#e8e4d9');
  facadeMark(face,'TRIDENT',.63,top-.66,half*face.length*1.78,.254,.181,'#b03042');
  for(const p of [face.point(.25,y,.29),face.point(.58,y,.29)]){
    art.cylinder(p[0],p[2],.043,.63,art.floor(p[0],p[2]),'#b1aea1');
    art.lamp(p[0],p[2],y+.574);
    art.uplight(p[0],p[2],3.55,11);
  }
  const a=f.at(-f.w*.39,-f.d*.35),b=f.at(f.w*.39,-f.d*.35);
  art.beam([a[0],top+.37,a[1]],[b[0],top+.37,b[1]],.12,'#606c70');
  for(const p of [a,b])art.beam([p[0],top-.02,p[1]],[p[0],top+.36,p[1]],.11,'#6f7b7c');
  equipment(art,f,0,.12,1.40,.83,top+.016,.14);
  yield;
}

function* buildWestin(art:SiteArt) {
  const {outline,height,floors}=sites.westin.parts[0];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  const faces=walls(art,outline),step=(height-.27)/floors;
  art.prism(outline,y-.19,height+.19,'#c7b8a3','#c4beaa');
  for(const [side,face] of faces.entries()){
    const bays=Math.max(1,Math.round(face.length/.46));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,w=.36/bays;
      const centre=i>=bays*.30&&i<bays*.67;
      if(i%4===0)face.ledge(t-w-.025/bays,t-w+.11/bays,y+.10,top-.19,.052,'#d4cab8');
      for(let j=0;j<floors;j++){
        const h=y+j*step,lit=(i*7+j*13+side*5)%31<4;
        const low=h+(j<2?.073:.112);
        face.panel(t-w,t+w,low,h+step*.86,lit?'#978d7c':centre?'#667a7e':'#788285',lit?'lamp':'glass',.019);
        face.panel(t+.06/bays,t+.103/bays,low,h+step*.86,'#a29e8f','metal',.025);
      }
      if(i%5===4)yield;
    }
    face.ledge(0,1,y+.74,y+.84,.107,'#c6bda8');
    face.ledge(0,1,top-.23,top+.071,.060,'#beb8a7');
    yield;
  }

  const front=edgeFacing(faces,-.81,.64);
  front.ledge(.14,.84,y+.59,y+.71,.41,'#aaac9e');
  front.ledge(.346,.694,y+.704,y+1.071,.114,'#675c51');
  facadeMark(front,'WESTIN',.52,y+.89,front.length*.308,.254,.13,'#fff4e0');
  equipment(art,f,-.92,-.52,1.33,.69,top+.025,.16);
  equipment(art,f,1.22,.45,1.25,.63,top+.025,.17);
  const dx=-889.11,dz=-419.14,dy=art.floor(dx,dz);
  const poolAngle=1.40;
  art.box(dx,dz,2.53,1.18,.092,dy-.005,'#c6b99e',poolAngle);
  art.box(dx,dz,2.07,.73,.019,dy+.089,'#69a3ae',poolAngle,'glass');
  for(let i=0;i<4;i++){
    const x=dx-.69,dz0=dz-.64+i*.42;
    art.box(x,dz0,.13,.25,.04,dy+.023,'#d5ccbb',.23);
    art.cylinder(x+.15,dz0,.02,.29,dy,'#958c77',6);
    art.cylinder(x+.15,dz0,.132,.065,dy+.285,'#dcd0b7',8,.017);
  }
  for(const [x,z] of [[-888.85,-417.55],[-889.25,-421.01],[-890.5,-420.24]]){
    art.tree(x,z,.65,'#718968',true);
    poleLight(art,x+.24,z+.16,.38);
  }
  for(const z of [dz-.78,dz+.83])art.uplight(dx+.40,z,3.25,11);
  yield;
}

function* buildAvance(art:SiteArt) {
  const {outline,height,floors}=sites.avance5.parts[0];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  const skin=walls(art,outline),step=(height-.26)/floors;
  art.prism(outline,y-.18,height+.18,'#586f73','#a2a7a0');
  for(const [side,face] of skin.entries()){
    const bays=Math.max(1,Math.round(face.length/.34));
    for(let floor=0;floor<floors;floor++){
      const h=y+floor*step,podium=floor<6;
      const base=podium?'#566267':'#4d747a';
      face.panel(0,1,h+.012,h+step-.027,base);
      if(podium){
        face.ledge(0,1,h+.041,h+.12,.125,'#c2c2b1');
      }else if(floor===8||floor===12||floor===15){
        const a=side%2===0?.055:.56,b=side%2===0?.49:.96;
        face.ledge(a,b,h+.054,h+.125,.112,'#b5c2bc');
      }
      for(let i=0;i<bays;i++){
        const a=(i+.09)/bays,b=(i+.93)/bays;
        const tint=(i+Math.floor(floor/2)+side)%4;
        const lit=(i*7+floor*17+side*11)%47<3;
        face.panel(a,b,h+(podium?.14:.061),h+step-.051,podium?'#43575b':lit?'#84928f':
          ['#567b82','#5e8184','#4d7682','#6c9092'][tint],lit&&!podium?'lamp':'glass',.022);
        if(podium&&i%3===0)face.ledge(a,a+.155/bays,h+.12,h+step-.025,.083,'#a9ad9f');
      }
      if(floor%3===2)yield;
    }
    face.ledge(0,1,top-.235,top+.031,.063,'#718880');
  }
  const front=edgeFacing(skin,1,.6);
  front.ledge(.33,.68,y+.63,y+.73,.44,'#bec2b3');
  for(const t of [.33,.67]){
    const [x,,z]=front.point(t,y,.36);
    art.cylinder(x,z,.056,.66,art.floor(x,z),'#a5aea2',9);
    art.lamp(x,z,y+.61);
    art.uplight(x,z,3.75,10.8);
  }
  for(const u of [-.29*f.w,0,.28*f.w])equipment(art,f,u,0,1.37,1.11,top+.025,.17);
  art.prism(oval(...f.at(.28*f.w,0),.21,.23,12),top+.03,.32,'#798b85','#b0b9aa');
  for(const t of [.22,.5,.76,.87]){
    const [x,,z]=front.point(t,y,.77);
    art.tree(x,z,.58,'#718563');
    poleLight(art,x+.23,z+.19,.42);
  }
  yield;
}

export const hitecFillBuilders:Record<HitecFillKey,(art:SiteArt)=>Generator>={
  ikea:buildIkea,
  deloitte:buildDeloitte,
  deccan:buildDeccan,
  shilpa:buildShilpa,
  gowra:buildGowra,
  gateway:buildGateway,
  trident:buildTrident,
  westin:buildWestin,
  avance5:buildAvance,
  tworks:buildTWorks,
};
