import { type Ring, type SiteArt } from './site-model-kit';
import { cross, doorOn, gable, wideSteps, yard, type Yard } from './heritage-district-kit';
import { walls, namedMark, word, poleLight } from './hitec-facade';
import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { visitors } from './southeast-art';
import { parkedCar } from './saidabad-art';
import { createPedestrians } from './site-pedestrians';
import type { CitySite } from './city-site-places';
import type { SiteCoverage } from './site-detail-fade';
import layouts from './neighbourhood-layouts.json';

type Plot=keyof typeof layouts;
const ivory='#f6f0df',red='#b44337',glass='#3c6170',slate='#384851',gold='#e4b458';
const leaves=['#3f7041','#6d9049','#518053','#577844','#698c57'];

// The survey uses local map units and clockwise turns. Service loops, the
// flyover and the cross streets stay in the base road layer at every zoom.
function* grounds(art:SiteArt,k:Plot){
  const s=layouts[k],q=yard(art,s.origin[0],s.origin[1]);
  const local=(p:number[][]):Ring=>p.map(([x,z])=>q.at(x,z));
  const paved=k==='cin'||k==='lak'||k==='post'||k==='hab';
  for(const [i,p] of s.pads.entries()){
    art.grade(local(p),.033,k==='arena'?'#8d9389':paved&&!(k==='hab'&&i===1)?'#c8bcab':'#84a064');
  }
  for(const edge of s.wall){
    compoundWall(art,local(edge),k==='arena'?.117:.222,k==='post'?'#ba6d58':'#b8af97');
    yield;
  }
  const people:Ring=[];
  for(const p of s.paths){
    const path=local(p);
    const width=k==='post'?.352:.443;
    art.path(path,width+.071,.059,'#d8c7a3');
    art.path(path,width,.071,'#b7a996');
    if(k==='post')continue;
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[a,b]=path[j];
      if(Math.hypot(a-x,b-z)>1.4){
        people.push([(x+a)/2,(z+b)/2],[x*.59+a*.41,z*.59+b*.41]);
        if(j>1)poleLight(art,x,z,.64);
      }
    }
  }
  // Cap both ends of each opening, including where an existing driveway
  // crosses a boundary.
  for(const edge of s.wall){
    const [a,b]=edge[edge.length-1],[x,z]=q.at(a,b);
    art.box(x,z,.142,.142,.332,art.floor(x,z),'#d8cfb6');
  }
  if(people.length)visitors(art,people);
  for(const [i,[x,z]] of s.trees.entries()){
    const size=(k==='nr'?1.52:k==='rtc'?1.22:k==='cal'?1.03:.79)*(.76+.49*((i*23)%37)/37);
    const p=q.at(x,z);
    if(i%8===0)gardenTree(art,...p,size,i,i%24?'shade':'flower');
    else art.tree(...p,size,leaves[i%5],k==='cal'&&i%3===1);
    if(i%29===0)yield;
  }
  return q;
}

function footprint(art:SiteArt,base:Yard,[u,v,w,d,turn,levels]:number[],height:number,paint:string,roof='#b5b2a6'){
  const q=yard(art,...base.at(u,v),turn),ring=q.rectangle(0,0,w,d);
  const grades=ring.map(([x,z])=>art.floor(x,z)),low=Math.min(...grades)-.052;
  const y=Math.max(...grades)+.092,top=y+height;
  art.prism(ring,low,y-low,'#887d71');
  art.prism(ring,y,height,paint,roof);
  return {q,w,d,y,top,levels,faces:walls(art,ring)};
}

function sign(art:SiteArt,q:Yard,x:number,z:number,y:number,w:number,h:number,name:string,color:string){
  q.box(x,z,w,.061,h,y,color);
  const front=walls(art,q.rectangle(x,z,w,.061))[2];
  if(name==='INDIA POST 500015'){
    namedMark(front,'POST EMBLEM',name,.5,y+h/2,w*.93,h*.85,.012,ivory,2.25);
    return;
  }
  word(front,name,.5,y+h/2,Math.min(w/(name.length*4.5),h/7),ivory,false,.009,'lamp');
}

