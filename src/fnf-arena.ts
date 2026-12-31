import { CatmullRomCurve3, Vector3 } from 'three';
import { yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, roofEdge, walls } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const chalk='#fff1cd',steel='#425254',red='#c4382c';

function light(art:SiteArt,x:number,z:number,h=1.15){
  const y=art.floor(x,z);
  art.cylinder(x,z,.024,h,y,steel,6,.017);
  art.box(x,z,.233,.078,.114,y+h,steel);
  for(let n=-1;n<=1;n++)art.box(x+n*.068,z,.055,.087,.071,y+h+.02,'#fff2d6',0,'floodlight');
  art.glow(x,z,y+h,3.45,5.5);
}

// Site plan in the same north-up frame as the overhead reference. The eastern
// car park and the two public lanes anchor the drawing to the terrain.
const at=(u:number,v:number):MapPoint=>[-2277.69+(u-977)/40,-126.66+(v-356)/40];
const points=(p:Ring)=>p.map(([u,v])=>at(u,v));
const circuit=[
  [177,178],[188,153],[211,144],[237,155],[260,193],[295,236],[354,280],[424,327],
  [505,380],[552,401],[593,390],[619,359],[610,329],[578,310],[541,292],[505,293],
  [455,296],[418,269],[377,235],[378,207],[396,185],[440,190],[547,235],[637,264],
  [682,299],[688,349],[671,385],[625,430],[566,459],[520,446],[437,392],[325,327],
  [224,254],[192,211],
];

function* kartTrack(art:SiteArt){
  const curve=new CatmullRomCurve3(circuit.map(([u,v])=>new Vector3(u,0,v)),true);
  curve.arcLengthDivisions=960;
  const count=216;
  const route=curve.getSpacedPoints(count).slice(0,count).map(p=>at(p.x,p.z));
  // The minimum bend radius is .49, with over 1.0 between adjacent lanes.
  // Share each cross-section with the next strip, including the closed seam.
  const cross=route.map(([x,z],i)=>{
    const [a,b]=route[(i+count-1)%count],[c,d]=route[(i+1)%count];
    const theta=Math.atan2(d-b,c-a);
    const lateral=(w:number,h:number):Point3=>{
      const u=x-Math.sin(theta)*w,v=z+Math.cos(theta)*w;
      return [u,art.floor(u,v)+h,v];
    };
    return {theta,sections:[-1,1].map(s=>[
      lateral(.36*s,.091),lateral(.36*s,.194),lateral(.43*s,.194),lateral(.43*s,.076),
    ])};
  });
  for(let i=0;i<count;i++){
    const {theta,sections:a}=cross[i],b=cross[(i+1)%count].sections;
    art.surface([a[0][0],a[1][0],b[1][0],b[0][0]],'#50555a','floodlit');
    for(const side of [0,1]){
      const panels:Point3[][]=[];
      for(let k=0;k<3;k++){
        const face=[a[side][k],a[side][k+1],b[side][k+1],b[side][k]];
        panels.push(side?face:face.reverse());
      }
      art.surfaces(panels,i%6<3?red:chalk);
    }
    if(i%43===13)art.duringOpening(()=>{
      const kart=yard(art,...route[i],theta),y=kart.grade(0,0)+.094;
      kart.box(0,0,.216,.125,.055,y,i%2?red:'#e7ac31');
      kart.box(-.025,0,.078,.089,.05,y+.052,steel);
      for(const s of [-1,1])for(const t of [-1,1])kart.box(s*.075,t*.071,.051,.037,.058,y,'#27282a');
      art.rock(...kart.at(-.024,0),.037,.047,y+.099,chalk,i);
    });
    if(i%36===35)yield;
  }
  for(const pt of points([[318,179],[530,352],[451,255],[335,214],[688,444],[403,150],[585,217],[1115,469],[1020,286]]))
    light(art,...pt,1.47);
}

