import * as T from 'three';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, roofEdge, walls, type Wall } from './hitec-facade';
import { doorOn, yard } from './heritage-district-kit';
import type { MappedFeature, SiteSurvey } from './heritage-site-models';
import { frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { qutbBaolis } from './qutb-baolis';
import { buildQutbAccess } from './qutb-park-access';
import { qutbAccessContains } from './qutb-access-survey';
import { qutbGroves } from './qutb-landcover';
import { abdullahGarden, buildDeccanRelief, solidCourt, sultanQuliCourt, terraceSteps, tombCourts, type Stairs } from './qutb-relief';

const plaster = '#ded1b7';
const carved = '#e7dbc3';
const basalt = '#77736b';
const granite = '#a99f8d';
const cutStone = '#b8ad97';
const recess = '#777267';
const limestone = ['#a9a18a', '#b2a88f', '#a09880', '#b8ad92', '#a59a81'];
const quliTerrace: Ring = [[-747.101,116.747],[-747.254,122.586],[-741.129,122.747],[-740.977,116.907]];

type Tomb = {
  width: number;
  lower: number;
  upper?: number;
  domeHeight: number;
  domeColor: string;
  bays: number;
  vaulted?: boolean;
  octagon?: boolean;
  arcadeStone?: boolean;
  ribs?: number;
  tiled?: boolean;
  copper?: boolean;
};

// Monument distinctions follow the Qutb Shahi Heritage Park conservation records.
const royalTombs: Record<string, Tomb> = {
  '933350838': {width:2.63, lower:1.10, upper:.73, domeHeight:1.80, domeColor:'#d8c9ae', bays:3, vaulted:true}, // Muhammad Quli
  '933350840': {width:1.20, lower:.70, domeHeight:.72, domeColor:'#d7c7af', bays:3}, // Sultan Quli
  '933350842': {width:1.50, lower:.66, upper:.66, domeHeight:.79, domeColor:'#d0c0a5', bays:1, octagon:true}, // Jamshed Quli
  '356420864': {width:1.73, lower:1.18, domeHeight:.86, domeColor:'#d4c3a8', bays:1, arcadeStone:true}, // Ibrahim Quli
  '933350843': {width:3.23, lower:1.12, upper:1.27, domeHeight:1.30, domeColor:'#5e8772', bays:3, vaulted:true, tiled:true}, // Sultan Muhammad
  '253509400': {width:3.10, lower:1.06, upper:1.16, domeHeight:1.35, domeColor:'#d7c7aa', bays:3, vaulted:true}, // Hayat Baksh Begum
  '253509403': {width:3.48, lower:1.12, upper:1.24, domeHeight:1.40, domeColor:'#d6c9ae', bays:3, ribs:24, copper:true}, // Abdullah
};

const domeSection = [[.73,0],[.80,.065],[.91,.14],[.975,.237],[1,.33],[.98,.425],[.93,.52],
  [.83,.617],[.71,.71],[.55,.799],[.38,.878],[.23,.94],[.105,.98],[.035,1],[0,1]];

function dome(art: SiteArt, x: number, z: number, base: number, radius: number, spec: Tomb) {
  const ribs = spec.ribs ?? 0;
  const slices = ribs ? ribs*4 : spec.tiled ? 60 : 32;
  const geometry = new T.LatheGeometry(domeSection.map(([r,h]) => new T.Vector2(r*radius,h*spec.domeHeight)), slices);
  const positions = geometry.getAttribute('position');
  const colors = new Float32Array(positions.count*3);
  const tint = new T.Color(spec.domeColor);
  const shade = new T.Color();
  for (let i=0; i<positions.count; i++) {
    const sector = Math.floor(i/domeSection.length);
    const course = i%domeSection.length;
    const theta = sector*2*Math.PI/slices;
    if (ribs) {
      const relief = 1+.023*Math.cos(ribs*theta)*Math.sin(Math.PI*domeSection[course][1])**.7;
      positions.setX(i,positions.getX(i)*relief);
      positions.setZ(i,positions.getZ(i)*relief);
    }
    const glaze = spec.tiled ? 1+.085*Math.sin(course*1.7+theta*7)*Math.cos(theta*12-course*.61) : 1;
    shade.copy(tint).multiplyScalar(glaze).toArray(colors,i*3);
  }
  if (ribs) geometry.computeVertexNormals();
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.translate(x,base,z);
  art.coloredGeometry(geometry,spec.tiled ? 'solid' : 'lime-plaster');
}

function finial(art: SiteArt, x: number, z: number, base: number, size: number, copper = false) {
  const tint = copper ? '#847451' : '#a78c65';
  art.profile(x,z,base,[[size*.13,0],[size*.14,size*.15],[size*.09,size*.22],[size*.09,size*.48],
    [size*.15,size*.56],[size*.12,size*.64],[size*.061,size*.70],[0,size]],tint,10);
}

function squareSection(art: SiteArt, face: Wall, from: number, to: number, base: number, top: number,
  color: string, depth: number, offset = 0) {
  const [x,,z] = face.point((from+to)/2,base,offset-depth/2);
  art.box(x,z,(to-from)*face.length,depth,top-base,base,color,Math.atan2(face.nx,face.nz),'lime-plaster');
}

function flatPanel(art: SiteArt, face: Wall, from: number, to: number, base: number, top: number,
  offset: number, color: string) {
  art.surface([face.point(from,base,offset),face.point(from,top,offset),
    face.point(to,top,offset),face.point(to,base,offset)],color,'lime-plaster');
}

function arcade(art: SiteArt, face: Wall, base: number, height: number, count: number, wallColor: string, archColor: string) {
  const head = height*.84;
  const depth = height*.13;
  const rim = height*.042;
  const step = 1/count;
  const halfSpan = .34*step;
  squareSection(art,face,0,1,base+head+rim,base+height,wallColor,depth);
  for (let bay=0; bay<count; bay++) {
    const center = (bay+.5)*step;
    const left = center-halfSpan, right = center+halfSpan;
    squareSection(art,face,bay*step,left,base,base+head+rim,wallColor,depth);
    squareSection(art,face,right,(bay+1)*step,base,base+head+rim,wallColor,depth);
    for (const t of [left,right]) {
      const inset = rim/face.length;
      flatPanel(art,face,t-inset,t+inset,base,base+head*.54,.005,archColor);
    }
    // The opening has inner soffits and reveals, so the terrace stays open from every angle.
    for (let i=0; i<10; i++) {
      const a = i/10, b = (i+1)/10;
      const roof = (f: number) => base+head*(.54+.46*Math.sin(Math.PI*f)**.8);
      const u=left+(right-left)*a, v=left+(right-left)*b;
      const y=roof(a), next=roof(b), cap=base+head+rim;
      for (const offset of [0,-depth]) {
        art.surface([face.point(u,y,offset),face.point(v,next,offset),face.point(v,cap,offset),face.point(u,cap,offset)],wallColor,'lime-plaster');
      }
      art.surface([face.point(u,y),face.point(v,next),face.point(v,next,-depth),face.point(u,y,-depth)],archColor);
      art.surface([face.point(u,y,.008),face.point(v,next,.008),face.point(v,next+rim,.008),face.point(u,y+rim,.008)],archColor);
    }
  }
}

function recessedBay(art: SiteArt, face: Wall, t: number, y: number, width: number, height: number, surround: string,
  lattice: boolean) {
  const [x,,z] = face.point(t,y,.018), [darkX,,darkZ] = face.point(t,y,.026);
  const angle = Math.atan2(face.nx,face.nz);
  art.arch(x,z,y,width,height,angle,surround,true,'lime-plaster');
  art.arch(darkX,darkZ,y+.022,width*.74,height*.86,angle,recess);
  const half = width*.395/face.length;
  face.ledge(t-half,t+half,y+.022,y+.062,.057,cutStone);
  if (!lattice) return;
  for (const i of [-1,0,1]) {
    const v = t+i*width*.138/face.length;
    face.panel(v-half*.07,v+half*.07,y+.059,y+height*.58,cutStone,'solid',.032);
  }
  for (const step of [.22,.36,.50]) face.panel(t-half*.85,t+half*.85,y+height*step,y+height*step+.012,cutStone,'solid',.032);
}

function medallion(art: SiteArt, face: Wall, t: number, y: number, size: number, color: string) {
  const points: Point3[] = Array.from({length:12},(_,i)=>{
    const angle = i*Math.PI/6;
    const petal = i%2 ? .57 : 1;
    return face.point(t+Math.cos(angle)*size*petal/face.length,y+Math.sin(angle)*size*petal,.021);
  });
  const center = face.point(t,y,.029);
  for (let i=0; i<points.length; i++) art.surface([center,points[i],points[(i+1)%points.length]],color);
}

function parapet(art: SiteArt, outline: Ring, base: number, tiled: boolean, density = .23, stairs: Stairs[] = []) {
  const faces = walls(art,outline);
  for (const face of faces) {
    const entrance=stairs.find(step=>edgeFacing(faces,...step.direction)===face);
    const center=entrance?.along??.5;
    const gap=entrance ? entrance.width/face.length*.53 : 0;
    if (gap) {
      face.ledge(.006,center-gap,base,base+.056,.041,cutStone);
      face.ledge(center+gap,.994,base,base+.056,.041,cutStone);
    } else face.ledge(.006,.994,base,base+.056,.041,cutStone);
    const count = Math.max(2,Math.round(face.length/density));
    for (let i=0; i<count; i++) {
      const t = (i+.5)/count;
      if (gap && Math.abs(t-center)<gap+.014) continue;
      const [x,,z] = face.point(t,base,.002);
      const tint = tiled&&i%4!==1 ? '#7f9780' : carved;
      art.arch(x,z,base+.049,face.length/count*.67,.093,Math.atan2(face.nx,face.nz),tint);
    }
  }
}

function turret(art: SiteArt, x: number, z: number, y: number, size: number, tiled: boolean) {
  const color = tiled ? '#8da18a' : plaster;
  art.cylinder(x,z,size*.25,size*.13,y,cutStone,8);
  art.cylinder(x,z,size*.176,size*.47,y+size*.11,plaster,12,size*.145,'lime-plaster');
  for (let i=0; i<8; i++) {
    const a=i*Math.PI/4;
    art.taperedRod([x+Math.cos(a)*size*.166,y+size*.15,z+Math.sin(a)*size*.166],
      [x+Math.cos(a)*size*.145,y+size*.56,z+Math.sin(a)*size*.145],size*.034,size*.026,carved,5);
  }
  art.cylinder(x,z,size*.23,size*.09,y+size*.55,carved,10);
  art.profile(x,z,y+size*.64,[[size*.13,0],[size*.21,size*.085],[size*.16,size*.17],[0,size*.28]],color,14);
  finial(art,x,z,y+size*.86,size*.20);
}

function *modelTomb(art: SiteArt, feature: MappedFeature) {
  const id = String(feature.id);
  const f = frame(feature.p);
  const spec = royalTombs[id] ?? {width:Math.max(.78,Math.min(f.w,3)*.78),lower:.65,domeHeight:.52,domeColor:'#d2c3aa',bays:1};
  const {width,lower,upper,octagon,vaulted,tiled,arcadeStone} = spec;
  const quli = id==='933350838';
  const impressive = width>2.4;
  const base = art.floor(f.x,f.z);
  const layout = yard(art,f.x,f.z,-f.angle);
  const exterior = (scale: number): Ring => octagon
    ? oval(f.x,f.z,width*.56*scale,width*.56*scale,8,f.angle+Math.PI/8)
    : layout.rectangle(0,0,width*scale,width*.97*scale);
  const shared = id==='933350840'||id==='933350841';
  const twins = id==='356420725'||id==='356420927';
  const abdullah = id==='253509403';
  const court = shared ? sultanQuliCourt : tombCourts[id];
  const plinth = quli ? quliTerrace : court?.outline??exterior(twins ? 1.62 : vaulted ? 1.42 : 1.23);
  const approach = (shared ? art.floor(-754.30,116.08) : base)+.135;
  const landing = approach+(quli ? .570 : abdullah ? .394 : court?.rise??(twins ? .105 : .065));
  if (quli) {
    // The surveyed ground, lower and upper plinth datums are +107, +111.65 and +112.70 m.
    const lowerDeck = approach+.465;
    const upperPlinth = layout.rectangle(-.060,-.085,4.02,3.79);
    solidCourt(art,plinth,approach+.021,false);
    for (const face of walls(art,plinth)) {
      arcade(art,face,approach+.021,.39,9,granite,cutStone);
      yield;
    }
    art.prism(plinth,lowerDeck-.056,.056,cutStone,'#c2b49c',[],'granite');
    solidCourt(art,upperPlinth,landing,false);
    const entries:Stairs[]=[{direction:[0,-1],width:1.34,run:.87},{direction:[1,0],width:.90,run:.77,along:.27}];
    for(const entry of entries) terraceSteps(art,plinth,lowerDeck,entry);
    terraceSteps(art,upperPlinth,landing,{direction:[0,-1],width:1.18,run:.23},lowerDeck);
    terraceSteps(art,upperPlinth,landing,{direction:[1,0],width:1.07,run:.23},lowerDeck);
    parapet(art,plinth,lowerDeck,false,.28,entries);
  } else if (!shared||id==='933350840') {
    if (abdullah && court) abdullahGarden(art,court,landing);
    solidCourt(art,plinth,landing);
    const stairs:Stairs[]=court?.stairs??[{direction:twins ? [1,0] : [0,1],width:width*.55}];
    for(const stair of stairs) terraceSteps(art,plinth,landing,stair,abdullah ? landing-.21 : undefined);
  }

  if (id==='933350845') {
    // The unfinished Mirza Nizamuddin Ahmad monument has an open enclosure instead of a dome.
    const outer = exterior(1.04), inner = exterior(.81);
    art.prism(outer,landing,.82,'#a89b87',cutStone,[inner],'granite');
    art.prism(inner,landing,.02,'#b2a18b','#b2a18b',[],'granite');
    const face = edgeFacing(walls(art,outer),0,1);
    recessedBay(art,face,.5,landing,width*.53,.71,'#c1b29a',false);
    return;
  }

  const body = exterior(1);
  const archColor = arcadeStone ? basalt : carved;
  const upperBase = landing+lower;
  const top = upperBase+(upper??0);
  art.prism(vaulted ? exterior(.65) : body,landing,lower,'#c5b8a0','#c4b69b',[],'lime-plaster');
  for (const face of walls(art,body)) {
    if (vaulted) arcade(art,face,landing,lower,spec.bays,plaster,tiled ? '#b3b49b' : cutStone);
    else for (let i=0; i<spec.bays; i++) {
      recessedBay(art,face,(i+.5)/spec.bays,landing+.025,
        Math.min(.94,face.length*.67/spec.bays),lower*.82,archColor,impressive&&i!==1);
    }
    face.ledge(0,1,upperBase-.076,upperBase-.016,.058,cutStone);
    yield;
  }
  const chamber = exterior(upper ? (vaulted ? .85 : .94) : 1);
  if (upper) {
    art.prism(exterior(1.045),upperBase-.012,.088,cutStone,'#c3b59b',[],'granite');
    art.prism(chamber,upperBase+.07,upper-.07,plaster,'#c6b8a0',[],'lime-plaster');
    for (const face of walls(art,chamber)) {
      for (let i=0; i<spec.bays; i++) {
        const t=(i+.5)/spec.bays;
        recessedBay(art,face,t,upperBase+.09,Math.min(.75,face.length*.66/spec.bays),upper*.67,carved,impressive);
        medallion(art,face,t,upperBase+upper*.83,Math.min(.064,upper*.071),tiled ? '#8f9f85' : carved);
      }
      if (quli) for (const t of [.37,.63]) {
        const [x,,z]=face.point(t,upperBase,.012);
        art.cylinder(x,z,.078,.70,upperBase+.08,granite,8,.059,'granite');
        art.box(x,z,.193,.145,.058,upperBase+.75,cutStone,Math.atan2(face.nx,face.nz),'granite');
      }
      yield;
    }
  }

  art.prism(exterior(upper ? (vaulted ? .89 : .98) : 1.05),top-.006,.091,carved,'#c4b49a',[],'lime-plaster');
  if (impressive) {
    const rim = exterior(vaulted ? .874 : .965);
    parapet(art,rim,top+.085,!!tiled);
    for (const position of rim) turret(art,...position,top+.085,width*.124,!!tiled);
    const [x,,z] = edgeFacing(walls(art,plinth),0,1).point(.5,0,.36);
    art.uplight(x,z,3.2,7);
  }

  const radius = width*(octagon ? .405 : .372);
  const domeBase = top+(impressive ? .36 : .23);
  const drumTint = tiled ? '#7d9580' : '#c8b79a';
  art.cylinder(f.x,f.z,radius*.817,domeBase-top-.08,top+.08,drumTint,octagon ? 8 : 28,radius*.77,'lime-plaster');
  art.cylinder(f.x,f.z,radius*.844,.047,domeBase-.044,drumTint,28);
  if (impressive) {
    const petals=spec.ribs??24;
    for (let i=0; i<petals; i++) {
      const theta=i*2*Math.PI/petals;
      const x=f.x+Math.sin(theta)*radius*.772, z=f.z+Math.cos(theta)*radius*.772;
      art.arch(x,z,domeBase-.147,radius*.155,.138,theta,tiled ? '#8da38b' : carved);
    }
  }
  dome(art,f.x,f.z,domeBase,radius,spec);
  finial(art,f.x,f.z,domeBase+spec.domeHeight-.018,width*(spec.copper ? .211 : .115),spec.copper);
}

// Walkway centrelines from OpenStreetMap Qutb Shahi Heritage Park survey.
const campusWalks: {points: Ring; width: number}[] = [
  {points:[[-686.011,85.09],[-690.286,85.827],[-693.8,86.64],[-695.696,88.051],[-698.289,91.928],[-699.671,93.121],[-710.175,97.089]],width:.46},
  {points:[[-738.261,109.227],[-737.786,102.372],[-737.647,100.354],[-737.508,98.342],[-737.332,95.331],[-735.151,95.53],[-731.066,96.035],[-730.711,90.262]],width:.36},
  {points:[[-735.151,95.53],[-735.629,100.524],[-736.271,109.304]],width:.31},
  {points:[[-739.845,98.13],[-737.508,98.342]],width:.25},
  {points:[[-740.013,100.146],[-737.647,100.354],[-735.629,100.524],[-734.646,100.624]],width:.25},
  {points:[[-740.224,102.163],[-737.786,102.372]],width:.25},
  {points:[[-725.613,95.193],[-723.548,95.336],[-721.41,95.484],[-719.322,95.628]],width:.32},
  {points:[[-723.548,95.336],[-723.673,97.002],[-723.377,97.522],[-722.71,97.632],[-722.155,97.67],[-721.784,97.411],[-721.41,95.484]],width:.24},
  {points:[[-722.71,97.632],[-722.747,98.114],[-723.414,98.114],[-723.673,98.3],[-723.748,100.227],[-723.451,100.561],[-722.238,100.873]],width:.25},
  {points:[[-747.559,115.88],[-740.261,116.11],[-740.161,114.632],[-739.792,109.192]],width:.33},
  {points:[[-751.911,125.08],[-754.875,124.988],[-754.806,122.586],[-754.642,120.069],[-754.496,118.048]],width:.30},
  {points:[[-754.875,124.988],[-755.024,128.768],[-754.898,133.079],[-755.028,133.682],[-755.413,133.83],[-761.494,133.574],[-762.008,133.531],[-762.294,133.229],[-761.896,122.389]],width:.32},
  {points:[[-747.673,108.966],[-747.559,115.88],[-752.258,115.804]],width:.29},
  {points:[[-754.154,108.904],[-760.9,108.63],[-761.15,108.73],[-761.276,108.982]],width:.28},
  {points:[[-747.559,115.88],[-747.83,125.08],[-747.83,129.45],[-748.13,129.71],[-751.58,129.68],[-751.91,129.34],[-751.911,125.08],[-747.83,125.08]],width:.30},
  {points:[[-748.347,122.848],[-748.13,119.54],[-748.13,115.91]],width:.19},
  {points:[[-757.11,120.09],[-751.92,120.04],[-751.94,117.8],[-748.77,117.77],[-748.74,120.74],[-751.91,120.77],[-751.92,120.04]],width:.23},
  {points:[[-722.924,101.411],[-728.72,100.84],[-728.52,98.38],[-734.43,97.91],[-734.89,103.79],[-728.98,104.25],[-728.72,100.84]],width:.25},
  {points:[[-731.066,96.035],[-725.613,95.193],[-725.36,91.6]],width:.28},
  {points:[[-719.322,95.628],[-718.95,89.89],[-722.46,89.66]],width:.29},
  {points:[[-709.56,107.63],[-710.59,108.6],[-712.85,113.11],[-713.94,116.11],[-714.16,117.37],[-713.98,118.21],[-713.37,118.75],[-712.3,118.92],[-708.79,118.65]],width:.28},
  {points:[[-713.98,118.21],[-716.33,120.46],[-717.70,120.95],[-722,120.76],[-723.59,121.21],[-726.37,122.95],[-726.95,123.88],[-727.07,124.76],[-727,126.06],[-726.44,127.06],[-725.44,127.77],[-721.37,128.14],[-718.25,129.25],[-717.29,129.44],[-716.44,129.29],[-716.07,128.77],[-715.87,128.16],[-716.18,126.21],[-717.70,120.95]],width:.27},
  {points:[[-736.27,109.30],[-736.42,114.78]],width:.25},
  {points:[[-748.75,119.53],[-748.13,119.54]],width:.18},
];

function *campusPath(art: SiteArt, points: Ring, width: number, offset: number) {
  art.path(points,width+.08,offset,'#b3a48a');
  yield;
  art.path(points,width,offset+.012,'#c9bda3');
  for (let i=1; i<points.length; i++) {
    const [x,z]=points[i-1], [u,v]=points[i];
    const dx=u-x, dz=v-z, length=Math.hypot(dx,dz);
    const count=Math.floor(length/.58);
    if (!count) continue;
    const sx=-dz/length*width*.48, sz=dx/length*width*.48;
    const hx=dx/length*.007, hz=dz/length*.007;
    const point=(a: number,b: number):Point3=>[a,art.floor(a,b)+offset+.017,b];
    for (let slot=0; slot<count; slot++) {
      const t=(slot+.5)/count, bx=x+dx*t,bz=z+dz*t;
      art.surface([point(bx+sx-hx,bz+sz-hz),point(bx-sx-hx,bz-sz-hz),point(bx-sx+hx,bz-sz+hz),point(bx+sx+hx,bz+sz+hz)],'#ab9f87','ground');
    }
  }
}

function tree(art: SiteArt, x: number, z: number, h: number, color: string, seed: number) {
  const y = art.floor(x,z);
  art.cylinder(x,z,h*.054,h*.63,y,'#88735c',7,h*.036);
  for (let i=0; i<3; i++) {
    const theta=seed+i*Math.PI*2/3, px=x+Math.cos(theta)*h*.21,pz=z+Math.sin(theta)*h*.21;
    art.taperedRod([x,y+h*.39,z],[px,y+h*.7,pz],h*.024,h*.014,'#88735c',5);
    art.rock(px,pz,h*.34,h*.47,y+h*(.59+i*.056),i===1 ? '#798c61' : color,theta,'canopy');
  }
}

function stoneWall(art: SiteArt, start: Ring[number], end: Ring[number], width: number, height: number) {
  const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz);
  const angle=-Math.atan2(dz,dx);
  const cuts=Math.max(1,Math.ceil(length/.78));
  for (let i=0; i<cuts; i++) {
    const x=start[0]+dx*(i+.5)/cuts,z=start[1]+dz*(i+.5)/cuts;
    const y=art.floor(x,z)+.055;
    art.box(x,z,length/cuts+.016,width,height,y,limestone[(i+3)%limestone.length],angle,'granite');
    art.box(x,z,length/cuts-.004,width+.02,.028,y+height,cutStone,angle,'granite');
  }
}

