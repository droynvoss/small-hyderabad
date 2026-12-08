import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { letters as facadeGlyphs } from './hitec-facade';
import type { HitecOffice, Point, Profile } from './hitec-office-data';
export { hitecOffices } from './hitec-office-data';

type Point3 = readonly [number, number, number];

type Finish = 'glass' | 'metal' | 'stone' | 'plant';
type Surfaces = { positions:number[]; colors:number[]; lighting:number[] };
type Wall = { a:Point; b:Point; normal:Point; length:number; index:number };

const materials: Record<Finish,T.MeshStandardMaterial> = {
  glass: new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.19,side:T.DoubleSide}),
  metal: new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.23,side:T.DoubleSide}),
  stone: new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}),
  plant: new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}),
};

const colors = new Map<string,T.Color>();

function walls(plan:readonly Point[]):Wall[] {
  const area=plan.reduce((sum,a,i)=>{
    const b=plan[(i+1)%plan.length];
    return sum+a[0]*b[1]-a[1]*b[0];
  },0);
  const side=Math.sign(area);
  return plan.map<Wall>((a,index)=>{
    const b=plan[(index+1)%plan.length];
    const dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
    return {a,b,length,normal:[side*dz/length,-side*dx/length],index};
  }).filter(wall=>wall.length>.018);
}

function onWall(wall:Wall,t:number,y:number,offset=0):Point3 {
  return [T.MathUtils.lerp(wall.a[0],wall.b[0],t)+wall.normal[0]*offset,y,
    T.MathUtils.lerp(wall.a[1],wall.b[1],t)+wall.normal[1]*offset];
}

class OfficeSurfaces {
  private readonly surfaces = new Map<Finish,Surfaces>();

  triangle(a:Point3,b:Point3,c:Point3,finish:Finish,color:string,lighting=0) {
    let bucket=this.surfaces.get(finish);
    if(!bucket){
      bucket={positions:[],colors:[],lighting:[]};
      this.surfaces.set(finish,bucket);
    }
    let tint=colors.get(color);
    if(!tint){
      tint=new T.Color(color);
      colors.set(color,tint);
    }
    bucket.positions.push(...a,...b,...c);
    for(let vertex=0;vertex<3;vertex++){
      bucket.colors.push(tint.r,tint.g,tint.b);
      if(finish==='glass')bucket.lighting.push(lighting);
    }
  }

  quad(a:Point3,b:Point3,c:Point3,d:Point3,finish:Finish,color:string,lighting=0) {
    this.triangle(a,b,c,finish,color,lighting);
    this.triangle(a,c,d,finish,color,lighting);
  }

  face(wall:Wall,left:number,right:number,y0:number,y1:number,finish:Finish,color:string,offset=0,lighting=0) {
    this.quad(onWall(wall,left,y0,offset),onWall(wall,left,y1,offset),
      onWall(wall,right,y1,offset),onWall(wall,right,y0,offset),finish,color,lighting);
  }

  stripe(wall:Wall,t0:number,y0:number,t1:number,y1:number,width:number,finish:Finish,color:string,offset=.021) {
    const dx=(t1-t0)*wall.length,dy=y1-y0;
    const length=Math.hypot(dx,dy);
    const dt=-dy*width/(2*length*wall.length), dh=dx*width/(2*length);
    this.quad(onWall(wall,t0+dt,y0+dh,offset),onWall(wall,t1+dt,y1+dh,offset),
      onWall(wall,t1-dt,y1-dh,offset),onWall(wall,t0-dt,y0-dh,offset),finish,color);
  }