function arenaHall(art:SiteArt){
  const q=yard(art,...at(811,428),.142),p=q.rectangle(0,0,4.12,2.92);
  const y=q.grade(0,0),top=y+1.64;
  art.prism(p,y-.08,1.72,'#a62336','#d3d0c4');
  roofEdge(art,p,top+.027,chalk,.055);
  for(let i=-5;i<=5;i++)q.box(i*.34,0,.03,2.9,.026,top,'#8a9397');
  for(const f of walls(art,p)){
    if(f.length<3){
      // Full height curtain walls overlooking the track and the arrival court.
      f.panel(0,1,y+.074,top-.04,'#1e3b49','glass',.013);
      for(let k=0;k<8;k++){
        const a=k/8,b=(k+1)/8;
        for(let j=0;j<3;j++){
          const base=y+.092+j*.486;
          f.panel(a+.005,b-.005,base,base+.461,
            ['#476672','#537589','#7399ac'][j],'glass',.026);
          if((k+j)%4!==1)f.panel(a+.007,b-.007,base+.023,base+.435,'#ffd5a2','window-light',.028);
        }
        f.ledge(a,a+.008,y+.053,top-.018,.046,steel);
      }
      // Triangular graphics continue around the glazed ends. Keep the
      // doorway and the centre bays clear of the vinyl.
      for(const t of [0,.74]){
        const end=t===0?0:1,inner=t===0?.26:.74;
        art.surface([f.point(t,y+.05,.051),f.point(t+.26,y+.05,.051),f.point(end,y+.86,.051)],'#f1eee6');
        art.surface([f.point(t,y+.05,.053),f.point(t+.26,y+.05,.053),f.point(end,y+.55,.053)],red);
        f.ledge(Math.min(inner,end),Math.max(inner,end),y+.047,y+.14,.058,steel);
      }
      f.panel(.396,.604,y+.061,y+.502,'#50798b','glass',.051);
      for(const t of [.397,.497,.597])f.ledge(t,t+.007,y+.065,y+.51,.057,chalk);
      f.ledge(.318,.682,y+.51,y+.565,.163,'#1e2932');
      f.ledge(.29,.71,y+.93,y+1.392,.068,'#202b36');
      facadeMark(f,'FNF ARENA',.5,y+1.164,1.03,.386,.078,chalk);
    }else{
      f.panel(0,1,y+.12,top-.01,'#202735','solid',.018);
      for(let k=0;k<4;k++){
        const a=k/4,b=(k+1)/4;
        art.surface([f.point(a,y+.115,.03),f.point(b,y+.115,.03),f.point(a+.125,top-.291,.03)],'#f0eee7');
        art.surface([f.point(a,y+.115,.033),f.point(b,y+.115,.033),f.point(a+.125,top-.73,.033)],red);
      }
      if(f.nz<0){
        f.panel(.408,.592,y+.051,y+.711,'#164056','glass',.043);
        f.ledge(.397,.603,y+.704,y+.765,.167,steel);
        for(const u of [.411,.497,.584])f.ledge(u,u+.007,y+.051,y+.687,.06,chalk);
        art.glow(...q.at(0,-1.58),y+.679,1.5,2.3);
      }
    }
  }
}