function parking(art:SiteArt,q:Yard,u:number,v:number,angle:number,count:number){
  const lot=yard(art,...q.at(u,v),angle);
  art.grade(lot.rectangle(0,0,.29*count+.09,.58),.054,'#96958c');
  for(let i=0;i<=count;i++){
    const a=(i-count/2)*.29;
    art.grade(lot.rectangle(a,0,.012,.472),.066,ivory);
    if(i>=count||i%6===4)continue;
    const p=lot.at(a+.145,0),turn=angle+(i%3?1.57:-1.57);
    if(i%4===1)art.parkVehicle('showroom-baleno',...p,turn,.397,.064);
    else parkedCar(art,...p,turn,[ivory,'#768892','#b38f68','#784742',slate,'#b4b4ac'][i%6]);
  }
}

function* calvary(art:SiteArt){
  const base=yield* grounds(art,'cal'),[main,...wings]=layouts.cal.blocks;
  const {q,w,d,y,top,faces}=footprint(art,base,main,1.97,ivory,'#c2b5a6'),f=d/2;
  gable(art,q,0,0,w+.09,d+.07,top,.42,'#d5cbc1','#c0b5aa',.22);
  for(const face of faces){
    const n=Math.round(face.length/.67);
    for(let j=0;j<n;j++){
      if(face===faces[2]&&Math.abs((j+.5)/n-.5)<.25)continue;
      for(let r=0;r<3;r++){
        const t=y+.12+r*.564;
        face.panel((j+.13)/n,(j+.86)/n,t,t+.41,glass,'glass');
        face.panel((j+.48)/n,(j+.52)/n,t,t+.41,ivory,'solid',.026);
        if((j+r)%4===0)face.panel((j+.16)/n,(j+.47)/n,t+.04,t+.32,'#ffd59a','window-light',.02);
      }
    }
    face.ledge(0,1,top-.12,top+.035,.043,red);
    yield;
  }
  // Twin crosses and round lights frame the tall blue arch over the stair.
  q.box(0,f+.036,4.97,.155,2.45,y,red);
  const front=walls(art,q.rectangle(0,f+.036,4.97,.155))[2];
  doorOn(art,front,.5,y+.24,2.82,2.18,ivory,'#34688b','round');
  for(let i=-3;i<=3;i++)q.box(i*.25,f+.199,.024,.02,1.52,y+.25,ivory);
  for(const side of [-1,1]){
    const x=side*2.16;
    q.box(x,f+.11,.84,.31,2.68,y,ivory);
    q.box(x,f+.28,.67,.06,2.44,y+.12,red);
    for(const h of [.68,1.43,2.18]){
      art.ellipsoid(...q.at(x,f+.314),y+h,.271,.271,.035,ivory,q.angle);
      art.ellipsoid(...q.at(x,f+.333),y+h,.209,.209,.04,'#436681',q.angle);
    }
    cross(art,q,x,f+.11,y+2.67,.79,ivory);
    wideSteps(art,q,side*.81,f+.73,1.51,.32,.53,y-.09,'#ddd3c3',7);
    art.glow(...q.at(x,f+.47),y+1.2,1.92,2.17);
  }
  sign(art,q,0,f+.247,y+2.02,2.83,.297,'CALVARY TEMPLE',red);
  yield;
  for(const block of wings){
    const wing=footprint(art,base,block,.44,'#e4d2af');
    gable(art,wing.q,0,0,wing.w+.03,wing.d+.05,wing.top,.14,'#839b9e','#58757d');
    for(const face of wing.faces){
      face.panel(.03,.97,wing.y+.094,wing.y+.367,glass,'glass');
      for(let i=1;i<10;i++)face.ledge(i/10-.007,i/10+.007,wing.y,wing.top,.038,ivory);
    }
    yield;
  }
  parking(art,base,1.28,2.51,0,12);
  visitors(art,Array.from({length:38},(_,i)=>q.at((i%13-6)*.34+Math.sin(i)*.092,f+.88+Math.floor(i/13)*.141)));
}

