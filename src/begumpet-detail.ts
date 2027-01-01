import { Group, type Box3, type Vector3 } from 'three';
import { flybyPose } from './begumpet-flyby';
import { setAircraftLighting, type AircraftLightMode } from './aircraft-lights';
import type { Place } from './places';
import { seededRandom, unproject } from './geo.mjs';
import { walls, word } from './hitec-facade';
import { SiteArt, oval, rectangularPad, type Point3, type Ring } from './site-model-kit';
import { glidePath, localizer, parking, vor, windIndicators } from './begumpet-layout';
import { applyReferenceLivery } from './branded-aircraft-paint';
import { addAircraftDisplay } from './airport-activity';
import type { TerrainField } from './terrain';
import type { MapPoint } from './transit-data';

const cream='#e4d3aa',steel='#626d74',white='#f4efe2',red='#c94832',yellow='#f9ca5e';

function controlTower(art:SiteArt,x:number,z:number,terminal:boolean) {
  const ground=art.floor(x,z),start=ground+(terminal?.96:-.12),cab=ground+(terminal?1.87:1.42);
  const shaft=rectangularPad(x,z,1.42,1.08);
  art.prism(shaft,start,cab-start,cream);
  for(const face of walls(art,shaft)){
    if(Math.abs(face.nx)>.8)word(face,'C',.5,cab-.36,.066,'#263543');
    else face.panel(.08,.92,cab-.63,cab-.44,'#496473','glass');
  }
  art.box(x,z,1.68,1.33,.05,cab-.04,cream);
  // Sloped glazing and the roof aerial farm on Begumpet's rectangular cab.
  const bottom=rectangularPad(x,z,1.41,1.08),top=rectangularPad(x,z,1.74,1.39);
  for(let side=0;side<4;side++){
    const corner=(ring:Ring,t:number,h:number):Point3=>{
      const a=ring[side],b=ring[(side+1)%4];
      return [a[0]+t*(b[0]-a[0]),h,a[1]+t*(b[1]-a[1])];
    };
    art.surface([corner(bottom,0,cab),corner(bottom,1,cab),corner(top,1,cab+.41),corner(top,0,cab+.41)],'#234054','glass');
    for(let n=0;n<6;n++){
      art.beam(corner(bottom,n/6,cab),corner(top,n/6,cab+.41),.019,'#a6ada9');
      art.beam(corner(top,n/6,cab+.48),corner(top,n/6,cab+.64),.013,steel);
    }
    art.beam(corner(top,0,cab+.64),corner(top,1,cab+.64),.014,steel);
  }
  art.box(x,z,1.93,1.56,.083,cab+.41,cream);
  art.box(x,z,1.69,1.32,.012,cab+.493,'#969897');
  for(let i=0;i<7;i++){
    const u=x+(i%4-1.5)*.45,v=z+(i<4?.39:-.39),h=cab+.87+(i%3)*.12;
    art.beam([u,cab+.5,v],[u,h,v],.023,steel);
    art.beam([u-.11,h-.08,v],[u+.11,h-.08,v],.014,steel);
    if(i===2)art.cylinder(u,v,.039,.047,h,'#ff4731',8,.033,'lamp');
  }
  art.cylinder(x,z,.085,.1,cab+.5,steel);
  art.ellipsoid(x,z,cab+.67,.105,.105,.105,white);
}