  slab(plan:readonly Point[],base:number,top:number,color:string,finish:Finish='stone') {
    const vertices=plan.map(([x,z])=>new T.Vector2(x,z));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(vertices,[])) {
      this.triangle([plan[a][0],top,plan[a][1]],[plan[b][0],top,plan[b][1]],[plan[c][0],top,plan[c][1]],finish,color);
      this.triangle([plan[c][0],base,plan[c][1]],[plan[b][0],base,plan[b][1]],[plan[a][0],base,plan[a][1]],finish,color);
    }
    for(const wall of walls(plan))this.face(wall,0,1,base,top,finish,color);
  }

  box(x:number,z:number,width:number,depth:number,base:number,top:number,color:string,finish:Finish='stone') {
    this.slab(rectangle(width,depth,x,z),base,top,color,finish);
  }

  finish(group:T.Group,coverage?:SiteCoverage) {
    const night={value:0};
    group.userData.officeNight=night;
    for(const [finish,surfaces] of this.surfaces){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(surfaces.positions,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(surfaces.colors,3));
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const material=materials[finish].clone();
      if(finish==='glass'){
        geometry.setAttribute('officePaneLight',new T.Float32BufferAttribute(surfaces.lighting,1));
        applyOfficeLights(material,night);
      }
      if(coverage)applySiteCoverage(material,coverage,true);
      const mesh=new T.Mesh(geometry,material);
      mesh.name=`${finish} surfaces`;
      group.add(mesh);
    }
  }
}

function applyOfficeLights(material:T.MeshStandardMaterial,night:{value:number}) {
  material.customProgramCacheKey=()=> 'office-pane-light';
  material.onBeforeCompile=shader=>{
    shader.uniforms.officeNight=night;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nattribute float officePaneLight;\nvarying float paneLight;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\npaneLight = officePaneLight;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      '#include <common>\nuniform float officeNight;\nvarying float paneLight;')
      .replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n' +
        'totalEmissiveRadiance += abs(paneLight) * officeNight * ' +
        'mix(vec3(1.0, 0.66, 0.36), vec3(0.78, 0.88, 1.0), step(paneLight, 0.0));');
  };
}

function rectangle(width:number,depth:number,x=0,z=0):readonly Point[] {
  return [[x-width/2,z-depth/2],[x+width/2,z-depth/2],[x+width/2,z+depth/2],[x-width/2,z+depth/2]];
}

function scale(plan:readonly Point[],xScale:number,zScale=xScale,moveX=0,moveZ=0):readonly Point[] {
  return plan.map(([x,z])=>[x*xScale+moveX,z*zScale+moveZ]);
}

type Curtain = {
  glass: readonly string[];
  spandrel: string;
  frame: string;
  bay: number;
  sill: number;
};

function curtain(draw:OfficeSurfaces, plan:readonly Point[], lower:number, upper:number, count:number, facade:Curtain) {
  const story=(upper-lower)/count;
  for(const wall of walls(plan)){
    const bays=Math.max(1,Math.round(wall.length/facade.bay));
    const mullion=.018/wall.length;
    for(let floor=0;floor<count;floor++){
      const bottom=lower+floor*story;
      const sill=bottom+story*facade.sill;
      draw.face(wall,0,1,bottom,sill,'metal',facade.spandrel);
      for(let bay=0;bay<bays;bay++){
        const index=(wall.index*5+bay*3+Math.floor(floor/4)+(floor>count*.72?2:0))%facade.glass.length;
        const circuit=(wall.index*11+Math.floor(bay/2)*7+floor*13+Math.floor(floor/4)*3)%23;
        const glow=circuit<8?(circuit<3?-.24:.29):circuit===19?.12:0;
        draw.face(wall,bay/bays,(bay+1)/bays,sill,bottom+story,'glass',facade.glass[index],0,glow);
      }
    }
    for(let bay=1;bay<bays;bay++){
      draw.face(wall,bay/bays-mullion,bay/bays+mullion,lower,upper,'metal',facade.frame,.013);
    }
  }
}

const blueCurtain: Curtain = {
  glass:['#5d859c','#6c90a1','#7397a8','#55778e','#68899e'],spandrel:'#5d737c',frame:'#9aafb3',bay:.57,sill:.18,
};

function parapet(draw:OfficeSurfaces, plan:readonly Point[], height:number,size:number,color:string){
  for(const wall of walls(plan))draw.face(wall,0,1,height,height+size,'metal',color,.009);
}

function roofEquipment(draw:OfficeSurfaces,x:number,z:number,w:number,d:number,y:number){
  draw.box(x,z,w,d,y,y+.19,'#8c9a9a','metal');
  draw.box(x,z,w*.82,d*.83,y+.19,y+.242,'#acb8b4','metal');
  for(const offset of [-.26,0,.26])draw.box(x+offset*w,z,w*.12,d*.72,y+.242,y+.266,'#626f70','metal');
}