function bikes(art:SiteArt,q:Yard,x:number,z:number,n:number,turn:number){
  const row=yard(art,...q.at(x,z),turn);
  for(let j=0;j<n;j++){
    if(j%5===3)continue;
    const p=row.at((j-(n-1)/2)*.135,0);
    art.parkVehicle('scooter',...p,turn+1.54+.051*Math.sin(j*5),.182,.043);
  }
}

function* cinemas(art:SiteArt,k:'cin'|'lak'){
  const base=yield* grounds(art,k);
  for(const [i,block] of layouts[k].blocks.entries()){
    const tiny=block[5]===3,accent=k==='lak'?'#9e483c':i?'#235572':'#9b3133';
    const {q,w,d,y,top,faces}=footprint(art,base,block,tiny?.339:1.31,tiny?'#c69e73':'#e0d2b9',slate);
    const f=d/2;
    if(tiny){
      q.box(0,0,w+.043,d+.07,.043,top,accent);
      faces[2].panel(.065,.935,y+.098,top-.063,glass,'glass');
      continue;
    }
    const truss=yard(art,...q.at(0,0),q.turn+Math.PI/2);
    gable(art,truss,0,0,d+.024,w+.046,top,.171,k==='lak'?'#a06146':'#696a69',k==='lak'?'#864c3e':'#4f5759');
    for(const side of [1,3]){
      const face=faces[side];
      for(let j=0;j<8;j++){
        face.ledge(j/8,j/8+.018,y,top,.037,accent);
        face.panel((j+.25)/8,(j+.85)/8,top-.28,top-.135,slate);
      }
      face.panel(.41,.54,y,y+.31,slate);
    }
    q.box(0,f,w+.067,.143,1.6,y,accent);
    for(let j=0;j<6;j++){
      const x=(j-2.5)*w*.153;
      q.box(x,f+.086,w*.132,.042,.341,y,glass,'glass');
      q.box(x,f+.11,w*.122,.01,.079,y+.247,'#ffe0ae','window-light');
    }
    q.box(0,f+.186,w+.09,.326,.057,y+.352,ivory);
    sign(art,q,0,f+.123,y+1.305,w+.092,.275,k==='lak'?'LAXMI KALA MANDIR':i?'MALLIKARJUNA':'BHRAMARAMBA',accent);
    // Screen-printed hoardings with a skyline, silhouettes and title strips.
    for(const side of [-1,1]){
      const x=side*w*.244;
      q.box(x,f+.111,w*.47,.046,.851,y+.439,ivory);
      q.box(x,f+.143,w*.447,.023,.794,y+.467,side<0?'#4a5262':'#99493b');
      art.ellipsoid(...q.at(x-.14,f+.159),y+.987,.201,.201,.012,side<0?'#db935f':gold,q.angle);
      for(let j=0;j<8;j++)q.box(x+(j-3.5)*w*.054,f+.173,w*.054,.016,.19+.24*Math.abs(Math.sin(j*4+i)),y+.47,'#3f3541');
      q.box(x+.03,f+.194,.137,.019,.32,y+.696,slate);
      art.ellipsoid(...q.at(x+.03,f+.201),y+1.073,.082,.087,.015,slate,q.angle);
      for(let j=0;j<2;j++)q.box(x,f+.214,.63-j*.16,.019,.052-j*.026,y+.61-j*.091,gold);
      art.glow(...q.at(x,f+.31),y+.35,.88,1.8);
    }
    visitors(art,Array.from({length:8},(_,j)=>q.at((j-3.5)*.212,f+.255+.08*(j%2))));
    yield;
  }
  if(k==='cin'){
    for(const z of [-1.26,-.84,.85,1.26])bikes(art,base,3.51,z,9,.065);
    parking(art,base,3.49,1.997,.065,4);
    for(const z of [-1.59,1.43])poleLight(art,...base.at(4.25,z),.79);
  }else{
    bikes(art,base,-.2,-3.26,9,.375);
    art.parkVehicle('showroom-baleno',...base.at(-.32,-3.71),.375,.392,.043);
    parkedCar(art,...base.at(.23,-3.49),.375,ivory);
    poleLight(art,...base.at(1.89,-2.58),.67);
  }
}