function navigation(art:SiteArt) {
  const [x,z]=vor,y=art.floor(x,z);
  art.grade(oval(x,z,1.92,1.92),.042,'#bcb79c');
  art.cylinder(x,z,.62,.46,y,cream,12);
  art.cylinder(x,z,1.52,.08,y+.43,'#9aabad',32);
  art.cylinder(x,z,.31,.49,y+.51,white,12,.23);
  art.cylinder(x,z,.24,.05,y+.94,red);
  for(let i=0;i<48;i++){
    const angle=i*Math.PI/24,u=x+Math.sin(angle)*1.25,v=z+Math.cos(angle)*1.25;
    art.cylinder(u,v,.04,.145,y+.51,white,6,.031);
    if(i%4===0)art.cylinder(u,v,.034,.53,y-.07,steel,6);
  }
  // Runway 27 ILS. The localizer sits beyond the opposite (west) end.
  const [a,b]=localizer,base=art.floor(a,b);
  art.grade(rectangularPad(a,b,.91,4.7),.031,'#aeaa99');
  art.box(a,b,.08,4.36,.055,base+.165,steel);
  for(let i=-8;i<=8;i++){
    const v=b+i*.26;
    art.box(a,v,.036,.037,.4,base-.04,i%2?white:red);
    art.box(a,v,.32,.02,.021,base+.335,steel);
  }
  const [u,v]=glidePath,h=art.floor(u,v);
  art.grade(rectangularPad(u,v,1.9,1.2),.04,'#b8b6a6');
  art.box(u-.55,v,.58,.64,.37,h+.022,cream);
  art.box(u-.55,v,.61,.68,.052,h+.39,red);
  for(let j=0;j<5;j++){
    art.box(u,v,.081,.081,.32,h+j*.32,j%2?white:red);
    if(j%2===0){
      art.box(u,v,.06,.62,.037,h+.24+j*.32,steel);
      art.box(u+.06,v,.052,.49,.092,h+.23+j*.32,white);
    }
  }
  for(const [px,pz] of windIndicators){
    const y=art.floor(px,pz);
    const ring=oval(px,pz,1.14,1.14,28);
    art.path([...ring,ring[0]],.084,.036,white);
    art.cylinder(px,pz,.023,1.03,y,steel,8);
    const sock=(i:number):Point3=>[px+i*.12,y+.98-i*i*.006,pz+i*.026];
    for(let i=0;i<5;i++)art.taperedRod(sock(i),sock(i+1),.097-i*.012,.085-i*.012,i%2?white:red);
    art.cylinder(px,pz,.032,.05,y+1.06,red,8,.03,'lamp');
  }
  art.grade(rectangularPad(53,-521.6,2,.23),.03,white);
  art.grade(rectangularPad(52,-521.6,.22,1.86),.03,white);
}

function* infield(art:SiteArt) {
  // Flush grass shoulders below pavement height leave the taxiway curves,
  // painted edges, access lanes and the two drainage crossings exposed.
  const lawns:Ring[]=[
    [[-103,-532],[-41,-533.3],[-25,-516.2],[-101,-514.6],[-103,-517]],
    [[-39,-533.3],[35.4,-534.7],[35.4,-516.5],[-25,-516.2]],
    [[35.4,-534.7],[80.3,-535.5],[80.4,-517.4],[35.4,-516.5]],
    [[-101,-514.6],[-25,-516.2],[-11,-516.5],[-13,-512],[-23,-510],[-39,-500],[-86,-499],[-99,-505]],
    [[-97,-545],[-95,-564],[-90,-577],[-71,-557],[-48,-534.8],[-105,-533.9],[-105,-542]],
    [[-44.8,-555],[-27,-548],[-8,-535.8],[-44.8,-535.4]],
    [[-7,-545.7],[37,-546.3],[59,-545],[90,-545.5],[105,-545.9],
      [123,-546.5],[123,-539.1],[-6,-536.6],[-15,-541.1]],
    [[80.3,-535.5],[123,-536.6],[123,-527.8],[91,-527.1],[90,-517.7],[80.4,-517.4]],
  ];
  for(const [index,ring] of lawns.entries()){
    art.grade(ring,.011,index%2?'#9da686':'#a4ac8a');
    yield;
  }
  // Low concrete boundary and top rail alongside the southern perimeter lane.
  const boundary:Ring=[[-110.9,-512.4],[-99.4,-503.8],[-92.8,-499.6],[-86.1,-496.8],
    [-78,-496.5],[-74.6,-496.5],[-60,-496.2],[-40,-496.8],[-35.9,-498.1],
    [-26,-504.65],[-21,-508.1],[-12,-509.7]];
  for(let i=1;i<boundary.length;i++){
    const [x,z]=boundary[i-1],[u,v]=boundary[i];
    if(x===-78)continue; // Gate for the south service-road crossing.
    const count=Math.ceil(Math.hypot(u-x,v-z)/1.6);
    let prev:Point3=[x,art.floor(x,z),z];
    for(let j=1;j<=count;j++){
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count,y=art.floor(a,b);
      const [px,py,pz]=prev;
      art.surface([[px,py-.09,pz],[a,y-.09,b],[a,y+.21,b],[px,py+.21,pz]],'#c4bca6');
      art.beam([px,py+.31,pz],[a,y+.31,b],.018,steel);
      art.box(a,b,.052,.052,.36,y-.04,steel);
      prev=[a,y,b];
    }
    yield;
  }
}

