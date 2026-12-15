import { ambedkarMeasurements, districtHeritageSites, heritagePlans } from './heritage-district-places';
import { doorOn, flutedColumn, yard } from './heritage-district-kit';
import { poleLight, walls } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';

const marble='#eeeade',shade='#c4c5b9',light='#f1eee4',tau=Math.PI*2;

function vimana(art:SiteArt,x:number,z:number,y:number,w:number,h:number) {
  const rings=[[1,0],[1,.09],[.91,.15],[.88,.29],[.79,.46],[.66,.62],[.51,.76],[.33,.86],[.23,.93]];
  const vertex=(a:number,r:number,up:number):Point3=>{
    const outline=(Math.abs(Math.cos(a))**4+Math.abs(Math.sin(a))**4)**(-.25);
    const flute=1+.055*Math.cos(24*a);
    return [x+Math.cos(a)*r*w*.5*outline*flute,y+h*up,z+Math.sin(a)*r*w*.49*outline*flute];
  };
  for(let ring=1;ring<rings.length;ring++){
    const [ra,ya]=rings[ring-1], [rb,yb]=rings[ring];
    for(let i=0;i<48;i++){
      const a=i/48*tau,b=(i+1)/48*tau;
      art.surface([vertex(a,ra,ya),vertex(b,ra,ya),vertex(b,rb,yb),vertex(a,rb,yb)],
        i%6===2?'#d9d8ce':i%5===3?'#e6e2d5':light,'floodlit');
    }
  }
  art.cylinder(x,z,w*.129,h*.074,y+h*.91,shade,24,w*.145);
  art.cylinder(x,z,w*.145,h*.033,y+h*.97,marble,24,w*.053);
  art.ellipsoid(x,z,y+h*.988,w*.052,h*.052,w*.051,'#e3dac4');
}

function marbleRail(art:SiteArt,outline:Ring,y:number,gaps:number[]) {
  for(const [edge,face] of walls(art,outline).entries()){
    if(gaps.includes(edge))continue;
    const bays=Math.max(1,Math.round(face.length/.105));
    art.beam(face.point(0,y+.158),face.point(1,y+.158),.038,light);
    art.beam(face.point(0,y+.027),face.point(1,y+.027),.044,shade);
    for(let i=0;i<bays;i++){
      const [x,,z]=face.point((i+.5)/bays,y);
      art.cylinder(x,z,.014,.11,y+.028,i%5===0?'#d3d4c8':marble,6,.011);
    }
    const [x,,z]=face.point(0,y);
    art.box(x,z,.08,.081,.19,y,'#e2ded1');
    art.ellipsoid(x,z,y+.205,.039,.034,.039,light);
  }
}

// A level stair tread must meet the next landing even where the DEM slopes across the flight.
function stairs(art:SiteArt,x:number,z:number,turn:number,width:number,run:number,from:number,to:number,count:number){
  const f=yard(art,x,z,turn);
  for(let i=0;i<count;i++){
    const v=-run*(i+.5)/count,top=from+(to-from)*(i+1)/count;
    const foot=Math.min(from-.06,f.grade(-width/2,v)-.05,f.grade(width/2,v)-.05);
    f.box(0,v,width,run/count+.002,top-foot,foot,i%6===5?light:'#dedbcc');
    f.box(0,v+run/count*.48,width,.01,.012,top-.012,shade);
  }
  for(const side of [-1,1]){
    const u=side*(width/2-.026);
    for(let i=0;i<=6;i++){
      const [x,z]=f.at(u,-run*i/6);
      art.cylinder(x,z,.016,.226,from+(to-from)*i/6,marble,7);
    }
    art.beam(f.point(u,0,from+.216),f.point(u,-run,to+.216),.033,light);
  }
}

function* platform(art:SiteArt,p:Ring,top:number,gaps:number[]){
  const foot=Math.min(...p.map(q=>art.floor(...q)))-.14;
  art.prism(p,foot,top-foot,'#c5c2b6','#efe9d9',[],'lime-plaster');
  marbleRail(art,p,top+.004,gaps);
  for(const [i,face] of walls(art,p).entries()){
    face.ledge(0,1,top-.074,top-.01,.046,light);
    if(gaps.includes(i)||face.length<.53)continue;
    face.ledge(0,1,top-.24,top-.20,.039,shade);
    const bays=Math.max(1,Math.floor(face.length/.54));
    for(let j=0;j<bays;j++){
      const t=(j+.5)/bays,[x,,z]=face.point(t,top,.027);
      const tall=Math.min(.72,top-art.floor(x,z)-.38);
      if(tall>.16)doorOn(art,face,t,top-.32-tall,.4,tall,marble,'#776f60','round',j%4===1);
    }
    if(i%3===0)yield;
  }
}