function* post(art:SiteArt){
  const base=yield* grounds(art,'post');
  for(const [i,b] of layouts.post.blocks.entries()){
    const {q,w,d,y,top,faces}=footprint(art,base,b,i===0?.608:.408,ivory);
    gable(art,q,0,0,w+.077,d+.057,top,.195,'#ba7055','#914c3a',.134);
    for(const f of faces){
      f.ledge(0,1,y,y+.091,.025,red);
      const n=Math.max(2,Math.round(f.length/.47));
      for(let j=0;j<n;j++)f.panel((j+.2)/n,(j+.8)/n,y+.129,y+.338,glass,'glass');
      f.ledge(0,1,top-.066,top,.044,red);
    }
    if(i)continue;
    sign(art,q,0,d/2+.062,y+.365,w,.177,'INDIA POST 500015',red);
    q.box(0,d/2+.035,.44,.08,.35,y,slate);
    q.box(0,d/2+.22,.75,.49,.044,y+.342,red);
    for(const a of [-.32,.32])q.box(a,d/2+.386,.048,.049,.35,y,ivory);
    wideSteps(art,q,0,d/2+.54,.644,.13,.27,y-.113,ivory,4);
    art.glow(...q.at(0,d/2+.3),y+.34,1.19,1.55);
    yield;
  }
  const [x,z]=base.at(-1.27,-.29),y=art.floor(x,z)+.045;
  art.cylinder(x,z,.076,.187,y,red);
  art.cylinder(x,z,.079,.033,y+.187,slate);
  art.cylinder(x,z,.095,.048,y+.22,red,12,.059);
  // Red Tata mail carrier with a closed, ribbed parcel box and gold stripe.
  const van=yard(art,...base.at(-.665,-1.06),1.499),g=van.grade(0,0)+.044;
  art.parkVehicle('truck',...van.at(0,0),van.turn+Math.PI/2,.647,.044);
  van.box(0,.128,.221,.382,.208,g+.099,'#bd2727');
  van.box(0,.128,.226,.391,.018,g+.302,'#cf453b');
  for(const s of [-1,1]){
    van.box(s*.113,.128,.009,.377,.014,g+.146,gold);
    for(let i=0;i<7;i++)van.box(s*.113,i*.052-.026,.009,.008,.131,g+.167,'#d13e38');
    for(let j=0;j<3;j++)art.beam(van.point(s*.122,.052,g+.194+j*.016),van.point(s*.122,.211,g+.209+j*.022),.009,gold);
  }
  bikes(art,base,-.618,-1.95,3,0);
  poleLight(art,...base.at(-.866,.948),.64);
  poleLight(art,...base.at(2.782,1.058),.64);
}

export function neighbourhoodActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.key!=='local:post')return;
  const [x,z]=layouts.post.origin;
  const route=(points:Ring):Ring=>points.map(([u,v])=>[u+x,v+z]);
  // The paving extends to the street. Walkers turn inside the gate, clear
  // of the jambs, and use the two sides of the walk around the sorting hall.
  const [,[,corner,back]]=layouts.post.paths;
  const [a,b]=corner,[c,d]=back;
  const front=route([[-.938,.026],[-.443,-.014],[-.386,.054],[-.436,.133],[-.933,.177],[-.991,.105]]);
  const side=route([[-.68,.409],[a-.073,b+.081],[c+.073,d+.066],[2.564,.168],[2.492,.112],
    [2.415,.168],[c-.074,d-.067],[a+.069,b-.081],[-.525,.409],[-.601,.337]]);
  return {...createPedestrians(art,site.center,coverage,[
    {path:front,count:2,speed:.119,offset:.073,closed:true},
    {path:side,count:4,speed:.136,offset:.073,closed:true},
  ]),maxSpan:42};
}