function* landscaping(art:SiteArt) {
  const random=seededRandom(172709);
  // The tree belts follow the service roads. The clear strip between the
  // runway and the parallel taxiway is deliberately left as open grass.
  const verges:Ring[]=[
    [[-102,-578],[-101,-586],[-97,-592]],
    [[-94,-597],[-90,-598],[-87,-598]],
    [[-64,-586],[-61,-584],[-59,-582]],
    [[-52,-579],[-49,-578],[-45,-576]],
    [[-24,-565],[-20,-563],[-18,-562]],
    [[-8,-551.4],[-4,-550],[-1,-549]],
    [[-109,-512.5],[-99,-506.5],[-90,-500],[-84,-498],[-78,-498]],
    [[-74,-499.5],[-63,-499.5],[-42,-499.5],[-37,-500.5],[-27,-506.5],[-21,-510.5],[-10,-512.5]],
    [[104,-524],[112,-524],[119,-525]],
    [[102.9,-516],[103,-512],[103.1,-508]],
    [[-104.7,-568],[-104.7,-563],[-102.7,-558]],
  ];
  for(const points of verges){
    for(let k=1;k<points.length;k++){
      const [x,z]=points[k-1],[u,v]=points[k],size=Math.hypot(u-x,v-z);
      for(let d=.43;d<size;d+=.69+random()*.86){
        const a=x+(u-x)*d/size+(random()-.5)*1.18,b=z+(v-z)*d/size+(random()-.5)*1.35;
        art.tree(a,b,.64+random()*.87,['#496d49','#5c7d48','#3b6943','#83984f'][Math.floor(random()*4)]);
        if(random()<.49)art.rock(a+.27,b+.22,.36,.32,art.floor(a,b),'#74874c');
      }
      yield;
    }
  }
  // Landscaped islands inside the two terminal drop-off loops.
  for(const [x,z,w] of [[57.36,-487.86,6.53],[57.11,-485.06,6.6],[68.19,-487,3.68],[49,-498.55,2.9]]){
    art.grade(rectangularPad(x,z,w,1.03),.029,'#85975a');
    const n=Math.round(w/1.29);
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5);
      art.tree(u,z,1.12+random()*.24,'#4e7649',true);
      art.cylinder(u,z,.24,.056,art.floor(u,z),'#c4bda8',10);
      art.cylinder(u,z,.195,.019,art.floor(u,z)+.056,'#776148',10);
    }
    for(const side of [-1,1]){
      art.path([[x-w/2,z+side*.5],[x+w/2,z+side*.5]],.052,.041,cream);
      art.lamp(x+side*(w*.5-.13),z+.33,art.floor(x,z));
    }
    yield;
  }
}

function* apronDetails(art:SiteArt) {
  // Service lane and apron edge. Leave an opening at the taxi link on
  // the west side, and a clear lead-in to the eastern general aviation bay.
  for(const [a,b] of [[22.7,26.9],[30.3,50.7],[54,85.9]]){
    for(const v of [0,.66])art.path([[a,-502.42-a*.018+v],[b,-502.42-b*.018+v]],.048,.105,white);
    for(let x=a+.52;x<b-.4;x+=1.15)
      art.grade(rectangularPad(x,-502.09-x*.018,.49,.034,.018),.109,white);
    yield;
  }
  for(const x of [24,33,43,62,72,78]){
    const z=-501.62-x*.018,y=art.floor(x,z);
    art.cylinder(x,z,.102,.19,y,'#a39988',8);
    art.cylinder(x,z,.048,1.94,y+.18,steel,8,.029);
    art.box(x,z,.58,.067,.062,y+2.08,steel);
    for(const offset of [-.2,0,.2])art.box(x+offset,z-.05,.15,.106,.126,y+2.085,'#f3e5c2',0,'lamp');
    art.glow(x,z-1.25,y+1.94,5.8,8);
  }
  for(const {at:[x,z],heading,type} of parking){
    if(type==='A388'||type==='B779')continue; // Existing lead-in and stop markings.
    const size=type==='E35L'?1.57:type==='DA42'?.78:.62;
    const at=(u:number,v:number):MapPoint=>[x+u*Math.cos(heading)+v*Math.sin(heading),z-u*Math.sin(heading)+v*Math.cos(heading)];
    art.grade(rectangularPad(...at(0,size*.49),size*.84,.038,heading),.115,yellow);
    art.grade(rectangularPad(x,z,.032,size*1.84,heading),.113,yellow);
    for(const side of [-1,1]){
      art.path([at(side*size*.75,-size*.81),at(side*size*1.11,-size*.81),at(side*size*1.11,-size*.41)],.028,.107,white);
    }
    yield;
  }
  for(const [x,z] of [[-40.6,-570.78],[-34.56,-567.6],[81,-499.51],[96.8,-499.7]]){
    const y=art.floor(x,z)+.044;
    art.box(x,z,.41,.22,.17,y,'#b54a36');
    art.box(x,z,.43,.24,.026,y+.17,white);
    for(const u of [-.4,.4]){
      art.cylinder(x+u,z,.073,.148,y,'#f18334',6,.017);
      art.cylinder(x+u,z,.051,.028,y+.066,white,6,.04);
    }
  }
}

