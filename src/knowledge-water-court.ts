import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { facadeMark, namedMark, walls } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import type { SiteArt, Point3 } from './site-model-kit';
import { courtPoint, courtTurn, gardenDining } from './knowledge-garden-layout';

const slate='#878f88',stone='#cec6b5',iron='#354349',teak='#9a633e',ivory='#f2e8cf';
const paving=['#c5bfae','#bbb8ab','#c9c4b9','#bdb9ae','#c1bdb2'];

// One continuous ground surface for the walk, with relief above it. The
// arcade steps out twice around the footprints of Octave and Magma.
function* pavingCourt(art:SiteArt,f:Yard){
  const outline=[[-4.4,-2.05],[7.32,-2.05],[7.32,-.07],[9.53,-.07],[9.53,4.5],
    [6.17,4.5],[6.17,3.46],[-2.47,3.42],[-2.47,3.99],[-4.4,3.99]];
  art.grade(outline.map(([x,z])=>f.at(x,z)),.041,'#98968a');
  // Share the same joints across the changes in width. Only the border
  // strips are cut to fit the tower returns.
  for(let i=0;i<29;i++){
    const u=-4.35+.48*i;
    for(let j=0;j<20;j++){
      const v=-1.99+.323*j;
      if((u>7&&v<-.06)||(u<6.16&&v>3.38)||(u>9.1&&v>4.15))continue;
      if(u>-2.55&&u<2.23&&v>-.50&&v<.54)continue;
      art.grade(f.rectangle(u+.24,v+.161,.47,.314),.047,paving[(i*7+j*3+(j*i)%4)%5]);
    }
    if(i%6===0)yield;
  }
  for(const u of [-3.39,-1.95,-.51,.93,2.37,3.81,5.25,6.69]){
    art.grade(f.rectangle(u,.70,.036,4.61),.054,'#83837a');
  }
  for(const v of [-1.61,1.02,2.98]){
    art.grade(f.rectangle(1.65,v,10.14,.038),.054,'#898d84');
  }
}

function planter(art:SiteArt,f:Yard,u:number,v:number,w:number,d:number,tree=false){
  const y=f.grade(u,v)+.039;
  f.box(u,v,w,d,.089,y,'#87867a');
  f.box(u,v,w+.015,d+.015,.027,y+.077,stone);
  f.box(u,v,w-.049,d-.049,.023,y+.10,'#475a37');
  const n=Math.ceil(w/.137);
  for(let i=0;i<n;i++){
    const x=u+w*((i+.5)/n-.5);
    art.ellipsoid(...f.at(x,v),y+.143,w/n*.68,.054+.019*(i%3),d*.45,['#486636','#608744','#809653'][i%3],f.angle);
  }
  if(tree){
    art.tree(...f.at(u,v),.54,'#4d783e');
    art.uplight(...f.at(u+.08,v),.91,1.47);
  }
}

function slattedSeat(f:Yard,u:number,v:number,side:number,w=.42){
  const y=f.grade(u,v)+.049;
  for(const r of [-.36,.36])f.box(u+w*r,v,.024,.075,.054,y,iron);
  for(let i=-1;i<=1;i++)f.box(u,v+.025*i,w,.022,.012,y+.051,teak);
  for(const h of [.086,.117])f.box(u,v+side*.042,w,.011,.022,y+h,'#af7951');
  for(const r of [-.36,.36])f.box(u+w*r,v+side*.049,.014,.012,.077,y+.051,iron);
}

