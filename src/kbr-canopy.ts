import { illustratedQuarter } from './illustrated-quarter';
import { groveShape } from './tree-crown';
import * as T from 'three';
import { seededRandom } from './geo.mjs';
import { applyIllustratedMaterial } from './illustrated-material';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { shadeTrunk } from './shade-tree';
import { vegetationMesh } from './vegetation-mesh';

export type CanopySample=[x:number,z:number,heightMetres:number,radiusDecimetres:number];
export type CanopyTree={x:number;z:number;s:number;h:number;kind:string;angle?:number};
type Shape = {positions:number[]; colors:number[]};
type CrownShape=Shape&{normals:number[]};

const points=new T.IcosahedronGeometry(1,0);
const facet=points.getAttribute('position').array;
points.dispose();
const smoothPoints=new T.IcosahedronGeometry(1,1);
const smoothFacet=smoothPoints.getAttribute('position').array;
smoothPoints.dispose();

function lobe(out:CrownShape,x:number,y:number,z:number,r:number,h:number,d:number,tone:number,angle:number,rounded=false) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const vertices=rounded?smoothFacet:facet;
  for(let i=0;i<vertices.length;i+=3){
    const u=vertices[i],v=vertices[i+1],w=vertices[i+2];
    const ripple=rounded?1+.09*Math.sin(u*11+v*8+angle)*Math.cos(w*9-v*7):1;
    const dx=u*r*ripple,dz=w*d*ripple;
    const lift=v,shoulder=1+Math.min(0,lift)*.19;
    out.positions.push(x+(dx*c+dz*s)*shoulder,y+lift*h,z+(-dx*s+dz*c)*shoulder);
    const nx=u/r,nz=w/d;
    out.normals.push(nx*c+nz*s,lift/h,-nx*s+nz*c);
    const shade=tone*(.83+lift*.22)*(.97+Math.sin(u*23+w*18+v*11)*.063);
    out.colors.push(shade*(1+lift*.15),shade,shade*(1-lift*.13));
  }
}

function leafSpray(out:CrownShape,x:number,y:number,z:number,heading:number,size:number,light:number) {
  const u=Math.cos(heading),v=Math.sin(heading);
  for(const [side,travel] of [[-1,.10],[1,.20],[-1,.43],[1,.60],[0,.81]]){
    const turn=heading+side*.83,dx=Math.cos(turn),dz=Math.sin(turn),w=size*.15;
    const bx=x+u*size*travel,bz=z+v*size*travel,by=y+travel*size*.39;
    const end=[bx+dx*size*.54,by+size*.15,bz+dz*size*.54];
    const right=[bx+dx*size*.22+dz*w,by+size*.024,bz+dz*size*.22-dx*w];
    const left=[bx+dx*size*.22-dz*w,by+size*.049,bz+dz*size*.22+dx*w];
    const ridge=[bx+dx*size*.27,by+size*.082,bz+dz*size*.27];
    for(const [a,b,c,tone] of [[[bx,by,bz],right,ridge,.92],[right,end,ridge,1.01],
      [[bx,by,bz],ridge,left,1.08],[ridge,end,left,1.12]] as const){
      // Duplicate the thin leaves' front face so the canopy reads from oblique angles.
      for(const p of [a,b,c,c,b,a]){
        out.positions.push(...p);
        out.normals.push(dx*.16,.88,dz*.16);
        const color=light*tone;
        out.colors.push(color*1.09,color,color*.91);
      }
    }
  }
}

