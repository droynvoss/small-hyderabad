import * as T from 'three';
import { pointInPolygon, seededRandom } from './geo.mjs';
import type { MapPoint } from './transit-data';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import crowns from './zoo-canopy.json';
import { shadeTrunk } from './shade-tree';
import { vegetationMesh } from './vegetation-mesh';
import { closeCanopyGeometry } from './kbr-canopy';

type Canopy = 'neem' | 'tamarind' | 'banyan' | 'palm';
type RailSample = {x:number;z:number};
type RoadClearance = (x:number,z:number,reach:number)=>boolean;

const canopyColors:Record<Canopy,[string,string,string]>={
  neem:['#24513a','#40713e','#74994d'],
  tamarind:['#3c5331','#5b7943','#909b4e'],
  banyan:['#224d37','#356841','#699653'],
  palm:['#2c5d42','#547e47','#8fa45b'],
};
const crown=new T.IcosahedronGeometry(1,0);
const up=new T.Vector3(0,1,0);
const dark=new T.Color(),light=new T.Color(),middleColor=new T.Color(),tint=new T.Color();
const turn=new T.Quaternion(),axis=new T.Vector3();

function lobe(art:SiteArt,x:number,z:number,y:number,radius:number,height:number,angle:number,type:Canopy) {
  const [shade,mid,bright]=canopyColors[type];
  dark.set(shade);middleColor.set(mid);light.set(bright);
  const geometry=crown.clone(),points=geometry.getAttribute('position');
  const color=new Float32Array(points.count*3);
  for(let i=0;i<points.count;i++){
    const h=points.getY(i),sun=points.getX(i)*.13-points.getZ(i)*.20;
    const t=T.MathUtils.clamp(.57+h*.48+sun,0,1);
    tint.copy(t<.55?dark:middleColor).lerp(t<.55?middleColor:light,t<.55?t/.55:(t-.55)/.45).toArray(color,i*3);
  }
  geometry.scale(radius,height,radius*.84).rotateY(angle).translate(x,y,z);
  geometry.setAttribute('color',new T.BufferAttribute(color,3));
  art.coloredGeometry(geometry,'canopy');
}

function bough(art:SiteArt,start:Point3,end:Point3,bottom:number,top:number,palette:string) {
  axis.set(end[0]-start[0],end[1]-start[1],end[2]-start[2]);
  const length=axis.length();
  if(length<.01)return;
  turn.setFromUnitVectors(up,axis.multiplyScalar(1/length));
  const geometry=new T.CylinderGeometry(top,bottom,length,5).applyQuaternion(turn)
    .translate((start[0]+end[0])*.5,(start[1]+end[1])*.5,(start[2]+end[2])*.5);
  const color=new Float32Array(geometry.getAttribute('position').count*3);
  tint.set(palette);
  for(let i=0;i<color.length;i+=3)tint.toArray(color,i);
  geometry.setAttribute('color',new T.BufferAttribute(color,3));
  art.coloredGeometry(geometry,'canopy');
}

function palmFrond(art:SiteArt,x:number,z:number,y:number,radius:number,height:number,angle:number,index:number) {
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const point=(u:number,v:number,h:number):Point3=>[x+cos*u*radius-sin*v*radius,y+h*height,z+sin*u*radius+cos*v*radius];
  const ridge=[point(0,0,0),point(.34,0,.12),point(.70,0,.072),point(1,0,-.17)];
  const colors=index%2?['#709558','#496d48']:['#8a9e61','#55794b'];
  for(const side of [-1,1]){
    const left=point(.35,side*.18,.038),right=point(.68,side*.104,.025);
    const page=(points:Point3[])=>{
      art.surface(points,colors[side<0?0:1],'canopy');
      art.surface([...points].reverse(),colors[1],'canopy');
    };
    page([ridge[0],ridge[1],left]);
    page([ridge[1],ridge[2],right,left]);
    page([ridge[2],ridge[3],right]);
  }
}