function shrine(art:SiteArt,x:number,z:number,y:number,w:number,h:number){
  const s=yard(art,x,z);
  const podium=h*.34;
  s.box(0,0,w,w*.97,podium,y,marble,'floodlit');
  for(const t of [0,.15,.84,1])s.box(0,0,w*1.085,w*1.045,h*.035,y+t*podium,shade);
  const entry=walls(art,s.rectangle(0,0,w,w*.97))[1];
  doorOn(art,entry,.5,y+.019,w*.47,podium*.79,light,'#715630','pointed',true);
  for(const side of [-1,1])for(const u of [-.38,0,.38]){
    art.cylinder(x+w*u,z+side*w*.49,w*.039,podium,y,light,8);
    art.ellipsoid(x+w*u,z+side*w*.46,y+podium+h*.042,w*.065,h*.073,w*.064,light);
  }
  vimana(art,x,z,y+podium,w*.94,h*.66);
  art.cylinder(x,z,.031,.074,y+h+.019,'#d4ae59',8,.008,'gold');
}

export function* buildBirla(art:SiteArt){
  const upper:Ring=[[39.43,-13.56],[39.95,-14.94],[41.33,-16.93],[43.14,-16.02],[44.98,-15.42],
    [44.98,-14],[44.98,-12.88],[44.98,-10.45],[42,-10.39],[41.96,-10.99],[40.07,-11.08]];
  const lower:Ring=[[45,-15.42],[46.35,-15.15],[48.23,-14.28],[48.62,-12.08],[48.10,-10.43],
    [47.88,-10.43],[46.74,-10.43],[45,-10.45],[45,-12.88],[45,-14]];
  // Integrate the foot of the stair with the arrival loop.
  art.grade(oval(47.31,-6.52,.281,.286,22),.056,'#71805b');
  art.cylinder(47.31,-6.52,.107,.135,art.floor(47.31,-6.52)+.056,marble,12);
  art.lamp(47.31,-6.52,art.floor(47.31,-6.52)+.236);
  const peak=Math.max(art.floor(41.25,-10.39),...upper.map(p=>art.floor(...p)))+.19;
  const court=Math.max(art.floor(45,-10.45)+.14,peak-.83);
  yield* platform(art,upper,peak,[5]);
  yield* platform(art,lower,court,[5,7,8,9]);
  stairs(art,47.31,-7.54,0,1.12,2.89,art.floor(47.31,-7.54)+.052,court,30);
  stairs(art,46.19,-13.44,-Math.PI/2,1.09,1.21,court+.004,peak,18);
  art.path([[47.31,-7.08],[47.31,-7.55]],1.11,.047,'#ded6c4');
  for(const side of [-1,1]){
    const x=47.31+side*.589,y=art.floor(x,-7.59);
    art.box(x,-7.59,.195,.216,.358,y,marble);
    art.box(x,-7.59,.233,.25,.042,y+.347,shade);
    art.ellipsoid(x,-7.59,y+.417,.081,.069,.081,light);
  }
  for(const [x,z] of [[46.64,-7.99],[47.98,-7.99],[46.61,-10.22],[48.04,-10.22]])poleLight(art,x,z,.69);
  // Pair the smaller towers on the sanctuary sides and leave a walk around the mandapa.
  shrine(art,42.14,-13.44,peak,1.43,1.29);
  for(const [x,z,w,h] of [[41.98,-14.77,.64,.74],[41.98,-12.12,.64,.74],[40.59,-13.47,.65,.78],
    [43.67,-14.94,.46,.55],[43.59,-11.38,.56,.66],[45.76,-11.22,.62,.74]]){
    shrine(art,x,z,x<45?peak:court,w,h);
    yield;
  }
  const m=yard(art,43.77,-13.44);
  m.box(0,0,1.79,1.43,.064,peak,shade);
  for(const u of [-.76,-.26,.26,.76])for(const v of [-.587,.587]){
    const [x,z]=m.at(u,v);
    flutedColumn(art,x,z,peak+.062,.422,.05,marble);
    for(const h of [.14,.29,.44])art.cylinder(x,z,.063,.03,peak+h,shade,10);
  }
  for(let i=0;i<6;i++){
    const w=1.95-.215*i,d=1.53-.175*i,y=peak+.478+i*.065;
    m.box(0,0,w,d,.069,y,light,'floodlit');
    m.box(0,0,w+.039,d+.038,.014,y+.039,shade);
    for(const side of [-1,1])for(let j=-2;j<=2;j++)
      art.ellipsoid(...m.at(j*w*.192,side*d*.491),y+.068,.033,.036,.035,marble);
  }
  for(const u of [-.27,0,.27])art.ellipsoid(...m.at(u,0),peak+.895,.051,.083,.051,'#cfac61');
  // The entrance tower straddles the approach. Keep the passage open from both sides.
  const entry=yard(art,47.31,-11.25);
  for(const u of [-.46,.46]){
    entry.box(u,0,.32,.65,.35,court,marble);
    for(const v of [-.24,.24])flutedColumn(art,...entry.at(u*.74,v),court,.364,.04,light);
  }
  for(let i=0;i<5;i++){
    const w=1.31-i*.16,d=.76-i*.094,y=court+.35+i*.088;
    entry.box(0,0,w,d,.09,y,light,'floodlit');
    entry.box(0,0,w+.052,d+.046,.021,y+.059,shade);
    for(const side of [-1,1])for(let j=-2;j<=2;j++)
      art.ellipsoid(...entry.at(j*w*.19,side*d*.506),y+.056,.041,.046,.029,marble);
  }
  for(const u of [-.218,0,.218])art.ellipsoid(...entry.at(u,0),court+.835,.038,.053,.037,'#d5aa5a');
  for(const v of [-.45,.45])entry.box(0,v,1.18,.031,.009,court+.001,shade);
  art.cylinder(46.51,-14.25,.027,1.28,court,'#cb9c42',10,.014,'gold');
  for(const h of [.034,.13,.31,1.13,1.24])art.cylinder(46.51,-14.25,.066,.035,court+h,'#bb934c',10,.057,'gold');
  for(const [x,z,w,d,y] of [[43.4,-12.45,2.85,.29,peak],[47.33,-12.52,.64,2.26,court],[46.89,-13.48,1.29,.56,court]]){
    for(const off of [-1,1])art.box(x,z+off*d/2,w,.019,.009,y+.001,'#b89b79');
  }
  yield;
  // Wrap the lower cloister around the east edge of the court.
  for(let i=0;i<8;i++){
    const z=-14.05+i*.37;
    for(const x of [47.65,48.05])flutedColumn(art,x,z,court,.358,.027,light);
    if(i<7)art.box(47.85,z+.185,.576,.37,.055,court+.357,marble);
  }
  for(const [i,{p}] of heritagePlans.birla.slice(1).entries()){
    const floors=p.map(q=>art.floor(...q)),start=Math.min(...floors)-.1,top=Math.max(...floors)+.31;
    art.prism(p,start,top-start,'#d5cbb9',light);
    for(const face of walls(art,p)){
      face.ledge(0,1,top-.036,top+.025,.035,marble);
      const n=Math.floor(face.length/.28);
      for(let b=0;b<n;b++)doorOn(art,face,(b+.5)/n,top-.276,.19,.218,marble,'#675948','round',b%4===0);
    }
    if(i===2){
      art.box(45.8,-7.42,.54,.53,.06,top,shade,-.49);
      vimana(art,45.8,-7.42,top+.056,.48,.44);
    }
    yield;
  }
  // Granite is concentrated below the western edge, clear of the marble walk.
  for(let i=0;i<92;i++){
    const z=-18.3+(i*23%97)*.102,x=35.9+((i*41)%93)*.029;
    const r=.23+(i%7)*.074;
    art.rock(x,z,r,r*.83,art.floor(x,z)-.074,['#a4947d','#998d7c','#938272','#ae9e89'][i%4],i);
    if(i%16===0)yield;
  }
  for(const [x,z,y] of [[42.14,-13.52,peak],[43.71,-13.45,peak],[41.37,-12.07,peak],[46.91,-11.1,court],
    [47.76,-13.21,court],[45.85,-11.24,court],[47.25,-9.13,(court+art.floor(47.31,-7.54))/2]]){
    art.glow(x,z,y+.31,2.32,5.2);
  }
}

