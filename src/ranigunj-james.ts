import { frame, type Ring, type SiteArt } from './site-model-kit';
import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';

const chalk='#eee9dc',glass='#295873',steel='#758794',charcoal='#283139';
const apron='#b1a697',leaf='#6d8a42',ink='#1c3948';
const frameAt=(art:SiteArt)=>yard(art,242.81,-291.94,.09);

function* perimeter(art:SiteArt,q:Yard,runs:Ring[]){
  yield* buildFrontage(art,runs.map(line=>line.map(([x,z])=>q.at(x,z))),{
    base:.086,rail:.16,pitch:.76,masonry:'#a99d88',cap:chalk,iron:'#465255',picketSpacing:.104,
  });
}

// East elevation from MG Road, February 2026. The southerly bay is on
// the viewer's left. Retail podium projects past the upper glass wall.
function retail(art:SiteArt,q:Yard,front:Wall,y:number){
  front.panel(0,1,y+.49,y+.988,'#254052','glass');
  // Glazed retail level. The shop floor sits behind the upper slab edge.
  for(let i=0;i<20;i++){
    const a=i/20,b=(i+1)/20,v=(i-9.5)*5.19/20;
    art.surface([front.point(a,y+.112),front.point(b,y+.112),front.point(b,y+.419),front.point(a,y+.419)],'#8cc9dc','roof-glazing');
    q.box(2.112,v,.019,.211,.007,y+.395,'#fff0bd','lamp');
    if(i>=8&&i<=11)continue;
    q.box(1.791,v,.018,.244,.274,y+.113,i%4===1?'#a68056':'#305262');
    if(i%4===1||i%4===2){
      q.box(1.951,v,.118,.237,.084,y+.115,ink);
      q.box(1.951,v,.125,.239,.013,y+.199,'#d2bf9a');
    }
  }
  for(const v of [-1.88,-.62,.62,1.88])art.glow(...q.at(2.06,v),y+.241,.398,1.1);
  for(let i=0;i<=20;i++){
    const t=i/20;
    front.panel(t-.002,t+.002,y+.05,y+.992,steel,'metal',.021);
  }
  for(const h of [.418,.901])front.ledge(0,1,y+h,y+h+.091,.076,charcoal);
  for(let i=0;i<5;i++){
    const [x,z]=q.at(2.25+.049*(4-i),0),base=art.floor(x,z);
    q.box(2.25+.049*(4-i),0,.051,.98,Math.max(.018,y+.028*i-base+.048),base-.047,i%2?'#b9b2a6':'#d1c9bd');
  }
  for(const t of [.43,.47,.53,.57]){
    front.ledge(t-.002,t+.002,y+.114,y+.42,.024,steel);
    front.panel(t-.003,t+.003,y+.17,y+.29,chalk,'metal',.048);
  }
  for(const t of [.407,.593])front.ledge(t-.009,t+.009,y+.02,y+.558,.194,steel);
  front.ledge(.396,.604,y+.523,y+.555,.265,'#d4cdbb');
  front.panel(.11,.32,y+.585,y+.872,charcoal,'metal',.038);
  front.panel(.36,.66,y+.601,y+.832,charcoal,'metal',.038);
  front.panel(.69,.969,y+.599,y+.828,charcoal,'metal',.038);
  facadeMark(front,"A’LA LIBERTY",.829,y+.748,.558,.156,.058,'#86dedc',true,'A LA LIBERTY');
  facadeMark(front,'BANQUETS',.829,y+.641,.58,.052,.058,'#9ce5db',true,null);
  facadeMark(front,'NAMDHAREE',.51,y+.72,1.15,.152,.058,chalk,true,null);
  facadeMark(front,'SET GYM',.203,y+.657,.736,.095,.058,chalk,true,null);
  const loop=(a:number)=>front.point(.204+.03*Math.sin(a),y+.796+.043*Math.sin(2*a),.06);
  for(let i=0;i<24;i++)art.beam(loop(i*Math.PI/12),loop((i+1)*Math.PI/12),.014,chalk);
  for(const v of [-1.82,-1.28,-.54,.54,1.28,1.82]){
    const [x,z]=q.at(2.326,v);
    art.lamp(x,z,y+.407);
  }
}