function arrival(art:SiteArt){
  const walk=yard(art,...at(864,357),.142);
  art.grade(walk.rectangle(.22,0,7.19,.58),.097,'#d8d1bf');
  for(let i=-10;i<=11;i++)walk.box(i*.307,0,.043,.575,.009,walk.grade(i*.307,0)+.099,'#aaa595');
  for(const s of [-1,1]){
    for(let i=-14;i<=14;i++){
      if((s===1&&i>=-8&&i<=-4)||(s===-1&&(Math.abs(i-7)<2||Math.abs(i+10)<2)))continue;
      const u=i*.193,v=.356*s,base=walk.grade(u,v)+.091;
      walk.box(u,v,.192,.126,.063,base,i%2?'#ece3ce':steel);
      art.rock(...walk.at(u,v),.107,.102,base+.092,i%3?'#71913b':'#9baa46',i,'canopy');
      if(i%3===0)art.rock(...walk.at(u,v),.036,.033,base+.18,i%2?'#f2af35':'#dc534c',i,'canopy');
    }
  }
  const arch=yard(art,...walk.at(3.54,0),walk.turn),base=arch.grade(0,0)+.1;
  // Ribbed tyre portal facing the car park, with a suspended logo.
  const pt=(t:number,r:number,x:number)=>arch.point(x,r*Math.cos(t),base+.27+r*Math.sin(t));
  for(let i=0;i<32;i++){
    const a=-.303+i*(Math.PI+.606)/32,b=-.303+(i+1)*(Math.PI+.606)/32;
    art.beam(pt(a,.92,0),pt(b,.92,0),.174,'#1d212b',.21);
    for(const x of [-.11,.11])art.beam(pt(a,.846,x),pt(b,.846,x),.025,chalk);
  }
  arch.box(0,0,.067,1.028,.29,base+.615,'#1f2532');
  for(const s of [-1,1])arch.box(0,.34*s,.03,.027,.174,base+.899,steel);
  for(const f of walls(art,arch.rectangle(0,0,.067,1.028)))
    if(f.length>1)facadeMark(f,'FNF ARENA',.5,base+.76,.845,.269,.012,chalk);
  art.glow(...arch.at(.13,0),base+.587,1.9,3.24);
  art.pedestrianRoutes=[{path:[walk.at(-3,0),walk.at(3.91,0)],count:5,speed:.104,
    offset:.005,level:base,passing:.067}];
}

function* vicinity(art:SiteArt){
  // Low sheds either side of the property, deliberately without map pins.
  for(const [x,z,w,d,h,a] of [[414,33,217,116,1.04,.158],[177,15,71,62,.69,.17],
    [498,132,48,30,.48,.185],[562,151,68,33,.57,.19],[798,168,47,30,.44,-.09],
    [701,554,59,83,.58,.524],[879,614,69,135,.96,.286],[1012,665,115,170,.86,.184],
    [888,747,84,92,.92,-.56]]){
    const q=yard(art,...at(x,z),a),p=q.rectangle(0,0,w/40,d/40),base=q.grade(0,0);
    art.prism(p,base-.09,h+.09,'#a49c8d',z>570?'#838c98':'#dfdbcf');
    roofEdge(art,p,base+h+.019,'#97998c',.04);
    for(let i=1;i<Math.floor(w/13);i++)q.box(-w/80+i*.325,0,.023,d/40-.05,.018,base+h,'#bfc3bf');
    for(const side of [-1,1])q.box(side*w/160,d/80,w*.007,.046,h*.65,base,'#687474');
  }
  yield;
  const colors=['#315e46','#294f3e','#4b713d','#3c6751','#587d45'];
  // Irregular canopies around the three clearings. Keep the public lanes
  // clear at the southwest edge and on the bend into the parking court.
  let state=1983;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(const [x,y,w,h,angle] of [[779,67,403,262,.13],[845,203,413,66,.136],
    [702,-136,398,130,.17],[198,-154,595,127,.174],[118,-34,203,115,.145],
    [125,431,488,214,.668],[273,614,690,184,.56],[482,711,347,130,.38],[397,519,514,97,.55],[289,-49,367,85,.09]]){
    const q=yard(art,...at(x,y),angle);

    for(let i=0;i<w;i+=29)for(let j=0;j<h;j+=28){
      const [u,v]=q.at((i-w/2+rand()*25)/40,(j-h/2+rand()*24)/40);
      const X=(u+2277.69)*40+977,Y=(v+126.66)*40+356;
      if((Math.abs(X-798)<43&&Math.abs(Y-168)<38)||(X<225&&Y>-44&&Y<75&&X>125))continue;
      if(Y>240&&(Y<Math.min(234+X*.66,325+X*.48)||X>626))continue;
      if(Y<0&&Y< -199+(X-964)*.2||Y<260&&X>923+Math.max(0,Y)*.42)continue;
      if(X<545&&X>275&&Y> -96+X*.14&&Y<150)continue;
      if(X<612&&X>397&&Y>85&&Y<230)continue;
      if(X<133&&Y>72+(X-32)*1.36-46&&Y<245)continue;
      if(Y>189&&Y<305&&Y>175+.12*(X-630))continue;
      art.tree(u,v,.82+rand()*.68,colors[Math.floor(rand()*colors.length)],false,'canopy');
    }
    yield;
  }
}