export function* buildAmbedkar(art:SiteArt,_survey?:unknown,_site?:unknown,sculpted=false) {
  const [cx,cz]=districtHeritageSites.find(site=>site.key==='ambedkar')!.center;
  const s=yard(art,cx,cz,Math.PI-.043),y=s.grade(0,0);
  const {figure,plinth,diameter}=ambedkarMeasurements;
  const radius=diameter/2;
  const stone='#c2b397',trim='#dbccb0',baseDark='#988a71';
  art.grade(oval(cx,cz,3.35,3.31,64),.034,'#b0a38d');
  art.grade(s.rectangle(0,5.45,3.95,4.55),.043,'#b9ae9c');
  art.path([s.at(-5.43,2.76),s.at(4.35,2.76)],.66,.053,'#b2a491');
  for(const side of [-1,1]){
    art.grade(s.rectangle(side*1.13,5.20,.72,3.08),.055,'#838b70');
    for(let i=0;i<6;i++){
      art.grade(s.rectangle(side*1.76,3.6+i*.59,.32,.33),.057,i%2===0?'#a89b86':'#c2b49a');
    }
  }
  for(const v of [4.47,5.30,6.21]){
    art.grade(s.rectangle(0,v,.68,.70),.056,'#7d9996');
  }

  art.cylinder(cx,cz,radius*1.00,.11,y,baseDark,56,radius);
  for(let i=0;i<6;i++){
    const r=radius-i*.050;
    art.cylinder(cx,cz,r,.041,y+.10+i*.040,i%2===0?stone:trim,56);
  }
  art.cylinder(cx,cz,radius*.875,1.01,y+.30,baseDark,64,radius*.875);
  for(let i=0;i<42;i++){
    const a=i/42*tau,x=cx+Math.cos(a)*radius*.913,z=cz+Math.sin(a)*radius*.913;
    art.cylinder(x,z,.046,.82,y+.316,stone,10,.037);
    art.cylinder(x,z,.057,.05,y+1.126,trim,10);
    const p=(r:number,angle:number,h:number):Point3=>[cx+r*Math.cos(angle),y+h,cz+r*Math.sin(angle)];
    art.surface([p(radius*.881,a+.023,.48),p(radius*.881,a+.023,1.02),
      p(radius*.881,a+.122,1.02),p(radius*.881,a+.122,.48)],i%7===0?'#929386':'#827e70','glass');
    if(i%8===0)yield;
  }
  const tiers:[number,number,number,string][]=[
    [.1+1.04,.105,.955,trim],[1.245,.113,.954,stone],[1.357,.063,.973,trim],[1.420,.04,.907,stone],
    [1.46,.026,.31,'#8d785a'],[1.486,plinth-1.486,.264,'#a28d6f'],
  ];
  for(const [low,h,r,c] of tiers)art.cylinder(cx,cz,r*radius,h,y+low,c,56);
  for(let i=0;i<28;i++){
    const a=i/28*tau, x=cx+Math.cos(a)*radius*1.16,z=cz+Math.sin(a)*radius*1.16;
    art.box(x,z,.19,.19,.011,art.floor(x,z)+.059,'#aa9d85',-a);
    if(i%7===0)art.glow(cx+Math.cos(a)*radius*.88,cz+Math.sin(a)*radius*.88,y+plinth+.30,4.7,10);
  }
  const [ax,az]=s.at(0,2.22);
  for(const u of [-2.30,2.28])for(const v of [3.5,6.6])poleLight(art,...s.at(u,v),.57);
  art.glow(ax,az,y+.47,4.3,8);
  yield;

  // Thin warm accents come from fixtures on the rim, not emissive bronze.
  for(const u of [-1.58,1.30]){
    const [x,z]=s.at(u,1.42);
    art.glow(x,z,y+plinth+.57,5.1,13.4);
  }
  if(sculpted){yield;return;}
  const feet=y+plinth;
  const bronze='#927657',shadow='#796044',bright='#a58a67',lapel='#9d815e';
  const p=(u:number,v:number,h:number)=>s.point(u,v,feet+h);
  const ell=(u:number,v:number,h:number,a:number,b:number,c:number,color:string)=>{
    art.ellipsoid(...s.at(u,v),feet+h,a,b,c,color,s.angle);
  };
  const limb=(a:Point3,b:Point3,r:number,t:number,c:string)=>art.taperedRod(a,b,r,t,c,12);
  const tailored=(rings:number[][],color:string)=>{
    const section=([u,v,h,w,d]:number[],angle:number)=>p(u+Math.cos(angle)*w,v+Math.sin(angle)*d,h);
    for(let j=1;j<rings.length;j++)for(let i=0;i<20;i++){
      const a=i/20*tau,b=(i+1)/20*tau;
      art.surface([section(rings[j-1],a),section(rings[j-1],b),section(rings[j],b),section(rings[j],a)],
        i%8===0?bright:color,'metal');
    }
  };
  for(const side of [-1,1]){
    const u=side*.218,v=side*.045;
    ell(u,v+.094,.075,.178,.076,.225,shadow);
    tailored([[u,v,.11,.151,.133],[u,v,.32,.165,.142],[u*.93,v-.025,.84,.168,.143],
      [u*1.07,v-.032,1.19,.181,.159],[u*.84,v-.04,1.73,.217,.177],[u*.74,v-.03,2.02,.23,.186]],bronze);
    for(const [h,h1,bias] of [[.22,.66,0],[.76,1.17,.013],[1.23,1.72,-.015]]){
      art.beam(p(u+.025,v+.129,h),p(u*.91+.028+bias,v+.15,h1),.021,lapel);
    }
  }
  tailored([[.025,-.034,1.81,.404,.189],[.014,-.035,2.04,.437,.229],[0,-.026,2.34,.382,.220],
    [0,-.033,2.63,.435,.241],[0,-.025,2.87,.507,.236],[-.017,-.05,3.075,.428,.202],
    [-.035,-.053,3.147,.173,.145]],bronze);
  limb(p(-.03,-.005,3.096),p(-.03,.004,3.339),.149,.145,bright);
  art.surface([p(-.14,.147,3.115),p(.105,.148,3.113),p(.035,.237,2.63),p(-.013,.259,2.58)],'#b19a7b');
  art.surface([p(-.26,.155,3.032),p(-.155,.24,2.77),p(-.024,.246,2.57),p(-.068,.195,3.095)],lapel);
  art.surface([p(.22,.15,3.046),p(.117,.236,2.78),p(.032,.247,2.57),p(.09,.202,3.105)],lapel);
  art.surface([p(-.045,.245,2.985),p(.017,.245,2.98),p(.043,.263,2.66),p(-.019,.262,2.63)],shadow);
  for(const h of [2.16,2.37,2.57])ell(.046,.208,h,.025,.028,.019,shadow);

  ell(-.047,.007,3.546,.226,.249,.182,bright);
  ell(-.050,-.047,3.592,.231,.218,.174,shadow);
  // The figure and its plinth are kept independent of the terrain relief multiplier.
  ell(-.049,.047,figure-.195,.207,.195,.150,bronze);
  ell(-.045,.194,3.546,.038,.061,.036,bright);
  for(const u of [-.268,.169])ell(u,.004,3.53,.046,.075,.049,bronze);
  for(const u of [-.146,.046]){
    const r=.081;
    for(let i=0;i<12;i++){
      const a=i/12*tau,b=(i+1)/12*tau;
      limb(p(u+Math.cos(a)*r,.183,3.600+Math.sin(a)*r*.73),p(u+Math.cos(b)*r,.184,3.600+Math.sin(b)*r*.73),.010,.010,shadow);
    }
    art.beam(p(u-.030,.192,3.600),p(u+.034,.196,3.601),.009,shadow);
  }
  art.beam(p(-.061,.190,3.603),p(-.036,.193,3.603),.013,shadow);
  art.beam(p(-.106,.17,3.463),p(.003,.175,3.461),.018,shadow);

  // Right arm raised with the index finger extended. The left cradles the Constitution.
  limb(p(-.422,-.035,2.95),p(-.749,.124,3.092),.174,.129,bronze);
  ell(-.755,.12,3.09,.155,.126,.125,bronze);
  limb(p(-.749,.124,3.092),p(-1.00,.278,3.257),.128,.089,bronze);
  limb(p(-.985,.277,3.245),p(-1.047,.301,3.290),.093,.080,bright);
  ell(-1.079,.309,3.328,.095,.096,.079,bright);
  limb(p(-1.106,.330,3.380),p(-1.29,.357,3.501),.039,.025,bright);
  for(const [v,h] of [[.258,3.31],[.291,3.282],[.331,3.273]]){
    limb(p(-1.100,v,h),p(-1.179,v+.011,h+.025),.030,.020,bronze);
  }
  limb(p(.424,-.01,2.947),p(.559,.061,2.529),.175,.125,bronze);
  limb(p(.559,.061,2.529),p(.391,.258,2.444),.126,.092,bronze);
  ell(.372,.293,2.444,.103,.069,.072,bright);
  s.box(.366,.201,.389,.116,.63,feet+2.344,'#7f664a');
  s.box(.355,.274,.344,.020,.568,feet+2.375,'#a88c67');
  s.box(.193,.278,.046,.025,.571,feet+2.375,'#806648');
  for(let i=0;i<5;i++)s.box(.379,.288,.208,.004,.005,feet+2.52+i*.047,'#9b805e');

  yield;
}
