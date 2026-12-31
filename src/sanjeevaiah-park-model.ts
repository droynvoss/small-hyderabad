import { addDistrictTree } from './district-tree-art';
import { gardenIron, ironBoundary } from './landmark-boundary-kit';
import { buildFrontage } from './landmark-boundaries';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './sanjeevaiah-walks.json';

const survey=data as unknown as Record<keyof typeof data,Ring|Ring[]>;
const stone='#b7ad93', pine='#53765a', hedge='#678254';
const paths=survey.walks as Ring[];
const parkWidth=.47;

function pathGap(x:number,z:number,walks:Ring[],clearance:number) {
  for(const path of walks)for(let i=1;i<path.length;i++){
    const [a,c]=path[i-1],[b,d]=path[i];
    if(Math.max(a,b)+clearance<x||Math.min(a,b)-clearance>x||
      Math.max(c,d)+clearance<z||Math.min(c,d)-clearance>z)continue;
    const dx=b-a,dz=d-c,square=dx*dx+dz*dz;
    const t=square?Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/square)):0;
    if((x-a-t*dx)**2+(z-c-t*dz)**2<=clearance*clearance)return false;
  }
  return true;
}

function* pacedPlants(art:SiteArt,outline:Ring,count:number,seed:number,palms=false,bamboo=false) {
  const bounds=outline.reduce(([l,t,r,b],[x,z])=>[Math.min(l,x),Math.min(t,z),Math.max(r,x),Math.max(b,z)],
    [Infinity,Infinity,-Infinity,-Infinity]);
  const [l,t,r,b]=bounds,random=seededRandom(seed);
  const trees:MapPoint[]=[];
  for(let i=0;i<count*8&&trees.length<count;i++){
    const x=l+(r-l)*random(),z=t+(b-t)*random();
    if((x>123&&x<128&&z>-316.6&&z<-313.7)||!pointInPolygon(x,z,outline)||!pathGap(x,z,paths,1.05)||
      trees.some(([u,v])=>Math.hypot(x-u,z-v)<1.42))continue;
    trees.push([x,z]);
    const h=1.02+random()*.98;
    addDistrictTree(art,x,z,h,palms?2:i%5===0?1:0,i+seed,'waterfront');
    if(!palms){
      const tone=['#5b7953','#688759','#728e61','#546f50'][i%4],y=art.floor(x,z);
      art.rock(x,z,h*.33,h*.36,y+h*.72,tone,i*.83);
      if(i%3!==0)art.rock(x+.19,z-.14,h*.31,h*.28,y+h*.62,'#66835a',i*.38);
    }
    if(bamboo){
      const y=art.floor(x,z);
      for(let n=0;n<4;n++){
        const angle=(n+1)*2.4,a=x+Math.cos(angle)*.15,c=z+Math.sin(angle)*.15;
        art.taperedRod([a,y,c],[a+(a-x)*.8,y+h*1.04,c+(c-z)*.8],.016,.008,'#819565',5);
      }
    }
    if(trees.length%9===0)yield;
  }
}

function lanes(art:SiteArt,line:Ring,width=parkWidth) {
  art.path(line,width+.10,.082,'#948d77');
  art.path(line,width,.093,'#c1b397');
}

function bench(art:SiteArt,x:number,z:number,heading:number) {
  const q=yard(art,x,z,heading),y=q.grade(0,0);
  for(const u of [-.085,.085])q.box(u,0,.035,.09,.10,y-.01,'#7d7e71');
  for(let i=0;i<3;i++)q.box(0,-.036+i*.032,.26,.021,.025,y+.089,'#a48462');
  q.box(0,-.06,.26,.028,.079,y+.141,'#a48462');
  for(const u of [-.085,.085])q.box(u,-.06,.019,.024,.105,y+.103,'#70746a');
}