function treeShape(variant:number,close:boolean,scanned:boolean,sandalwood=false) {
  const crowns:CrownShape={positions:[],colors:[],normals:[]},wood:Shape={positions:[],colors:[]};
  const random=seededRandom(8129+variant*703);
  const main=sandalwood?.83:variant===1?.85:variant===2?.71:1;
  const trunk=sandalwood?.49:variant===2?.36:variant===1?.59:.47;
  const bark=(start:T.Vector3,end:T.Vector3,bottom:number,top:number) => {
    const direction=end.clone().sub(start);
    const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.clone().normalize());
    const rod=new T.CylinderGeometry(top,bottom,direction.length(),5,1,true);
    rod.applyQuaternion(rotation);
    const center=start.clone().lerp(end,.5);
    rod.translate(center.x,center.y,center.z);
    const corners=rod.getIndex()!.array,vertices=rod.getAttribute('position').array;
    for(const index of corners){
      wood.positions.push(vertices[index*3],vertices[index*3+1],vertices[index*3+2]);
      const tone=.83+(index%5)*.037;
      wood.colors.push(tone,tone,tone);
    }
    rod.dispose();
  };
  if(!scanned){
    const base=new T.Vector3(-.015,.04,.012),fork=new T.Vector3(.037,trunk+.07,-.03);
    bark(new T.Vector3(0,-.02,0),base,sandalwood?.052:.080,.050);
    bark(base,fork,.050,.021);
    if(close)for(let i=0;i<4;i++){
      const a=i*1.57+random()*.5;
      bark(new T.Vector3(Math.cos(a)*.14,.005,Math.sin(a)*.14),base,.012,.027);
    }
  }
  const crownY=variant===2?.66:variant===1?.72:.76;
  const crownHeight=variant===2?.23:variant===1?.31:.25;
  lobe(crowns,.02,crownY,0,(close?.49:.82)*main,crownHeight*.91,.65*main,1,random()*6.283,true);
  for(let j=0;j<(close?7:2);j++){
    const angle=j*2.39996+random()*.51;
    const r=main*(.35+random()*.22),x=Math.cos(angle)*r,z=Math.sin(angle)*r;
    const y=.52+random()*.23;
    if(close){
      if(!scanned)bark(new T.Vector3(.012,trunk*.77,0),new T.Vector3(x,y,z),.033,.008);
      lobe(crowns,x*.91,y+.15,z*.91,.32*main,.122,.27*main,.93+random()*.19,angle,true);
      lobe(crowns,x*1.19,y+.081,z*1.19,.18*main,.092,.21*main,.83+random()*.23,angle+.6);
      lobe(crowns,x*.74-.06*Math.sin(angle),y+.24,z*.92,.16*main,.094,.17*main,.98+random()*.17,angle+.2);
      for(let n=0;n<4;n++){
        const direction=angle+(n-1.5)*.67,reach=(.16+n%3*.038)*main;
        leafSpray(crowns,x*1.07+Math.cos(direction)*reach,y+.083+(n%3)*.069,z*1.07+Math.sin(direction)*reach,
          direction,.14+random()*.085,.86+random()*.22);
      }
    }else lobe(crowns,x*.72,y+.075,z*.72,.54*main,.234,.51*main,.91+random()*.22,angle);
  }
  const timber=new T.Color(sandalwood?'#816956':barkColors[variant]);
  const green=new T.Color(sandalwood?'#507951':greens[variant]);
  const donor=scanned?shadeTrunk(barkColors[variant],1.10,1.12):undefined;
  const trunkLength=donor?donor.getAttribute('position').array.length:wood.positions.length;
  const positions=new Float32Array(trunkLength+crowns.positions.length);
  positions.set(donor?.getAttribute('position').array??wood.positions);
  positions.set(crowns.positions,trunkLength);
  const colors=new Float32Array(positions.length);
  for(let i=0;i<wood.colors.length;i+=3){
    colors.set([timber.r*wood.colors[i],timber.g*wood.colors[i],timber.b*wood.colors[i]],i);
  }
  if(donor)colors.set(donor.getAttribute('color').array);
  for(let i=0;i<crowns.colors.length;i+=3){
    colors.set([green.r*crowns.colors[i],green.g*crowns.colors[i+1],green.b*crowns.colors[i+2]],trunkLength+i);
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.BufferAttribute(positions,3));
  shape.setAttribute('color',new T.BufferAttribute(colors,3));
  shape.computeVertexNormals();
  const smooth=new T.Vector3(),facetNormal=new T.Vector3(),normals=shape.getAttribute('normal');
  const start=trunkLength/3;
  if(donor){
    const source=donor.getAttribute('normal');
    for(let i=0;i<source.count;i++)normals.setXYZ(i,source.getX(i),source.getY(i),source.getZ(i));
    donor.dispose();
  }
  for(let i=0;i<crowns.normals.length/3;i++){
    smooth.fromArray(crowns.normals,i*3).normalize();
    facetNormal.fromBufferAttribute(normals,start+i);
    smooth.lerp(facetNormal,.26).normalize();
    normals.setXYZ(start+i,smooth.x,smooth.y,smooth.z);
  }
  return shape;
}