function* street(art:SiteArt){
  const base=yield* grounds(art,'hab');
  const signs=['CAFE','BOOKS','JIO','OPTICS','MOBILE','GARMENTS','BAKERY','FASHION','PHARMACY','SHOES','CHAI'];
  const paints=['#a24b35','#497771','#2752a3','#925137','#595066','#a63f46','#c68633','#565982','#2b7557','#72493e','#bc633c'];
  for(const [i,b] of layouts.hab.blocks.entries()){
    const {q,w,d,y,top,levels,faces}=footprint(art,base,b,.387*b[5],['#e1d1bb','#f4e1c7','#c3c7c3'][i%3]);
    const f=d/2;
    for(const [side,face] of faces.entries()){
      const bays=Math.max(2,Math.round(face.length/.39));
      for(let j=side===2?1:0;j<levels;j++){
        const h=y+j*.387;
        for(let a=0;a<bays;a++){
          face.panel((a+.102)/bays,(a+.898)/bays,h+.07,h+.313,glass,'glass');
          if((j+a+i)%3===1)face.panel((a+.123)/bays,(a+.5)/bays,h+.125,h+.304,'#f9d498','window-light',.02);
        }
        face.ledge(0,1,h+.323,h+.364,side===2?.071:.027,ivory);
      }
      face.ledge(0,1,top,top+.065,.03,paints[i]);
    }
    q.box(0,f+.021,w,.067,.316,y,glass,'glass');
    for(let j=-2;j<=2;j++)q.box(j*w*.236,f+.06,.023,.034,.307,y,ivory);
    sign(art,q,0,f+.115,y+.253,w,.171,signs[i],paints[i]);
    for(let a=0;a<8;a++)q.box((a-3.5)*w/8,f+.094,w/8,.202,.034,y+.218,a%2&&i%3===1?ivory:paints[i]);
    art.cylinder(...q.at(.188,-.183),.105,.16,top,slate,8);
    q.box(-.173,-.14,.26,.292,.17,top,'#ded4bf');
    art.glow(...q.at(0,f+.21),y+.32,.67,1.31);
    visitors(art,[q.at(-.131,f+.231),q.at(.039,f+.223)]);
    if(i===2||i===7||i===9)bikes(art,q,.28,f+.303,3,0);
    yield;
  }
}