function lobby(draw:OfficeSurfaces, plan:readonly Point[], upper:number, color:string, polished='#cbc6b9') {
  draw.slab(plan,-.38,.092,polished);
  for(const wall of walls(plan)){
    const columns=Math.max(2,Math.ceil(wall.length/1.10));
    for(let bay=0;bay<columns;bay++){
      draw.face(wall,bay/columns,(bay+1)/columns,.12,upper-.043,'glass',color,0,
        (bay+wall.index)%4===0?.12:.42);
    }
    for(let i=0;i<columns;i++){
      const [x,,z]=onWall(wall,(i+.5)/columns,0,.021);
      draw.box(x,z,.077,.085,.10,upper,polished);
    }
  }
}

function tHub(draw:OfficeSurfaces, site:HitecOffice){
  const floor=site.height/10;
  const podium=scale(site.plan,1,.98);
  draw.slab(podium,-.38,.09,'#afb2a5');
  const core=scale(site.plan,.72,.89,-.12,-.07);
  lobby(draw,core,floor*1.17,'#47747b','#a9ac9f');
  curtain(draw,core,floor*1.17,floor*9.00,7,{...blueCurtain,
    glass:['#465d61','#587472','#698180'],spandrel:'#526768',frame:'#758888',sill:.12});
  for(const x of [-1.57,1.43])for(const z of [-3.16,3.30]){
    draw.box(x,z,.30,.34,.095,floor*6.82,'#a5a7a0');
  }
  // Two offset cantilevers leave a visibly recessed glass band between them.
  const volumes=[
    {plan:scale(site.plan,1.46,1.016,.46,-.05),lower:floor*2.22,upper:floor*5.96,rows:4},
    {plan:scale(site.plan,1.33,.931,-.46,.03),lower:floor*6.62,upper:site.height,rows:4},
  ];
  for(const [layer,{plan,lower,upper,rows}] of volumes.entries()){
    draw.slab(plan,lower,upper,'#7f8a88','metal');
    for(const wall of walls(plan)){
      const bays=Math.ceil(wall.length/.49);
      const rowHeight=(upper-lower)/rows;
      for(let row=0;row<rows;row++)for(let bay=0;bay<bays;bay++){
        const left=(bay+.036)/bays,right=(bay+.964)/bays;
        const low=lower+row*rowHeight+.055,high=low+rowHeight-.085;
        const glaze=(bay+row*2+wall.index)%7===0||row===0&&bay%4===0;
        draw.face(wall,left,right,low,high,glaze?'glass':'metal',
          glaze?'#506d74':(bay+row+layer)%3===0?'#9fa8a2':'#8a9591',.022,glaze&&((bay+row)%4!==1)?-.36:0);
        if(!glaze){
          for(let seam=1;seam<=3;seam++){
            const mid=left+(right-left)*seam/4;
            const half=.0054/wall.length;
            draw.face(wall,mid-half,mid+half,low,high,'metal','#778580',.027);
          }
        }
      }
      draw.face(wall,0,1,lower+.024,lower+.070,'metal','#c3c9be',.033);
      draw.face(wall,.045,.955,lower+.035,lower+.051,'glass','#a4b7b3',.037,-.46);
    }
  }
  const signWall=walls(volumes[1].plan)[2];
  const signPoint=(angle:number,radius:number)=>onWall(signWall,.19+Math.cos(angle)*radius/signWall.length,
    site.height-.49+Math.sin(angle)*radius,.031);
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,b=(i+1)*Math.PI/9;
    draw.triangle(signPoint(a,0),signPoint(a,.227),signPoint(b,.227),'metal','#a95551');
  }
  draw.box(0,-1.05,site.width*.76,site.depth*.28,site.height,site.height+.024,'#5f777c','glass');
  for(const z of [-2.02,-1.56,-1.09,-.63,-.15])draw.box(0,z,site.width*.77,.034,site.height+.024,site.height+.055,'#bbc1b9','metal');
  roofEquipment(draw,-.45,2.75,1.51,1.09,site.height);
}