function bench(art: SiteArt, x: number, z: number, angle: number) {
  const low=art.floor(x,z)+.068;
  const s=yard(art,x,z,angle);
  for (const u of [-.135,.135]) s.box(u,0,.054,.081,.071,low,granite,'granite');
  s.box(0,0,.38,.107,.036,low+.07,cutStone,'granite');
}

function interpretationBoard(art: SiteArt, x: number, z: number, angle: number) {
  const low=art.floor(x,z)+.070;
  const s=yard(art,x,z,angle);
  for (const u of [-.108,.108]) s.box(u,0,.025,.026,.132,low,'#776847','metal');
  s.box(0,0,.27,.026,.144,low+.099,'#635943','metal');
  s.box(0,.016,.236,.008,.103,low+.121,'#c5b88d');
}

const bathX=-742.19, bathZ=107.31;

function hammam(art: SiteArt) {
  const level=art.floor(bathX,bathZ);
  const bath=yard(art,bathX,bathZ,.06);
  const core=bath.rectangle(0,0,4.66,1.76);
  art.prism(core,level-.06,.54,'#b6aa93','#c5baa3',[],'lime-plaster');
  roofEdge(art,core,level+.48,'#c2b69d',.079);
  const face=edgeFacing(walls(art,core),0,1);
  for (let i=0; i<7; i++) doorOn(art,face,(i+.5)/7,level+.035,.35,.332,'#cbbb9f','#756d5e','round');
  for (const u of [-1.4,0,1.4]) {
    const [x,z]=bath.at(u,0);
    art.profile(x,z,level+.455,[[.51,0],[.49,.075],[.40,.159],[.275,.231],[.13,.258],[0,.27]],'#c4b8a0',24);
    for (let i=0; i<6; i++) {
      const theta=i*Math.PI/3;
      const px=x+Math.cos(theta)*.233,pz=z+Math.sin(theta)*.233;
      art.cylinder(px,pz,.05,.026,level+.67,cutStone,6);
      art.cylinder(px,pz,.031,.008,level+.696,basalt,6);
    }
  }
  // Exposed stone water channel and the lower chamber traces north of the bath.
  const channel=bath.rectangle(.19,1.38,3.58,.23);
  art.grade(channel,.094,'#857a66');
  stoneWall(art,channel[0],channel[1],.091,.096);
  stoneWall(art,channel[2],channel[3],.091,.096);
  const remains=[bath.rectangle(.93,-1.46,1.21,.91),bath.rectangle(2.18,-1.44,1.29,.96)];
  for (const ring of remains) {
    art.grade(ring,.082,'#a59a83');
    for (let i=0; i<ring.length; i++) stoneWall(art,ring[i],ring[(i+1)%ring.length],.14,.19);
  }
  interpretationBoard(art,-739.81,108.54,.04);
}