function* campus(art:SiteArt,k:'rtc'|'nr'){
  const base=yield* grounds(art,k),hospital=k==='rtc';
  const band=hospital?'#437397':'#426172';
  for(const [i,b] of layouts[k].blocks.entries()){
    const main=i===(hospital?1:0),floor=.366;
    const {q,w,d,y,top,levels,faces}=footprint(art,base,b,floor*b[5],hospital?'#f2cdbb':i%4?'#efe6d4':'#d7ceb9');
    for(const [side,f] of faces.entries()){
      const n=Math.max(2,Math.round(f.length/.478));
      for(let j=0;j<levels;j++){
        const t=y+floor*j;
        for(let a=0;a<n;a++){
          if(main&&side===2&&Math.abs((a+.5)/n-.5)<.164)continue;
          const l=(a+.153)/n,r=(a+.841)/n;
          f.panel(l,r,t+.08,t+.286,glass,'glass');
          f.panel((l+r)/2-.014/n,(l+r)/2+.014/n,t+.08,t+.286,ivory,'solid',.023);
          if((i+side+a+j)%4===0)f.panel(l,(l+r)/2,t+.106,t+.269,'#ffeab2','window-light',.02);
          if(hospital&&(i+a+j)%4===2)f.ledge(l,r,t+.011,t+.076,.061,'#c4c1b6');
        }
        f.ledge(0,1,t+.296,t+.335,.052,ivory);
      }
      f.ledge(0,1,top-.013,top+.053,.034,ivory);
      f.panel(0,1,top-.019,top+.013,band,'solid',.039);
    }
    if(!hospital&&i>=15&&i<=19)gable(art,q,0,0,w+.063,d+.06,top+.056,.193,'#aa6144','#86533f',.17);
    else{
      q.box(-w*.21,-.06,.331,.342,.16,top,'#d6cfbe');
      for(let j=0;j<Math.min(4,Math.floor(w));j++){
        q.box(.24*w,j*.141-.104,.196,.109,.081,top,'#89908f');
      }
    }
    if(main){
      const z=d/2;
      q.box(0,z+.041,1.19,.112,top-y+.067,y,band);
      for(let j=-2;j<=2;j++)q.box(j*.211,z+.108,.184,.028,top-y-.042,y,'#567889','glass');
      q.box(0,z+.276,1.46,.548,.076,y+.347,ivory);
      for(const s of [-1,1])q.box(s*.64,z+.475,.062,.072,.366,y,band);
      sign(art,q,0,z+.526,y+.382,1.46,.154,hospital?'OUT PATIENT BLOCK':'NRSC',band);
      sign(art,q,0,z+.134,top-.06,hospital?2.55:3.77,.223,hospital?'TGSRTC HOSPITAL':'NATIONAL REMOTE SENSING CENTRE',band);
      if(hospital){
        q.box(0,z+.074,.078,.044,.319,top+.167,red);
        q.box(0,z+.074,.309,.048,.079,top+.286,red);
      }
      art.glow(...q.at(0,z+.41),y+.323,1.38,1.94);
    }
    yield;
  }
  const gate=yard(art,...(hospital?base.at(-9.08,-1.74):base.at(-20.11,-4.06)),hospital?1.466:1.781);
  const y=gate.grade(0,0),width=hospital?1.23:.97;
  for(const s of [-1,1]){
    const x=s*(width/2-.052),ground=gate.grade(x,0);
    gate.box(x,0,.108,.155,y+.656-ground,ground,ivory);
    gate.box(x,0,.132,.179,.115,y+.588,band);
  }
  gate.box(0,0,width,.125,.122,y+.611,band);
  sign(art,gate,0,.051,y+.586,width,.151,hospital?'RTC HOSPITAL':'NRSC',band);

  if(!hospital){
    // The roadside name board sits alongside the entrance in a stone frame.
    const board=yard(art,...base.at(-19.71,-4.79),1.781);
    const h=board.grade(0,0);
    board.box(0,0,.567,.106,.354,h,'#d8c3a1');
    sign(art,board,0,.054,h+.112,.504,.201,'ISRO','#e7e2d8');
    poleLight(art,...board.at(-.25,-.17),.828);
  }
  if(hospital){
    parking(art,base,-4.65,-2.38,-.757,6);
    parking(art,base,-2.09,-4.87,-.757,6);
    const van=yard(art,...base.at(-5.12,-1.31),-.77),h=van.grade(0,0)+.097;
    parkedCar(art,...van.at(0,0),van.turn,ivory);
    van.box(-.038,0,.261,.178,.163,h,ivory);
    van.box(-.038,0,.266,.185,.029,h+.063,red);
    van.box(.065,0,.043,.122,.031,h+.162,'#547dbe','lamp');
  }else{
    parking(art,base,-5.49,-2.49,.211,8);
    parking(art,base,-17.43,-5.63,.174,8);
    const lawn=yard(art,...base.at(11.86,-.79),-.081);
    art.grade(lawn.rectangle(0,0,3.21,4.32),.048,'#779557');
    for(const s of [-1,1])for(let i=0;i<9;i++)shrub(art,...lawn.at(s*1.349,i*.438-1.77),.173,i,i%3===0);
    // A small earth-observation display on the garden plinth.
    const h=lawn.grade(0,0)+.061;
    art.cylinder(...lawn.at(0,0),.54,.119,h,ivory,18);
    art.cylinder(...lawn.at(0,0),.053,.43,h+.115,slate,8);
    lawn.box(0,0,.39,.37,.44,h+.529,gold);
    for(const s of [-1,1]){
      lawn.box(s*.526,0,.679,.425,.037,h+.739,ivory);
      for(let j=0;j<4;j++)lawn.box(s*(.28+j*.163),0,.148,.391,.013,h+.777,'#305576','glass');
    }
    art.glow(...lawn.at(0,0),h+.62,1.52,2.12);
  }
}