export function zooTree(art:SiteArt,x:number,z:number,height:number,radius:number,type:Canopy,tier=1) {
  const random=seededRandom(Math.round(x*19897+z*83737)),y=art.floor(x,z),a=random()*Math.PI*2;
  if(type==='palm'){
    const leanX=radius*.21*Math.cos(a),leanZ=radius*.21*Math.sin(a);
    const base:Point3=[x+leanX*.4,y+height*.60,z+leanZ*.4], top:Point3=[x+leanX,y+height*.91,z+leanZ];
    bough(art,[x,y,z],base,height*.039,height*.029,'#907b64');
    bough(art,base,top,height*.029,height*.023,'#a08a70');
    for(let i=0;i<7+tier;i++)palmFrond(art,...[top[0],top[2],top[1]] as const,
      radius*(.92+random()*.26),height,a+i*Math.PI*2/(7+tier),i);
    lobe(art,top[0],top[2],top[1],radius*.18,height*.081,a,'palm');
    return;
  }
  const broad=type==='banyan',flat=type==='tamarind',shaft=flat?.64:broad?.49:.57;
  if(broad&&tier&&height>.80&&Math.abs(Math.round(x*97+z*73))%3===0){
    art.coloredGeometry(vegetationMesh('tree').scale(radius,height,radius).rotateY(a).translate(x,y,z),'canopy');
    return;
  }
  if(flat&&tier&&height>.76&&Math.abs(Math.round(x*173-z*59))%3===0){
    art.coloredGeometry(vegetationMesh('broadleaf').scale(radius,height,radius).rotateY(a).translate(x,y,z),'canopy');
    return;
  }
  if(tier&&height>.65){
    art.coloredGeometry(closeCanopyGeometry(broad?0:flat?1:2).scale(radius,height,radius)
      .rotateY(a).translate(x,y,z),'canopy');
    return;
  }
  const root:Point3=[x,y,z], fork:Point3=[x+Math.cos(a)*radius*.12,y+height*shaft,z+Math.sin(a)*radius*.12];
  if(tier&&broad){
    art.coloredGeometry(shadeTrunk('#82765f',radius*.79,height).rotateY(a).translate(x,y,z),'canopy');
  }else{
    bough(art,root,fork,height*(broad?.084:.050),height*.027,broad?'#82765f':'#8d795f');
  }
  const count=flat?4+tier:3+tier;
  for(let i=0;i<count;i++){
    const angle=a+Math.PI*2*i/count+(random()-.5)*.26;
    const d=radius*(.35+random()*.26),cx=x+Math.cos(angle)*d,cz=z+Math.sin(angle)*d;
    const h=height*(.73+random()*.10);
    if(i<(tier===2?4:2))bough(art,fork,[cx,y+h,cz],height*.030,height*.012,'#7d705a');
    lobe(art,cx,cz,y+h,radius*(.55+random()*.17),height*(flat?.135:.19),angle,type);
  }
  lobe(art,fork[0],fork[2],y+height*.89,radius*(broad?.63:.54),height*(flat?.13:.19),a+.34,type);
  if(!broad||tier<2)return;
  for(let i=0;i<3;i++){
    const angle=a+i*2.36,dx=Math.cos(angle)*radius*.54,dz=Math.sin(angle)*radius*.54;
    const foot=art.floor(x+dx*.62,z+dz*.62);
    bough(art,[x+dx, y+height*.70,z+dz],[x+dx*.62,foot,z+dz*.62],height*.010,height*.016,'#76664e');
  }
}

export function zooReeds(art:SiteArt,x:number,z:number,height:number,angle:number,offset=.10) {
  const ground=art.floor(x,z)+offset;
  for(let leaf=0;leaf<5;leaf++){
    const a=angle+leaf*2.399,dx=Math.cos(a)*height,dz=Math.sin(a)*height;
    const tip:[number,number,number]=[x+dx*.53,ground+height*(.64+(leaf%3)*.18),z+dz*.53];
    art.surface([[x-dz*.15,ground,z+dx*.15],[x+dz*.14,ground+.012,z-dx*.14],tip],
      ['#687944','#859354','#a9a46b','#596f48','#938f58'][leaf]);
  }
}

type Segment={ x:number;z:number;dx:number;dz:number;lengthSquared:number };