// A bounded, street-facing garden inside the same clearance disc as its
// tree. The split front wall opens towards the lane. No extra scene nodes.
function vergeShape(close:boolean,flowers:boolean){
  const pos:number[]=[],colors:number[]=[];
  const block=(x:number,z:number,w:number,d:number,top:number,paint:string)=>{
    const c=new T.Color(paint);
    const p=[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]];
    const emit=(i:number,h:number,t:number)=>{pos.push(p[i][0],h,p[i][1]);colors.push(c.r*t,c.g*t,c.b*t);};
    for(const i of [0,3,2,0,2,1])emit(i,top,1);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      emit(i,-.044,.43);emit(i,top,.82);emit(j,top,.82);
      emit(i,-.044,.43);emit(j,top,.82);emit(j,-.044,.43);
    }
  };
  block(0,0,.84,.70,.022,'#8d9951');
  if(close){
    block(0,-.74,.92,.045,.107,'#ecd0a0');
    for(const side of [-1,1]){
      block(.875*side,0,.045,.695,.101,'#ddab83');
      block(.60*side,.74,.32,.045,.078,'#f3ce91');
      block(.58*side,-.32,.19,.26,.135,'#719337');
    }
    block(0,.48,.22,.25,.027,'#dcad76');
  }
  // Integrate a street tree into the planter. Keep flowers on the outer
  // tips of individual sprays, with the green crown visible behind them.
  const tree=groveShape(close,true);
  const leaves=tree.getAttribute('color'),height=tree.getAttribute('position');
  const start=pos.length;
  const flowersAt=new T.Color('#ee7943');
  for(let i=0;i<height.count;i++){
    pos.push(height.getX(i)*.92,height.getY(i),height.getZ(i)*.92);
    if(flowers&&height.getY(i)>.78&&height.getX(i)**2+height.getZ(i)**2>.23){
      colors.push(flowersAt.r,flowersAt.g,flowersAt.b);
    }else colors.push(leaves.getX(i),leaves.getY(i),leaves.getZ(i));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  geo.getAttribute('normal').array.set(tree.getAttribute('normal').array,start);
  tree.dispose();
  return geo;
}

const greens=['#527a38','#356f49','#828548'];
const barkColors=['#746048','#79664e','#937a58'];

// Bake soft occlusion into the reusable tree shapes. Their local height runs
// from roots to crown, so the shading follows the tree at every instance size.
// Clone per tile to keep disposal and transformations local to its owner.
const canopyPrototypes=new Map<number,T.BufferGeometry>();
function canopyShape(type:number,close:boolean) {
  const key=type+(close?100:0);
  let shape=canopyPrototypes.get(key);
  if(!shape){
    if(type>=12){
      shape=groveShape(close,type>=13,false,type===15?'flower':type===14?'rain':'standard');
      canopyPrototypes.set(key,shape);
      return shape.clone();
    }
    shape=type>=10?vergeShape(close,type===11):type===9?treeShape(1,close,false,true):type>=6?vegetationMesh(type===8?'broadleaf':type===6?'tree':'shrub')
      :treeShape(type%3,close,type>=3);
    const p=shape.getAttribute('position'),color=shape.getAttribute('color');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const rim=T.MathUtils.smoothstep(x*x+z*z,.04,.68);
      const sky=T.MathUtils.smoothstep(y,.38,.98);
      const shade=type>=10?1:.73+.16*rim+.26*sky+.27*T.MathUtils.smoothstep(sky,.34,.94);
      color.setXYZ(i,color.getX(i)*shade*(.94+.16*sky),color.getY(i)*shade,color.getZ(i)*shade*(1.23-.24*sky));
    }
    canopyPrototypes.set(key,shape);
  }
  return shape.clone();
}

export function sandalwoodGeometry() {return canopyShape(9,true);}

export function closeCanopyGeometry(variant:number) {
  return canopyShape(variant===0?3:variant,true);
}

// Both detail levels occupy the same ground. Keep the overlap short enough
// to draw a single forest during close pans, with a smooth mid-distance blend.
export function canopyDetail(span:number){
  return 1-T.MathUtils.smoothstep(span,70,94);
}