function galaxy(draw:OfficeSurfaces, site:HitecOffice){
  lobby(draw,site.plan,.86,'#3f636f','#bfc5bc');
  curtain(draw,site.plan,.86,site.height-.22,site.floors-2,{...blueCurtain,
    glass:['#597f97','#6d97aa','#506d86','#789ca9','#658c9d'],spandrel:'#627a8b',frame:'#879eaa',bay:.63});
  for(const wall of walls(site.plan).filter(w=>w.length>site.width*.8)){
    for(let row=0;row<4;row++){
      const y0=.94+row*2.20,y1=y0+2.18;
      for(let bay=0;bay<8;bay++){
        const left=.05+bay*.112,right=left+.111, middle=(left+right)*.5;
        draw.stripe(wall,left,y0,middle,y1,.043,'metal','#b49d75',.031);
        draw.stripe(wall,middle,y1,right,y0,.043,'metal','#b49d75',.031);
      }
    }
    draw.face(wall,.479,.522,.86,site.height-.29,'glass','#4e7188',.027);
  }
  draw.slab(site.plan,site.height-.23,site.height,'#9ba9a7','metal');
  parapet(draw,site.plan,site.height-.14,.14,'#859d9e');
  for(const x of [-6.25,-2.05,2.35,6.10])roofEquipment(draw,x,.21,2.03,1.45,site.height);
}

function skyview(draw:OfficeSurfaces, site:HitecOffice){
  const podium=scale(site.plan,1.04,1.008);
  lobby(draw,podium,1.36,'#526c74','#b6bdb5');
  draw.slab(podium,1.32,1.46,'#a3afad','metal');
  curtain(draw,site.plan,1.46,site.height-.13,site.floors,{...blueCurtain,
    glass:['#496e84','#62889d','#71949f','#426475'],frame:'#789297',spandrel:'#5e7b87',bay:.52});
  // Grouped perforated aluminium screens trace the rising bands on each long elevation.
  for(const wall of walls(site.plan)){
    const bays=Math.ceil(wall.length/.52);
    for(let i=0;i<bays;i++){
      const center=(i+.5)/bays;
      const distance=Math.abs(center-.53);
      const wave=1-Math.abs((center*3.1+wall.index*.16)%1-.5)*2;
      const low=1.47+distance*3.10+(i%4)*.113;
      const high=site.height-.20-(1-wave)*2.87;
      if(i%5!==0){
        const half=.072/wall.length;
        draw.face(wall,center-half,center+half,low,high,'metal',i%3===0?'#a6b5b7':'#c3c9c5',.047);
        draw.face(wall,center+half*.50,center+half*.78,low,high,'metal','#849c9f',.051);
      }
    }
  }
  draw.slab(site.plan,site.height-.15,site.height,'#9faead','metal');
  parapet(draw,site.plan,site.height-.11,.11,'#8ea6aa');
  for(const z of [-5.35,-2.85,2.60,5.22])roofEquipment(draw,0,z,2.67,1.18,site.height);
}

function parkCube(draw:OfficeSurfaces, site:HitecOffice){
  const canopy=scale(site.plan,1.048);
  lobby(draw,site.plan,.87,'#466975','#c3c8bf');
  draw.slab(canopy,.84,1.01,'#d9dcd2','metal');
  curtain(draw,site.plan,1.01,site.height-.19,site.floors-2,{...blueCurtain,
    glass:['#4e819e','#699cb1','#6290a0','#4e7188'],spandrel:'#667d90',frame:'#a7bdc0',sill:.11,bay:.52});
  for(const wall of walls(site.plan)){
    if(wall.length<1.4)continue;
    for(let i=1;i<8;i++){
      const x=i/8;
      draw.face(wall,x-.008,x+.008,1.11,site.height-.20,'metal',i%3===0?'#c6d2cc':'#9caeac',.027);
    }
  }
  draw.slab(site.plan,site.height-.26,site.height,'#8f9f9e','metal');
  parapet(draw,site.plan,site.height-.23,.23,'#a1b7b7');
  roofEquipment(draw,0,0,2.20,1.92,site.height);
}

