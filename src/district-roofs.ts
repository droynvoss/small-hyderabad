import * as T from 'three';
import type { Building } from './region';
import { neighbourhoodNameAt, residentialLane } from './neighbourhood-facades';
import { frame, type Ring } from './site-model-kit';
import roofSurvey from './safilguda-roof-colors.json';

const blue=new Set(roofSurvey.blue),clay=new Set(roofSurvey.clay);
const lime=new T.Color('#ffe7bc');
const weathered=new T.Color('#9d9381'),metal=new T.Color('#7594a1');
const clayTile=new T.Color('#a5806c'),cement=new T.Color('#a8a297'),edge=new T.Color('#dbd1bc');
const tankPaint=new T.Color('#353e42'),tankSide=new T.Color('#4e595b'),tankCap=new T.Color('#657071');
const cobalt=new T.Color('#195594'),enamel=new T.Color('#54a5c2');
const collector=new T.Color('#365969'),collectorBlue=new T.Color('#436a7b'),rack=new T.Color('#84959a');
const vine=new T.Color('#48745a'), leaf=new T.Color('#78954d'),pot=new T.Color('#be704b');
const shadeCloth=[0x41918c,0xc58161,0x628bb1,0xdeaa66].map(c=>new T.Color(c));
const plant=new T.Color('#b1bdbb'),vent=new T.Color('#536468');

export function districtRoofColor(building:Building) {
  return building.id&&blue.has(building.id)?metal:building.id&&clay.has(building.id)?clayTile:undefined;
}

// Fit an oriented rectangle inside every exterior edge's inward half-plane.
// Checking just its corners can bridge a recess on L / U-shaped footprints.
function fitsTerrace(points:Ring,{angle,x,z}:ReturnType<typeof frame>,halfWidth:number,halfDepth:number) {
  const cos=Math.cos(angle),sin=Math.sin(angle);
  let winding=0;
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
    const nx=b-d,nz=c-a;
    const side=nx*(x-a)+nz*(z-b);
    if(!winding)winding=Math.sign(side);
    const reach=Math.abs(nx*cos-nz*sin)*halfWidth+Math.abs(nx*sin+nz*cos)*halfDepth;
    if(winding*side<=reach+.00001)return false;
  }
  return true;
}