function waterGarden(art:SiteArt,f:Yard){
  // Low coping separates the dark rills from two garden islands. Keep
  // islands out of the water triangulation, including their stone surrounds.
  const islands=[-1.39,1.31].map(x=>f.rectangle(x,.19,.565,.54));
  art.grade(f.rectangle(-.04,.19,5.72,1.19),.073,'#777f76');
  art.grade(f.rectangle(-.04,.19,5.66,1.13),.082,stone);
  art.water(f.rectangle(-.04,.19,5.52,1.00),.097,'#407f81',islands);
  for(const side of [-1,1]){
    for(let i=0;i<11;i++){
      const x=-.04+(i-5)*.514;
      const z=.19+side*.539;
      f.box(x,z,.51,.069,.062,f.grade(x,z)+.056,stone);
    }
    const x=-.04+side*2.798;
    f.box(x,.19,.063,1.014,.062,f.grade(x,.19)+.056,stone);
  }
  for(const u of [-1.39,1.31]){
    planter(art,f,u,.19,.573,.545,true);
  }
  for(const u of [-2.21,-.04,2.14]){
    const y=f.grade(u,.19);
    for(const side of [-1,1]){
      const v=.19+side*.239;
      f.box(u,v,.92,.315,.067,y+.086,'#39474c');
      f.box(u,v,.77,.243,.026,y+.151,'#687473');
      f.box(u,v,.64,.17,.042,y+.175,'#455251');
      for(const x of [-.38,.38])f.box(u+x,v,.025,.099,.008,y+.177,'#ffdc8d','lamp');
    }
    art.glow(...f.at(u,.19),y+.215,.78,1.23);
  }
  for(const u of [-2.48,-1.23,-.02,1.18,2.41]){
    planter(art,f,u,.823,.67,.18);
    slattedSeat(f,u,.969,-1);
  }
  for(const u of [-2.42,-1.27,2.69]){
    planter(art,f,u,-.58,.60,.25,u===-2.42);
    slattedSeat(f,u,-.411,-1);
  }
  for(const u of [3.44,4.93,6.22]){
    planter(art,f,u,-.43,.74,.44,u!==4.93);
    slattedSeat(f,u,-.13,-1);
  }
  for(const u of [-3.88,4.11,5.35,6.49,7.74,8.98]){
    const v=u<0?1.29:u>6?3.68:2.82;
    planter(art,f,u,v,.83,.40,true);
    slattedSeat(f,u,v-.286,1);
  }
  // Bridge the end of the arcade to the open gate and soften the returns.
  for(const [u,v] of [[-3.72,3.14],[5.96,-1.73],[9.23,1.12],[9.23,2.34]]){
    planter(art,f,u,v,.49,.49,true);
  }
  for(const u of [-1.85,-.42,.62,1.96,3.15]){
    planter(art,f,u,1.943,.53,.233);
  }
  for(const x of [-3.67,3.57,5.79]){
    for(let j=0;j<3;j++)f.box(x,.28+j*.071,.65,.061,.014,f.grade(x,.28)+.053,'#aba79b');
  }
}