function* offices(art:SiteArt){
  const q=frameAt(art);
  const lot:Ring=[[ -1.56,-3.058],[3.33,-2.92],[3.32,4.54],[-1.56,4.97]];
  art.grade(lot.map(([u,v])=>q.at(u,v)),.034,apron);
  const plan=q.rectangle(.57,0,3.24,5.19),tower=q.rectangle(0,0,2.10,5.08);
  const {low}=art.gradeRange(plan),y=art.gradeRange([q.at(2.19,-2.6),q.at(2.19,2.6)]).high+.042;
  art.prism(plan,low-.07,y+.182-low,charcoal,'#c2b8a7');
  art.prism(q.rectangle(.353,0,2.806,5.19),y+.112,.306,charcoal);
  for(const v of [-2.576,2.576])q.box(1.974,v,.432,.038,.306,y+.112,steel);
  art.prism(plan,y+.418,.582,charcoal,'#a9a795');
  const podium=walls(art,plan);
  retail(art,q,podium[1],y);
  for(const f of [podium[0],podium[2],podium[3]]){
    for(let i=0;i<8;i++){
      f.panel((i+.06)/8,(i+.94)/8,y+.108,y+.422,glass,'glass');
      f.panel((i+.06)/8,(i+.94)/8,y+.52,y+.907,glass,'glass');
    }
  }
  const top=y+6.39,faces=walls(art,tower);
  art.prism(tower,y+.998,top-y-.998,glass,'#bbc1be');
  for(const [j,f] of faces.entries()){
    const n=j%2?19:8;
    for(let level=0;level<14;level++){
      const a=y+1.02+level*.38;
      f.panel(0,1,a,a+.301,level%3===0?'#4483a2':'#367699','glass');
      f.panel(0,1,a+.31,a+.376,'#27556f','metal');
      for(let i=(level*7+j)%6;i<n;i+=8)
        f.panel((i+.04)/n,(i+.96)/n,a+.038,a+.251,'#efc48b','window-light',.019);
    }
    for(let i=0;i<=n;i++)f.panel(i/n-.0016,i/n+.0016,y+1,top-.048,'#84a5b3','metal',.024);
    for(let i=0;i<=(j%2?4:2);i++){
      const t=i/(j%2?4:2);
      f.ledge(t-.026/f.length,t+.026/f.length,y+3.35,top+.068,.085,chalk);
    }
    f.ledge(0,1,top-.03,top+.073,.174,chalk);
    f.ledge(0,1,top-.067,top-.03,.117,'#90a9b2');
    yield;
  }
  const front=faces[1];
  for(const side of [0,.5]){
    const ribbon=[[side,3.52],[side+.16,3.52],[side+.33,2.04],[side+.5,2.04]];
    for(let i=1;i<ribbon.length;i++){
      const [a,b]=ribbon[i-1],[c,d]=ribbon[i];
      art.beam(front.point(a,y+b,.051),front.point(c,y+d,.051),.047,chalk);
    }
  }
  front.ledge(.613,.748,y+1.009,top+.14,.104,'#745842');
  for(let k=0;k<18;k++)front.panel(.614+k*.0075,.617+k*.0075,y+1.01,top+.14,'#b38963','metal',.117);
  front.ledge(.612,.749,y+4.68,y+5.51,.145,ink);
  facadeMark(front,'T19',.68,y+5.206,.581,.414,.169,'#68caf1',true,null);
  facadeMark(front,'TOWERS',.68,y+4.842,.525,.111,.169,chalk,true,null);
  const f=frame(tower);
  for(const u of [-1.59,1.59])equipment(art,f,u,0,.785,.819,top,.22);
  q.box(-.11,0,1.16,1.533,.31,top,steel);
  q.box(-.11,0,1.21,1.57,.025,top+.31,chalk);
  for(let i=0;i<3;i++)equipment(art,frame(plan),-.9+i*.9,.979,.53,.45,y+1,.104);
  yield;
  // Keep the centre stair axis clear between two short parking rows.
  for(const sign of [-1,1]){
    for(let j=0;j<6;j++){
      const v=(.822+j*.282)*sign;
      art.path([q.at(2.34,v),q.at(2.842,v)],.012,.046,chalk);
      if(j<5&&j!==1)art.parkVehicle('car',...q.at(2.58,v+.141*sign),-.09,.397,.052,
        [chalk,'#627d8e','#9b4939','#c4c7bc','#385671'][j]);
    }
    poleLight(art,...q.at(2.89,2.33*sign),.629);
  }
  yield* perimeter(art,q,[[[-1.54,-2.985],[3.25,-2.86],[3.25,-2.68]],[[3.25,-2.02],[3.25,-.47]],
    [[3.25,.47],[3.25,2.48]],[[3.25,3.27],[3.25,4.463],[-1.54,4.887]]]);
  for(const u of [-1.16,-.36,.44,1.24,2.04,2.84]){
    const v=4.37-u*.087;
    art.grade(q.rectangle(u,v,.72,.358),.047,leaf);
    art.tree(...q.at(u,v),.56+u*.021,'#558442',false,'canopy',.047);
  }
}