export function* begumpetFacilities(art:SiteArt) {
  controlTower(art,54.45,-498.13,true);
  controlTower(art,-55.7,-575.4,false);
  yield;
  navigation(art);
  yield;
  yield* apronDetails(art);
  yield* infield(art);
  yield* landscaping(art);
}

// Static DA42 silhouette, modelled locally at the live fleet's scale. The
// twin nacelles, low swept wings, bubble canopy and T-tail distinguish it
// from the club's high-wing singles. No tracking marker or animation loop.
function diamond(terrain:TerrainField) {
  const art=new SiteArt({id:'DA42',center:[0,0]},terrain);
  const blue='#174c80',dark='#202c39';
  try{
    art.ellipsoid(0,.145,.158,.083,.084,.357,white);
    art.taperedRod([0,.153,.02],[0,.212,-.44],.074,.022,white);
    art.ellipsoid(0,.182,.202,.079,.078,.173,'#254059');
    art.ellipsoid(0,.174,.205,.082,.079,.013,white);
    art.surface([[0,.21,-.45],[0,.362,-.476],[0,.362,-.395],[0,.19,-.28]],blue);
    art.box(0,-.42,.39,.087,.017,.355,white);
    for(const s of [-1,1]){
      const x=s*.213,tip=s*.724;
      art.surface([[0,.135,.252],[tip,.189,.029],[tip,.19,-.048],[0,.134,-.041]],white);
      art.beam([0,.134,-.041],[tip,.19,-.048],.013,white);
      art.surface([[tip,.19,-.048],[tip,.189,.029],[tip*1.016,.25,-.029],[tip*1.016,.25,-.066]],blue);
      art.ellipsoid(x,.154,.129,.054,.062,.209,white);
      art.cylinder(x,.142,.02,.099,.041,steel,6);
      art.ellipsoid(x,.142,.035,.016,.035,.035,dark);
      art.ellipsoid(x,.345,.154,.029,.03,.044,blue);
      for(let n=0;n<3;n++){
        const a=n*Math.PI*2/3+s*.42;
        art.taperedRod([x,.154,.339],[x+Math.sin(a)*.102,.154+Math.cos(a)*.102,.339],.011,.005,dark,6);
      }
      art.beam([s*.079,.158,.184],[s*.023,.22,-.415],.014,blue);
    }
    art.cylinder(0,.358,.012,.085,.025,steel,6);
    art.ellipsoid(0,.358,.029,.014,.029,.029,dark);
    return art.finish({value:1});
  }finally{art.dispose();}
}