// Staggered, shared-edge tensile cells. Each scalloped seam and its two
// neighbours use the same world positions, including the Y junction.
function* cloudWalk(art:SiteArt,f:Yard){
  const pitch=.645,r=pitch/Math.sqrt(3);
  const cells=new Set<number>();
  const key=(i:number,j:number)=>i*32+j;
  function run(j:number,a:number,b:number){
    for(let i=a;i<=b;i++)cells.add(key(i,j));
  }
  run(0,-6,13);run(1,-6,-3);run(1,5,13);run(2,8,13);run(3,10,12);
  run(-1,-5,-4);run(-1,5,7);run(-2,5,6);run(-3,5,6);run(-4,5,5);
  const level=f.grade(0,1.65)+.625;
  const center=(i:number,j:number)=>[pitch*(i+Math.abs(j%2)*.5),1.65+j*1.5*r];
  const point=(x:number,z:number,dy:number)=>f.point(x,z,level+dy);
  const dirs=Array.from({length:6},(_,a)=>[Math.sin(a*Math.PI/3)*r,Math.cos(a*Math.PI/3)*r]);
  const positions:number[]=[],colors:number[]=[],indices:number[]=[];
  // Three rings per petal. Share the normals around the high point and
  // along each radial fold, but keep separate normals at the low seams.
  const slices=3,steps=6*slices;
  const tints=['#b5beba','#9ca8a9','#899697'].map(t=>new Color(t));
  const vertex=(p:Point3,tint:Color)=>{
    positions.push(...p);
    colors.push(tint.r,tint.g,tint.b);
  };
  let count=0;
  for(const code of cells){
    const i=Math.round(code/32),j=code-32*i;
    const [u,v]=center(i,j);
    const tip=positions.length/3;
    vertex(point(u,v,.145),tints[0]);
    for(let ring=1;ring<=3;ring++){
      const radius=ring/3;
      for(let k=0;k<6;k++){
        const [x,z]=dirs[k],[b,d]=dirs[(k+1)%6];
        const neighbour=j+Math.sign(Math.round((z+d)/r));
        const n=key(Math.round((u+x+b)/pitch-.5*Math.abs(neighbour%2)),neighbour);
        const edge=!cells.has(n);
        for(let m=0;m<slices;m++){
          const t=m/slices,bow=4*t*(1-t);
          const l=radius*(edge?1+.111*bow:1);
          const h=.015+.13*(1-radius)**2-.041*bow*radius;
          vertex(point(u+(x+(b-x)*t)*l,v+(z+(d-z)*t)*l,h),tints[ring-1]);
          const a=tip+1+(ring-1)*steps+k*slices+m;
          const next=a+1-(k*slices+m===steps-1?steps:0);
          if(ring===1)indices.push(tip,a,next);
          else indices.push(a-steps,a,next,next,next-steps,a-steps);
          if(edge&&ring===3){
            const q=(m+1)/slices,w=4*q*(1-q);
            art.beam(point(u+(x+(b-x)*t)*l,v+(z+(d-z)*t)*l,h),
              point(u+(x+(b-x)*q)*(1+.111*w),v+(z+(d-z)*q)*(1+.111*w),.015-.041*w),.009,slate);
          }
        }
      }
    }
    if((j===0&&i%3===0)||(j===-3&&i===5)||(j===2&&i%3===0)||(j===1&&i===-5)){
      const foot=f.point(u,v,f.grade(u,v)+.052);
      const hub=point(u,v,-.196);
      art.beam(foot,point(u,v,.126),.028,iron);
      for(const [x,z] of dirs)art.beam(hub,point(u+x,v+z,.015),.011,'#899294');
      art.cylinder(...f.at(u,v),.044,.048,hub[1],'#ffe5ae',9,.054,'lamp');
      art.glow(...f.at(u,v),hub[1],1.12,1.45);
    }
    if(++count%8===0)yield;
  }
  const skin=new BufferGeometry();
  skin.setAttribute('position',new Float32BufferAttribute(positions,3));
  skin.setAttribute('color',new Float32BufferAttribute(colors,3));
  skin.setIndex(indices);
  skin.computeVertexNormals();
  art.coloredGeometry(skin,'solid');
}

function awning(art:SiteArt,f:Yard,w:number,y:number,stripe:string){
  const n=2*Math.round(w/.109);
  for(let i=0;i<n;i++){
    const x=w*(i/n-.5),b=x+w/n,tint=i%2?ivory:stripe;
    const panel=[f.point(x,.273,y+.448),f.point(x,.512,y+.371),f.point(b,.512,y+.371),f.point(b,.273,y+.448)];
    art.surface(panel,tint,'canopy');
    art.surface(panel.slice().reverse(),tint,'canopy');
    f.box((x+b)/2,.508,w/n,.013,.041,y+.333,tint,'canopy');
  }
  for(const side of [-1,1])art.beam(f.point(side*w*.46,.28,y+.252),f.point(side*w*.46,.51,y+.367),.012,iron);
}

function bistro(art:SiteArt,f:Yard,x:number,v:number,y:number,leather:string,cloth=false){
  const p=f.at(x,v);
  art.cylinder(...p,.038,.008,y,iron,8);
  art.cylinder(...p,.008,.068,y+.006,iron,7);
  if(cloth)f.box(x,v,.107,.118,.034,y+.057,ivory);
  else art.cylinder(...p,.062,.011,y+.074,'#c69766',12);
  art.cylinder(...p,.009,.019,y+.086,'#faf1c4',6,.012,'lamp');
  for(const side of [-1,1]){
    const u=x+side*.107;
    for(const i of [-1,1])for(const k of [-1,1])f.box(u+i*.025,v+k*.026,.007,.007,.049,y,iron);
    f.box(u,v,.066,.075,.012,y+.047,leather);
    f.box(u+side*.03,v,.009,.073,.046,y+.07,leather);
    for(const i of [-1,1])f.box(u+side*.03,v+.032*i,.009,.008,.065,y+.053,iron);
  }
}