function* seatsAlong(art:SiteArt,line:Ring,seed:number,interval=6.4) {
  const random=seededRandom(seed);
  let distance=0,mark=interval*.66;
  for(const [i,b] of line.slice(1).entries()){
    const a=line[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    while(mark<distance+length){
      const t=(mark-distance)/length,side=random()>.43?1:-1;
      const off=(.80+random()*.08)*side, x=a[0]+dx*t-dz*off/length,z=a[1]+dz*t+dx*off/length;
      const pondOrShore=(x<81.2&&z>-281)||(x>143.4&&z<-293&&z>-306)||(x>131.8&&x<143.2&&z>-306&&z<-296);
      if(!pondOrShore&&pathGap(x,z,paths,.53)){
        bench(art,x,z,Math.atan2(dz,dx));
        poleLight(art,x-dz*.32/length,z+dx*.32/length,.36);
      }
      mark+=interval;
    }
    distance+=length;
    if(i%7===2)yield;
  }
}

function laidStones(art:SiteArt,line:Ring,width:number) {
  for(const [i,b] of line.slice(1).entries()){
    const a=line[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const count=Math.ceil(length/.234),turn=Math.atan2(dz,dx)-Math.PI*.5;
    for(let j=0;j<count;j++){
      const t=(j+.5)/count;
      const q=yard(art,a[0]+dx*t,a[1]+dz*t,turn),y=q.grade(0,0);
      for(const side of [-1,1])q.box(side*width*.25,0,width*.43,.176,.020,y+.069,
        (i+j)%3===0?'#c6aa8e':'#bcb092');
    }
  }
}

function flowerRow(art:SiteArt,area:Ring,seed:number,n:number,colours:string[]) {
  art.grade(area,.076,'#796e54');
  const random=seededRandom(seed),cx=area.reduce((v,[x])=>v+x,0)/area.length;
  const cz=area.reduce((v,[,z])=>v+z,0)/area.length;
  for(let i=0;i<n;i++){
    const a=area[i%area.length],b=area[(i+1)%area.length];
    const t=random(),offset=.19+random()*.48;
    const px=a[0]+(b[0]-a[0])*t,pz=a[1]+(b[1]-a[1])*t;
    const x=px+(cx-px)*offset,z=pz+(cz-pz)*offset;
    const y=art.floor(x,z),h=.060+random()*.070;
    art.rock(x,z,.088,h,y+.072,hedge,i*.68);
    art.rock(x-.023,z+.019,.039,h*.54,y+.149,colours[i%colours.length],i*.45);
  }
}

function pergola(art:SiteArt,q:Yard) {
  const y=q.grade(0,0);
  art.grade(q.rectangle(0,0,2.52,1.14),.10,'#b6aa93');
  for(const u of [-1.08,-.36,.36,1.08]){
    for(const v of [-.43,.43]){
      const low=Math.min(y,q.grade(u,v));
      q.box(u,v,.119,.135,.49+y-low,low+.075,'#ddd6c2');
      q.box(u,v,.153,.154,.073,low+.078,'#8d9384');
    }
  }
  for(const v of [-.46,.46])q.box(0,v,2.5,.105,.095,y+.54,'#d8d0bb');
  for(let i=0;i<17;i++)q.box(-1.15+i*.145,0,.039,1.11,.048,y+.625,'#b9bcad','metal');
}

function* northGardens(art:SiteArt) {
  // Planters and pergola reference the park's visitor panoramas and the mapped northern paths.
  const north=yard(art,94.9,-322.0,-.016);
  for(const u of [-2.5,-.63,1.25,3.02])for(const v of [-2.99,-.99,1.05]){
    const bed=north.rectangle(u,v,1.49,1.56);
    flowerRow(art,bed,Math.round(700+u*27+v*91),11,['#c88a76','#dbc59d','#caad5f','#e0c6b4']);
    art.path([...bed,bed[0]],.057,.105,'#8c8c65');
    yield;
  }
  for(const line of [
    [[90.19,-322.58],[94.20,-322.73],[97.94,-322.87]],
    [[90.27,-320.36],[94.44,-320.49],[99.08,-320.67]],
  ] as Ring[]){
    laidStones(art,line,.29);
    yield;
  }
  const cactus=yard(art,103.19,-324.64,.51);
  const desert=cactus.rectangle(0,0,3.28,2.72);
  art.grade(desert,.057,'#b5ac91');
  art.path([...desert,desert[0]],.11,.091,'#a0a182');
  for(const [i,[u,v]] of [[-.91,-.71],[.83,-.67],[-1,.51],[.63,.64],[.05,-.69],[.2,.76]].entries()){
    const [x,z]=cactus.at(u,v),base=art.floor(x,z)+.064;
    art.rock(x-.21,z+.20,.20,.17,base,'#b4aaa1',i);
    for(let n=0;n<4;n++){
      const a=n*2.4+i*.64;
      art.ellipsoid(x+Math.cos(a)*.104,z+Math.sin(a)*.104,base+.101+n*.019,.055,.079,.036,'#798e6e',a);
    }
  }
  yield;
  const rose=yard(art,132.69,-325.58,.20);
  pergola(art,yard(art,135.15,-324.28,.20));
  for(const [index,[u,v]] of [[-1.30,-.83],[.12,-.77],[1.33,-.60],[.65,.68],[-.84,.62]].entries()){
    const ring=oval(...rose.at(u,v),.49,.34,13,.20);
    flowerRow(art,ring,index+854,22,['#b95866','#d1818a','#debd6e','#eee0bf']);
    art.path([...ring,ring[0]],.068,.11,'#6c8a56');
    yield;
  }
  laidStones(art,[[130.34,-326.72],[132.15,-326.53],[133.97,-325.94]],.26);
  laidStones(art,[[132.12,-323.91],[133.25,-323.55],[134.22,-323.39]],.25);
  yield;
  const clock=yard(art,129.97,-324.58,.19),cy=clock.grade(0,0);
  const face=oval(...clock.at(0,0),.65,.64,24);
  art.grade(face,.087,'#6b8055');
  art.path([...face,face[0]],.082,.111,'#b7ae95');
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,[x,z]=clock.at(.51*Math.sin(a),.51*Math.cos(a));
    art.rock(x,z,.084,.086,art.floor(x,z)+.108,i%3===0?'#d6b05d':'#c99079',a);
  }
  art.beam(clock.point(0,0,cy+.123),clock.point(-.24,.18,cy+.127),.035,'#c4af7f');
  art.beam(clock.point(0,0,cy+.124),clock.point(.30,-.29,cy+.128),.022,'#c4af7f');
  art.cylinder(...clock.at(0,0),.048,.037,cy+.104,'#bfb191',9);
}

function* parkEntrance(art:SiteArt) {
  const q=yard(art,139.79,-328.73,.36),y=q.grade(0,0);
  art.grade(q.rectangle(0,.12,2.80,1.26),.078,'#b7ae9a');
  for(const side of [-1,1]){
    q.box(side*1.09,0,.25,.31,.52,y-.027,stone);
    q.box(side*1.09,0,.35,.40,.070,y+.47,'#c8bda4');
    q.box(side*1.33,.02,.22,.26,.34,y-.03,'#a9a089');
    q.box(side*1.74,.01,.15,.14,.32,y-.015,'#7d8778');
    for(let i=0;i<9;i++)q.box(side*(1.26+i*.05),.017,.019,.025,.29,y+.02,'#6b786e','metal');
  }
  const kiosk=yard(art,141.0,-328.82,.23),k=kiosk.grade(0,0);
  kiosk.box(0,0,.63,.39,.33,k+.046,'#b6ac95');
  kiosk.box(0,0,.72,.46,.058,k+.363,'#818a75');
  kiosk.box(0,-.204,.29,.034,.139,k+.135,'#688278','glass');
  q.box(0,-.083,2.41,.071,.036,y+.748,'#c5ae82');
  for(const u of [-1.09,1.09]){
    q.box(u,0,.132,.167,.263,y+.534,'#8f8771');
    q.box(u,0,.217,.218,.052,y+.777,'#d3bea1');
    art.cylinder(...q.at(u,0),.057,.094,y+.828,'#ffe1a4',8,.067,'lamp');
    art.cylinder(...q.at(u,0),.087,.051,y+.919,'#485148',8,.014);
    q.box(u,-.168,.133,.019,.296,y+.114,'#6e7254');
  }
  kiosk.box(0,-.261,.607,.16,.028,k+.286,'#68846e');
  kiosk.box(0,-.248,.424,.115,.028,k+.129,'#a48b6d');
  for(const u of [-.115,0,.115])kiosk.box(u,-.226,.009,.017,.14,k+.133,'#3a5453');
  const header=q.rectangle(0,.0,2.31,.13);
  q.box(0,0,2.30,.15,.16,y+.58,'#777d65');
  const sign=edgeFacing(walls(art,header),Math.sin(q.turn),-Math.cos(q.turn));
  word(sign,'SANJEEVAIAH PARK',.5,y+.645,.021,'#f0e4c2',false,.025);
  for(const u of [-.91,.91]){
    const [x,z]=q.at(u,.27);
    art.rock(x,z,.215,.143,art.floor(x,z)+.084,hedge,u);
    poleLight(art,...q.at(u,.63),.41);
  }
  yield;
}

function* maze(art:SiteArt) {
  const loops=survey.maze as Ring[], plants='#658152';
  const q=yard(art,85.36,-282.20,.018);
  art.grade(q.rectangle(0,0,5.60,5.19),.056,'#7d8f62');
  for(const route of loops)art.path(route,.17,.097,'#b9ab8e');
  // Fill the strips between mapped passages with low clipped hedges.
  for(let i=0;i<25;i++){
    const x=82.48+i*.211;
    let run:number|undefined;
    for(let j=0;j<=34;j++){
      const z=-284.58+j*.146;
      const fill=j<34&&pathGap(x,z,loops,.122);
      if(fill&&run===undefined)run=z-.045;
      if(!fill&&run!==undefined){
        if(z-run>.22){
          const m=(z+run)/2,base=art.floor(x,m)+.056;
          art.box(x,m,.128,z-run-.048,.147,base,plants);
          art.box(x,m,.105,z-run-.055,.027,base+.143,'#829964');
        }
        run=undefined;
      }
    }
    if(i%5===4)yield;
  }
}

function* shoreGardens(art:SiteArt) {
  const q=yard(art,124.0,-280.6,-.45);
  const wings=[
    [[119.55,-276.03],[120.03,-277.48],[121.04,-278.74],[122.38,-278.53],[121.13,-277.80]],
    [[121.32,-279.57],[123.36,-281.72],[124.59,-283.60],[125.48,-284.15],[126.22,-284.14],[124.01,-281.32],[123.05,-279.59]],
    [[124.39,-279.28],[126.28,-280.41],[127.43,-281.60],[127.43,-282.78],[126.75,-283.66],[125.89,-282.62]],
  ] as Ring[];
  for(const [i,bed] of wings.entries()){
    flowerRow(art,bed,711+i,29,['#daac81','#cf966e','#b66e85','#e6c58b']);
    art.path([...bed,bed[0]],.050,.109,'#8b925f');
    yield;
  }
  for(const u of [-.51,.44]){
    const [x,z]=q.at(u,1.37);
    bench(art,x,z,q.turn);
  }
  const memorial=yard(art,137.45,-301.12,-.42),y=memorial.grade(0,0);
  memorial.box(0,0,1.04,.92,.105,y+.032,stone);
  memorial.box(0,0,.84,.72,.074,y+.127,'#c5bba4');
  memorial.box(0,0,.58,.52,.305,y+.19,'#b9ac95');
  memorial.box(0,0,.66,.60,.050,y+.475,'#d8ccb1');
  for(const u of [-.35,.35])poleLight(art,...memorial.at(u,.69),.33);
  const bank:MapPoint=[132.2,-303.07],island:MapPoint=[135.21,-302.10];
  const high=Math.max(art.floor(...bank),art.floor(...island))+.096;
  const crossing=yard(art,bank[0],bank[1],Math.atan2(island[1]-bank[1],island[0]-bank[0]));
  const length=Math.hypot(island[0]-bank[0],island[1]-bank[1]);
  crossing.box(length*.5,0,length,.39,.085,high-.085,'#b1a48a');
  for(const side of [-1,1]){
    crossing.box(length*.5,side*.20,length,.037,.056,high-.019,'#cbbda1');
    for(const u of [.39,1.05,1.83,2.54]){
      const [x,z]=crossing.at(u,side*.20);
      art.cylinder(x,z,.024,.185,high,'#bdb092',8);
    }
    art.beam(crossing.point(.06,side*.20,high+.167),crossing.point(length-.06,side*.20,high+.167),.024,'#a69e88');
  }
  lanes(art,[island,[136.18,-301.74],[137.45,-301.12]],.29);
  yield;
}

// Keep the formal lawns open. The denser canopy follows the edge, the
// bamboo walk, the southern loop and the paths behind the science garden.
const woodland:Ring[]=[
  [[82,-277],[81.2,-289],[82.7,-296.6],[87.4,-301.1],[92,-307],[94.3,-305.7],[88.7,-293],[88.5,-286],[81.9,-285]],
  [[88,-286.6],[95,-304],[100.7,-310.2],[101,-300.6],[96.36,-294],[97,-287.8],[93,-283],[89.6,-283.7]],
  [[91,-283.5],[101.6,-284.1],[109,-283.6],[114.4,-284.9],[111,-277.1],[100.8,-273.2],[95,-274.1]],
  [[91.7,-272.36],[108.83,-273.9],[112.31,-271.46],[97.69,-264.9],[91.83,-266.1]],
  [[110.87,-286.1],[118.14,-292.2],[123.45,-300.2],[127.04,-296.2],[120.4,-285.22],[114.69,-276.3],[112.92,-275]],
  [[127.58,-286.7],[129,-295.33],[137.52,-295.09],[135.13,-291.54],[130,-288.62]],
  [[86,-328.05],[90,-330.7],[89.1,-322.21],[90.73,-316.7],[95.9,-311.88],[92.28,-311.63],[85.25,-319.48],[84.34,-325.27]],
  [[95.1,-328.13],[103.58,-333.1],[114.54,-330.5],[108,-327.26],[100.05,-324.64]],
  [[101.32,-314.96],[105.2,-318.54],[111.6,-316.57],[109.1,-309.36],[104.86,-303.18],[101.71,-305.2]],
  [[113.95,-314.17],[119.12,-319.6],[119.97,-311.3],[118.35,-307.46],[114.1,-306.18]],
  [[112.7,-298.96],[121.72,-303.27],[119.03,-297.18],[113.88,-293.78]],
  [[121.52,-322.12],[135.79,-321.94],[135.52,-314.71],[131.02,-311.24],[123.04,-310.27]],
  [[128.42,-309.53],[137.13,-312.15],[140.78,-306.79],[135.59,-306.97],[132.14,-304.33]],
  [[102.1,-301.2],[108.3,-305.17],[111.4,-300.1],[107.41,-294.2],[100.1,-293.5]],
  [[109.86,-330.72],[120.55,-330.15],[123,-328.85],[116.6,-327.25],[110.67,-329]],
  [[104.42,-288.14],[110.7,-293.44],[114.08,-293.74],[112.98,-287.5],[110.28,-284.79]],
  [[123.11,-329.21],[138.87,-329.05],[136.71,-326.84],[125.7,-327.57]],
];
function* canopy(art:SiteArt){
  const random=seededRandom(3087),tones=['#325e40','#467448','#406745','#507747','#335c49','#597f50'];
  const occupied=new Set<number>();
  for(const ring of woodland){
    const xx=ring.map(p=>p[0]),zz=ring.map(p=>p[1]),right=Math.max(...xx),bottom=Math.max(...zz);
    for(let u=Math.floor(Math.min(...xx));u<right;u+=1.24){
      for(let v=Math.min(...zz);v<bottom;v+=1.24){
        const x=u+random()*.85,z=v+random()*.85,key=Math.floor(x)*512+Math.floor(z);
        if((x>123&&x<128&&z>-316.6&&z<-313.7)||(x>127&&x<130.5&&z>-309.4&&z<-307))continue;
        if(!pointInPolygon(x,z,ring)||occupied.has(key)||!pathGap(x,z,paths,.78))continue;
        occupied.add(key);
        art.tree(x,z,1.05+random()*.92,tones[Math.floor(random()*tones.length)],false,'canopy');
      }
      yield;
    }
  }
}

function* visitorGardens(art:SiteArt){
  // The secondary walks are also used for tree clearance.
  for(const i of [1,5,6,7,8,9,11,12,13,14,15,16,19,21,22,25,26]){
    lanes(art,paths[i],.24);
    yield;
  }
  const avenue=yard(art,117.84,-322.85,.185);
  for(let i=0;i<4;i++){
    const [x,z]=avenue.at(0,(i-1.5)*1.79);
    const pool=oval(x,z,.34,.61,16,.185);
    art.grade(pool,.12,'#5099a5');
    art.path([...pool,pool[0]],.076,.143,'#e3d6bd');
    for(const side of [-1,1])poleLight(art,...avenue.at(side*.87,(i-1.5)*1.79),.51);
  }
  for(const side of [-1,1])lanes(art,[avenue.at(side*.67,-3.74),avenue.at(side*.67,3.66)],.25);
  const rock=yard(art,109.41,-322.35,.42);
  const pond=oval(...rock.at(0,0),.92,.82,18);
  art.grade(pond,.084,'#438898');
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11,[x,z]=rock.at(Math.cos(a),.92*Math.sin(a));
    art.rock(x,z,.193+.083*Math.cos(i),.22+.13*Math.sin(i),art.floor(x,z)+.124,i%2?'#826c59':'#aa967c',a);
  }
  yield;
  // Three adjoining play bays under a shared frame.
  const swings=yard(art,125.4,-315.14,.45),h=swings.grade(0,0)+.097;
  art.grade(swings.rectangle(0,0,3.35,2.06),.072,'#ceb58b');
  art.beam(swings.point(-1.33,0,h+.51),swings.point(1.33,0,h+.51),.054,'#d89d41');
  for(const sign of [-1,1])for(const a of [-1.22,0,1.22])
    art.beam(swings.point(a,0,h+.51),swings.point(a,sign*.31,h),.042,'#ab5242');
  for(const a of [-.9,-.31,.31,.9]){
    for(const t of [-.085,.085])art.beam(swings.point(a+t,0,h+.49),swings.point(a+t,0,h+.12),.012,'#53595c');
    swings.box(a,0,.193,.118,.036,h+.107,'#327786');
  }
  const science=yard(art,124.57,-306.22,.14);
  art.grade(science.rectangle(0,0,2.86,1.99),.084,'#d4b88e');
  // DoScience's conical mirror stands on the middle plinth, with its
  // reflection chart on a horizontal tabletop.
  art.cylinder(...science.at(0,0),.345,.035,science.grade(0,0)+.378,'#2a967d',24);
  for(const side of [-1,1])for(const sign of [-1,1]){
    science.box(.194*side,.194*sign,.029,.029,.32,science.grade(0,0)+.09,'#297668');
  }
  const level=science.grade(0,0)+.414;
  art.cylinder(...science.at(0,0),.319,.008,level,'#eae6d8',32);
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    art.beam(science.point(.172*Math.cos(a),.172*Math.sin(a),level+.014),
      science.point(.295*Math.cos(a),.295*Math.sin(a),level+.014),.015,i%2?'#c24943':'#397589');
  }
  art.cylinder(...science.at(0,0),.183,.438,level+.015,'#adc8c8',32,.011,'metal');
  for(const u of [-.97,.97]){
    const [x,z]=science.at(u,0),y=art.floor(x,z)+.094;
    art.cylinder(x,z,.28,.09,y,stone,10);
    art.cylinder(x,z,.041,.53,y+.08,'#436672',8);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const tip=science.point(u+.32*Math.sin(a),0,y+.61+.32*Math.cos(a));
      art.beam([x,y+.61,z],tip,.024,'#475b6a');
      art.ellipsoid(tip[0],tip[2],tip[1],.074,.074,.074,['#cb553a','#448398','#e7b33c'][i%3]);
    }
  }
  pergola(art,yard(art,128.75,-308.14,.24));
  yield;
}

