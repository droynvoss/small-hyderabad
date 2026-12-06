import * as T from 'three';
import { seededRandom } from './geo.mjs';
import { applyIllustratedMaterial } from './illustrated-material';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { shadeTrunk } from './shade-tree';
import { vegetationMesh } from './vegetation-mesh';

export type CanopySample=[x:number,z:number,heightMetres:number,radiusDecimetres:number];
export type CanopyTree={x:number;z:number;s:number;h:number;kind:string};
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

const greens=['#577d3e','#39734b','#96894f'];
const barkColors=['#746048','#79664e','#937a58'];

export function sandalwoodGeometry() {return treeShape(1,true,false,true);}

const closeCanopy=new Map<number,T.BufferGeometry>();
export function closeCanopyGeometry(variant:number) {
  let shape=closeCanopy.get(variant);
  if(!shape){shape=treeShape(variant,true,variant===0);closeCanopy.set(variant,shape);}
  return shape.clone();
}

export function* buildCanopyBatches(group:T.Group,trees:CanopyTree[],terrain:(x:number,z:number)=>number,coverage:SiteCoverage|undefined,close:boolean) {
  if(!trees.length)return;
  const cells=new Map<string,CanopyTree[]>();
  for(const tree of trees){
    const dry=tree.kind==='scrub'||tree.kind==='understory';
    const seed=Math.abs(Math.round(tree.x*97+tree.z*73));
    const kind=dry?2:(Math.abs(Math.round(tree.x*107+tree.z*77))%4===0?1:0);
    const cell=close?24:54;
    const mature=tree.h>.67&&!dry;
    const scanned=close&&mature&&seed%11===0;
    const detailedTree=(close||tree.kind==='survey-tree')&&mature&&seed%11<2;
    const detailedShrub=dry&&(close||tree.kind==='understory')&&seed%7===0;
    const shapeId=tree.kind==='sandalwood'?9:detailedTree?6:detailedShrub?7:close&&mature&&seed%11<5?8:kind+(scanned?3:0);
    const id=coverage||close?[Math.floor(tree.x/cell),Math.floor(tree.z/cell),shapeId].join(':'):String(shapeId);
    const batch=cells.get(id);
    if(batch)batch.push(tree);
    else cells.set(id,[tree]);
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
  applyIllustratedMaterial(material,1.05);
  if(coverage)applySiteCoverage(material,coverage,close);
  const shapes=new Map<number,T.BufferGeometry>();
  const o=new T.Object3D(),c=new T.Color();
  for(const [key,batch] of cells){
    const type=Number(key.at(-1));
    const shape=shapes.get(type)??(type===9?treeShape(1,close,false,true):type>=6?vegetationMesh(type===8?'broadleaf':type===6?'tree':'shrub')
      :treeShape(type%3,close,type>=3));
    shapes.set(type,shape);
    const instances=new T.InstancedMesh(shape,material,batch.length);
    for(const [index,tree] of batch.entries()){
      const {x,z,s,h,kind}=tree;
      const seed=Math.abs(Math.round(x*183+z*227));
      const wood=kind==='forest'||kind==='wood';
      const tone=(wood?.79:.86)+(seed%29)*.008;
      o.position.set(x,terrain(x,z),z);
      o.rotation.y=seed*2.39996;
      o.scale.set(s,h,s*(.86+(seed%19)*.012));
      o.updateMatrix();
      instances.setMatrixAt(index,o.matrix);
      instances.setColorAt(index,c.setRGB(tone,tone*(.95+(seed%11)*.009),tone*(.95+(seed%7)*.015)));
    }
    group.add(instances);
    yield;
  }
}