function display(art:SiteArt,f:Yard,x:number,y:number){
  f.box(x,.216,.6,.129,.077,y,teak);
  for(let k=0;k<3;k++){
    f.box(x,.217,.608,.128,.008,y+.077+.044*k,'#d5c7a7');
    for(let i=-3;i<=3;i++)
      f.box(x+i*.081,.218,.064,.08,.026,y+.084+.044*k,['#a35824','#f6ce76','#e8a16e','#804431'][(i+3+k)%4]);
  }
  for(const side of [-1,1])f.box(x+.298*side,.276,.011,.012,.103,y+.073,iron);
  art.glow(...f.at(x,.223),y+.174,.5,.83);
}

function shopFront(art:SiteArt,f:Yard,sign:string,w:number,returnWall=false){
  const thai=sign==='BAAN PHADTHAI',italian=sign==='TOSCANO',cream=sign==='CREAM Centre';
  const coffee=sign==='STARBUCKS',wave=sign==='THIRD WAVE COFFEE',club=sign==='RAASTA';
  const bakery=sign==='Karachi Bakery & Café',sweets=sign==='Haldiram’s';
  const band=italian?'#be873c':sweets?'#cf8d49':cream?'#f0e2ca':thai?'#245a6c':coffee?'#173e36':'#26282a';
  const frame=italian?'#1c5644':cream||thai?'#78482c':iron;
  const y=f.grade(0,0)+.056+(club?.146:0);
  const border=w*.5-.036;
  if(club){
    f.box(0,.29,w,.625,.17,y-.176,stone);
    for(let i=0;i<4;i++)f.box(0,.634+.071*i,w-.18,.071,.133-i*.033,y-.165,'#afaa9a');
  }
  f.box(0,.126,w,.336,.021,y,stone);
  f.box(0,.062,w,.062,.47,y,thai?'#4c898f':club?'#323734':'#724935');
  f.box(0,.104,w*.95,.01,.265,y+.067,club?'#774941':'#ffcb84','window-light');
  f.box(0,.151,w,.322,.052,y+.431,frame);
  for(const side of [-1,1])f.box(side*border,.151,.069,.32,.57,y,'#545354');
  const n=Math.ceil(w/.238);
  for(let i=1;i<n;i++){
    const u=(i/n-.5)*w;
    f.box(u,.276,.014,.022,.434,y,frame);
    if(i%2){
      art.cylinder(...f.at(u,.177),.004,.128,y+.31,iron,6);
      art.cylinder(...f.at(u,.177),.045,.061,y+.283,'#f5bc68',9,.019,'lamp');
    }
  }
  for(const h of [.033,.343])f.box(0,.277,w,.023,.016,y+h,frame);
  const face=walls(art,f.rectangle(0,.143,w,.296))[2];
  face.ledge(.005,.995,y+.447,y+.618,.022,band);
  if(thai){
    // Teal dining room, terracotta banquette and the timber roof trusses.
    f.box(0,.13,w*.916,.05,.129,y+.031,'#af512b');
    for(let j=0;j<6;j++){
      const u=w*(j-2.5)/7;
      f.box(u,.12,.151,.023,.132,y+.20,teak);
      f.box(u,.136,.124,.011,.101,y+.215,j%2?'#edb553':'#94c6b9');
    }
    for(const side of [-1,1]){
      art.beam(f.point(0,.306,y+.43),f.point(border*side,.306,y+.279),.021,teak);
      bistro(art,f,side*.445,.207,y+.023,'#a44524');
    }
    facadeMark(face,sign,.5,y+.532,1.21,.116,.035,ivory,true,null);
  }else if(italian){
    for(const h of [.455,.602])f.box(0,.318,w,.024,.024,y+h,frame);
    facadeMark(face,sign,.5,y+.542,.66,.093,.036,ivory,true,null);
    facadeMark(face,'Wine Bar',.153,y+.541,.32,.065,.036,ivory,true,null);
    facadeMark(face,'Pizzeria',.846,y+.541,.32,.065,.036,ivory,true,null);
    for(const side of [-1,1]){
      if(!returnWall||side===1)bistro(art,f,side*.46,.512,y,'#655645',true);
      for(let i=0;i<3;i++){
        const x=side*(.32+i*.2);
        f.box(x,.666,.009,.01,.116,y,iron);
        art.cylinder(...f.at(x,.666),.022,.033,y+.114,'#ffe8a4',7,.022,'lamp');
      }
      f.box(.52*side,.666,.41,.012,.014,y+.099,iron);
    }
  }else if(cream){
    facadeMark(face,sign,.5,y+.559,.975,.096,.038,'#a37131',false,null);
    facadeMark(face,'VEGETARIAN LEGACY SINCE 1958',.5,y+.482,.928,.042,.037,'#9c6d39',false,null);
    for(let i=0;i<17;i++)f.box(-border+.048+i*.043,.296,.019,.047,.36,y+.024,teak);
    bistro(art,f,.394,.212,y+.024,'#815130');
  }else if(bakery||sweets){
    display(art,f,-w*.192,y+.024);
    if(bakery){
      namedMark(face,'KARACHI EMBLEM',sign,.5,y+.532,w*.786,.135,.037,ivory);
      for(const side of [-1,1])for(let j=0;j<6;j++)
        f.box(side*(border-.029*j),.334,.031,.054,.08+.025*(j%3),y+.431-(j%3)*.025,j%2?'#be6991':'#e8a8c8');
    }else{
      facadeMark(face,sign,.5,y+.53,1.017,.137,.037,'#d02d27',true,null);
      for(let i=-16;i<=16;i++)f.box(i*.058,.298,.027,.052,.064,y+.614,'#724427');
    }
    bistro(art,f,w*.273,.195,y+.024,sweets?'#ae3e2d':teak);
  }else if(club){
    const colors=['#ffd030','#4ab690','#d04437'];
    for(let i=0;i<6;i++)facadeMark(face,sign[i],.705-i*.082,y+.551,.128,.118,.036,colors[i%3],true,null);
    facadeMark(face,'CARIBBEAN LOUNGE & BAR',.50,y+.475,.68,.042,.036,ivory,true,null);
    for(const side of [-1,1])planter(art,f,side*.793,.425,.204,.291,true);
  }else if(coffee){
    facadeMark(face,'STARBUCKS',.19,y+.535,.161,.161,.036,ivory);
    facadeMark(face,'STARBUCKS COFFEE',.58,y+.532,1.352,.114,.036,ivory,true,null);
    display(art,f,-.52,y+.024);
    for(const x of [-.71,-.304,.615])bistro(art,f,x,.485,y,teak);
  }else if(wave){
    namedMark(face,'THIRD WAVE',sign,.50,y+.528,w*.88,.139,.041,ivory);
    for(const side of [-1,1])bistro(art,f,side*.37,.471,y,'#715849');
  }
  if(cream||italian||wave)awning(art,f,w-.024,y,wave?'#5a5050':'#657376');
  if(!club){
    const u=border-.067;
    art.cylinder(...f.at(u,.387),.043,.085,y,iron,8,.065);
    art.ellipsoid(...f.at(u,.387),y+.141,.071,.098,.063,'#477637',f.angle);
  }
  art.glow(...f.at(0,.348),y+.338,1.19,1.7);
}

