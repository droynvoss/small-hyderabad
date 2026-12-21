import { type Ring, type SiteArt } from './site-model-kit';
import { openArch, yard, type Yard } from './heritage-district-kit';
import { walls, word } from './hitec-facade';
import type { HeritageLaneKey } from './lane-heritage-places';

const lime='#eee7d6',ivory='#fff7e6',ochre='#c9b595',gold='#d2a551',jade='#2e846b',teal='#185c52';
const charcoal='#49494a',slate='#777674',olive='#81884f',leaf='#618053';

// Each run ends at a gate jamb. Short lengths keep the stone base buried on sloping lanes.
function wall(art:SiteArt,line:Ring,h:number,color:string) {
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],len=Math.hypot(a-x,b-z);
    const s=yard(art,x,z,Math.atan2(b-z,a-x)),n=Math.ceil(len/.77),w=len/n;
    for(let j=0;j<n;j++){
      const u=(j+.5)*w,left=s.grade(j*w,0),right=s.grade((j+1)*w,0);
      const y=Math.min(left,right)-.05,top=Math.max(left,right)+h;
      s.box(u,0,w+.019,.047,top-y,y,color,'lime-plaster');
      s.box(u,0,w+.02,.062,.022,top,lime);
      s.box(u,0,w+.018,.054,.13,y,slate,'granite');
    }
  }
}

function finial(art:SiteArt,q:Yard,u:number,v:number,y:number,h:number) {
  const p=q.at(u,v);
  art.cylinder(...p,h*.097,h,y,gold,8,.003,'gold');
  for(const a of [.19,.5,.72])art.cylinder(...p,h*(.19-.10*a),h*.12,y+a*h,gold,10,h*.08,'gold');
}

function slab(art:SiteArt,q:Yard,u:number,v:number,y:number,w:number,d:number,h:number,color:string) {
  q.box(u,v,w+.028,d+.028,.054,y-.033,slate,'granite');
  q.box(u,v,w,d,h,y+.018,color,'granite');
  q.box(u,v,w*.9,d*.85,.012,y+h+.018,lime,'granite');
  for(let i=-1;i<=1;i++)q.box(u+i*.024,v,.006,d*.48,.003,y+h+.03,ochre);
}

// The drum in the Shujaiya shrine photograph has three recessed panels below
// each set of five openings. The large dome rises behind the perforated parapet.
function* drum(art:SiteArt,q:Yard,y:number) {
  const p=q.at(0,0);
  q.box(0,0,1.07,1.07,.326,y,lime,'lime-plaster');
  q.box(0,0,1.19,1.19,.042,y+.32,ivory);
  q.box(0,0,1.10,1.10,.212,y+.36,lime);
  q.box(0,0,1.135,1.135,.029,y+.569,ivory);
  for(let side=0;side<4;side++){
    const s=yard(art,...p,q.turn+side*Math.PI/2);
    for(let i=-1;i<=1;i++){
      const u=i*.335;
      art.arch(...s.at(u,.541),y+.017,.279,.264,s.angle,ivory);
      art.arch(...s.at(u,.546),y+.018,.221,.221,s.angle,'#c7bda8');
      s.box(u,.552,.064,.01,.059,y+.048,charcoal);
      for(const dx of [-.114,.114])s.box(u+dx,.56,.035,.064,.046,y+.277,ochre);
    }
    for(let i=-2;i<=2;i++)art.arch(...s.at(i*.188,.554),y+.393,.091,.149,s.angle,'#988b74');
    for(let i=-6;i<=6;i++)art.arch(...s.at(i*.078,.537),y+.594,.069,.056,s.angle,ivory);
    const corner=s.at(.508,.508);
    art.cylinder(...corner,.043,.28,y+.36,lime,8,.027);
    art.dome(...corner,.042,.069,y+.639,ivory);
    finial(art,s,.508,.508,y+.703,.069);
    yield;
  }
  art.cylinder(...p,.533,.248,y+.52,lime,36);
  for(const level of [.633,.699,.754])art.cylinder(...p,.555,.026,y+level,ivory,36);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18;
    art.cylinder(...q.at(.534*Math.cos(a),.534*Math.sin(a)),.016,.045,y+.66,ochre,6);
  }
  art.profile(...p,y+.767,[[.51,0],[.55,.09],[.566,.191],[.561,.255],[.532,.337],[.468,.43],[.37,.507],[.235,.565],[.084,.607],[0,.631]],ivory,44,'lime-plaster');
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    art.arch(...q.at(.565*Math.sin(a),.565*Math.cos(a)),y+.84,.065,.10,a,'#dfd3b8');
  }
  finial(art,q,0,0,y+1.38,.201);
}