function* homes(art:SiteArt){
  const q=frameAt(art),plan=q.rectangle(-3.53,.26,2.64,5.58);
  const lot:Ring=[[-5.42,-3.06],[-1.56,-3.058],[-1.56,4.97],[-5.42,5.28]];
  art.grade(lot.map(([a,b])=>q.at(a,b)),.032,'#cabca6');
  const {low,high}=art.gradeRange(plan),y=high+.014,top=y+6.12;
  art.prism(plan,low-.059,top-low+.059,'#d9cbb8',apron);
  for(const [i,f] of walls(art,plan).entries()){
    const n=i%2?8:4;
    f.panel(.042,.958,y+.044,y+.361,ink,'glass');
    for(let j=0;j<=n;j++){
      const t=j/n;
      f.ledge(t-.005,t+.005,y,top,.063,j%4===2?'#a87858':chalk);
    }
    for(let j=0;j<n;j++){
      const a=(j+.08)/n,b=(j+.92)/n;
      for(let level=0;level<16;level++){
        const l=y+.419+level*.355;
        const lit=(level*3+j+i)%9===3;
        f.panel(a,b,l+.048,l+.292,lit?'#ebbf88':glass,lit?'window-light':'glass');
        f.panel((a+b)*.5-.002,(a+b)*.5+.002,l+.049,l+.287,steel,'metal',.026);
        if(j%4===1||j%4===2){
          f.ledge(a,b,l,l+.036,.121,chalk);
          f.panel(a,b,l+.033,l+.112,'#597782','glass',.118);
          f.panel(a,b,l+.112,l+.125,'#c4c7c0','metal',.123);
        }
      }
      if(j%2)yield;
    }
    f.ledge(0,1,top-.036,top+.025,.112,chalk);
  }
  roofEdge(art,plan,top+.039,chalk,.083);
  q.box(-3.53,-1.48,1.883,1.74,.238,top,'#c2b6a4');
  q.box(-3.53,-1.48,1.921,1.79,.021,top+.238,chalk);
  q.box(-3.53,1.32,1.85,2.45,.02,top,'#cec7af');
  q.box(-3.81,1.32,.762,1.871,.028,top+.02,'#52b5bd');
  for(let i=0;i<8;i++)q.box(-3.81,.548+i*.217,.724,.012,.003,top+.049,'#85dce0');
  for(const v of [.52,1.04,1.56,2.08]){
    q.box(-2.966,v,.312,.138,.047,top+.024,chalk);
    q.box(-2.966,v,.274,.116,.018,top+.071,'#b08053');
  }
  for(let i=0;i<7;i++){
    const u=-4.48+i*.313;
    q.box(u,2.67,.292,.191,.101,top,'#a79a80');
    art.ellipsoid(...q.at(u,2.67),top+.145,.163,.109,.129,leaf);
  }
  const rear=walls(art,plan)[2];
  rear.ledge(.286,.714,y+.346,y+.397,.391,chalk);
  for(const t of [.307,.693])rear.ledge(t-.015,t+.015,y,y+.356,.353,steel);
  art.path([q.at(-3.53,3.054),q.at(-3.53,5.306)],.6,.05,apron);
  yield* perimeter(art,q,[[[-3.955,5.065],[-5.35,5.181],[-5.35,-2.946],[-1.58,-2.946],[-1.58,4.862],[-3.11,4.996]]]);
  for(const u of [-4.72,-4.19,-2.826,-2.22]){
    const v=3.858;
    art.grade(q.rectangle(u,v,.446,.868),.045,leaf);
    art.tree(...q.at(u,v),.654,'#568047',false,'canopy',.048);
  }
}