export function* sanjeevaiahPark(art:SiteArt) {
  for(const walk of ['promenade','crossPark','spine','approach','memorial','butterfly','rose','flag'] as const){
    const line=survey[walk] as Ring;
    lanes(art,line,walk==='promenade'?.39:walk==='butterfly'?.24:.35);
    if(walk==='spine'||walk==='crossPark')yield* seatsAlong(art,line,34);
    yield;
  }
  yield* parkEntrance(art);
  // The Necklace Road fence sits behind the sidewalk. Separate runs leave each approach open.
  yield* ironBoundary(art,[
    [[99.53,-337.58],[102.84,-334.01],[102.96,-333.95]],
    [[103.78,-333.59],[104.49,-333.26]],
    [[106.25,-333.13],[110.43,-331.93],[115.67,-330.39],[118.31,-329.78],[125.92,-329.29]],
    [[127.55,-329.21],[132.47,-329.34],[136.43,-329.40],[138.18,-329.81]],
    [[141.39,-328.60],[142.03,-328.50],[143.14,-328.18],[144.29,-327.68]],
  ],gardenIron);
  // The lake forms the rest of the perimeter. Follow the low shoreline
  // retaining edge and leave the pier and the tree-lined inlets open.
  yield* buildFrontage(art,[
    [[99.53,-337.58],[98.31,-340.17]],
    [[97.28,-340.89],[92.08,-336.05],[84.65,-329.44],[83.39,-327.11],[83.43,-324.56],
      [83.81,-321.63],[84.45,-319.73],[85.33,-318.03],[91.80,-312.15],[92.83,-310.31],
      [92.14,-308.76],[88.86,-304.30],[86.05,-301.79]],
    [[80.99,-296.87],[79.61,-291.97],[80.59,-285.05],[80.62,-283.08],[80.07,-280.97],
      [79.65,-274.77],[79.78,-266.07],[80.59,-265.22],[88.45,-264.03],
      [91.30,-263.00],[93.25,-263.01],[99.72,-264.85],[112.55,-270.02],[114.65,-270.16]],
    [[117.10,-272.70],[118.61,-273.30],[119.79,-274.61],[126.43,-277.78],[131.23,-281.09],
      [131.67,-283.59],[131.25,-285.82],[131.81,-287.84],[138.49,-291.89],[142.95,-295.61],
      [144.38,-297.63],[144.91,-299.41],[144.85,-302.41]],
    [[139.95,-310.83],[138.01,-312.52],[136.28,-316.22],[136.29,-317.15],
      [137.91,-321.44],[140.12,-324.49],[142.08,-325.72],[143.62,-326.52],[144.29,-327.68]],
  ],{masonry:'#9d9980',cap:'#b4ac95',iron:'#4b5d4c',base:.083,rail:0,pitch:2.4});
  yield* northGardens(art);
  yield* visitorGardens(art);
  yield* maze(art);
  yield* shoreGardens(art);
  const groves:{outline:Ring;count:number;palms?:boolean;bamboo?:boolean}[]=[
    {outline:[[82.8,-281],[82.2,-289.1],[86.8,-297.3],[91.5,-304.3],[92.8,-301.2],[87.5,-284.9],[87.9,-280.3]],count:23,bamboo:true},
    {outline:[[92.3,-301.3],[97.8,-302.9],[97.5,-296.3],[94.1,-289.7],[98.2,-286.1],[94.2,-279.4],[89.6,-283.3]],count:31},
    {outline:[[98,-274.8],[104.6,-273],[109,-274],[114.7,-277.3],[115.7,-274.7],[104.1,-269.4],[96,-266.4]],count:18},
    {outline:[[110,-285.8],[120.4,-292],[124.5,-294.1],[124.1,-290.2],[119.7,-282.8],[116.3,-278.5],[111.3,-276.1]],count:25,palms:true},
    {outline:[[120.9,-321.5],[132.8,-321.5],[134.4,-316.5],[131.7,-308.9],[128.7,-309.4],[124.9,-311.1],[121.7,-315.6]],count:29},
    {outline:[[104.5,-326.5],[112.7,-323.4],[113.8,-320.1],[112.6,-316.3],[105.5,-316.7],[102.4,-318.6]],count:15},
    {outline:[[135.8,-311.9],[139.2,-308.9],[143.4,-301.4],[143.4,-306.5],[139.2,-313.6],[136.1,-316.6]],count:13},
    {outline:[[88.3,-330.1],[90.9,-332.7],[93.8,-328.3],[90.9,-326.5]],count:7},
    {outline:[[102.2,-315.77],[107.63,-314.70],[107.39,-309.56],[103.03,-307.88],[101.72,-304.29],[101.62,-310.08]],count:15},
    {outline:[[112.5,-301.6],[120.2,-305.25],[124.32,-303.11],[122.4,-298.49],[119.31,-295.37],[113.37,-295.86]],count:22},
    {outline:[[97.07,-288.1],[103.72,-286.81],[108.1,-288.17],[106.48,-292.12],[103.37,-292.47],[99.88,-290.1]],count:12},
  ];
  for(const [i,g] of groves.entries())yield* pacedPlants(art,g.outline,g.count,388+i,g.palms,g.bamboo);
  yield* canopy(art);
  const rockery=yard(art,111.42,-288.59,.56);
  for(const [i,[u,v]] of [[-.60,.22],[.19,.48],[.65,-.09],[.17,-.42],[-.72,-.36]].entries()){
    const [x,z]=rockery.at(u,v),height=.13+(i%3)*.09;
    art.rock(x,z,.37+height,height,art.floor(x,z)+.016,['#a49d85','#b0a890','#948e7a'][i%3],i*.82);
    art.rock(x+.32,z-.08,.16,.13,art.floor(x+.32,z-.08)+.02,pine,i*.77);
  }
}