function greatMosque(art: SiteArt) {
  const body: Ring = [[-726.42,88.60],[-724.68,88.78],[-724.92,91.24],[-726.68,91.15]];
  const floor=art.floor(-725.65,90.01)+.22;
  const face=edgeFacing(walls(art,body),1,0);
  const rear=[body[0],[-724.95,88.75],[-725.21,91.22],body[3]] as Ring;
  art.prism(body,floor-.39,.39,granite,cutStone,[],'granite');
  art.prism(rear,floor,.74,plaster,cutStone,[],'lime-plaster');
  arcade(art,face,floor,.75,5,plaster,carved);
  art.prism(body,floor+.75,.095,plaster,cutStone,[],'lime-plaster');
  parapet(art,body,floor+.84,false,.16);
  terraceSteps(art,body,floor,{direction:[1,0],width:1.65,run:.43});
  for (const [x,z] of [[-724.61,88.88],[-724.94,91.22]]) {
    art.cylinder(x,z,.115,.61,floor,plaster,12,.104,'lime-plaster');
    art.cylinder(x,z,.11,.36,floor+.61,carved,12,.088,'lime-plaster');
    for (const height of [.62,.96]) art.cylinder(x,z,.137,.052,floor+height,cutStone,12);
    turret(art,x,z,floor+1.014,.47,false);
  }
}

