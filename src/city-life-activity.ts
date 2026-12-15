import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import type { SiteArt, Ring } from './site-model-kit';
import type { CitySite } from './city-site-places';
import { plans } from './city-life-models';
import { parking, marketWalk } from './city-life-streets';
import { neighbourhoodHours, parkingCycle } from './city-life-clock';

function parts(parent:T.Group,coverage:SiteCoverage,n:number,name:string){
  const mat=new T.MeshStandardMaterial({roughness:.79});
  applySiteCoverage(mat,coverage,true);
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,n);
  mesh.name=name;
  mesh.frustumCulled=false;
  const pose=new T.Object3D(),ink=new T.Color();
  let i=0,painted=false;
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0,tilt=0){
    pose.position.set(x,y,z);
    pose.rotation.set(tilt,angle,0,'YXZ');
    pose.scale.set(w,h,d);
    pose.updateMatrix();
    if(!painted||name==='ambulance')mesh.setColorAt(i,ink.set(color));
    mesh.setMatrixAt(i++,pose.matrix);
  }
  parent.add(mesh);
  return {mesh,box,flush(){
    if(painted&&name==='ambulance'&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    mesh.count=i;
    mesh.instanceMatrix.needsUpdate=true;
    painted=true;i=0;
  }};
}
type Pieces=ReturnType<typeof parts>;

function books(stalls:Pieces,site:CitySite,art:SiteArt){
  const {x,regular,sunday}=marketWalk;
  const covers=['#944d40','#e6b451','#426885','#499279','#b37853','#f0e3bf','#8e5f71'];
  for(const [i,z] of [...regular,...sunday].entries()){
    const y=art.floor(x,z)+.106,u=x-site.center[0]+.239,v=z-site.center[1];
    stalls.box(u,y,v,.454,.016,.696,i%2?'#a67c55':'#4a828e');
    for(let j=0;j<24;j++){
      const X=u+((j%4)-1.5)*.106,Z=v+(Math.floor(j/4)-2.5)*.111,h=.025+((i*3+j*7)%5)*.012;
      stalls.box(X,y+h/2+.01,Z,.083,h,.099,'#d8c7a1');
      stalls.box(X,y+h+.013,Z,.09,.009,.102,covers[(j*3+i)%covers.length]);
    }
  }
  stalls.flush();
}

function vehicle(p:Pieces,x:number,y:number,z:number,angle:number,medical:boolean,t:number){
  const body=medical?'#ece9d9':'#ca6741',scale=medical?1.24:1;
  function part(u:number,v:number,b:number,w:number,d:number,h:number,color:string){
    p.box(x+scale*(u*Math.cos(angle)+v*Math.sin(angle)),y+b,z+scale*(v*Math.cos(angle)-u*Math.sin(angle)),w*scale,h,d*scale,color,angle);
  }
  part(0,0,.087,.192,.428,.092,body);
  part(0,.018,.151,.189,.257,.066,'#364e5c');
  part(0,.014,.194,.177,.225,.024,body);
  for(const s of [-1,1]){
    for(const v of [-.137,.137])part(s*.094,v,.04,.03,.076,.076,'#353639');
    part(.065*s,-.215,.089,.047,.012,.034,'#ffe6a1');
  }
  if(medical){
    part(0,.088,.18,.199,.27,.149,body);
    part(0,.081,.126,.203,.288,.021,'#b2463c');
    for(const s of [-1,1]){
      part(s*.101,.093,.196,.008,.074,.023,'#b2463c');
      part(s*.101,.093,.196,.008,.02,.079,'#b2463c');
      part(s*.052,-.021,.274,.073,.039,.032,Math.sin(t*8)*s>0?'#de4037':'#587fbb');
    }
  }
  p.flush();
}

function cricket(p:Pieces,art:SiteArt,t:number,cx:number,cz:number,turn:number){
  const c=Math.cos(turn),s=Math.sin(turn);
  const phase=t%6,run=Math.min(1,phase/2.15,(6-phase)/2.74),hit=Math.max(0,Math.min(1,(phase-2.15)/.68));
  for(let i=0;i<3;i++){
    const u=i===0?0:i===1?.08:-.03,v=i===0?-2.98+run*1.98:i===1?.89:1.34;
    const x=cx+c*u-s*v,z=cz+s*u+c*v;
    const y=art.floor(x,z)+.145,step=i===0&&run<1?Math.sin(t*17)*.52:0;
    p.box(x,y+.118,z,.066,.087,.051,i===1?'#467096':'#e5dec9');
    p.box(x,y+.185,z,.046,.049,.046,'#b17e58');
    p.box(x,y+.21,z,.055,.018,.064,'#30445c');
    for(const s of [-1,1]){
      p.box(x+.019*s,y+.043,z+s*step*.04,.024,.094,.029,'#e2ddce',0,s*step);
      const pitch=i===0&&s===1?Math.PI*Math.exp(-Math.pow((phase-2.09)*6,2)):s*step;
      p.box(x+.043*s,y+.14-.04*Math.cos(pitch),z-.04*Math.sin(pitch),.021,.087,.022,'#ae7956',0,pitch);
    }
    if(i===1)p.box(x-.047,y+.112,z-.079,.033,.148,.024,'#e3b970',0,.5+2.59*Math.exp(-Math.pow((phase-2.81)*6,2)));
  }
  const flight=Math.max(0,Math.min(1,(phase-2.83)/2.2));
  const u=.019+flight*2.6,v=-1+hit*1.77-flight*2.95;
  const x=cx+c*u-s*v,z=cz+s*u+c*v;
  const size=phase>=2.15&&flight<1?.026:0;
  p.box(x,art.floor(x,z)+.18+.155*(1-hit)+1.1*flight*(1-flight),z,size,size,size,'#ab4132');
  p.flush();
}