function* shujauddin(art:SiteArt) {
  // The narrow lane curves along the east wall and around the south verandah.
  const edge:Ring=[[325.76,610.64],[325.84,610.13],[325.56,609.06],[325.43,607.99],
    [324.93,607.57],[322.78,607.44],[322.65,609.55],[322.12,609.55],[322.02,611.26],
    [322.03,613.13],[322.57,613.43],[325.83,613.55],[325.87,611.29]];
  art.grade(edge,.045,'#cebda0');
  wall(art,edge,.203,'#c4bca6');
  const q=yard(art,324.75,610.8,.055),y=q.grade(0,0)+.115;
  q.box(0,0,1.985,1.972,.174,y-.174,ochre,'granite');
  q.box(0,0,1.938,1.923,.62,y,lime,'lime-plaster');
  q.box(0,0,2.01,1.99,.044,y+.605,ivory);
  for(let i=0;i<4;i++){
    const s=yard(art,...q.at(0,0),q.turn+i*Math.PI/2);
    s.box(0,.961,1.971,.052,.073,y+.646,lime);
    for(let j=-2;j<=2;j++){
      const u=j*.37,door=j===0;
      art.arch(...s.at(u,.971),y+.021,.317,.501,s.angle,ivory);
      art.arch(...s.at(u,.978),y+.029,.259,.433,s.angle,door?'#624731':'#958b76');
      if(door)s.box(u,.984,.194,.016,.327,y+.012,'#48372c');
      else for(const dx of [-.064,0,.064])s.box(u+dx,.983,.012,.01,.297,y+.03,lime);
    }
    yield;
  }
  yield* drum(art,yard(art,...q.at(.118,.035),q.turn),y+.651);
  art.path([[325.70,610.89],[326.05,610.91]],.42,.068,'#c0afa0');
  art.uplight(325.77,611.49,2.6,5);
  // Emerald prayer hall north of the shrine, facing the narrow eastern approach.
  const m=yard(art,324.51,608.77,1.62),base=m.grade(0,0)+.094;
  m.box(0,0,1.55,1.755,.146,base-.146,slate,'granite');
  m.box(0,.24,1.53,1.256,.577,base,jade,'lime-plaster');
  for(const u of [-.49,0,.49]){
    openArch(art,yard(art,...m.at(u,-.73),m.turn),.491,.358,base,.447,.57,.113,jade,ivory);
    art.arch(...m.at(u,-.397),base,.319,.412,m.angle,teal);
    m.box(u,-.802,.066,.02,.023,base+.525,gold,'gold');
    yield;
  }
  m.box(0,0,1.611,1.80,.062,base+.57,lime);
  m.box(0,-.827,1.56,.071,.095,base+.632,jade);
  for(const sign of [-1,1]){
    const p=m.at(sign*.713,-.728);
    art.cylinder(...p,.067,.374,base+.62,jade,10,.046);
    for(const h of [.69,.921,.98])art.cylinder(...p,.079,.025,base+h,ivory,12);
    art.dome(...p,.064,.106,base+1,teal);
    finial(art,m,sign*.713,-.728,base+1.1,.075);
  }
  // Covered south court with a corrugated blue roof and open sides.
  const c=yard(art,324.82,612.66,.04),cy=c.grade(0,0)+.064;
  c.box(0,0,1.88,1.583,.125,cy-.125,lime);
  for(const u of [-.87,0,.87])for(const v of [-.70,0,.70])c.box(u,v,.039,.038,.463,cy,teal,'metal');
  c.box(0,0,1.936,1.597,.036,cy+.455,'#58889a','metal');
  for(let i=-8;i<=8;i++)c.box(i*.109,0,.012,1.584,.012,cy+.491,'#89adba','metal');
  yield;
  const t=yard(art,322.76,610.65,.051),ty=t.grade(0,0)+.079;
  t.box(0,0,.677,.905,.385,ty-.095,lime,'lime-plaster');
  t.box(0,0,.758,.945,.041,ty+.289,ivory);
  art.dome(...t.at(0,0),.233,.168,ty+.325,lime,false);
  for(const [x,z,n] of [[322.96,607.97,3],[322.85,609.27,3],[322.3,611.64,5],[322.22,612.46,6]]){
    const row=yard(art,x,z,.053);
    for(let i=0;i<n;i++)for(let j=0;j<2;j++)slab(art,row,i*.255,j*.355,row.grade(i*.255,j*.355)+.055,.157,.269,.045,i%2?lime:ochre);
    yield;
  }
  for(const [x,z] of [[323.34,610.02],[322.26,612.99],[323.47,613.14],[323.23,607.65]]){
    art.tree(x,z,.62,leaf);
  }
}