export function segmentClearance(paths:readonly Ring[],maxDistance:number) {
  const spacing=6,index=new Map<string,Segment[]>();
  const cell=(x:number,z:number)=>`${x}:${z}`;
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i];
    const dx=a-x,dz=b-z,lengthSquared=dx*dx+dz*dz;
    if(lengthSquared<.0001)continue;
    const segment={x,z,dx,dz,lengthSquared};
    for(let row=Math.floor((Math.min(z,b)-maxDistance)/spacing);row<=Math.floor((Math.max(z,b)+maxDistance)/spacing);row++){
      for(let col=Math.floor((Math.min(x,a)-maxDistance)/spacing);col<=Math.floor((Math.max(x,a)+maxDistance)/spacing);col++){
        const key=cell(col,row),segments=index.get(key)??[];
        if(!segments.length)index.set(key,segments);
        segments.push(segment);
      }
    }
  }
  return (x:number,z:number)=>{
    let distanceSquared=maxDistance*maxDistance;
    for(const p of index.get(cell(Math.floor(x/spacing),Math.floor(z/spacing)))??[]){
      const u=T.MathUtils.clamp(((x-p.x)*p.dx+(z-p.z)*p.dz)/p.lengthSquared,0,1);
      distanceSquared=Math.min(distanceSquared,(x-p.x-u*p.dx)**2+(z-p.z-u*p.dz)**2);
    }
    return Math.sqrt(distanceSquared);
  };
}

export function *buildZooGrove(art:SiteArt,paths:Ring[],rail:RailSample[],safariRoad:RoadClearance,
    enclosures:Ring[],structures:readonly MapPoint[],water:Ring) {
  const path=segmentClearance(paths,2),track=segmentClearance([rail.map(({x,z})=>[x,z])],2);
  const enclosed=(x:number,z:number)=>enclosures.some(ring=>pointInPolygon(x,z,ring));
  const reserved=(x:number,z:number)=>structures.some(([a,b])=>(a-x)**2+(b-z)**2<1.26);
  const canopyIndex=new Map<string,{x:number;z:number}[]>(), cellSize=6;
  for(const [x,z] of crowns){
    const key=`${Math.floor(x/cellSize)}:${Math.floor(z/cellSize)}`;
    const cell=canopyIndex.get(key);
    if(cell)cell.push({x,z});
    else canopyIndex.set(key,[{x,z}]);
  }
  let planted=0;
  for(const [x,z,height,crownWidth] of crowns){
    if(path(x,z)<.55||track(x,z)<.46||safariRoad(x,z,.61)||reserved(x,z)||enclosed(x,z))continue;
    const random=seededRandom(Math.round(x*4593+z*2217));
    const highlight=x>-216&&x<-133&&z>558&&z<650;
    const treeHeight=Math.max(.36,Math.min(height*.100,2.32));
    const col=Math.floor(x/cellSize), row=Math.floor(z/cellSize);
    let neighbours=0;
    for(let j=row-1;j<=row+1;j++)for(let i=col-1;i<=col+1;i++){
      for(const p of canopyIndex.get(`${i}:${j}`)??[]){
        if((p.x-x)**2+(p.z-z)**2<25)neighbours++;
      }
    }
    const grove=neighbours>=6;
    const spread=(grove?1.22:1)*(.94+random()*.22);
    const radius=Math.min(treeHeight*.88+.18,Math.max(.21,crownWidth*.015*spread));
    const secondary=random();
    const type:Canopy=secondary<.06?'palm':secondary<.29?'banyan':secondary<.57?'tamarind':'neem';
    zooTree(art,x,z,treeHeight,radius,type,highlight?1:0);
    if(grove&&planted%3===0){
      // Layer low foliage beneath connected canopy pockets. Leave sunny clearings readable.
      const angle=random()*Math.PI*2;
      for(let patch=0;patch<3;patch++){
        const a=angle+patch*2.39,d=radius*(.63+random()*.51);
        const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d;
        if(path(u,v)<.65||track(u,v)<.59||safariRoad(u,v,.67)||enclosed(u,v)||reserved(u,v)||pointInPolygon(u,v,water))continue;
        const breadth=.16+random()*.25,y=art.floor(u,v);
        lobe(art,u,v,y+.10,breadth,.12,a,type);
        lobe(art,u+Math.cos(a)*breadth*.58,v+Math.sin(a)*breadth*.58,y+.091,breadth*.72,.079,a+.33,'neem');
        zooReeds(art,u,v,.15+random()*.12,a,.024);
      }
    }else if(highlight&&planted%2===0){
      const a=random()*Math.PI*2,dx=Math.cos(a)*radius*.62,dz=Math.sin(a)*radius*.62;
      if(path(x+dx,z+dz)>.48&&track(x+dx,z+dz)>.42&&!pointInPolygon(x+dx,z+dz,water)){
        zooReeds(art,x+dx,z+dz,.16+random()*.16,a,.015);
        if(planted%4===0)art.grade(oval(x,z,radius*.66,radius*.48,7,a),.067,secondary<.5?'#879363':'#92976b');
      }
    }
    if(++planted%10===0)yield;
  }
}
