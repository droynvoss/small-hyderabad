import { ambedkarMeasurements, districtHeritageSites, heritagePlans } from './heritage-district-places';
import { flutedColumn, wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls } from './hitec-facade';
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
        i%6===2?'#d9d8ce':i%5===3?'#e6e2d5':light);
    }
  }
  art.cylinder(x,z,w*.129,h*.074,y+h*.91,shade,24,w*.145);
  art.cylinder(x,z,w*.145,h*.033,y+h*.97,marble,24,w*.053);
  art.ellipsoid(x,z,y+h*.988,w*.052,h*.052,w*.051,'#e3dac4');
}

function marbleRail(art:SiteArt,outline:Ring,y:number,skip:number) {
  for(const [edge,face] of walls(art,outline).entries()){
    if(edge===skip)continue;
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

export function* buildBirla(art:SiteArt) {
  const s=yard(art,44.0,-12.64,-.015);
  const terrain=s.grade(0,0),base=terrain+.12;
  const roofTerrace:Ring=[[39.43,-13.56],[39.95,-14.94],[41.33,-16.63],[43.14,-16.02],[44.9,-15.52],
    [46.35,-15.15],[48.23,-14.28],[48.62,-12.08],[48.10,-10.43],[46.68,-10.43],[46.67,-9.50],
    [44.98,-9.52],[44.95,-10.45],[42.00,-10.39],[41.96,-10.99],[40.07,-11.08]];
  const bottom=Math.min(...roofTerrace.map(([x,z])=>art.floor(x,z)))-.16;
  art.prism(roofTerrace,bottom,base-bottom+.058,'#b9b8ad','#e3e1d5');
  marbleRail(art,roofTerrace,base+.061,8);
  for(const [edge,face] of walls(art,roofTerrace).entries()){
    face.ledge(0,1,base-.020,base+.041,.058,light);
    if(face.length<.35)continue;
    face.ledge(.02,.98,base-.228,base-.190,.043,'#b5b5a7');
    if(edge%4===2)yield;
  }
  // Recessed masonry under the entry terrace follows the slope beneath the marble walk.
  for(const edge of [5,6,7]){
    const face=walls(art,roofTerrace)[edge];
    const count=Math.max(1,Math.round(face.length/.63));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      const [x,,z]=face.point(t,base,.018);
      const [a,,b]=face.point(t,base,.031);
      const span=Math.min(.37,face.length*.64/count);
      const ground=art.floor(x,z),y=Math.max(ground+.045,base-.59);
      const height=Math.min(.49,base-y-.09);
      if(height<.13)continue;
      const angle=Math.atan2(face.nx,face.nz);
      art.arch(x,z,y,span,height,angle,'#d8d5c8');
      art.arch(a,b,y+.037,span*.76,height*.80,angle,'#807e73');
    }
  }
  const upper=base+.11;
  s.box(-1.33,-.76,1.68,1.50,.41,upper,marble);
  s.box(-1.33,-.76,1.75,1.54,.045,upper+.391,shade);
  {
    const [x,z]=s.at(-1.32,-.79);
    // The roof of the 42-foot sanctuary is measured up from its shrine floor.
    vimana(art,x,z,upper+.431,1.26,1.28016-.431);
  }
  for(const [du,dv,w,h0] of [[-2.65,-1.13,.57,.49],[-.55,-1.51,.48,.42],[-.55,.10,.52,.46]]){
    const [x,z]=s.at(du,dv);
    s.box(du,dv,w,w*.97,.26,upper,marble);
    vimana(art,x,z,upper+.248,w*.92,h0);
  }
  // Colonnaded mandapa and its stepped stone roof open toward the entry court.
  s.box(.55,-.08,2.21,1.36,.07,upper,'#c4c6ba');
  for(const u of [-.42,.17,.77,1.37])for(const v of [-.64,.52]){
    const [x,z]=s.at(u,v);
    flutedColumn(art,x,z,upper+.073,.469,.050,marble,'#e0dfd3');
    for(const h of [.14,.25,.38])art.cylinder(x,z,.060,.024,upper+h,shade,10);
  }
  s.box(.52,-.064,2.23,1.36,.076,upper+.534,light);
  for(let tier=0;tier<6;tier++){
    const w=1.88-tier*.182,d=1.22-tier*.145,y=upper+.606+tier*.055;
    s.box(.56,-.064,w,d,.054,y,tier%2===0?light:marble);
    s.box(.56,-.064,w+.046,d+.039,.016,y+.032,shade);
  }
  const mast=s.at(1.73,.013);
  art.cylinder(...mast,.017,1.23,upper,'#ab9364',10,.010);
  for(const y of [.28,.57,.89,1.118])art.cylinder(...mast,.027,.017,upper+y,'#bba67b',10);
  for(let u=-2.9;u<2.85;u+=.28){
    s.box(u,1.19,.009,.79,.006,base+.059,'#c4c1b5');
  }

  const entrance=yard(art,...s.at(3.03,.12),-Math.PI/2);
  const entryBase=base+.058;
  const wall=entrance.rectangle(0,0,.86,.54);
  art.prism(wall,entryBase,.319,marble,shade);
  const front=edgeFacing(walls(art,wall),1,0);
  const [x,,z]=front.point(.5,entryBase,.025);
  art.arch(x,z,entryBase+.021,.39,.29,Math.PI/2,'#787d73',true);
  // Five sculpted tiers, three crown finials and the 28-foot overall gateway.
  for(let i=0;i<5;i++){
    const h=entryBase+.308+i*.092,w=.89-i*.112,d=.54-i*.069;
    entrance.box(0,0,w,d,.091,h,marble);
    entrance.box(0,0,w+.043,d+.035,.015,h+.069,shade);
    for(const v of [-d*.505,d*.505])for(const u of [-w*.31,0,w*.31]){
      const [x,z]=entrance.at(u,v);
      art.ellipsoid(x,z,h+.04,.038,.030,.015,light,entrance.angle);
    }
  }
  for(const u of [-.146,0,.146])art.ellipsoid(...entrance.at(u,0),entryBase+.828,.031,.025,.031,'#e8e0ca');
  wideSteps(art,entrance,0,.86,.80,.17,.51,entryBase-.167,'#d7d5c8',9);
  yield;

  const terraceAnnex=heritagePlans.birla.slice(1);
  for(const [i,feature] of terraceAnnex.entries()){
    const ring=feature.p;
    const middle=ring.reduce(([u,v],[x,z])=>[u+x/ring.length,v+z/ring.length] as [number,number],[0,0] as [number,number]);
    const y=art.floor(...middle);
    art.prism(ring,y-.14, i%3===0?.53:.43,'#d4d2c4','#dddbcf');
    for(const face of walls(art,ring)){
      if(face.length>.29)face.ledge(.05,.95,y+.25,y+.28,.031,marble);
    }
  }
  const rockColors=['#a8a398','#9f9b90','#b4ad9d','#948f81'];
  for(let i=0;i<45;i++){
    const a=i*.619,x=40.17+(i%6)*.21-Math.sin(a)*1.03,z=-16.17+i/45*6.52;
    const y=art.floor(x,z);
    art.rock(x,z,.15+(i%5)*.078,.11+(i%4)*.066,y-.03,rockColors[i%4],a);
    if(i%8===0)yield;
  }
  const route:Ring=[[47.95,-11.71],[48.45,-9.62],[47.78,-8.11],[47.43,-6.75],[46.77,-5.04],
    [47.15,-2.52],[46.47,.46],[46.76,2.20]];
  art.path(route,.43,.055,'#c7c4b5');
  for(const [x,z] of [[47.80,-8.35],[46.89,-5.31],[47.33,-3.09],[46.76,-.72]])poleLight(art,x,z,.53);
  for(const [u,v] of [[-.86,1.17],[1.20,.88],[2.52,.61],[-1.33,-1.57]]){
    const [x,z]=s.at(u,v);
    art.glow(x,z,upper+.52,3.3,7.4);
  }
  art.glow(...s.at(-.37,1.35),base+.41,4,6.0);
  yield;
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