export function* buildCanopyBatches(group:T.Group,trees:CanopyTree[],terrain:(x:number,z:number)=>number,coverage:SiteCoverage|undefined,close:boolean) {
  if(!trees.length)return;
  const cells=new Map<string,CanopyTree[]>();
  for(const tree of trees){
    const dry=tree.kind==='scrub'||tree.kind==='understory';
    const seed=Math.abs(Math.round(tree.x*97+tree.z*73));
    const kind=dry?2:(Math.abs(Math.round(tree.x*107+tree.z*77))%4===0?1:0);
    // Understory never needs a specimen mesh. Preserve its ground position,
    // squat scale and hue across the two tiers of the woodland.
    const grove=tree.kind==='grove'||tree.kind==='understory';
    const garden=!coverage&&!dry&&tree.kind!=='survey-tree'&&tree.kind!=='sandalwood'&&tree.kind!=='verge';
    // Ordinary city trees arrive in 200-unit tiles. Align distant batches
    // with their quarters, retaining the fine street and KBR survey grids.
    const cell=!close&&!coverage?100:grove||garden?(close?32:54):close?24:48;
    const mature=tree.h>.67&&!dry;
    const scanned=close&&mature&&seed%11===0;
    const detailedTree=(close||tree.kind==='survey-tree')&&mature&&seed%11<2;
    const detailedShrub=dry&&close&&seed%7===0;
    // Dense survey stands use the same stepped silhouette at both scales.
    // Reserve the high triangle botanical specimens for individual plantings.
    const shade=garden&&tree.s>.36&&(illustratedQuarter(tree.x,tree.z)?seed%3!==0:tree.s>.45&&seed%4===0);
    // Keep the flowering cycle independent of both shade selection cycles.
    const shapeId=grove||coverage?12:shade?(seed%11===0?15:14):garden?13:
      tree.kind==='verge'?(seed%9===0?11:10):tree.kind==='sandalwood'?9:
      detailedTree?6:detailedShrub?7:close&&mature&&seed%11<5?8:kind+(scanned?3:0);
    const id=coverage||grove||garden||trees.length>120||close&&shapeId<10?[Math.floor(tree.x/cell),Math.floor(tree.z/cell),shapeId].join(':'):String(shapeId);
    const batch=cells.get(id);
    if(batch)batch.push(tree);
    else cells.set(id,[tree]);
  }
  // Sparse forms (e.g. flowering trees) otherwise add a draw per occupied
  // quarter for just a handful of crowns. The tile already bounds them.
  if(!close&&!coverage){
    const sparse=new Map<string,CanopyTree[]>();
    for(const [key,batch] of cells){
      if(batch.length>24||!key.includes(':'))continue;
      const shape=key.slice(key.lastIndexOf(':')+1);
      const combined=sparse.get(shape);
      if(combined)combined.push(...batch);
      else sparse.set(shape,batch);
      cells.delete(key);
    }
    for(const [shape,batch] of sparse)cells.set('tile:'+shape,batch);
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
  applyIllustratedMaterial(material,.98,'foliage');
  if(coverage)applySiteCoverage(material,coverage,close);
  const shapes=new Map<number,T.BufferGeometry>();
  const o=new T.Object3D(),c=new T.Color();
  for(const [key,batch] of cells){
    const type=Number(key.slice(key.lastIndexOf(':')+1));
    const shape=shapes.get(type)??canopyShape(type,close);
    shapes.set(type,shape);
    const instances=new T.InstancedMesh(shape,material,batch.length);
    for(const [index,tree] of batch.entries()){
      if(index&&index%384===0)yield;
      const {x,z,s,h,kind}=tree;
      const seed=Math.abs(Math.round(x*183+z*227));
      const wood=kind==='forest'||kind==='wood';
      const tone=kind==='shade'?.76+(seed%31)*.009:type>=12?.83+(seed%31)*.011:(wood?.81:.87)+(seed%29)*.007;
      o.position.set(x,terrain(x,z),z);
      o.rotation.y=tree.angle??seed*2.39996;
      const radius=coverage&&kind==='scrub'?s*.74:s;
      o.scale.set(radius,h,radius*(type>=12?.83+(seed%19)*.009:.86+(seed%19)*.012));
      o.updateMatrix();
      instances.setMatrixAt(index,o.matrix);
      // Coherent patches of warm and cool foliage on both sides of a lane.
      // World coordinates keep the palette continuous at tile boundaries.
      const warmth=type>=12?.5+.23*Math.sin(x*.18+z*.09)+.14*Math.sin(z*.25-x*.11)+(seed%13-6)*.024:(seed%13)/12;
      if(type===15)c.setRGB(1.08,tone,1.01);
      else if(type>=12)c.setRGB(tone*(.64+.72*warmth),tone,tone*(1.28-.62*warmth));
      else c.setRGB(tone*(.82+.57*warmth),tone,tone*(1.12-.43*warmth));
      instances.setColorAt(index,c);
    }
    // Compute the bounds during the tile's time slice, before first draw.
    instances.computeBoundingSphere();
    group.add(instances);
    yield;
  }
  return material;
}