function* arena(art:SiteArt){
  const base=yield* grounds(art,'arena');
  for(const [i,[x,z,w,d,a]] of layouts.arena.blocks.entries()){
    const q=yard(art,...base.at(x,z),a);
    const stripe=(u:number,v:number,b:number,l:number,color=ivory)=>art.grade(q.rectangle(u,v,b,l),.093,color);
    if(i===2){
      for(let j=0;j<8;j++)for(let l=0;l<3;l++)stripe((j-3.5)*.146,(l-1)*.147,.143,.143,(l+j)%2?gold:'#455866');
      continue;
    }
    art.grade(q.rectangle(0,0,w,d),.065,i?'#538d76':'#477ea0');
    for(const s of [-1,1]){
      stripe(s*(w/2-.069),0,.016,d-.14);
      stripe(0,s*(d/2-.069),w-.123,.016);
      if(!i){
        art.grade(q.rectangle(0,s*.745,.516,.474),.076,'#c66b4c');
        stripe(0,s*.515,.527,.019);
        for(const u of [-.253,.253])stripe(u,s*.739,.018,.452);
        const v=s*.997,h=q.grade(0,v)+.066;
        q.box(0,v,.035,.041,.317,h,slate);
        q.box(0,v,.222,.021,.147,h+.266,ivory);
        q.box(0,s*.923,.096,.104,.021,h+.295,red);
      }else{
        stripe(.317,0,.019,d-.131);
        for(const u of [-.416,.418])stripe(u,s*.62,.336,.019);
      }
      for(let j=0;j<=6;j++){
        const u=s*w/2,v=d*(j/6-.5),h=q.grade(u,v);
        q.box(u,v,.025,.025,.427,h+.051,slate);
        if(j%3===0)q.box(u,v,.041,.124,.025,h+.471,ivory,'lamp');
        if(j)for(let l=1;l<=5;l++)art.beam(q.point(u,v,h+.049+l*.082),q.point(u,v-d/6,q.grade(u,v-d/6)+.049+l*.082),.009,slate);
      }
    }
    stripe(0,0,w-.128,.021);
    if(!i)art.path(Array.from({length:25},(_,j)=>q.at(.211*Math.cos(j*Math.PI/12),.211*Math.sin(j*Math.PI/12))),.019,.097,ivory);
    visitors(art,[q.at(.27,.39),q.at(-.23,.225),q.at(.09,-.307),q.at(-.4,-.524)]);
    art.glow(...q.at(0,0),q.grade(0,0)+.44,1.53,1.9);
    yield;
  }
}

export const neighbourhoodBuilders={
  'local:cal':calvary,
  'local:cin':(art:SiteArt)=>cinemas(art,'cin'),
  'local:lak':(art:SiteArt)=>cinemas(art,'lak'),
  'local:post':post,
  'local:rtc':(art:SiteArt)=>campus(art,'rtc'),
  'local:nr':(art:SiteArt)=>campus(art,'nr'),
  'local:hab':street,
  'local:arena':arena,
};
