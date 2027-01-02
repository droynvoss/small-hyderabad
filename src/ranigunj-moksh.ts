import { buildFrontage } from './landmark-boundaries';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import plan from './ranigunj-moksh-plan.json';

const cream='#ebe2cb',slate='#425565',glass='#284c61',white='#f4efe1';
const bronze='#a37946',paver='#b8a995',grille='#596564';
const fence={masonry:'#c1ad92',cap:'#e6dbc2',iron:grille,base:.104,rail:.089,pitch:.73,picketSpacing:.084};

function shutter(f:Wall,l:number,r:number,y:number,h:number){
  f.panel(l,r,y,y+h,'#65727a','metal',.018);
  for(let i=1;i<7;i++)f.panel(l,r,y+h*i/7,y+h*i/7+.009,'#8f9c9e','metal',.023);
  f.ledge(l-.008,r+.008,y+h,y+h+.039,.068,slate);
}

// Keep the glass in front of the display floor, with real depth to the
// back wall. Opaque spandrels and polished door frames remain batched.
function showroomGlass(f:Wall,a:number,b:number,y:number,h:number){
  f.art.surface([f.point(a,y,.003),f.point(b,y,.003),f.point(b,y+h,.003),f.point(a,y+h,.003)],
    '#96c8dd','roof-glazing');
}