function *stoneRemains(art: SiteArt) {
  // Overture footprints of the excavated rooms and low masonry around the hammam.
  const rooms: Ring[] = [
    [[-744.39,105.46],[-746.29,105.39],[-746.30,105.85],[-744.40,105.92]],
    [[-744.59,107.73],[-746.79,107.65],[-746.83,108.76],[-744.63,108.84]],
    [[-740.68,102.83],[-740.67,102.18],[-741.06,102.17],[-741.08,102.83]],
    [[-739.34,102.44],[-739.91,102.36],[-740.04,103.24],[-739.46,103.32]],
    [[-738.36,103.77],[-738.86,103.73],[-738.90,104.24],[-738.40,104.28]],
  ];
  for (const ring of rooms) {
    art.grade(ring,.084,'#b0a28b');
    for (let i=0; i<ring.length; i++) stoneWall(art,ring[i],ring[(i+1)%ring.length],.112,.13+(i%3)*.034);
    yield;
  }
}

function lotusForecourt(art: SiteArt) {
  // OSM locates the stone basin. The conservation survey documents its cruciform plan.
  const courtyard = yard(art,-743.98,113.89,.03);
  const cross: Ring = [[-.28,-.52],[.28,-.52],[.28,-.25],[.57,-.25],[.57,.25],[.28,.25],
    [.28,.52],[-.28,.52],[-.28,.25],[-.57,.25],[-.57,-.25],[-.28,-.25]];
  const rim=cross.map(([u,v])=>courtyard.at(u*1.12,v*1.12));
  const pool=cross.map(([u,v])=>courtyard.at(u,v));
  const y=courtyard.grade(0,0);
  art.grade(courtyard.rectangle(0,0,2.28,1.45),.102,'#b9ac92');
  art.prism(rim,y+.108,.088,cutStone,cutStone,[pool],'granite');
  art.water(pool,0,'#587c6b',[],y+.158);
  for (const [u,v] of [[-.29,-.16],[.08,.29],[.18,-.19],[-.31,.07],[.34,.03]]) {
    const [x,z]=courtyard.at(u,v);
    art.cylinder(x,z,.043,.007,y+.164,'#758e58',7);
    art.cylinder(x+.011,z,.015,.013,y+.169,'#b6a481',6,.011);
  }
}