// Ground-floor dining room on Octave. Keep the street side open between
// the mullions so the pendant shades, tables and seating have real depth.
function burmaBurma(art:SiteArt,f:Yard,y:number){
  const ink='#212733',wine='#782b29',brass='#d4934c',light='#ffdc99',teak='#72432a';
  const width=2.68;
  const face=walls(art,f.rectangle(0,.196,width,.38))[2];
  f.box(0,.215,width,.43,.047,y-.027,'#988477');
  f.box(0,.049,width,.058,.59,y,ink);
  f.box(0,.207,width,.39,.052,y+.568,ink);
  for(const u of [-1.32,-.035,1.322])f.box(u,.211,.044,.39,.57,y,'#464450');
  for(const [u,w] of [[-.685,1.20],[.447,.887]]){
    f.box(u,.081,w,.018,.45,y+.045,'#82573e');
    f.box(u,.092,w*.97,.018,.266,y+.123,'#cd9963','window-light');
    // Tea tins on the back bar, visible between the pendant shades.
    const counter=u-w*.31;
    for(const level of [.168,.25]){
      f.box(counter,.115,.276,.041,.01,y+level,teak);
      for(let i=-2;i<=2;i++){
        const tin=counter+i*.049;
        f.box(tin,.114,.035,.028,.053,y+level+.005,[wine,'#486c63',teak][(i+3)%3]);
        f.box(tin,.114,.036,.03,.007,y+level+.058,brass);
      }
    }
    f.box(u,.378,w,.013,.015,y+.024,ink);
    // Fine brass rails and a frosted transom pick out the glazing.
    f.box(u,.378,w,.012,.009,y+.34,brass);
    f.box(u,.376,w,.009,.045,y+.365,'#4a5151','glass');
    for(const side of [-1,1]){
      f.box(u+side*w*.5,.378,.031,.063,.56,y,wine);
      f.box(u+side*w*.244,.379,.009,.012,.48,y,ink);
    }
    for(const shift of [-.25,.25]){
      const x=u+shift*w;
      const post=(r:number,h:number,base:number,c:string,top=r)=>
        art.cylinder(...f.at(x,.225),r,h,y+base,c,10,top);
      post(.036,.009,.024,ink);
      post(.009,.075,.031,ink);
      post(.068,.012,.103,'#bb8055');
      post(.004,.14,.308,ink);
      post(.053,.068,.274,brass,.014);
      art.cylinder(...f.at(x,.225),.047,.009,y+.271,light,10,.045,'lamp');
      for(const side of [-1,1]){
        const s=x+side*.114;
        for(const dx of [-.029,.029])for(const dz of [-.032,.032])
          f.box(s+dx,.225+dz,.007,.007,.046,y+.022,teak);
        f.box(s,.225,.077,.086,.016,y+.064,'#b17245');
        for(const z of [.19,.225,.26])f.box(s+side*.034,z,.008,.009,.068,y+.076,teak);
        f.box(s+side*.034,.225,.011,.082,.016,y+.136,teak);
      }
    }
    f.box(u,.365,w,.05,.028,y+.403,wine);
    for(let i=0;i<7;i++)f.box(u+w*(i-3)*.141,.396,.019,.008,.01,y+.411,light,'lamp');
  }
  // Paired brass screens around the recessed tea-room door.
  for(const u of [.961,1.252]){
    f.box(u,.354,.103,.078,.406,y+.02,teak);
    for(let j=-2;j<=2;j++)f.box(u+j*.02,.397,.006,.01,.396,y+.022,brass);
    for(const side of [-1,1])f.box(u+side*.053,.398,.007,.01,.412,y+.016,light,'lamp');
    for(const h of [.214,.296])art.ellipsoid(...f.at(u,.407),y+h,.029,.029,.014,'#508082',f.angle);
  }
  f.box(1.106,.251,.18,.02,.376,y+.022,'#463535','glass');
  f.box(1.151,.27,.009,.016,.101,y+.142,brass);
  face.ledge(.003,.997,y+.433,y+.593,.013,ink);
  facadeMark(face,'బర్మా బర్మా',.876,y+.501,.482,.094,.022,light,true,null);
  facadeMark(face,'BURMA BURMA',.354,y+.529,.692,.085,.022,light,true,null);
  facadeMark(face,'RESTAURANT · TEA ROOM',.354,y+.459,.512,.041,.022,light,true,null);
  art.grade(f.rectangle(0,.84,width+.14,.92),.063,'#b8ac9c');
  for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    if(i<8&&i>0&&j>=2)continue;
    art.grade(f.rectangle((i-4.5)*.281,.49+j*.226,.276,.221),.068,(i+j)%3?'#cec2b2':'#d5c8b5');
  }
  const shrub=(u:number,v:number,size:number,topiary=false)=>{
    const [x,z]=f.at(u,v),h=f.grade(u,v)+.077;
    art.cylinder(x,z,size*.42,.075,h,topiary?'#354970':ink,9,size*.54);
    if(topiary){
      art.beam(f.point(u,v,h+.052),f.point(u-.031,v,h+.307),.019,teak);
      art.ellipsoid(x,z,h+.154,.159,.054,.094,'#416740',f.angle);
    }
    art.ellipsoid(x-(topiary?.031:0),z,h+(topiary?.307:.112),size,.084,size*.74,'#547744',f.angle);
  };
  for(const u of [-1.22,-.53,-.084,.031,.877,1.31])shrub(u,.483,.073);
  const lawn=f.rectangle(-.213,.995,1.98,.523);
  for(const side of [-1,1]){
    f.box(-.213,.995+.28*side,2.045,.035,.042,f.grade(-.213,.995)+.055,'#867960');
    f.box(-.213+side*1.007,.995,.035,.527,.042,f.grade(-.213,.995)+.055,'#867960');
  }
  art.grade(lawn,.076,'#597e41');
  for(const u of [-1.18,-.341,.742])f.box(u,.99,.048,.435,.055,f.grade(u,.99)+.075,'#40533a');
  f.box(-.214,.759,1.966,.05,.054,f.grade(-.214,.759)+.075,'#40533a');
  for(let j=0;j<15;j++){
    art.ellipsoid(...f.at(-1.12+j*.128,.782),y+.084,.079,.037,.05,j%2?'#455936':'#604845',f.angle);
  }
  for(const u of [-1.16,.749]){
    for(let j=0;j<4;j++){
      const v=.844+j*.102;
      art.ellipsoid(...f.at(u,v),y+.095,.053,.046,.068,j%2?'#537136':'#415937',f.angle);
      art.cylinder(...f.at(u,v),.015,.012,y+.136,j%2?'#e98b66':'#e4c777',6);
    }
  }
  shrub(.22,1,.116,true);
  for(const u of [-.68,.481])art.glow(...f.at(u,.355),y+.38,.92,1.6);
}