function* block(art:SiteArt,index:number){
  const {p,height,kind,heading}=plan[index],ring=p as Ring;
  const {low,high}=art.gradeRange(ring);
  const y=high+.061,top=y+height,f=frame(ring);
  const trim=[cream,'#c9bbaa','#d1c6ab','#cfae8d'][index%4];
  const small=kind==='store',office=kind==='office',hall=kind==='hall';
  art.prism(ring,low-.06,y-low+.06,'#8a8376','#b9af9a');
  const sides=walls(art,ring),front=edgeFacing(sides,...heading as [number,number]);
  if(kind==='mgk'||kind==='showroom'){
    const rise=height/(kind==='mgk'?5:2);
    // Pull only the two road corners back under the first floor slab.
    const back:Ring=ring.map(([x,z],i)=>i===0||i===3?[x-front.nx*.55,z-front.nz*.55]:[x,z]);
    art.prism(back,y,rise,slate,slate);
    art.prism(ring,y+rise,height-rise,trim,'#c4bbab',[],'architectural');
  }else art.prism(ring,y,height,hall?'#cfbb9e':trim,small?'#8d9aa3':'#c4bbab',[],'architectural');
  if(small){
    shutter(front,.12,.88,y,.223);
    roofEdge(art,ring,top,'#758592',.033);
    return;
  }
  if(hall){
    // Bronze framed glazing, projecting white ribbons and a sheltered
    // drop-off under the lit wordmark on the Necklace Road elevation.
    for(const face of sides){
      const main=face===front,side=face.length>1.18;
      for(let j=0;j<3;j++){
        const l=y+.04+j*.367;
        face.ledge(0,1,l-.045,l,.043,white);
        const bays=main?7:side?4:2;
        for(let i=0;i<bays;i++){
          const a=.066+.868*i/bays,b=.066+.868*(i+1)/bays;
          face.panel(a,b,l,l+.308,main?'#365261':glass,'glass',.023);
          face.panel(a,a+.014,l,l+.308,main?bronze:white,'metal',.034);
          if(j&&(i+j)%4===0)face.panel(a+.017,b-.008,l+.045,l+.269,'#e5b773','window-light',.029);
        }
      }
      face.ledge(0,1,top-.157,top+.041,.058,white);
      for(const t of [0,.937])face.ledge(t,t+.063,y,top+.038,.068,white);
    }
    for(const t of [.092,.796])for(let i=0;i<4;i++){
      const a=t+i*.029;
      front.ledge(a,a+.012,y+.023,top-.159,.085,bronze);
    }
    front.ledge(.27,.75,top-.157,top+.04,.069,white);
    facadeMark(front,'MOKSH',.51,top-.023,.562,.099,.079,'#c01d2e',true,null);
    facadeMark(front,'BANQUETS',.51,top-.112,.503,.053,.079,'#462932',true,null);
    front.panel(.411,.611,y,y+.292,'#20303a','glass',.074);
    for(const t of [.41,.51,.61])front.ledge(t,t+.008,y,y+.294,.083,bronze);
    front.ledge(.236,.78,y+.314,y+.373,.431,'#b28e61');
    front.ledge(.237,.779,y+.364,y+.387,.433,white);
    for(const t of [.26,.758]){
      const [x,,z]=front.point(t,0,.389);
      const g=art.floor(x,z);
      art.cylinder(x,z,.031,y+.315-g,g,bronze,10);
      art.lamp(x,z,y+.302);
    }
    for(let i=0;i<3;i++)front.ledge(.318,.707,y-.055+i*.018,y-.037+i*.018,.206-i*.061,'#d2c3ac');
    yield;
  }else if(kind==='mgk'||kind==='showroom'){
    const shop=kind==='showroom',levels=shop?2:5;
    const dy=height/levels;
    for(const face of sides){
      const primary=face===front;
      const n=Math.max(3,Math.ceil(face.length/.23));
      for(let j=primary?1:0;j<levels;j++){
        const l=y+j*dy;
        face.panel(0,1,l,l+dy-.05,primary?'#253e4c':'#4d6871','glass');
        face.ledge(0,1,l+dy-.05,l+dy,.051,white);
        for(let i=0;i<n;i++){
          const t=i/n;
          face.ledge(t,t+.009,l,l+dy,.035,primary?white:cream);
        }
      }
    }
    const turn=Math.atan2(front.nz,front.nx);
    const pier=(t:number,color:string)=>{
      const [x,,z]=front.point(t,0,-.255);
      art.box(x,z,.032,.58,dy,y,color,Math.PI/2-turn);
    };
    pier(.009,slate);
    pier(.991,slate);
    front.panel(.01,.99,y,y+dy,'#1d394b','glass',-.544);
    front.ledge(0,1,y+dy-.031,y+dy,.046,white);
    if(!shop){
      for(const t of [0,.864]){
        front.ledge(t,t+.136,y+dy,top,.062,'#31363b');
        for(let j=8;j<35;j++)front.ledge(t,t+.136,y+j*.051,y+j*.051+.009,.074,'#535764');
      }
      const panel=(a:number,b:number,l:number,h:number,label:string,paint:string,ink:string)=>{
        front.ledge(a,b,l,l+h,.089,paint);
        facadeMark(front,label,(a+b)/2,l+h/2,(b-a)*front.length*.969,h*.91,.103,ink,true,label.toUpperCase());
      };
      front.ledge(0,1,top,top+.127,.041,'#383e48');
      facadeMark(front,'SREEKAR MGK',.5,top+.064,1.03,.102,.061,white,true,null);
      panel(.144,.856,y+dy*4-.125,.129,'HEGDE FERTILITY','#f4eee8','#ad2734');
      for(const j of [1,2])panel(.15,.85,y+dy*(j+1)-.13,.126,'TATA CAPITAL','#164b9d',white);
      panel(.455,.988,y+.211,.151,'IDFC FIRST Bank','#791220',white);
      panel(.012,.447,y+.215,.126,'3D CAR CARE','#111a18',white);

      // Open service bay beside the partly raised green rolling shutter.
      pier(.45,white);
      front.panel(.018,.441,y+.184,y+.216,'#4d974b','metal',.021);
      front.ledge(.015,.444,y+.18,y+.188,.035,'#294d36');
      front.panel(.291,.44,y,y+.188,'#4a8546','metal',.025);
      for(let j=1;j<7;j++)front.panel(.291,.44,y+.026*j,y+.026*j+.006,'#305945','metal',.03);
      front.ledge(.278,.293,y,y+.215,.043,'#303937');
      front.panel(.03,.277,y+.07,y+.112,'#91c440','solid',-.538);
      const [cx,,cz]=front.point(.147,0,-.094);
      art.parkVehicle('showroom-baleno',cx,cz,turn,.396,y+.006-art.floor(cx,cz),'#b5c7ce');
      for(const t of [.046,.252]){
        const [x,,z]=front.point(t,0,-.165);
        art.box(x,z,.012,.304,.008,y+.203,white,Math.PI/2-turn,'lamp');
      }

      for(const t of [.15,.732]){
        const [x,,z]=front.point(t,0,.072);
        art.glow(x,z,y+.153,.389,1.22);
      }
      // Recessed tellers, red privacy stripe and central double doors.
      showroomGlass(front,.46,.981,y,.21);
      for(const t of [.462,.58,.656,.72,.784,.86,.974])front.ledge(t-.004,t+.004,y,y+.214,.018,white);
      front.panel(.462,.978,y+.082,y+.096,'#b6293f','solid',.022);
      for(const t of [.71,.73])front.ledge(t,t+.004,y+.057,y+.127,.031,bronze);
      for(const t of [.55,.89]){
        const [x,,z]=front.point(t,0,-.195);
        art.box(x,z,.215,.075,.078,y,'#a12c42',Math.PI/2-turn);
        art.box(x,z,.228,.09,.009,y+.078,cream,Math.PI/2-turn);
        front.panel(t-.054,t+.054,y+.122,y+.196,'#f2c892','window-light',-.535);
      }
      for(let i=0;i<14;i++)for(let j=0;j<5;j++){
        const p=(k:number,s:number):[number,number]=>{
          const [x,,z]=front.point((k+.5)/15,0,.118+s*.145);
          return [x,z];
        };
        art.grade([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],.046,(i+j)%2?'#daceb9':'#a3a09c');
      }
      for(const t of [.337,.518,.882]){
        const [x,,z]=front.point(t,0,.424);
        art.parkVehicle(t>.6?'showroom-baleno':'car',x,z,turn+(t<.5?Math.PI:0),.395,.056,white);
      }
    }else{
      showroomGlass(front,.01,.99,y,dy-.031);
      for(let i=1;i<14;i++)front.ledge(i/14-.002,i/14+.002,y,y+dy,.019,white);
      front.ledge(.01,.99,y+.32,y+.334,.019,white);
      for(const [i,t] of [.145,.34,.672,.85].entries()){
        const [x,,z]=front.point(t,0,-.243);
        art.parkVehicle('showroom-baleno',x,z,turn+.51,.405,y+.007-art.floor(x,z),[white,'#ab2927','#a7bdc9',slate][i]);
        front.panel(t-.062,t+.062,y+.193,y+.218,white,'lamp',-.531);
      }
      for(const t of [.17,.48,.77]){
        const [x,,z]=front.point(t,0,.35);
        art.parkVehicle('car',x,z,.14,.416,.059,t>.65?slate:white);
      }
      front.ledge(0,1,top-.142,top+.092,.09,white);
      front.ledge(.42,.6,y+.28,y+.316,.263,'#52616a');
    }
    yield;
  }else if(office){
    const levels=Math.max(2,Math.round(height/.35)),dy=height/levels;
    const accent=[slate,'#84624d','#588181','#5e6575'][index%4];
    for(const side of sides){
      const n=Math.max(2,Math.round(side.length/.37));
      for(let j=0;j<levels;j++){
        const bottom=y+j*dy;
        side.ledge(.004,.996,bottom+dy-.041,bottom+dy,.032,j?cream:accent);
        for(let k=0;k<n;k++){
          const a=(k+.108)/n,b=(k+.89)/n;
          if(!j&&side===front){
            if(k===Math.floor(n/2)){
              side.panel(a,b,bottom,bottom+.255,'#20394a','glass',.022);
              side.ledge(a,b,bottom+.254,bottom+.29,.137,accent);
            }else shutter(side,a,b,bottom,.216);
          }else{
            side.panel(a,b,bottom+dy*.22,bottom+dy*.78,(j+k)%3?glass:'#436070','glass');
            if((j+k+index)%7===0)side.panel(a,b,bottom+dy*.31,bottom+dy*.68,'#eeb575','window-light',.016);
            if(j&&side===front)side.ledge(a,b,bottom+dy*.17,bottom+dy*.22,.055,accent);
          }
        }
      }
      if(side===front)for(const k of [0,.953])side.ledge(k,k+.047,y,top,.063,accent);
    }
    yield;
  }else{
    for(const face of sides){
      if(face.length<.39)continue;
      const n=Math.ceil(face.length/.6);
      for(let k=0;k<n;k++){
        const a=(k+.075)/n,b=(k+.925)/n;
        if(face===front&&kind!=='shed')shutter(face,a,b,y,height*.69);
        else if(face===front&&k%2===0)shutter(face,a,b,y,height*.69);
        face.panel(a,b,y+height*.77,y+height*.915,slate,'glass');
        face.ledge(k/n,(k+.036)/n,y,top,.024,'#af9d80');
      }
    }
    if(kind==='shed'){
      const half=f.d*.5;
      for(const sign of [-1,1]){
        const pt=(u:number,v:number,dy:number):[number,number,number]=>{
          const [x,z]=f.at(u,v);
          return [x,top+dy,z];
        };
        const h=f.w*.5,d=half*sign;
        art.surface([pt(-h,d,.012),pt(h,d,.012),pt(h,0,.178),pt(-h,0,.178)],sign===1?'#b8c0c1':'#a5b1b9');
        for(let k=0;k<=32;k++){
          const u=f.w*(k/32-.5);
          art.beam(pt(u,d,.013),pt(u,0,.179),.018,'#d3d7d5');
        }
        art.surface([pt(-h*sign,d,0),pt(-h*sign,0,.178),pt(-h*sign,-d,0)],trim);
      }
      return;
    }
  }
  roofEdge(art,ring,top+.016,white,.045);
  if(kind!=='stepped'){
    equipment(art,f,0,0,.27,.194,top,.105);
    if(f.w>1.15)art.cylinder(...f.at(f.w*.27,.09),.091,.142,top,slate,10);
  }
}