export function cityLifeActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const {id,center}=site,plan=plans[id],group=new T.Group();
  group.name='site-activity';
  const routes:PedestrianRoute[]=[],extraRoutes:PedestrianRoute[]=[];
  let circuit:T.CatmullRomCurve3|undefined;
  const pos=new T.Vector3(),ahead=new T.Vector3();
  function add(path:Ring,count:number,speed=.125){routes.push({path,count,speed,offset:.12});}
  let stalls:Pieces|undefined,mobile:Pieces|undefined;
  const practice=id==='gymkhana-grounds'||id==='lal-bahadur-shastri-stadium';
  if(id==='abids-sunday-book-bazaar'){
    add([[119.45,130.04],[119.45,139.71]],6,.081);
    extraRoutes.push({path:[[119.63,129.95],[119.63,139.57]],count:9,speed:.065,offset:.12});
    stalls=parts(group,coverage,(marketWalk.regular.length+marketWalk.sunday.length)*49,'sunday-book-stalls');
    books(stalls,site,art);
  }else if(id==='pathergatti'){
    for(const [[x,z],[u,v],side] of plan.arcades!){
      add([[x-.24*side,z],[u-.24*side,v]],Math.ceil((v-z)*.72));
      extraRoutes.push({path:[[x+.16*side,z],[u+.16*side,v]],count:3,speed:.084,offset:.118});
    }
  }else if(id==='chacha-nehru-park'){
    for(const p of plan.paths!.slice(2,5))add(p,p.length+1);
  }else if(id==='karachi-bakery-mj-market')add([[105.82,239.64],[105.9,240.77]],3,.051);
  else if(practice||id==='gandhi-hospital'||id==='nampally-smart-parking'){
    mobile=parts(group,coverage,32,practice?'cricket-practice':id==='gandhi-hospital'?'ambulance':'parking-lift');
    mobile.mesh.position.set(-center[0],0,-center[1]);
    mobile.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(id==='gandhi-hospital'){
      add([[400.94,-212.64],[410.78,-211.36],[422.64,-209.72]],16);
      // Paired carriageways and the two turning circles on the hospital drive.
      const points=[[400.82,-212.21],[402,-212.05],[411,-210.85],[422.45,-209.32],
        [423.51,-209.18],[423.69,-209.4],[424.21,-209.46],[424.66,-209.26],
        [424.77,-208.95],[424.52,-208.23],[424.11,-208.12],[423.7,-208.2],[423.44,-208.59],
        [422.43,-208.7],[410.98,-210.03],[401.57,-211.21],[400.64,-211.33],[400.13,-211.01],
        [399.82,-210.98],[399.26,-211.24],[398.97,-211.79],[399.08,-212.41],[399.55,-212.82],
        [400.18,-212.85],[400.46,-212.71]];
      circuit=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true);
    }
  }else if(plan?.paths?.length){
    for(const p of plan.paths){
      const length=p.slice(1).reduce((n,[x,z],i)=>n+Math.hypot(x-p[i][0],z-p[i][1]),0);
      if(length>1.45)add(p,Math.min(6,Math.ceil(length/2.4)));
      if(routes.length>=7)break;
    }
    if(!routes.length)return;
  }else return;
  const people=createPedestrians(art,center,coverage,routes);
  group.add(people.group);
  const crowd=extraRoutes.length?createPedestrians(art,center,coverage,extraRoutes):undefined;
  if(crowd)group.add(crowd.group);
  let minute=-1,hours=neighbourhoodHours(Date.now());
  const y=id==='nampally-smart-parking'?art.floor(parking.x,parking.z)+.106:0;
  function update(t:number){
    const now=Date.now(),stamp=Math.floor(now/60000);
    if(minute!==stamp){minute=stamp;hours=neighbourhoodHours(now);}
    // Keep a representative display on weekdays, with all nine pitches on Sundays.
    if(stalls)stalls.mesh.count=(marketWalk.regular.length+(hours.books?marketWalk.sunday.length:0))*49;
    people.group.visible=stalls?hours.books||hours.shopping:id==='chacha-nehru-park'?hours.exercise:
      id==='pathergatti'||id==='karachi-bakery-mj-market'?hours.shopping:true;
    if(people.group.visible)people.update(t);
    if(crowd){
      crowd.group.visible=stalls?hours.books:hours.evening;
      if(crowd.group.visible)crowd.update(t);
    }
    if(!mobile)return;
    if(id==='nampally-smart-parking'){
      const {height,rack,rotation,drive}=parkingCycle(t);
      const {x,z,angle}=parking,u=rack*.74,v=.37+drive;
      const X=x+Math.cos(angle)*u-Math.sin(angle)*v,Z=z+Math.sin(angle)*u+Math.cos(angle)*v;
      mobile.box(X,y+height+.065,Z,.564,.05,.56,'#7b8584',-angle+rotation);
      vehicle(mobile,X,y+height+.092,Z,-angle+rotation,false,t);
    }else if(practice){
      mobile.mesh.visible=hours.practice;
      if(hours.practice){
        if(id==='gymkhana-grounds')cricket(mobile,art,t,265.77,-445.12,0);
        else cricket(mobile,art,t,88.64,62.85,.15);
      }
    }else if(circuit){
      const u=t%86/86;
      circuit.getPointAt(u,pos);
      circuit.getPointAt((u+.002)%1,ahead);
      vehicle(mobile,pos.x,art.floor(pos.x,pos.z)+.065,pos.z,Math.atan2(pos.x-ahead.x,pos.z-ahead.z),true,t);
    }
  }
  update(0);
  return {group,update,maxSpan:76};
}