export function* octaveWaterCourt(art:SiteArt){
  const f=yard(art,...courtPoint(0,0),courtTurn);
  yield* pavingCourt(art,f);
  waterGarden(art,f);
  yield;
  for(const shop of gardenDining){
    const firstSign=art.signs?.length??0;
    const local=yard(art,...shop.center,-shop.angle);
    if(shop.id==='burma-burma-knowledge-city')burmaBurma(art,local,local.grade(0,0)+.068);
    else shopFront(art,local,shop.sign,shop.width);
    if(art.signs)for(let i=firstSign;i<art.signs.length;i++)art.signs[i].tenantId=shop.id;
    if(shop.id==='toscano-knowledge-city'){
      shopFront(art,yard(art,...f.at(8.24,-.062),courtTurn),shop.sign,1.81,true);
      const y=f.grade(7.31,-.06)+.056;
      f.box(7.15,.091,.371,.363,.452,y,'#534e48');
      f.box(7.15,.091,.392,.39,.155,y+.452,'#bc873f');
      for(const h of [.45,.602])f.box(7.15,.091,.41,.41,.023,y+h,'#1c5644');
    }
    yield;
  }
  yield* cloudWalk(art,f);
  // Keep walking tracks in the open aisles, away from water, seats and columns.
  const walk=(a:number,b:number,x:number,z:number,n:number)=>{
    art.passengerWalk(f.point(a,b,f.grade(a,b)+.058),f.point(x,z,f.grade(x,z)+.058),n,'metro');
  };
  walk(-3.26,1.256,7.08,1.256,9);
  walk(5.69,2.365,-3.66,2.365,7);
  walk(2.01,-1.395,6.41,-1.395,4);
  walk(-3.28,-1.3,-3.28,1.21,3);
  walk(2.988,-1.37,2.988,1.194,3);
  walk(4.306,-1.314,4.306,1.19,2);
  walk(-2.04,2.60,3.826,2.60,5);
}
