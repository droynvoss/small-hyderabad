import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CitySite } from './city-site-places';
import type { SiteArt } from './site-model-kit';
import { applySiteCoverage,type SiteCoverage } from './site-detail-fade';
import { createPedestrians } from './site-pedestrians';
import { gatePoint,numaishAisles,numaishWheel,numaishWheelTurn } from './numaish-layout';
const rimRadius=1.60;
const cabins=12;
const pose=new T.Object3D();
const tone=new T.Color();

function material(coverage:SiteCoverage,color:string,glow?:string) {
  const finish=new T.MeshStandardMaterial({
    color,roughness:.82,emissive:glow??'#000000',emissiveIntensity:glow ? .91 : 0,
  });
  applySiteCoverage(finish,coverage,true);
  return finish;
}

function batch(parts:T.BufferGeometry[]) {
  const mesh=mergeGeometries(parts);
  for(const part of parts)part.dispose();
  if(!mesh)throw new Error('Could not merge Numaish wheel geometry');
  return mesh;
}

function instances(geometry:T.BufferGeometry,coverage:SiteCoverage,color:string,count:number,glow?:string) {
  const mesh=new T.InstancedMesh(geometry,material(coverage,color,glow),count);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  return mesh;
}

function matrix(mesh:T.InstancedMesh,index:number,x:number,y:number,z:number,
  sx=1,sy=1,sz=1,heading=0,tilt=0) {
  pose.position.set(x,y,z);
  pose.rotation.set(tilt,heading,0);
  pose.scale.set(sx,sy,sz);
  pose.updateMatrix();
  mesh.setMatrixAt(index,pose.matrix);
}

function wheel(art:SiteArt,site:CitySite,coverage:SiteCoverage) {
  const root=new T.Group();
  const [x,z]=numaishWheel;
  root.position.set(x-site.center[0],art.floor(x,z)+1.868,z-site.center[1]);
  root.rotation.y=-numaishWheelTurn;
  const spinner=new T.Group();
  root.add(spinner);
  const rings:T.BufferGeometry[]=[],spokes:T.BufferGeometry[]=[];
  for(const v of [-.26,.26]){
    rings.push(new T.TorusGeometry(rimRadius,.018,6,48).translate(0,0,v));
    for(let i=0;i<cabins;i++){
      const t=i/cabins*2*Math.PI,c=Math.cos(t),s=Math.sin(t);
      spokes.push(new T.BoxGeometry(rimRadius,.023,.021).rotateZ(t).translate(c*rimRadius/2,s*rimRadius/2,v));
    }
  }
  spinner.add(new T.Mesh(batch(rings),material(coverage,'#e3d2aa')));
  spinner.add(new T.Mesh(batch(spokes),material(coverage,'#a66f60')));
  const bulbs=instances(new T.BoxGeometry(.049,.049,.045),coverage,'#e5bc6b',cabins*4,'#e7a95d');
  spinner.add(bulbs);
  for(let side=0;side<2;side++){
    for(let i=0;i<cabins*2;i++){
      const t=i/(cabins*2)*2*Math.PI;
      matrix(bulbs,i+side*cabins*2,rimRadius*Math.cos(t),rimRadius*Math.sin(t),side===0?-.28:.28);
    }
  }
  bulbs.instanceMatrix.needsUpdate=true;

  const seats=instances(new T.BoxGeometry(.255,.073,.182),coverage,'#ffffff',cabins);
  const covers=instances(new T.BoxGeometry(.275,.030,.196),coverage,'#e7d8b5',cabins);
  const rails=instances(new T.BoxGeometry(.023,.169,.022),coverage,'#5c6262',cabins*2);
  const tops=instances(new T.BoxGeometry(.041,.037,.54),coverage,'#646a64',cabins);
  const colors=['#b76e55','#679184','#d3a65c','#9d7c93'];
  for(let i=0;i<cabins;i++)seats.setColorAt(i,tone.set(colors[i%colors.length]));
  const parts=[seats,covers,rails,tops];
  root.add(...parts);

  return {group:root,update(time:number) {
    const rotation=time*.24;
    spinner.rotation.z=rotation;
    for(let i=0;i<cabins;i++){
      const t=rotation+i/cabins*2*Math.PI,x=rimRadius*Math.cos(t),y=rimRadius*Math.sin(t);
      matrix(tops,i,x,y,0);
      matrix(covers,i,x,y-.058,0);
      matrix(seats,i,x,y-.203,0);
      matrix(rails,i*2,x-.107,y-.106,0);
      matrix(rails,i*2+1,x+.107,y-.106,0);
    }
    for(const part of parts)part.instanceMatrix.needsUpdate=true;
  }};
}

export function createTenHeritageActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage) {
  if(site.id!=='numaish')return undefined;
  const group=new T.Group();
  group.name='site-activity';
  const fairWheel=wheel(art,site,coverage);
  const fairCrowd=createPedestrians(art,site.center,coverage,[
    ...numaishAisles.map((path,index)=>({
      path,count:index<2?24:index===2?10:6,speed:.115+index%3*.014,offset:.058,passing:.065,
    })),
    ...[-1.13,1.05].map(u=>({
      path:[gatePoint(u-.19,.76),gatePoint(u-.19,.21),gatePoint(u+.19,.21),gatePoint(u+.19,.76)],
      count:6,speed:.034,offset:.049,fixedPace:true,
    })),
    ...[-.54,.54].map(u=>({
      path:[gatePoint(u,-2.22),gatePoint(u,-4.44),gatePoint(u,-6.51)],
      count:9,speed:.081,offset:.048,passing:.082,
    })),
  ]);
  group.add(fairWheel.group,fairCrowd.group);
  const update=(time:number)=>{
    fairWheel.update(time);
    fairCrowd.update(time);
  };
  update(0);
  return {group,update,maxSpan:96};
}