function* bibiKaAlawa(art:SiteArt) {
  const q=yard(art,222.4,439.06,.266),y=q.grade(0,0)+.085;
  const marble='#e2dcca',green='#287d55';
  q.box(0,0,1.89,5.005,.18,y-.18,marble,'granite');
  for(let i=-4;i<=4;i++)q.box(i*.14,0,.009,4.98,.004,y,ochre);
  for(let i=-8;i<=8;i++)q.box(0,i*.241,1.351,.009,.004,y+.001,ochre);
  // The marble court has two facing arcades below a long light roof.
  for(const side of [-1,1]){
    q.box(side*.923,0,.045,4.99,.566,y,lime,'lime-plaster');
    q.box(side*.795,-.14,.283,4.1,.05,y+.552,marble);
    q.box(side*.694,-.14,.05,4.10,.047,y+.51,green);
    for(let i=0;i<10;i++){
      const v=-1.985+i*.41;
      const s=yard(art,...q.at(side*.69,v),q.turn+Math.PI/2);
      openArch(art,s,.411,.317,y,.378,.488,.05,ivory,lime);
      q.box(side*.651,v,.018,.318,.064,y+.432,i%2?teal:green);
      if(i%3===0)yield;
    }
  }
  const gate=yard(art,...q.at(0,-2.314),q.turn);
  openArch(art,gate,1.12,.544,y,.508,.793,.319,lime,ivory);
  for(const sign of [-1,1]){
    gate.box(sign*.748,0,.384,.323,.604,y,lime,'lime-plaster');
    gate.box(sign*.743,0,.403,.358,.055,y+.589,green);
    art.arch(...gate.at(sign*.733,-.167),y+.082,.259,.399,q.angle,green);
    art.arch(...gate.at(sign*.733,-.175),y+.107,.206,.332,q.angle,teal);
    for(const u of [.512,.87]){
      const top=y+(u<.6?.848:.64);
      gate.box(sign*u,0,.086,.099,.108,top,ivory);
      art.dome(...gate.at(sign*u,0),.061,.081,top+.107,green);
      finial(art,gate,sign*u,0,top+.18,.071);
    }
  }
  gate.box(0,-.169,1.115,.035,.035,y+.597,green);
  gate.box(0,-.168,.828,.023,.137,y+.634,teal);
  word(walls(art,gate.rectangle(0,-.168,.828,.023))[0],'BIBI KA ALAWA',.5,y+.702,.013,ivory,false,.006);
  art.path([q.at(0,-2.49),q.at(0,-2.797)],.54,.055,marble);
  art.uplight(...q.at(-.472,-2.527),1.8,2.6);
  yield;
  q.box(0,2.214,1.84,.568,.566,y,teal,'lime-plaster');
  q.box(0,2.214,1.897,.596,.054,y+.56,marble);
  for(const u of [-.44,0,.44]){
    art.arch(...q.at(u,1.92),y,.403,.474,q.angle,ivory);
    art.arch(...q.at(u,1.91),y,.328,.418,q.angle,'#293633');
  }
  // A glazed middle span leaves the processional axis visible from above.
  for(const side of [-1,1]){
    q.box(side*.563,-.12,.311,4.10,.025,y+.606,'#cecabe','metal');
    for(const v of [-2.11,-1.46,-.81,-.16,.49,1.14,1.79]){
      art.beam(q.point(side*.692,v,y+.614),q.point(0,v,y+.758),.021,slate);
    }
    art.surface([q.point(side*.69,-2.135,y+.622),q.point(0,-2.135,y+.768),
      q.point(0,1.934,y+.768),q.point(side*.69,1.934,y+.622)],'#dbdfd9','roof-glazing');
    const x=side*.827;
    art.cylinder(...q.at(x,-1.97),.011,.625,y+.589,charcoal,8);
    art.flag(q.point(x,-1.97,y+1.191),.242,.142,q.turn+1.36,'plain',side<0?'#373638':'#3c7455');
    for(const v of [-1.5,.03,1.39]){
      art.cylinder(...q.at(x,v),.063,.083,y+.597,'#af7457',9,.08);
      art.ellipsoid(...q.at(x,v),y+.714,.092,.085,.091,leaf);
    }
  }
  q.box(0,-.10,.037,4.085,.027,y+.755,ivory);
}