// District-fitted footprints along the station approaches. Do not guess
// the names on small tenancies or put signs on their residential neighbours.
const lanes:[number,Ring][]=[
  [0.32,[[235.77,-298.06],[235.88,-298.5],[235.46,-298.61],[235.34,-298.18]]],
  [0.41,[[235.68,-297.23],[235.95,-297.78],[235.12,-298.21],[234.84,-297.66]]],
  [0.39,[[236.17,-297.82],[236.31,-298.27],[235.91,-298.4],[235.77,-297.95]]],
  [0.81,[[237.08,-300.48],[236.18,-300.61],[235.94,-298.97],[236.83,-298.84]]],
  [0.79,[[237.98,-300.26],[237.16,-300.4],[236.92,-298.93],[237.74,-298.8]]],
  [0.57,[[238.9,-300.09],[238.05,-300.22],[237.83,-298.78],[238.68,-298.65]]],
  [1.22,[[240.78,-299.8],[239.15,-300],[238.97,-298.51],[240.6,-298.31]]],
  [0.39,[[239.91,-297.53],[240.42,-297.45],[240.49,-297.92],[239.98,-298]]],
  [2.22,[[242.72,-298.01],[241.71,-298.2],[241.5,-297.09],[242.52,-296.9]]],
  [1.99,[[244.07,-297.73],[242.8,-297.95],[242.62,-296.86],[243.89,-296.64]]],
  [0.78,[[244.25,-299.13],[243.39,-299.3],[243.17,-298.19],[244.03,-298.02]]],
  [1.13,[[245.87,-300.77],[243.7,-301.23],[243.47,-300.17],[245.65,-299.76]]],
  [1.63,[[243.23,-299.36],[241.66,-299.62],[241.47,-298.47],[243.04,-298.21]]],
  [1.4,[[241.34,-297.98],[241.6,-299.66],[240.97,-299.76],[240.71,-298.08]]],
  [0.83,[[242.82,-301.52],[241.4,-301.75],[241.21,-300.59],[242.62,-300.33]]],
  [1.2,[[240.5,-302.86],[238.99,-303.31],[238.34,-301.15],[238.51,-301.1],[239.89,-300.84]]],
  [0.83,[[246.24,-302.96],[244.13,-303.42],[243.94,-302.55],[246.05,-302.09]]],
  [2.07,[[246.08,-302.01],[243.91,-302.48],[243.66,-301.32],[245.84,-300.85]]],
  [1.47,[[245.92,-299.01],[244.37,-299.23],[244.15,-297.72],[245.7,-297.49]]],
  [2.18,[[245.76,-297.35],[244.53,-297.52],[244.32,-296.05],[245.55,-295.87]]],
  [0.39,[[244.13,-296.52],[241.53,-296.83],[241.42,-295.88],[244.02,-295.58]]],
  [2.46,[[241.23,-295.9],[241.42,-297.81],[240.58,-297.89],[240.39,-295.99]]],
  [1.29,[[237.39,-294.98],[236.33,-295.44],[235.8,-294.22],[236.86,-293.75]]],
  [1.26,[[236.78,-293.6],[235.82,-294.09],[235.19,-292.85],[236.14,-292.36]]],
  [0.41,[[235.85,-290.02],[236.25,-290.16],[236.13,-290.48],[235.74,-290.33]]],
  [0.39,[[235.06,-289.45],[235.76,-289.92],[235.49,-290.31],[234.8,-289.84]]],
  [1.17,[[236.19,-292.21],[235.2,-292.72],[234.56,-291.48],[235.55,-290.97]]],
  [0.44,[[235.15,-293.62],[234.11,-294.12],[233.56,-292.98],[234.6,-292.48]]],
  [0.39,[[235.53,-294.12],[235.66,-294.67],[234.88,-294.86],[234.75,-294.31]]],
  [0.39,[[234.06,-294.47],[234.75,-294.31],[234.88,-294.86],[234.19,-295.02]]],
  [0.39,[[233.92,-294.59],[233.97,-295],[233.51,-295.06],[233.46,-294.66]]],
  [0.58,[[234.71,-295.93],[233.63,-296.58],[233.06,-295.61],[234.14,-294.97]]],
  [0.85,[[235.32,-297.02],[234.23,-297.73],[233.64,-296.83],[234.73,-296.12]]],
];
function* street(art:SiteArt){
  for(const [i,[h,p]] of lanes.entries()){
    const axis=frame(p),{low,high}=art.gradeRange(p),top=high+h;
    const paint=['#e1cead','#dcc6b8','#bfc8c0','#e5dfca','#c3b7a2'][i%5];
    const faces=walls(art,p),storeys=Math.max(1,Math.round(h/.343));
    art.prism(p,low-.075,top-low+.075,paint,i%3?apron:'#c5bdb1');
    const road=axis.x>244?[1,.1]:axis.z<-300?[-.18,1]:axis.z<-298?[.18,-1]:axis.z<-295?[0,1]:[-1,-.4];
    const front=faces.reduce((a,b)=>a.nx*road[0]+a.nz*road[1]>b.nx*road[0]+b.nz*road[1]?a:b);
    for(const f of faces){
      const n=Math.max(1,Math.floor(f.length/.334));
      for(let level=0;level<storeys;level++){
        const y=high+level*h/storeys,step=h/storeys;
        if(!level&&f===front){
          f.panel(.054,.946,y+.047,y+step*.76,i%3?glass:'#595e61','glass');
          f.ledge(.04,.96,y+step*.774,y+step*.897,.021,[ink,'#995635','#5d7062'][i%3]);
          for(let j=1;j<n;j++)f.panel(j/n-.012,j/n+.012,y+.039,y+step*.761,chalk,'metal',.014);
          if(i%3===0)for(let k=0;k<5;k++)f.panel(.067,.933,y+.066+k*.033,y+.069+k*.033,steel,'metal',.015);
        }else{
          for(let j=0;j<n;j++){
            const lit=(i+j*3+level)%13===6;
            f.panel((j+.16)/n,(j+.84)/n,y+step*.215,y+step*.786,lit?'#dbb47b':'#47616b',lit?'window-light':'glass',.006);
          }
          if(f===front)f.ledge(.044,.956,y,y+.023,.034,chalk);
        }
      }
    }
    roofEdge(art,p,top+.016,chalk,.036);
    if(axis.d>.517){
      equipment(art,axis,-axis.w*.193,0,.234,.236,top,.115);
      art.cylinder(...axis.at(axis.w*.199,0),.091,.135,top,'#415961',10);
    }
    if(i%2===0)yield;
  }
}

export const builders:Record<string,(art:SiteArt)=>Generator<void>>={
  'ranigunj:james-offices':offices,
  'ranigunj:james-homes':homes,
  'ranigunj:james-lanes':street,
};
