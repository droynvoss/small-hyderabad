import survey from './isb-landscape-survey.json';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';

type Tree=[x:number,z:number,height:number,form:number];
const {frontage,wall,trees}=survey as {frontage:Ring[];wall:Ring[];trees:Tree[]};
const masonry=['#a29b88','#aba38f','#a49d8a'];
const foliage=['#516c4c','#627e51','#6a8153','#58774d','#738859','#447052'];

function wallPath(line:Ring) {
  const points:Ring=[line[0]];
  for(const end of line.slice(1)){
    const [x,z]=points[points.length-1],dx=end[0]-x,dz=end[1]-z;
    const segments=Math.ceil(Math.hypot(dx,dz)/1.24);
    for(let i=1;i<=segments;i++)points.push([x+dx*i/segments,z+dz*i/segments]);
  }
  return points;
}

function* masonryWall(art:SiteArt,line:Ring,plaster:boolean) {
  const points=wallPath(line);
  const depth=plaster?.047:.061,height=plaster?.234:.246;
  const edges=points.slice(1).map(([x,z],i)=>{
    const dx=x-points[i][0],dz=z-points[i][1],length=Math.hypot(dx,dz);
    return [-dz/length,dx/length];
  });
  const stations=points.map(([x,z],i)=>{
    const a=edges[Math.max(i-1,0)],b=edges[Math.min(i,edges.length-1)];
    const miter=depth/Math.max(1,1+a[0]*b[0]+a[1]*b[1]);
    return {x,z,u:(a[0]+b[0])*miter,v:(a[1]+b[1])*miter,y:art.floor(x,z)};
  });
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    const point=(station:typeof a,side:number,h:number,scale=1):Point3=>
      [station.x+side*station.u*scale,station.y+h,station.z+side*station.v*scale];
    const body=plaster?'#d9d5c4':masonry[Math.floor(i/4)%masonry.length];
    const coping=plaster?'#e2ddcb':'#bdb29a';
    for(const side of [-1,1]){
      const face=[point(a,side,-.085),point(b,side,-.085),point(b,side,height),point(a,side,height)];
      art.surface(side<0?face:face.reverse(),body);
      const cap=[point(a,side,height,1.10),point(b,side,height,1.10),
        point(b,side,height+.026,1.10),point(a,side,height+.026,1.10)];
      art.surface(side<0?cap:cap.reverse(),coping);
    }
    art.surface([point(a,-1,height+.026,1.10),point(b,-1,height+.026,1.10),
      point(b,1,height+.026,1.10),point(a,1,height+.026,1.10)],coping);
    if(i===1||i===stations.length-1||!plaster&&i%3===0){
      const pier=i===1?a:b;
      art.box(pier.x,pier.z,.142,.135,height+.090,pier.y-.048,body);
      art.box(pier.x,pier.z,.151,.150,.025,pier.y+height+.035,coping);
    }
    if(i%10===0)yield;
  }
  yield;
}

function campusTree(art:SiteArt,[x,z,h,form]:Tree,seed:number) {
  const y=art.floor(x,z),low=form===3;
  const stem=h*(low?.38:.58),turn=seed*2.39996;
  art.cylinder(x,z,h*.047,stem,y,'#79674f',6,h*.028,'canopy');
  const crowns=low?2:3;
  const spread=h*(form===0?.21:.15);
  for(let i=0;i<crowns;i++){
    const angle=turn+i*2.40;
    const size=h*(form===0?.32:form===1?.28:.25);
    art.rock(x+Math.cos(angle)*spread,z+Math.sin(angle)*spread,size,
      h*(.22+(i%2)*.045),y+stem+h*(i%3)*.052,foliage[(seed+i)%foliage.length],angle,'canopy');
  }
  if(!low)art.rock(x,z,h*.31,h*.27,y+h*.80,foliage[(seed+1)%foliage.length],turn,'canopy');
}

export function* drawIsbLandscape(art:SiteArt) {
  for(const line of wall)yield* masonryWall(art,line,false);
  for(const line of frontage)yield* masonryWall(art,line,true);
  for(const [i,tree] of trees.entries()){
    campusTree(art,tree,i);
    if(i%14===13)yield;
  }
}