function *gardens(art: SiteArt, geo: SiteSurvey, paths: {points: Ring; width: number}[]) {
  const plots: Ring[] = [
    [[-747.4,113.25],[-741.06,112.94],[-740.97,115.49],[-747.30,115.70]],
    [[-735.54,105.69],[-731.10,105.43],[-730.80,108.70],[-735.16,109.00]],
    [[-725.24,96.33],[-724.02,96.42],[-724.21,99.01],[-725.16,99.10]],
    [[-753.95,109.49],[-748.56,109.75],[-748.77,114.99],[-753.84,114.73]],
  ];
  for (const [index,plot] of plots.entries()) {
    art.grade(plot,.088,index===3 ? '#869968' : index===0 || index===2 ? '#9eaa7b' : '#8eaa72');
    const lawn=frame(plot);
    for (let i=0; i<plot.length; i++) {
      const a=plot[i], b=plot[(i+1)%plot.length];
      art.path([a,b],.102,.112,'#aaa38a');
    }
    for (const u of [-.30,0,.30]) for (const v of [-.28,.28]) {
      const [x,z]=lawn.at(u*lawn.w,v*lawn.d);
      if (index===0 && Math.hypot(x+743.98,z-113.89)<1.23) continue;
      if (index===2) art.rock(x,z,.099,.12,art.floor(x,z)+.09,'#7c915e',u+v,'canopy');
      else tree(art,x,z,index===3 ? .68 : .52,'#6f885f',x+z);
    }
    yield;
  }
  lotusForecourt(art);

  const orchard=yard(art,-751.24,111.91,.047);
  const arcadeFoot=orchard.rectangle(0,-2.11,4.84,.16);
  arcade(art,edgeFacing(walls(art,arcadeFoot),0,1),orchard.grade(0,-2.11)+.075,.49,9,'#aaa08a','#c1b69f');
  roofEdge(art,arcadeFoot,orchard.grade(0,-2.11)+.56,'#b7ac93',.047);

  const ibrahim=frame(geo.features!.find(({id})=>String(id)==='356420864')!.p);
  const enclosure=yard(art,ibrahim.x,ibrahim.z,-ibrahim.angle);
  for (const side of [-1,1]) {
    stoneWall(art,enclosure.at(side*2.06,-1.84),enclosure.at(side*2.06,2.58),.145,.20);
    stoneWall(art,enclosure.at(side*.45,2.58),enclosure.at(side*2.06,2.58),.145,.26);
  }
  for (const [x,z,angle] of [[-747.96,116.18,.04],[-741.27,114.18,.04],[-728.39,105.73,.3],[-705.34,93.75,-.35],[-752.81,123.02,.05]]) bench(art,x,z,angle);
  for (const [x,z,angle] of [[-740.93,116.5,.04],[-753.25,114.45,.1],[-730.1,104.26,.06],[-723.45,95.74,.07],[-703.12,91.37,.08]]) interpretationBoard(art,x,z,angle);

  const random=seededRandom(154392);
  const segments=paths.flatMap(({points,width})=>points.slice(1).map(([x,z],i)=>{
    const [a,b]=points[i],dx=x-a,dz=z-b;
    return {a,b,dx,dz,length:dx*dx+dz*dz,buffer:(width*.5+.50)**2};
  }));
  const keepClear=(x: number,z: number)=>segments.some(({a,b,dx,dz,length,buffer})=>{
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/Math.max(.0001,length)));
    return (x-a-dx*t)**2+(z-b-dz*t)**2<buffer;
  });
  const tombCenters=geo.features!.map(({id,p})=>{
    const f=frame(p);
    const spec=royalTombs[String(id)];
    return {x:f.x,z:f.z,buffer:(spec?.width??f.w)*(spec?.vaulted ? .99 : .872)+.39};
  });
  tombCenters.push({x:-725.65,z:90.01,buffer:1.91});
  const bounds=geo.grounds![0];
  for (const {ring,spacing} of qutbGroves) {
    const left=Math.min(...ring.map(([x])=>x)), right=Math.max(...ring.map(([x])=>x));
    const north=Math.min(...ring.map(([,z])=>z)), south=Math.max(...ring.map(([,z])=>z));
    for (let a=left; a<right; a+=spacing) {
      for (let b=north; b<south; b+=spacing) {
        const x=a+random()*spacing*.86,z=b+random()*spacing*.86;
        if (!pointInPolygon(x,z,ring)||!pointInPolygon(x,z,bounds)||keepClear(x,z)||qutbAccessContains(x,z)
          ||plots.some(plot=>pointInPolygon(x,z,plot))) continue;
        if (Math.hypot(x-bathX,z-bathZ)<3.4||qutbBaolis.some(({center:[u,v]})=>Math.hypot(x-u,z-v)<2.10)) continue;
        if (tombCenters.some(({x:a,z:b,buffer})=>Math.hypot(x-a,z-b)<buffer)) continue;
        if (random()>.15) tree(art,x,z,.89+random()*.81,'#627d55',random()*Math.PI*2);
        else for (const d of [-.15,.13]) art.rock(x+d,z,.29,.24,art.floor(x+d,z)+.05,'#71875d',random(),'canopy');
      }
      yield;
    }
  }
}