export function addDistrictRoofDetails(
  positions:number[],colors:number[],facades:number[],points:Ring,holeCount:number,
  top:number,roof:T.Color,seed:number,surveyColor:T.Color|undefined,building:Building,height:number,profile?:number,
) {
  if(holeCount||points.length<4||points.length>13)return;
  const pitched=surveyColor===metal||surveyColor===clayTile;
  if(!pitched&&((building.roofShape&&building.roofShape!=='flat')
      ||(building.roofMaterial&&!/^(concrete|cement|plaster)$/.test(building.roofMaterial))
      ||/religious|church|mosque|temple|shrine|roof|garage|shed|hangar|construction|ruins/.test(building.k??'')))return;
  const local=frame(points),{w,d,at}=local;
  if(w<.63||d<.46||w*d<.53||w*d>24)return;
  if(!fitsTerrace(points,local,w*(pitched?.445:.405),d*(pitched?.42:.405)))return;

  // Part of the district wall mesh. Tinted lower vertices give the structures
  // a contact shadow without coplanar decals or additional render passes.
  const vertex=(p:Ring[number],y:number,tint:T.Color,shade=1)=>{
    positions.push(p[0],y,p[1]);
    colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
    facades.push(0,0,0,0);
  };
  const face=(outline:Ring,heights:number[],tint:T.Color)=>{
    for(let i=2;i<outline.length;i++){
      vertex(outline[0],heights[0],tint);
      vertex(outline[i-1],heights[i-1],tint);
      vertex(outline[i],heights[i],tint);
    }
  };
  const side=(a:Ring[number],b:Ring[number],ya:number,yb:number,tint:T.Color)=>{
    vertex(a,top,tint,.65);vertex(b,top,tint,.65);vertex(b,yb,tint);
    vertex(a,top,tint,.65);vertex(b,yb,tint);vertex(a,ya,tint);
  };
  const panel=(u:number,v:number,width:number,depth:number):Ring=>[
    at(u-width/2,v-depth/2),at(u-width/2,v+depth/2),at(u+width/2,v+depth/2),at(u+width/2,v-depth/2),
  ];
  if(pitched){
    const ridge=panel(0,0,w*.89,d*.84);
    const a=at(-w*.445,0),b=at(w*.445,0),high=top+d*(surveyColor===metal?.14:.21);
    face([ridge[0],a,b,ridge[3]],[top,high,high,top],roof);
    face([a,ridge[1],ridge[2],b],[high,top,top,high],roof.clone().multiplyScalar(.82));
    face([ridge[1],a,ridge[0]],[top,high,top],weathered);
    face([ridge[3],b,ridge[2]],[top,high,top],weathered);
    return;
  }
  const office=profile===2||profile===4||/office|commercial|hospital|mall|industrial|warehouse/.test(building.k??'')
    ||(building.k==='yes'&&w*d>=5&&height>=1.65);
  const finish=roof.clone().lerp(edge,.68);
  const neighbourhood=neighbourhoodNameAt(local.x,local.z);
  const warm=neighbourhood==='old'||neighbourhood==='begum'||neighbourhood==='secunderabad';
  if(warm&&!surveyColor)finish.lerp(lime,neighbourhood==='old'?.09:.70);
  if(points.length===4&&(seed%4!==0||warm)){
    const inset=1-Math.min(.085,.064/Math.min(w,d));
    const rim=(scale:number):Ring=>points.map(([a,b])=>[local.x+(a-local.x)*scale,local.z+(b-local.z)*scale]);
    const outside=rim(.994),inside=rim(inset);
    const cap=top+(office?.063:.055+.012*(seed%3)),level=[cap,cap,cap,cap];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      side(outside[i],outside[j],cap,cap,roof);
      face([outside[i],outside[j],inside[j],inside[i]],level,finish);
      side(inside[j],inside[i],cap,cap,weathered);
    }
  }
  const solid=(ring:Ring,heights:number[],lid:T.Color,wall:T.Color)=>{
    face(ring,heights,lid);
    for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length;
      side(ring[i],ring[j],heights[i],heights[j],wall);
    }
  };
  // Two disjoint service bays, both within the central 72% of the roof.
  // The parapet's inside edge is at least .81 * .915 of the roof span.
  const flip=seed%2?1:-1,back=seed%5<2?-1:1;
  const u=w*.20*flip,v=d*.14*back;
  const garden=local.x>670&&local.z< -585;
  const courtyard=neighbourhood==='himayatnagar'||(local.z>290&&Math.abs(local.x)<300);
  const gardenTerrace=(residentialLane(neighbourhood)||neighbourhood==='banjara'||neighbourhood==='kphb')&&!courtyard;
  const high=top+(office?.25:height>1.5?.246:.212);
  const sunroom=!office&&w>1.05&&d>.77&&seed%7<2;
  // Small sloping rain covers over market stair enclosures. The high
  // edge stays below the terrace cell's +.30 culling bound.
  const marketCover=(warm||neighbourhood==='abids'||neighbourhood==='ranigunj'||neighbourhood==='rtc'||neighbourhood==='malakpet')&&seed%5<3&&!building.roofMaterial&&!building.roofColor;
  const raised=marketCover?high+.037:high;
  solid(panel(u,v,Math.min(office?.53:.34,w*.30),Math.min(office?.46:.28,d*.40)),
    [raised,high,high,raised],marketCover?(seed%2?clayTile:collectorBlue):sunroom?shadeCloth[seed%4]:finish,
    office?plant:marketCover?weathered:cement);
  // An inset transom and shaded doorway on the inward wall of a stair room.
  if(sunroom&&(points.length!==4||seed%4===0)){
    const sideU=u-flip*(Math.min(.34,w*.30)*.5+.001);
    const p=at(sideU,v-.055),q=at(sideU,v+.055);
    face([p,q,q,p],[top+.002,top+.002,high-.027,high-.027],collector);
  }

  if(office){
    // Paired plant units with recessed-looking dark grilles.
    const count=d>1.1?2:1;
    for(let i=0;i<count;i++){
      const y=top+.115;
      solid(panel(-u,count===1?-v:(i-.5)*Math.min(.42,d*.34),Math.min(.49,w*.29),Math.min(.28,d*.27)),
        [y,y,y,y],vent,plant);
    }
  }else if(gardenTerrace&&w>1.18&&d>.83&&seed%7<2){
    // A terracotta raised bed and two uneven clumps of foliage opposite
    // the stair room. Occupies the tank bay for the same triangle cost.
    const span=Math.min(.61,w*.30),depth=Math.min(.26,d*.30),rim=top+.09;
    solid(panel(-u,-v,span,depth),[rim,rim,rim,rim],vine,pot);
    for(const sign of [-1,1]){
      const x=-u+sign*span*.235;
      const base=panel(x,-v,span*.43,depth*.91),bud=at(x+sign*.018,-v+sign*.023);
      for(let i=0;i<4;i++){
        const paint=i===0||i===3?leaf:vine;
        vertex(base[i],rim,paint,.78);vertex(base[(i+1)%4],rim,paint,.78);
        vertex(bud,rim+(sign===flip?.101:.069),paint,1.23);
      }
    }
  }else if(w>1.18&&d>.83&&seed%9<(garden?4:courtyard?1:2)){
    // A sloping fabric shade, scalloped light and two planted corners.
    // Open sides let the terrace read through the four posts.
    const sw=Math.min(.57,w*.29),sd=Math.min(.43,d*.34);
    const corners=panel(-u,-v,sw,sd),hi=top+.238,lo=hi-.036;
    for(const [i,p] of corners.entries()){
      const q=at(-u+(i>=2?1:-1)*(sw*.5-.016),-v+(i===1||i===2?1:-1)*sd*.5);
      const h=i===1||i===2?lo:hi;
      side(p,q,h,h,vent);
    }
    const cloth=shadeCloth[(seed>>>5)%4];
    for(let i=0;i<3;i++){
      const strip=panel(-u+(i-1)*sw/3,-v,sw/3,sd);
      face(strip,[hi,lo,lo,hi],i===1?cloth.clone().lerp(edge,.48):cloth);
    }
    // Planters under the outer edge, well inside the parapet.
    const x0=-u+sw*.29,z0=-v+sd*.22;
    side(at(x0-.045,z0),at(x0+.045,z0),top+.072,top+.072,pot);
    face(panel(x0,z0,.104,.085),Array(4).fill(top+.075),vine);
    face(panel(x0-.022,z0,.055,.057),[top+.075,top+.085,top+.108,top+.096],leaf);
  }else if(w*d>1.2&&seed%5===2){
    // A split collector tilted towards the south side of the terrace.
    const width=Math.min(w*.3,.49),depth=Math.min(d*.4,.37);
    for(const sign of [-1,1]){
      const p=panel(-u+sign*width*.26,-v,width*.48,depth);
      const low=top+.036,raised=low+depth*.21;
      solid(p,[raised,low,low,raised],sign===1?collector:collectorBlue,rack);
    }
  }else if(w*d>1.15&&seed%11<(courtyard?5:3)){
    // Laundry in the second service bay. Both posts and the line stay
    // inside the parapet and away from the stair headroom.
    const half=Math.min(w*.128,.25),line=top+.167;
    // Crossed strips read as posts from either axis at street scale.
    for(const sign of [-1,1]){
      const [a,b,c,d]=panel(-u+sign*half,-v,.015,.015);
      side(a,c,line,line,rack);side(b,d,line,line,rack);
    }
    for(let i=0;i<3;i++){
      const left=-u-half+half*(.08+.64*i),a=at(left,-v),b=at(left+half*.55,-v);
      const dye=[clayTile,enamel,edge][i];
      const hem=top+.055+i*.013;
      vertex(a,line,dye);vertex(b,line,dye);vertex(b,hem,dye,.62);
      vertex(a,line,dye);vertex(b,hem,dye,.62);vertex(a,hem,dye,.62);
    }
    face(panel(-u,-v,2*half,.012),Array(4).fill(line),vent);
  }else if(w*d>.62){
    const radius=Math.min(.122,w*.123,d*.16);
    const tank=Array.from({length:7},(_,i)=>at(-u+Math.cos(i*2*Math.PI/7)*radius,-v-Math.sin(i*2*Math.PI/7)*radius));
    const cap=top+.154+.016*(seed%4);
    solid(tank,Array(7).fill(cap),seed%4===1?enamel:tankCap,seed%4===1?cobalt:seed%3===0?tankPaint:tankSide);
  }
}