// Move the single parked mesh out of the stand visibility group for the
// circuit. Keep its hit box, close-up label and port-side camera in sync.
export function airshowMotion(plane:ReturnType<typeof addAircraftDisplay>,place:Place,pin:Vector3,
  box:Box3,terrain:TerrainField){
  const home=plane.position.clone(),angle=plane.rotation.y;
  const clearance=home.y-terrain.sampleSurface(home.x,home.z);
  const bounds=plane.geometry.boundingBox!;
  let airborneDisplay=false;
  return (seconds:number|undefined,now:number,mode:AircraftLightMode,apron:Group,world:Group)=>{
    if(seconds===undefined&&!airborneDisplay)return false;
    const pose=seconds===undefined?undefined:flybyPose(seconds);
    if(pose){
      if(!airborneDisplay){
        world.add(plane);
        plane.visible=true;
        airborneDisplay=true;
      }
      const {x,z,altitude,pitch,heading,bank,gear}=pose;
      const surface=terrain.sampleSurface(x,z);
      const level=surface+(home.y-clearance-surface)*Math.min(1,altitude/9);
      plane.position.set(x,level+altitude+clearance,z);
      plane.rotation.set(-pitch,heading,bank,'YXZ');
      plane.geometry.setDrawRange(0,gear?Infinity:plane.geometry.userData.gearStart);
      const phase=!gear?'Cruise':altitude>0?(pitch<0?'Final approach':'Taking off'):'Taxiing';
      setAircraftLighting(plane.lights,mode,phase,now,0);
    }else{
      apron.add(plane);
      airborneDisplay=false;
      plane.position.copy(home);
      plane.rotation.set(0,angle,0);
      plane.geometry.setDrawRange(0,Infinity);
      plane.lights.visible=false;
    }
    plane.updateWorldMatrix(true,false);
    box.copy(bounds).applyMatrix4(plane.matrixWorld).expandByScalar(.12);
    pin.copy(plane.position);
    pin.y=box.max.y+.25;
    [place.lon,place.lat]=unproject(pin.x,pin.z);
    place.angle=plane.rotation.y+Math.PI/2;
    return true;
  };
}

export function* parkedBegumpetAircraft(terrain:TerrainField,group:Group,
  onExhibit?:(model:ReturnType<typeof addAircraftDisplay>,place:Place)=>void) {
  const floor=terrain.sampleSurface.bind(terrain);
  group.name='Begumpet apron aircraft';
  // Reuse each parked Skyhawk mesh, including the stopped propeller.
  const templates=new Map<string,ReturnType<typeof addAircraftDisplay>>();
  // Separate the first draw and texture upload of each airframe.
  for(const {type,at,heading} of parking){
    if(group.children.length)yield;
    if(type==='DA42'){
      const twin=diamond(terrain);
      twin.position.set(at[0],floor(...at)+.043,at[1]);
      twin.rotation.y=heading;
      group.add(twin);
      continue;
    }
    if(type==='A388'||type==='B779'){
      const plane=addAircraftDisplay(group,type,'',at,heading,floor,.115);
      const {airframe,sections}=plane.geometry.userData;
      const airbus=type==='A388';
      plane.name=airbus?'India Aviation 2008 · F-WWOW':'Wings India 2024 · N779XW';
      if(sections)applyReferenceLivery(plane.geometry,plane.material,airbus?'Airbus A380':'Boeing 777-9',
        airframe,sections,airbus?'#263e88':'#16569c');
      const [lon,lat]=unproject(...at);
      onExhibit?.(plane,{
        id:airbus?'begumpet-a380':'begumpet-777-9',model:'airshow',lon,lat,
        // Orbit to port, where the A380 carries the original demonstration slogan.
        angle:heading+Math.PI/2,polar:1.17,span:13,
        name:airbus?'Airbus A380':'Boeing 777-9',
        category:airbus?'India Aviation 2008 · F-WWOW':'Wings India 2024 · N779XW',
        description:'',
        fact:airbus
          ?'On 16 October 2008, the first A380 flew in from Toulouse for India Aviation. It made a low pass over Begumpet before landing on runway 27. Watch the daily flyby here at 3:14 am IST.'
          :'The 777-9 made its Indian debut at Begumpet for Wings India. Boeing displayed the flight-test aircraft here on 18 and 19 January 2024. Look for the folded wingtips.',
      });
      continue;
    }
    const template=templates.get(type);
    const plane=template?.clone()??addAircraftDisplay(group,type,'',at,heading,floor);
    if(template){
      plane.position.set(at[0],floor(...at)-(plane.geometry.boundingBox?.min.y??0)+.04,at[1]);
      plane.rotation.set(0,heading,0);
      group.add(plane);
    }else templates.set(type,plane);
    plane.name=type;
    const propeller=plane.geometry.userData.skyhawk&&plane.children[1];
    if(propeller)propeller.rotation.z=at[0]*1.7;
  }
}