export function *buildQutbTombs(art: SiteArt, geo: SiteSurvey) {
  const wells = qutbBaolis.map(baoli=>({...baoli,ground:yard(art,...baoli.center,baoli.angle)}));
  const mainPaths = geo.paths!.map(points=>({points,width:.41}));
  yield* buildDeccanRelief(art);
  for (const [index,{points,width}] of [...mainPaths,...campusWalks].entries()) {
    yield* campusPath(art,points,width,index<mainPaths.length ? .145 : .120+index*.00035);
    yield;
  }
  for (const feature of geo.features!) {
    yield* modelTomb(art,feature);
    yield;
  }
  hammam(art);
  yield;
  greatMosque(art);
  yield;
  yield* stoneRemains(art);
  yield* buildQutbAccess(art,geo.grounds![0]);
  for(const {ground:q,length:w,width:d,depth,style} of wells){
    const y=q.grade(0,0),floor=y-depth;
    const opening=q.rectangle(0,0,w,d);
    art.grade(q.rectangle(0,0,w+.68,d+.67),.082,'#b1a487',[opening]);
    q.box(0,0,w-.055,d-.071,.06,floor-.075,'#756d58');
    q.box(0,0,w-.092,d-.117,.016,floor+.03,'#526d5d','glass');
    for(const side of [-1,1]){
      for(let row=0;row<7;row++){
        const lift=floor+row*(depth+.135)/7;
        const thick=.14+(row===6?.045:0);
        q.box(side*(w*.5+.026),0,thick,d+.04,(depth+.135)/7+.004,lift,limestone[(row+1)%limestone.length]);
        q.box(0,side*(d*.5+.045),w+.23,thick,(depth+.135)/7+.004,lift,limestone[(row+3)%limestone.length]);
      }
      if(style==='arcade')for(let j=0;j<5;j++){
        const [x,z]=q.at(side*(w*.48-.023),(j/4-.5)*d*.78);
        art.arch(x,z,floor+.09,.33,.47,Math.PI/2-q.turn,'#c2b59b',false);
        const [u,v]=q.at(side*(w*.476-.023),(j/4-.5)*d*.78);
        art.arch(u,v,floor+.125,.242,.354,Math.PI/2-q.turn,'#695f50',false);
      }
    }
    for(let i=0;i<11;i++){
      const rise=depth*(i+1)/11;
      q.box(-w*.33,(-.32+i*.058)*d,w*.21,d*.085,rise+.064,floor,'#a79c83');
    }
    art.uplight(...q.at(w*.20,d*.54),2.1,3.2);
    yield;
  }
  yield* gardens(art,geo,[...mainPaths,...campusWalks]);
}