function parkArc(draw:OfficeSurfaces, site:HitecOffice){
  lobby(draw,site.plan,.64,'#3f6c7f','#c8d0c8');
  draw.slab(scale(site.plan,1.028),.61,.75,'#d5d9cb','metal');
  curtain(draw,site.plan,.75,site.height-.24,site.floors-1,{...blueCurtain,
    glass:['#44748c','#558ba4','#679bb3','#52849c','#6ca1b4'],spandrel:'#668e9d',frame:'#839ea7',sill:.13,bay:.52});
  for(const wall of walls(site.plan)){
    const count=Math.ceil(wall.length/.84);
    for(let i=1;i<count;i++){
      const x=i/count;
      draw.face(wall,x-.030/wall.length,x+.030/wall.length,.79,site.height-.20,'metal',
        wall.index>=9?'#aabdba':'#8ea9ae',.031);
    }
  }
  draw.slab(site.plan,site.height-.25,site.height,'#99abaa','metal');
  const skylight: Point[]=[[-4.72,4.95],[-4.52,1.44],[-2.86,-2.13],[.62,-5.21],[2.77,-5.86],
    [3.12,-5.49],[.96,-4.55],[-2.29,-1.67],[-3.96,1.57],[-4.19,5.00]];
  draw.slab(skylight,site.height,site.height+.042,'#638593','glass');
  parapet(draw,site.plan,site.height-.25,.25,'#a2b9b7');
  roofEquipment(draw,-2.85,3.20,1.30,1.84,site.height);
  roofEquipment(draw,1.85,-2.96,1.58,1.12,site.height);
}

function twitza(draw:OfficeSurfaces, site:HitecOffice){
  const ground=scale(site.plan,1,1.023);
  draw.slab(ground,-.45,.10,'#bebeb2');
  for(const wall of walls(ground))for(let deck=0;deck<4;deck++){
    const y=.09+deck*.196;
    if(wall.index===0||wall.index===2){
      draw.face(wall,.11,.89,y,y+.13,'metal','#5c6966',.021);
      draw.face(wall,.14,.86,y+.035,y+.069,'glass','#889890',.024,-.14);
    }
  }
  lobby(draw,scale(site.plan,.58,.74),.96,'#486b69','#babeb0');
  for(const x of [-3.30,-1.66,1.66,3.30])for(const z of [-2.27,2.27]){
    draw.box(x,z,.17,.20,.10,.94,'#dddcd0');
  }
  draw.slab(ground,.90,1.03,'#d7d8cc','metal');
  curtain(draw,site.plan,1.03,site.height-.61,site.floors-2,{...blueCurtain,
    glass:['#577d7a','#628b85','#7a9e92','#5c8680','#6d958a'],spandrel:'#bac6bb',frame:'#9fada2',bay:.65,sill:.22});
  const upper=scale(site.plan,.89,.94,-.17,-.08);
  curtain(draw,upper,site.height-.61,site.height-.12,2,{...blueCurtain,
    glass:['#5e8783','#6d958d','#769a90'],spandrel:'#c1cbc1',frame:'#a6b8ab',bay:.59,sill:.22});
  draw.slab(upper,site.height-.12,site.height,'#a7aea2','metal');
  roofEquipment(draw,.08,0,2.14,1.14,site.height);
}

function commerzone(draw:OfficeSurfaces, site:HitecOffice){
  lobby(draw,site.plan,.86,'#487580','#bfc2b2');
  curtain(draw,site.plan,.86,site.height-.18,site.floors-1,{...blueCurtain,
    glass:['#527e95','#6795a9','#5f879e','#7c9eaa'],spandrel:'#687e88',frame:'#91afb9',bay:.61,sill:.18});
  for(const wall of walls(site.plan)){
    const groups=Math.max(1,Math.round(wall.length/4.8));
    for(let i=0;i<groups;i++){
      const a=i/groups+.022,b=(i+1)/groups-.022;
      const frame=.089/wall.length;
      for(const x of [a,b])draw.face(wall,x-frame,x+frame,1.12,site.height-.38,'metal','#d4d9d0',.033);
      for(const y of [1.12,site.height*.53,site.height-.44])draw.face(wall,a,b,y,y+.116,'metal','#d4d9d0',.038);
    }
  }
  draw.slab(site.plan,site.height-.18,site.height,'#a2aaa3','metal');
  parapet(draw,site.plan,site.height-.16,.16,'#8fa2a8');
  roofEquipment(draw,-.62,-4.28,2.03,2.11,site.height);
  roofEquipment(draw,2.12,4.92,2.70,1.27,site.height);
  draw.box(3.84,4.58,1.25,.59,site.height,site.height+.045,'#7f9675','plant');
}