function* build(art:SiteArt){
  // The hall is separated from the warehouse service court by a short
  // compound wall. A break at the west leaves the full drop-off unobstructed.
  const court:Ring=[[234.616,-275.94],[236.51,-276.064],[236.44,-273.17],[235.13,-273.51],[234.603,-273.62]];
  art.grade(court,.031,'#cbbba5');
  art.grade([[234.509,-275.09],[235.252,-275.026],[235.268,-274.163],[234.509,-274.12]],.039,'#dcceba');
  yield* buildFrontage(art,[[[234.62,-275.116],...court,[234.604,-274.081]]],fence);
  for(const z of [-275.13,-274.079]){
    const y=art.floor(234.624,z);
    art.box(234.624,z,.108,.124,.294,y,cream);
    art.box(234.624,z,.132,.148,.04,y+.285,bronze);
    art.lamp(234.624,z,y+.34);
  }
  for(const z of [-275.697,-273.899]){
    art.grade([[234.694,z-.132],[235.122,z-.132],[235.122,z+.132],[234.694,z+.132]],.042,'#728454');
    art.tree(235.019,z,.591,'#6d904a');
    art.uplight(235.019,z,1.36,2.1);
    for(let i=0;i<2;i++){
      const x=234.759+i*.105;
      art.ellipsoid(x,z,art.floor(x,z)+.112,.074,.074,.063,i%2?'#d77b60':'#637e43');
    }
  }
  art.parkVehicle('car',234.882,-275.343,0,.401,.048,'#6e8499');
  art.parkVehicle('scooter',234.871,-274.08,0,.186,.047,'#992d25');
  art.passengerWalk([234.592,art.floor(234.592,-274.58)+.046,-274.58],[235.018,art.floor(235.018,-274.58)+.046,-274.58],2,'stand');
  yield;

  // North yard. Keep both the north entrance and the eastern loading
  // spur open onto their own streets.
  const north:Ring=[[231.75,-284.802],[235.46,-286.17],[238.17,-286.35],[242.612,-286.243],
    [241.571,-277.734],[238.67,-278.088],[237.527,-278.116],[236.451,-276.295],
    [235.016,-276.265],[234.59,-276.23],[234.453,-278.456],[233.932,-280.274],[232.637,-282.966]];
  art.grade(north,.023,paver);
  yield* buildFrontage(art,[[[235.084,-286.043],north[0],north[12],north[11]],
    [[234.414,-278.59],north[10],north[9],north[8],north[7],north[6]],
    [[238.63,-278.08],north[4],north[3],north[2],[236.38,-286.218]]],fence);
  art.path([[235.674,-286.365],[235.792,-285.14],[237.719,-284.83]],.498,.044,'#a59e90');
  art.path([[233.756,-279.889],[234.34,-279.37],[234.80,-278.88],[235.773,-278.436],[237.528,-278.273],[238.57,-277.65]],.41,.045,'#a59e90');
  for(const [x,z,h] of [[232.059,-284.104,.783],[233.034,-282.25,.745],[234.057,-280.714,.848],[234.055,-284.89,.886],[236.814,-285.882,.729],[238.002,-285.79,.627],[234.909,-276.694,.732],[240.85,-285.707,.628]]){
    art.tree(x,z,h,'#608243');
  }
  for(let i=0;i<5;i++){
    const x=232.931+i*.337,z=-284.616-i*.107;
    art.parkVehicle('car',x,z,1.274,.403,.056,[cream,'#943831','#434c5a','#b9c2c7',slate][i]);
  }
  for(const [x,z] of [[234.926,-285.657],[237.697,-284.113],[236.945,-278.146],[234.701,-277.212]])
    poleLight(art,x,z,.56);
  yield;
  for(let i=0;i<plan.length;i++)if(plan[i].kind!=='mgk'){yield* block(art,i);yield;}
}

function* mgk(art:SiteArt){
  // Two smaller mixed-use frontages on MG Road, separated by the
  // loading lane. The shopfronts and upper floors face the eastern road.
  art.grade([[243.255,-286.242],[245.801,-286.222],[244.971,-277.218],[242.119,-277.565]],.03,'#c3b6a3');
  art.grade([[236.649,-277.569],[238.35,-277.379],[244.891,-276.589],[244.224,-272.519],[238.64,-273.257],[236.43,-273.316]],.032,'#c8bca7');

  for(const [x,z,h] of [[245.388,-285.386,.736],[243.496,-285.699,.583],[244.439,-276.138,.64],[244.016,-272.774,.51],[241.26,-275.131,.504],[239.014,-277.118,.505]]){
    art.tree(x,z,h,'#708d52');
  }
  yield* block(art,plan.findIndex(p=>p.kind==='mgk'));
}

export const builders:Record<string,(art:SiteArt)=>Generator<void>>={'ranigunj:moksh-halls':build,'ranigunj:moksh-mgk':mgk};