function* armenianCemetery(art:SiteArt) {
  // A short passage between the street frontage and the river-side enclosure.
  const edge:Ring=[[260.95,710.65],[260.38,710.53],[260.24,710.72],[259.84,713.82],
    [261.43,713.99],[262.03,713.45],[262.32,711.59],[262.04,710.79],[261.38,710.692]];
  art.grade(edge,.039,'#a1a064');
  wall(art,edge,.226,'#b8b09e');
  const gate=yard(art,261.165,710.67,.10),y=gate.grade(0,0)+.044;
  art.path([[261.19,709.99],[261.165,710.67],[261.02,711.66],[260.94,712.41],[261.27,713.05]],.225,.058,'#bfb291');
  for(const side of [-1,1]){
    gate.box(.216*side,0,.085,.094,.338,y-.04,lime);
    gate.box(.216*side,0,.104,.11,.035,y+.29,slate);
    const leafGate=yard(art,...gate.at(.175*side,0),gate.turn-.94*side);
    for(const h of [.029,.223])leafGate.box(-.09*side,0,.18,.016,.013,y+h,charcoal,'metal');
    for(let j=0;j<=6;j++){
      const u=-side*j*.03,h=.257+.042*Math.sin(j*.52);
      leafGate.box(u,0,.009,.01,h,y,charcoal,'metal');
      art.cylinder(...leafGate.at(u,0),.009,.026,y+h,charcoal,6,.001);
    }
  }
  // The short eastern shop block is set back to leave the entrance and road clear.
  const shop=yard(art,261.768,710.36,.126),sy=shop.grade(0,0);
  shop.box(0,0,.735,.398,.472,sy-.078,'#d1ae8f','lime-plaster');
  shop.box(0,0,.782,.459,.039,sy+.39,lime);
  for(const u of [-.185,.185])shop.box(u,-.203,.296,.018,.279,sy+.026,'#7f847f','metal');
  gate.box(-.383,-.057,.314,.018,.14,y+.126,'#644e3d');
  const sign=walls(art,gate.rectangle(-.383,-.057,.314,.018))[0];
  for(const [i,line] of ['ARMENIAN','CEMETERY'].entries())word(sign,line,.5,y+.222-.055*i,.008,ivory,false,.005);
  yield;
  // Open posts and a broad slab roof shelter the stones along the western wall.
  const s=yard(art,260.497,712.056,.113),base=s.grade(0,0)+.081;
  s.box(0,0,.493,1.446,.138,base-.138,'#b8ac94','granite');
  for(const u of [-.209,.209])for(const v of [-.648,-.216,.216,.648]){
    s.box(u,v,.042,.044,.293,base,'#aca18a','granite');
    s.box(u,v,.076,.076,.045,base+.247,ochre);
    for(const dir of [-1,1])art.beam(s.point(u,v,base+.198),s.point(u,v+.105*dir,base+.301),.022,'#a39478');
  }
  s.box(0,0,.553,1.505,.038,base+.291,'#9e9584','granite');
  for(const v of [-.444,0,.444])slab(art,s,0,v,base+.014,.301,.153,.062,ochre);
  const t=yard(art,260.473,713.337,.095),ty=t.grade(0,0)+.056;
  t.box(0,0,.489,.457,.236,ty-.048,'#c6b9a0','granite');
  t.box(0,0,.514,.504,.035,ty+.183,lime);
  art.dome(...t.at(0,0),.226,.131,ty+.217,'#665f55',false);
  yield;
  // Individual slab placements are illustrative, following the visible clusters.
  const lawn=yard(art,261.59,711.25,.119);
  for(let j=0;j<6;j++){
    for(let i=0;i<(j===5?2:3);i++){
      const u=(i-1)*.299+(j%2)*.047,v=j*.289;
      const grave=yard(art,...lawn.at(u,v),.068+(j%3)*.046);
      slab(art,grave,0,0,grave.grade(0,0)+.052,.204,.095,(i+j)%4===0?.062:.015,(i+j)%3===0?slate:ochre);
    }
    yield;
  }
  for(const [x,z,h] of [[261.48,713.35,.824],[261.96,711.1,.612],[260.31,711.002,.577],[261.93,712.88,.598]]){
    art.tree(x,z,h,leaf);
    for(let i=0;i<7;i++){
      const a=x+.144*Math.sin(2*i),b=z+.163*Math.cos(2*i);
      art.ellipsoid(a,b,art.floor(a,b)+.097,.121,.092+.016*(i%3),.094,i%3?olive:leaf);
    }
  }
}

export const heritageLaneBuilders:Record<HeritageLaneKey,(art:SiteArt)=>Generator<void>>={
  'heritage-lane:shujauddin':shujauddin,
  'heritage-lane:bibi':bibiKaAlawa,
  'heritage-lane:armenian':armenianCemetery,
};