function knowledgeCourt(draw:OfficeSurfaces, site:HitecOffice){
  lobby(draw,site.plan,.67,'#4d6c79','#bfbfb1');
  curtain(draw,site.plan,.67,site.height-.16,site.floors-1,{...blueCurtain,
    glass:['#4d758d','#648ca3','#52788b','#7194a4'],frame:'#8da6af',spandrel:'#617784',bay:.60,sill:.19});
  for(const wall of walls(site.plan)){
    const columns=Math.max(2,Math.round(wall.length/1.88));
    const width=.073/wall.length;
    for(let i=0;i<columns;i++){
      const x=(i+.5)/columns;
      draw.face(wall,x-width,x+width,.71,site.height-.24,'stone',i%3===0?'#c2bbab':'#9ca9a5',.039);
    }
    draw.face(wall,0,1,site.height-.42,site.height-.18,'metal','#a5afaa',.044);
  }
  draw.slab(site.plan,site.height-.16,site.height,'#a5aeaa','metal');
  roofEquipment(draw,-3.84,.65,1.25,2.16,site.height);
  roofEquipment(draw,4.72,-.68,1.32,2.11,site.height);
  draw.box(.23,-3.45,1.95,.59,site.height,site.height+.051,'#839575','plant');
}

function knowledgeSpine(draw:OfficeSurfaces, site:HitecOffice){
  lobby(draw,site.plan,.74,'#4b707b','#cdc7b4');
  curtain(draw,site.plan,.74,site.height-.17,site.floors-1,{...blueCurtain,
    glass:['#537f92','#6b929d','#769faa','#5c8699'],spandrel:'#727f80',frame:'#9baead',bay:.59,sill:.18});
  for(const wall of walls(site.plan)){
    const count=Math.max(1,Math.round(wall.length/3.05));
    for(let i=0;i<count;i++){
      const x=(i+.53)/count, band=.113/wall.length;
      draw.face(wall,x-band,x+band,.67,site.height-.20,'stone','#b4aa94',.049);
      draw.face(wall,x+band,x+band*1.48,.67,site.height-.20,'metal','#d0c7b5',.057);
    }
  }
  draw.slab(site.plan,site.height-.17,site.height,'#adb1a7','metal');
  roofEquipment(draw,-1.11,-4.64,1.28,1.43,site.height);
  roofEquipment(draw,.77,7.10,1.42,2.04,site.height);
  draw.box(-.73,.18,.99,3.61,site.height,site.height+.065,'#91a184','plant');
}


