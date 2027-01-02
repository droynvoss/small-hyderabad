import { FaceInk, illustrateGlazing, illustrateLandmark, inkBuffer } from './landmark-ink';
import { architecturalEdges, applyIllustratedMaterial } from './illustrated-material';
import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { installSigns, type FacadeSign } from './site-signs';
import { pointInPolygon } from './geo.mjs';
import type { HitecOffice, Point, Profile } from './hitec-office-data';
export { hitecOffices } from './hitec-office-data';

type Point3 = readonly [number, number, number];

type Finish = 'glass' | 'metal' | 'stone' | 'plant';
type Surfaces = { positions:number[]; colors:number[]; lighting:number[]; ink?:FaceInk };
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
  readonly signs:FacadeSign[]=[];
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
    if(architecturalEdges&&finish!=='plant'){
      const bucket=this.surfaces.get(finish)!;
      (bucket.ink??=new FaceInk()).panels(bucket.positions.length/3-6);
    }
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
    const adjacent=(a:number,b:number)=>Math.abs(a-b)===1||Math.abs(a-b)===plan.length-1;
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(vertices,[])) {
      this.triangle([plan[a][0],top,plan[a][1]],[plan[b][0],top,plan[b][1]],[plan[c][0],top,plan[c][1]],finish,color);
      if(architecturalEdges&&finish!=='plant'){
        const bucket=this.surfaces.get(finish)!;
        (bucket.ink??=new FaceInk()).roofTriangle(bucket.positions.length/3-3,adjacent(b,c),adjacent(c,a),adjacent(a,b));
      }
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
      if(finish==='plant')applyIllustratedMaterial(material);
      else{
        if(architecturalEdges){
          const ink=inkBuffer(geometry);
          surfaces.ink?.write(ink);
        }
        if(finish==='glass')illustrateGlazing(material);
        else illustrateLandmark(material,finish==='stone'?1:.69);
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
  paneTint?: (wall:Wall,center:number,tint:string)=>string;
  recess?:{wall:Wall; left:number; right:number; lower:number; upper:number};
};

function curtain(draw:OfficeSurfaces, plan:readonly Point[], lower:number, upper:number, count:number, facade:Curtain) {
  const story=(upper-lower)/count;
  for(const wall of walls(plan)){
    const bays=Math.max(1,Math.round(wall.length/facade.bay));
    const mullion=.018/wall.length;
    const recess=facade.recess?.wall.index===wall.index?facade.recess:undefined;
    const panel=(left:number,right:number,y0:number,y1:number,finish:Finish,color:string,offset=0,lighting=0)=>{
      if(!recess||left>=recess.right||right<=recess.left||y0>=recess.upper||y1<=recess.lower){
        draw.face(wall,left,right,y0,y1,finish,color,offset,lighting);
        return;
      }
      const middleBottom=Math.max(y0,recess.lower),middleTop=Math.min(y1,recess.upper);
      if(y0<middleBottom)draw.face(wall,left,right,y0,middleBottom,finish,color,offset,lighting);
      if(middleTop<y1)draw.face(wall,left,right,middleTop,y1,finish,color,offset,lighting);
      if(left<recess.left)draw.face(wall,left,recess.left,middleBottom,middleTop,finish,color,offset,lighting);
      if(right>recess.right)draw.face(wall,recess.right,right,middleBottom,middleTop,finish,color,offset,lighting);
    };
    for(let floor=0;floor<count;floor++){
      const bottom=lower+floor*story;
      const sill=bottom+story*facade.sill;
      panel(0,1,bottom,sill,'metal',facade.spandrel);
      for(let bay=0;bay<bays;bay++){
        const index=(wall.index*5+bay*3+Math.floor(floor/4)+(floor>count*.72?2:0))%facade.glass.length;
        const circuit=(wall.index*11+Math.floor(bay/2)*7+floor*13+Math.floor(floor/4)*3)%23;
        const glow=circuit<8?(circuit<3?-.24:.29):circuit===19?.12:0;
        const tint=facade.glass[index];
        panel(bay/bays,(bay+1)/bays,sill,bottom+story,'glass',
          facade.paneTint?.(wall,(bay+.5)/bays,tint)??tint,0,glow);
      }
    }
    for(let bay=1;bay<bays;bay++){
      panel(bay/bays-mullion,bay/bays+mullion,lower,upper,'metal',facade.frame,.013);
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

type RoofPad = [x:number,z:number,width:number,depth:number,kind:'plant'|'solar'|'plantroom'|'cooling'];

const knowledgeRoofs:Record<string,RoofPad[]>={
  'knowledge-city-argus':[
    [-906.66,-318.28,1.36,2.88,'solar'],[-904.26,-320.93,1.68,1.30,'plantroom'],
    [-901.77,-319.43,1.53,2.08,'solar'],[-899.07,-317.01,1.30,1.12,'cooling'],
    [-901.84,-312.74,1.35,2.86,'solar'],
  ],
  'knowledge-city-nova':[
    [-889.45,-337.85,1.85,2.48,'cooling'],[-891.76,-335.06,1.67,1.34,'plantroom'],
    [-886.38,-331.89,2.16,2.29,'solar'],[-883.99,-334.36,1.74,1.62,'plantroom'],
    [-887.79,-337.29,1.08,1.07,'plant'],
  ],
  'knowledge-city-opel':[
    [-898.35,-325.93,2.15,1.69,'solar'],[-896.69,-324.59,1.66,1.62,'plant'],
    [-895.47,-323.33,1.25,1.91,'cooling'],[-894.30,-322.75,.82,1.09,'plantroom'],
  ],
  'knowledge-city-court':[
    [-892.83,-308.92,1.83,2.55,'solar'],[-890.76,-311.82,1.57,1.68,'cooling'],
    [-887.48,-308.42,1.65,2.03,'solar'],
    [-894.73,-306.13,1.23,1.37,'plantroom'],
  ],
  'knowledge-city-spine':[
    [-877.69,-331.14,1.02,1.53,'solar'],[-879.60,-328.88,1.03,3.74,'solar'],
    [-882.57,-325.30,1.06,1.26,'plantroom'],[-887.11,-319.03,1.96,2.69,'cooling'],
    [-885.48,-316.81,1.13,.93,'plantroom'],
  ],
  'knowledge-city-magma':[
    [-870.49,-324.50,1.32,1.42,'cooling'],[-872.43,-322.46,1.11,2.38,'solar'],
    [-874.01,-320.39,1.58,2.5,'solar'],[-875.42,-318.71,1.21,1.35,'plantroom'],
  ],
  'knowledge-city-elixir':[
    [-877.95,-313.79,1.64,.85,'plantroom'],[-879.03,-313.20,.78,.82,'cooling'],
  ],
};

function detailedRoof(draw:OfficeSurfaces,site:HitecOffice) {
  const top=site.height;
  draw.slab(site.plan,top-.22,top,'#b1b3a8','metal');
  parapet(draw,site.plan,top-.07,.125,'#cbcbbd');
  const angle=-.697-site.rotation;
  const c=Math.cos(angle),s=Math.sin(angle);
  const wc=Math.cos(site.rotation),ws=Math.sin(site.rotation);
  for(const [worldX,worldZ,w,d,kind] of knowledgeRoofs[site.id]){
    const dx=worldX-site.center[0],dz=worldZ-site.center[1];
    const x=dx*wc-dz*ws,z=dx*ws+dz*wc;
    const fold=(px:number,pz:number,width:number,depth:number)=>rectangle(width,depth).map(([u,v])=>
      [x+(px+u)*c+(pz+v)*s,z-(px+u)*s+(pz+v)*c] as Point);
    const pad=fold(0,0,w,d);
    // Reject an entire pad if any edge overhangs a roof recess.
    if(!pad.every((a,index)=>{
      const b=pad[(index+1)%pad.length];
      return [0,.25,.5,.75].every(t=>pointInPolygon(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,site.plan));
    }))continue;
    draw.slab(pad,top,top+.039,'#c2beb0');
    if(kind==='plant'){
      draw.slab(fold(0,0,w-.10,d-.10),top+.039,top+.060,'#738565','plant');
    }else if(kind==='solar'){
      const rows=Math.max(2,Math.round(d/.24));
      for(let row=0;row<rows;row++){
        const v=d*((row+.5)/rows-.5);
        draw.slab(fold(0,v,w-.14,d/rows-.041),top+.039,top+.087,row%3?'#42505a':'#4d5c66','metal');
      }
    }else if(kind==='plantroom'){
      draw.slab(fold(0,0,w-.13,d-.14),top+.039,top+.25,'#d2cdbf');
      draw.slab(fold(0,0,w-.08,d-.09),top+.25,top+.285,'#b8bdb4','metal');
    }else{
      for(const v of [-d*.235,d*.235]){
        draw.slab(fold(0,v,w-.14,d*.37),top+.039,top+.165,'#8b9795','metal');
        for(const u of [-w*.24,0,w*.24])draw.slab(fold(u,v,w*.164,d*.21),top+.165,top+.182,'#515f62','metal');
      }
    }
  }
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
    draw.box(x,z,.48,.57,.095,floor*6.82,'#a5a7a0');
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
      draw.face(wall,.045,.955,lower+.035,lower+.054,'glass','#b893b5',.037,-.63);
    }
  }
  const signWall=walls(volumes[1].plan).reduce((a,b)=>a.normal[1]>b.normal[1]?a:b);
  const signY=site.height-.43;
  const signPoint=(angle:number,radius:number)=>onWall(signWall,.23+Math.cos(angle)*radius/signWall.length,
    signY+Math.sin(angle)*radius,.045);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    draw.triangle(signPoint(a,0),signPoint(a,.372),signPoint(b,.372),'metal','#fffaf1');
  }
  officeLettering(draw,signWall,'T-HUB',.23,signY-.235,.56,.47,.054,'#793515');
  const roof=site.height;
  parapet(draw,volumes[1].plan,roof-.07,.16,'#d3d3c8');
  draw.box(-.56,-.38,2.92,5.89,roof,roof+.043,'#b9bbb0','metal');
  draw.box(-.58,-2.76,2.77,1.14,roof+.043,roof+.088,'#56666a','glass');
  for(const z of [-2.93,-2.64,-2.34,-1.98,-1.61])draw.box(-.60,z,2.64,.045,roof+.085,roof+.114,'#a7ada5','metal');
  roofEquipment(draw,-.97,1.91,1.28,1.36,roof+.043);
  roofEquipment(draw,.51,1.95,.95,1.40,roof+.043);
  for(const z of [-.9,-.28,.34,.96]){
    draw.box(-.57,z,1.84,.39,roof+.043,roof+.112,'#71847c','metal');
    draw.box(-.57,z,1.47,.27,roof+.112,roof+.136,'#aab5a0','plant');
  }
  draw.box(-1.54,3.38,1.26,.75,roof,roof+.29,'#c8c7b9');
  draw.box(.55,3.31,1.17,.64,roof,roof+.18,'#aeb4a8');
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
  // The north and south plant decks leave the central roof for paired panel arrays.
  for(const z of [-5.74,-3.97,3.97,5.74])roofEquipment(draw,0,z,2.67,1.18,site.height);
  for(const x of [-.91,.91]){
    draw.box(x,0,1.58,5.54,site.height,site.height+.064,'#c0c5b8','metal');
    for(let row=-6;row<=6;row++)
      draw.box(x,row*.413,1.43,.37,site.height+.064,site.height+.105,row%3?'#405561':'#4c646d','metal');
  }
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
  detailedRoof(draw,site);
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
  detailedRoof(draw,site);
}

function magmaStreetWall(plan:readonly Point[]) {
  return walls(plan).reduce((a,b)=>b.length*Math.max(0,b.normal[0]+b.normal[1])>
    a.length*Math.max(0,a.normal[0]+a.normal[1])?b:a);
}

function knowledgeMagma(draw:OfficeSurfaces,site:HitecOffice) {
  const top=site.height,street=magmaStreetWall(site.plan);
  const recessed=[[.09,.22],[.32,.44],[.54,.67],[.79,.91]];
  lobby(draw,site.plan,.73,'#365567','#acb8b6');
  curtain(draw,site.plan,.73,top-.19,site.floors-1,{...blueCurtain,
    glass:['#3b607a','#4d7392','#557f99','#355a76','#466c85'],frame:'#658699',
    spandrel:'#415c73',bay:.51,sill:.17,
    paneTint:(wall,center,tint)=>wall.index===street.index&&recessed.some(([lo,hi])=>lo<=center&&center<=hi)
      ?'#2d526d':tint});
  for(const [lo,hi] of recessed){
    for(const edge of [lo,hi])draw.face(street,edge-.008,edge+.008,.74,top-.22,'metal','#7897a4',.03);
  }
  for(const [lo,hi] of [[.035,.062],[.256,.289],[.458,.496],[.708,.748],[.949,.975]]){
    draw.face(street,lo,hi,.94,top-.215,'metal','#b8c6c9',.047);
    draw.face(street,hi,hi+.006,.94,top-.215,'metal','#76909f',.045);
  }
  for(const [i,at] of [.73,.80,.86,.91].entries()){
    const y=top*at;
    draw.face(street,.09,.44,y,y+.025,'metal',i%2?'#a89a7c':'#bbb095',.053);
    draw.face(street,.54,.92,y,y+.025,'metal',i%2?'#a2967e':'#b6a78e',.053);
  }
  const door=.70;
  draw.face(street,door-.051,door+.051,.078,.55,'glass','#466977',.037,-.15);
  for(const t of [door-.049,door-.022,door+.021,door+.049]){
    draw.face(street,t-.003,t+.003,.073,.58,'metal','#9aa9a8',.044);
  }
  draw.quad(onWall(street,door-.056,.625,.046),onWall(street,door+.056,.625,.046),
    onWall(street,door+.056,.60,.33),onWall(street,door-.056,.60,.33),'metal','#9ba7a8');
  draw.face(street,door-.056,door+.056,.57,.606,'metal','#7e8d93',.333);
  draw.face(street,door-.050,door+.050,.568,.573,'glass','#e4d4a6',.334,.28);
  detailedRoof(draw,site);
}


function campusOffice(draw:OfficeSurfaces,site:HitecOffice){
  const stone=site.style==='stone',fins=site.style==='fins',diamond=site.style==='diamond',inset=site.style==='inset';
  const lower=site.id.startsWith('avance-')?.88:.65;
  const atlas=site.id==='avance-atlas',rover=site.id==='avance-rover';
  const facadeWalls=walls(site.plan);
  const entrance=facadeWalls.reduce((a,b)=>a.normal[1]>b.normal[1]?a:b);
  const half=.79/entrance.length;
  const recess=inset?{wall:entrance,left:.5-half,right:.5+half,lower:site.height*.73,upper:site.height*.73+1.05}:undefined;
  lobby(draw,site.plan,lower,stone?'#587379':'#45616a',stone?'#c6c1ae':'#a9a89a');
  draw.slab(site.plan,lower-.065,lower+.085,stone?'#c5c1b4':'#a5afb0','metal');
  curtain(draw,site.plan,lower+.085,site.height-.21,site.floors-2,{
    ...blueCurtain,glass:atlas?['#507277','#738f90','#617e82']:rover?['#4e738c','#608ca0','#517c95']:diamond?['#82908a','#aaa68b','#858d86','#929b8f']:stone?['#597984','#638996','#78999f','#5d818e']:blueCurtain.glass,
    spandrel:fins?'#4b6578':stone?'#aba99b':atlas?'#a7b6b0':'#729298',bay:fins?.43:atlas?.48:.59,sill:stone?.27:rover?.18:.14,
    recess,
  });
  for(const wall of facadeWalls){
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
  if(recess){
    const {wall,left,right,lower,upper}=recess,depth=-.40;
    draw.face(wall,left,right,lower,upper,'glass','#3a5564',depth,-.08);
    for(const t of [left,right]){
      draw.quad(onWall(wall,t,lower),onWall(wall,t,upper),onWall(wall,t,upper,depth),onWall(wall,t,lower,depth),'stone','#9da49b');
      draw.face(wall,t-.038/wall.length,t+.038/wall.length,lower-.045,upper+.042,'metal','#c1c0b2',.027);
    }
    for(const y of [lower,upper]){
      draw.quad(onWall(wall,left,y),onWall(wall,left,y,depth),onWall(wall,right,y,depth),onWall(wall,right,y),'stone','#aeb2a6');
      draw.face(wall,left,right,y-.026,y+.026,'metal','#c2c1b3',.029);
    }
    for(let bay=1;bay<4;bay++){
      const t=left+(right-left)*bay/4;
      draw.face(wall,t-.011/wall.length,t+.011/wall.length,lower,upper,'metal','#7f8d88',depth+.012);
    }
  }
  if(knowledgeRoofs[site.id]){
    detailedRoof(draw,site);
    return;
  }
  draw.slab(site.plan,site.height-.22,site.height,'#a5adab','metal');
  parapet(draw,site.plan,site.height-.075,.120,'#a6aba3');
  const [rx,rz]=site.plan.reduce(([ax,az],[x,z])=>[ax+x/site.plan.length,az+z/site.plan.length],[0,0]);
  if(rectangle(1.27,1.04,rx,rz).every(([x,z])=>pointInPolygon(x,z,site.plan))){
    roofEquipment(draw,rx,rz,1.27,1.04,site.height);
  }
}

const builders: Record<Profile,(draw:OfficeSurfaces, site:HitecOffice)=>void> = {
  thub:tHub, galaxy, skyview, 'park-cube':parkCube, 'park-arc':parkArc,
  twitza, commerzone, 'knowledge-court':knowledgeCourt, 'knowledge-spine':knowledgeSpine,
  'knowledge-magma':knowledgeMagma,'campus-office':campusOffice,
};

// Wall indices refer to the surveyed footprint. Keep tenant signs on confirmed
// buildings and use the campus identity for shared, multi-tenant blocks.
type Directory = {wall:number; mark:string; label?:string; center?:number};
const directories:Record<string,Directory>={
  'skyview-10':{wall:2,mark:'RMZ',label:'THE SKYVIEW 10'},
  'skyview-20':{wall:2,mark:'RMZ',label:'THE SKYVIEW 20'},
  'knowledge-park-1':{wall:1,mark:'SATTVA',label:'KNOWLEDGE PARK 1'},
  'knowledge-park-2':{wall:4,mark:'SATTVA',label:'KNOWLEDGE PARK 2'},
  'knowledge-city-court':{wall:1,mark:'SATTVA',center:.24},
  'knowledge-city-spine':{wall:5,mark:'BLUE YONDER'},
  'knowledge-city-magma':{wall:5,mark:'SATTVA',center:.70},
  'knowledge-city-nova':{wall:7,mark:'NOVARTIS'},
  'knowledge-city-argus':{wall:1,mark:'SATTVA',center:.76},
  // Elixir’s public wall belongs to the Quorum and District 150 elevations.
  'knowledge-city-opel':{wall:0,mark:'SATTVA',center:.28},
  'avance-rover':{wall:2,mark:'CAPITALAND'},
  'avance-kepler':{wall:1,mark:'CAPITALAND'},
  'avance-astro':{wall:0,mark:'CAPITALAND'},
  'avance-atlas':{wall:3,mark:'CAPITALAND'},
};

function officeSign(draw:OfficeSurfaces,site:HitecOffice){
  const faces=walls(site.plan);
  const top=site.height;
  // A single fascia clears the fins, lobby piers and horizontal sunshades.
  function mount(wall:Wall,center:number,y:number,width:number,height:number,
    caption:string,light=false,depth=.087){
    const half=(width/2+.064)/wall.length;
    draw.face(wall,center-half,center+half,y-height/2-.04,y+height/2+.04,light?'glass':'metal',
      light?'#f2efe5':'#18374b',depth,light?-.29:0);
    officeLettering(draw,wall,caption,center,y-height/2,width,height,depth+.009,light?'#193851':'#fffbee');
  }
  if(site.profile==='galaxy'){
    mount(faces[2],.14,top-.54,3.74,.37,'GALAXY TOWERS');
    mount(faces[2],.87,top-.54,3.46,.58,'AURO REALTY');
  }else if(site.profile==='twitza'){
    // The two stepped mechanical floors are recessed above the main glass.
    mount(faces[2],.79,top-1.10,1.38,.735,'MY HOME');
    mount(faces[2],.79,top-1.75,1.38,.275,'TWITZA');
  }else if(site.profile==='commerzone'){
    mount(faces[2],.5,top-.42,3.50,.63,'QUALCOMM',true);
    mount(faces[2],.5,1.52,2.12,.245,'COMMERZONE');
  }else{
    const directory=directories[site.id];
    if(!directory)return;
    const {mark,center=.5,label=site.sign}=directory;
    const wall=faces[directory.wall];
    if(!label)return;
    if(mark==='NOVARTIS'||mark==='BLUE YONDER'){
      mount(wall,.5,top-.69,3.46,.53,mark,mark==='NOVARTIS');
      mount(wall,.5,1.22,1.34,.22,label);
      return;
    }
    const sky=site.profile==='skyview';
    const width=Math.min(wall.length*.86,sky?3.86:label.length*.199+1.28);
    const h=sky?.45:.38;
    const y=top-(sky?.73:.62);
    const markWidth=mark==='RMZ'?.56:mark==='CAPITALAND'?.88:.70;
    const left=center-width/(2*wall.length);
    const right=center+width/(2*wall.length);
    // These clockwise plans run from the viewer's left to right.
    draw.face(wall,left,right,y-h*.67,y+h*.67,'glass','#f0eee5',.087,-.29);
    const x=left+(.095+markWidth)/wall.length;
    officeLettering(draw,wall,mark,left+(.080+markWidth*.5)/wall.length,y-h/2,markWidth,h,.096,'#163754');
    officeLettering(draw,wall,label,(x+right)*.5,y-.112,(right-x)*wall.length-.14,.224,.096,'#193851');
  }
}

function officeLettering(draw:OfficeSurfaces,wall:Wall,text:string,center:number,y:number,width:number,height:number,depth:number,color:string){
  const sign=(wall.b[1]-wall.a[1])*wall.normal[0]-(wall.b[0]-wall.a[0])*wall.normal[1];
  const half=(sign<0?1:-1)*width*.5/wall.length;
  draw.signs.push({caption:text,color,lit:true,backing:color==='#fffbee'?'#18374b':'#f0eee5',
    a:onWall(wall,center-half,y,depth),b:onWall(wall,center+half,y,depth),
    c:onWall(wall,center-half,y+height,depth)});
}

// The offline sign audit replays this same local geometry before upload.
export function officeSurfaces(site:HitecOffice){
  const surfaces=new OfficeSurfaces();
  builders[site.profile](surfaces,site);
  officeSign(surfaces,site);
  return surfaces;
}

/** Each streamed office uses a single additional draw for all its signs. */
export function createHitecOffice(site:HitecOffice,coverage?:SiteCoverage):T.Group {
  const group=new T.Group();
  group.name=site.id;
  group.position.set(site.center[0],0,site.center[1]);
  group.rotation.y=site.rotation;
  const surfaces=officeSurfaces(site);
  surfaces.finish(group,coverage);
  installSigns(group,surfaces.signs,coverage);
  return group;
}