export function* fnf(art:SiteArt){
  yield* vicinity(art);
  const edge=points([[1119,353],[1095,267],[1008,266],[922,257],[730,239],[598,210],[442,143],
    [281,99],[157,78],[106,141],[150,204],[211,271],[296,345],[428,429],[522,498],
    [577,532],[657,474],[884,509],[1141,537],[1136,418]]);
  art.grade(edge,.054,'#b8aa91');
  yield* buildFrontage(art,[edge],{base:.105,rail:.15,masonry:'#aea589',cap:'#d9cdb4',
    iron:steel,pitch:1.55,picketSpacing:.143});
  yield* kartTrack(art);
  arenaHall(art);
  const apron=yard(art,...at(1053,389),.06);
  art.grade(apron.rectangle(0,0,1.94,5.40),.075,'#b8b4aa');
  art.path([apron.at(-.97,-.24),apron.at(2.45,0)],.62,.088,'#c8c4b7');
  for(const v of [-2.15,-1.36,1.35,2.14]){
    for(let k=0;k<7;k++){
      const u=-.84+k*.28;
      art.path([apron.at(u,v-.243),apron.at(u,v+.243)],.014,.083,chalk);
      if(k<6&&(k*7+Math.floor(v*10))%3)
        art.parkVehicle('car',...apron.at(u+.14,v),apron.turn+Math.PI/2,.376,.081,k%2?'#899ea5':'#efe8d8');
    }
  }
  yield;
  for(const [x,z,w,d,h] of [[782,294,71,53,.70],[890,300,57,37,.67],[959,316,65,61,.79]]){
    const q=yard(art,...at(x,z),.142),base=q.grade(0,0),p=q.rectangle(0,0,w/40,d/40);
    art.prism(p,base+.047,h,'#e4ddc9','#6a7275');
    roofEdge(art,p,base+h+.055,steel,.057);
    const faces=walls(art,p),f=edgeFacing(faces,0,1);
    for(const side of faces){
      if(side===f)continue;
      side.ledge(0,1,base+h-.105,base+h+.033,.039,steel);
      if(Math.abs(side.nx)>.9){
        side.panel(.09,.91,base+.13,base+h-.163,'#38545a','glass',.016);
        for(const t of [.1,.31,.52,.73])side.ledge(t,t+.02,base+.122,base+h-.122,.027,steel);
      }
    }
    f.panel(.06,.94,base+.081,base+h-.117,'#285066','glass',.019);
    for(let i=0;i<5;i++){
      f.ledge(.06+i*.174,.079+i*.174,base+.08,base+h-.092,.029,steel);
      f.panel(.09+i*.174,.228+i*.174,base+.119,base+h-.148,'#efc48d','window-light',.026);
    }
    f.ledge(.028,.972,base+h-.117,base+h-.046,.111,steel);
  }
  // Forecourt paths to the hall and café, plus the planted verge behind
  // the first parking row. Leave the centre line open through the arch.
  art.path(points([[895,441],[929,446],[940,369]]),.343,.09,'#d9ccb6');
  art.path(points([[841,350],[851,275]]),.34,.09,'#d9ccb6');
  for(const [x,y] of [[957,472],[958,445],[962,414],[827,309],[833,276],[863,325]]){
    art.cylinder(...at(x,y),.116,.105,art.floor(...at(x,y))+.095,'#b49271',8);
    art.tree(...at(x,y),.472,'#59804a',false,'canopy',.14);
  }
  arrival(art);
}