function campusOffice(draw:OfficeSurfaces,site:HitecOffice){
  const stone=site.style==='stone',fins=site.style==='fins',diamond=site.style==='diamond',inset=site.style==='inset';
  const lower=site.id.startsWith('avance-')?.88:.65;
  const base=scale(site.plan,1.012);
  lobby(draw,site.plan,lower,stone?'#587379':'#45616a',stone?'#c6c1ae':'#a9a89a');
  draw.slab(base,lower-.065,lower+.085,stone?'#c5c1b4':'#a5afb0','metal');
  curtain(draw,site.plan,lower+.085,site.height-.21,site.floors-2,{
    ...blueCurtain,glass:diamond?['#82908a','#aaa68b','#858d86','#929b8f']:stone?['#597984','#638996','#78999f','#5d818e']:blueCurtain.glass,
    spandrel:fins?'#4b6578':stone?'#aba99b':'#729298',bay:fins?.43:.59,sill:stone?.27:.14,
  });
  for(const wall of walls(site.plan)){
    const columns=Math.max(1,Math.round(wall.length/(fins?.83:1.55)));
    for(let i=0;i<columns;i++){
      const t=(i+.5)/columns,w=(fins?.062:.095)/wall.length;
      if(stone||fins){
        draw.face(wall,t-w,t+w,lower+.09,site.height-.22,stone?'stone':'metal',stone?'#babaae':'#9eb3b5',.033);
      }
      if(wall.length>2.0){
        draw.face(wall,t-w,t+w,.09,lower-.07,'stone','#b6b7aa',.043);
      }
    }
    if(diamond&&wall.length>1.3){
      for(const t of [0,.25,.5,.75]){
        draw.stripe(wall,t,lower+.10,t+.25,site.height-.24,.022,'metal','#586971',.040);
        draw.stripe(wall,t+.25,lower+.10,t,site.height-.24,.022,'metal','#586971',.040);
      }
    }else if(!stone&&!fins&&!inset){
      for(const y of [site.height*.39,site.height*.70,site.height-.3]){
        draw.face(wall,.01,.99,y,y+.055,'metal','#b5c3bd',.043);
      }
    }
  }
  if(inset){
    const frontage=walls(site.plan).reduce((a,b)=>a.normal[1]>b.normal[1]?a:b);
    const y=site.height*.73,half=.79/frontage.length;
    draw.face(frontage,.5-half,.5+half,y,y+1.05,'glass','#324a5c',.040,-.06);
    for(const v of [.5-half,.5+half])draw.face(frontage,v-.048/frontage.length,v+.048/frontage.length,y-.05,y+1.10,'metal','#aca797',.056);
    for(const v of [y-.05,y+1.05])draw.face(frontage,.5-half,.5+half,v,v+.053,'metal','#aca797',.059);
  }
  draw.slab(site.plan,site.height-.22,site.height,'#a5adab','metal');
  parapet(draw,site.plan,site.height-.075,.120,'#a6aba3');
  const [rx,rz]=site.plan.reduce(([ax,az],[x,z])=>[ax+x/site.plan.length,az+z/site.plan.length],[0,0]);
  roofEquipment(draw,rx,rz,1.27,1.04,site.height);
}

const builders: Record<Profile,(draw:OfficeSurfaces, site:HitecOffice)=>void> = {
  thub:tHub, galaxy, skyview, 'park-cube':parkCube, 'park-arc':parkArc,
  twitza, commerzone, 'knowledge-court':knowledgeCourt, 'knowledge-spine':knowledgeSpine, 'campus-office':campusOffice,
};

function officeSign(draw:OfficeSurfaces,site:HitecOffice,text:string){
  const wall=walls(site.plan).reduce((a,b)=>a.length>b.length?a:b);
  const cell=Math.min(.029,wall.length/(text.length*15));
  const y=site.profile==='galaxy'?1.04:.64,start=.5-text.length*2*cell/wall.length;
  draw.face(wall,start-.04,start+text.length*4*cell/wall.length+.04,y-.045,y+cell*5+.045,'metal','#52686c',.050);
  const sign=(wall.b[1]-wall.a[1])*wall.normal[0]-(wall.b[0]-wall.a[0])*wall.normal[1];
  for(const [i,char] of [...text].entries()){
    const letter=facadeGlyphs[char]?.join('');
    if(!letter)continue;
    for(let bit=0;bit<letter.length;bit++){
      if(letter[bit]!=='1')continue;
      const col=i*4+bit%3,index=sign<0?col:text.length*4-1-col;
      const t=start+index*cell/wall.length,h=y+(4-Math.floor(bit/3))*cell;
      draw.face(wall,t,t+cell/wall.length,h,h+cell,'glass','#ece8d8',.054,-.15);
    }
  }
}

/** Create one individually streamable landmark with at most four material draws. */
export function createHitecOffice(site:HitecOffice,coverage?:SiteCoverage):T.Group {
  const group=new T.Group();
  group.name=site.id;
  group.position.set(site.center[0],0,site.center[1]);
  group.rotation.y=site.rotation;
  const surfaces=new OfficeSurfaces();
  builders[site.profile](surfaces,site);
  if(site.sign)officeSign(surfaces,site,site.sign);
  surfaces.finish(group,coverage);
  return group;
}
