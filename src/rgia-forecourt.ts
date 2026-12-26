import { applyIllustratedMaterial } from './illustrated-material.ts';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { roundedGroundPath } from './airport-taxi';
import { addDistrictTree } from './district-tree-art';
import { yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { rgiaRotaries } from './rgia-airfield';
import { kartainmentCenter, kartainmentCourse } from './rgia-layout';
import { oval, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

function rotary(art:SiteArt,x:number,z:number,r:number,terrace:boolean) {
  const y=art.floor(x,z),rock='#938d7c',rim=r*.92;
  art.grade(oval(x,z,r,r,40),.085,'#506f48');
  for(let n=0;n<44;n++){
    const turn=n/44*Math.PI*2,u=x+Math.cos(turn)*rim,v=z+Math.sin(turn)*rim;
    art.box(u,v,.074,r*.139,.075,art.floor(u,v)+.095,n%2?'#505854':'#d6d5ca',-turn);
    if(n%3===0&&terrace)art.rock(x+Math.cos(turn)*r*.72,z+Math.sin(turn)*r*.72,.18,.087,y+.12,
      n%2?'#a7a667':'#849557',turn);
  }
  const tiers=terrace?3:1;
  for(let i=0;i<tiers;i++) {
    const radius=r*(.60-i*.145),height=.13+i*.044,base=y+.12+.17*i;
    art.cylinder(x,z,radius,height,base,rock,36,radius*.94);
    art.cylinder(x,z,radius*.934,.036,base+height,'#577849',36);
    for(let n=0;n<28;n++){
      const turn=n/28*Math.PI*2,u=x+Math.cos(turn)*radius*.979,v=z+Math.sin(turn)*radius*.979;
      art.box(u,v,.027,radius*.16,.056,base+.04,n%3?'#a49b86':'#817e73',-turn);
    }
  }
  if(terrace)art.tree(x,z,.62,'#3c653d',false,'canopy');
  for(let i=0;i<(terrace?9:7);i++){
    const a=i/(terrace?9:7)*Math.PI*2,u=x+r*.69*Math.cos(a),v=z+r*.69*Math.sin(a);
    art.rock(u,v,r*.095,.13,art.floor(u,v)+.12,i%2?'#4d753e':'#648548',a,'canopy');
  }

}

function billboard(art:SiteArt,x:number,z:number,width:number,height:number,captions:readonly string[],colors:readonly string[]) {
  const q=yard(art,x,z,-.019),y=q.grade(0,0),bottom=y+height;
  const panel=q.rectangle(0,0,width,.105),front=walls(art,panel)[2];
  art.prism(panel,bottom,.54,'#415552','#8fa39c');
  for(const u of [-width*.38,width*.38]){
    q.box(u,0,.085,.16,height,y,'#5c6966');
    q.box(u,0,.22,.24,.08,y,'#a5aaa0');
  }
  captions.forEach((title,i)=>{
    const a=i/captions.length,b=(i+1)/captions.length,c=(a+b)*.5;
    front.panel(a+.006,b-.006,bottom+.043,bottom+.503,colors[i%colors.length],'solid',.024);
    front.panel(a+.016,b-.015,bottom+.090,bottom+.131,'#a4bbad','solid',.029);
    word(front,title,c,bottom+.294,Math.min(.052,width/(captions.length*title.length*5.2)),'#e8e8d6',false,.038);
    if(height>.45){
      const u=(.5-c)*width;
      q.box(u,.22,.093,.054,.039,bottom+.518,'#fff3cf','lamp');
    }
  });
}

export function* addAirportApproach(art:SiteArt) {
  // Cargo Rotary has its own modeled island in the cargo scene.
  for(const [i,{x,z,r}] of rgiaRotaries.entries())if(i>0){rotary(art,x,z,r,i<3);yield;}
  for(const [west,east,z,fall] of [[-522,-471,1829.61,-.010],[-450,-422,1828.86,-.009],
    [-408,-351,1828.14,-.018],[-337,-287,1827.16,-.009]]){
    yield;
    const along=(x:number)=>z+(x-west)*fall;
    art.path([[west,along(west)],[east,along(east)]],.30,.076,'#758d61');
    for(let x=west+1.4;x<east-1.1;x+=2.15){
      addDistrictTree(art,x,along(x),.86+(Math.round(x)%4+4)%4*.065,2,Math.abs(Math.round(x)));
      art.rock(x+.76,along(x),.16,.073,art.floor(x+.76,along(x))+.06,'#7c925c');
    }
  }
  for(const [x,z,w,labels] of [
    [-511.5,1832.0,3.5,['GMR AEROCITY']],[-488.0,1825.2,2.75,['HYDERABAD']],
    [-442.9,1832.4,4.4,['ARRIVALS','PARKING']],[-425.1,1824.8,3.45,['AIRPORT CITY']],
    [-401.4,1823.0,5.2,['HYDERABAD','AERO PLAZA']],[-366.8,1823.6,3.3,['PARK AND FLY']],
    [-334.2,1822.85,3.55,['DEPARTURES']],[-302.7,1823.9,10.8,['AERO PLAZA','DINE','SHOP','AERO CITY']],
    [-233.2,1825.75,6.3,['AEROCITY','CARGO']],[-197.1,1827.2,3.4,['AIRPORT CITY']],
  ] as const){
    billboard(art,x,z,w,labels.length>2?.22:.69,labels,['#466b86','#567f79','#9a784f']);
    yield;
  }

  // The dark rectangle in the mosaic is a wooded strip beside the car parks.
  art.grade([[-412,1835.1],[-409,1830.7],[-350,1829.6],[-345.8,1833.0],[-346.3,1837.1],[-411,1837.45]],
    .024,'#647b57');
  for(let x=-410.7;x<-346.9;x+=1.34)for(let row=0;row<3;row++){
    if(row===0)yield;
    const seed=Math.abs(Math.round(x*17)+row*31);
    const z=1832.40+row*1.31+Math.sin(x*2.51+row)*.54+(x+411)*-.011;
    if((x<-408&&row===0)||seed%11===0)continue;
    const u=x+(row%2)*.53+Math.cos(seed*3.25)*.41;
    addDistrictTree(art,u,z,.66+.54*Math.abs(Math.sin(seed)),seed%5===0?1:0,seed,'waterfront');
  }
}

export function addKartainment(art:SiteArt) {
  const q=yard(art,...kartainmentCenter,-.03);
  const route=roundedGroundPath(kartainmentCourse,.53);
  const path=route.getPoints(220).map(p=>[p.x,p.y] as MapPoint);
  art.grade(q.rectangle(-.37,.04,10.78,6.60),.065,'#8c9881');
  art.path(path,.395,.107,'#545e5b');
  for(let i=0;i<220;i+=4){
    const u=i/220,p=route.getPoint(u),d=route.getTangent(u);
    art.box(p.x+d.y*.205,p.y-d.x*.205,.152,.040,.027,art.floor(p.x,p.y)+.116,i%2===0?'#c4c5b8':'#a65f4d',-Math.atan2(d.y,d.x));
  }
  const pit=q.rectangle(5.58,.36,.88,4.04),floor=q.grade(5.58,.36);
  art.prism(pit,floor+.10,.40,'#777e73','#bcc0b4');
  word(walls(art,pit)[2],'KARTAINMENT',.5,floor+.40,.023,'#f6e5c5');
  for(let i=0;i<5;i++){
    const v=-1.51+i*.61,y=q.grade(5.49,v)+.10;
    q.box(5.49,v,.32,.18,.075,y,i%2===0?'#ab534d':'#547488');
    q.box(5.51,v,.079,.12,.060,y+.069,'#414a46');
  }
  art.path([q.at(5.31,2.01),q.at(4.51,2.42)],.34,.106,'#626966');
  for(const [index,t] of [.01,.05,.21,.36,.68,.89,.94].entries()){
    const p=route.getPoint(t),d=route.getTangent(t);
    for(let i=0;i<5;i++){
      const side=index%2===0?1:-1,along=(i-2)*.077;
      const x=p.x+d.y*.267*side+d.x*along,z=p.y-d.x*.267*side+d.y*along;
      art.cylinder(x,z,.046,i%2?.077:.046,art.floor(x,z)+.108,i%2?'#454945':'#737265',8);
    }
  }
  const group=new T.Group();
  group.name='Kartainment daytime karts';
  group.visible=false;
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.74});
  applyIllustratedMaterial(material,.61,'model');
  const shapes=['#d37243','#e3bc55','#536c98','#b34f53','#62856f'].map((paint,index)=>{
    const parts:T.BufferGeometry[]=[];
    const place=(shape:T.BufferGeometry,color:string,x:number,y:number,z:number)=>{
      const rgb=new T.Color(color),colors=[];
      for(let i=0;i<shape.getAttribute('position').count;i++)colors.push(rgb.r,rgb.g,rgb.b);
      shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      shape.translate(x,y,z);
      parts.push(shape);
    };
    const box=(w:number,h:number,d:number,color:string,y:number,z:number,x=0)=>
      place(new T.BoxGeometry(w,h,d),color,x,y,z);
    box(.125,.016,.176,'#303936',.025,0);
    box(.097,.029,.065,paint,.044,.052);
    box(.060,.023,.096,paint,.047,0);
    box(.134,.014,.022,'#394248',.023,.091);
    box(.060,.035,.050,'#414949',.052,-.016);
    box(.032,.041,.031,'#6b7172',.044,-.067,.030);
    for(const x of [-.063,.063])for(const z of [-.052,.054])
      place(new T.CylinderGeometry(.024,.024,.023,8).rotateZ(Math.PI/2),'#343b38',x,.024,z);
    place(new T.SphereGeometry(.029,8,6),'#495760',0,.075,-.015);
    place(new T.SphereGeometry(.020,8,6),index%2?'#e9e3cf':'#b0bbb7',0,.112,-.008);
    box(.029,.009,.011,'#34464b',.114,.010);
    const geometry=mergeGeometries(parts);
    parts.forEach(part=>part.dispose());
    const kart=new T.Mesh(geometry,material);
    group.add(kart);
    return kart;
  });
  const length=route.getLength(),sample=new T.Vector2(),tangent=new T.Vector2();
  return {group,update(time:number){
    for(const [i,kart] of shapes.entries()){
      const progress=(time*1.17/length+i/shapes.length)%1;
      route.getPoint(progress,sample);
      route.getTangent(progress,tangent);
      kart.position.set(sample.x,art.floor(sample.x,sample.y)+.108,sample.y);
      kart.rotation.y=Math.atan2(tangent.x,tangent.y);
    }
  }};

}

export function addForecourtGarden(art:SiteArt) {
  const q=yard(art,-376.79,1860.55,-.014);
  art.grade(q.rectangle(0,-.08,4.65,3.64),.084,'#a4ac95');
  art.grade(q.rectangle(0,-.77,3.34,1.14),.112,'#7f9468');
  const curve=(radius:number)=>Array.from({length:22},(_,i)=>{
    const angle=i/21*Math.PI;
    return q.at(radius*Math.cos(angle),.03+radius*.73*Math.sin(angle));
  });
  for(const [n,r] of [.49,.68,.89,1.09,1.27,1.48].entries())
    art.path(curve(r),.18,.129-n*.007,n%2?'#adb3a7':'#c9c9b9');
  art.grade(q.rectangle(0,-1.48,2.01,.42),.102,'#c1c4b3');
  for(const u of [-1.90,1.90])for(const v of [-1.31,-.55,.45,1.23]){
    const [x,z]=q.at(u,v),y=art.floor(x,z);
    art.grade(q.rectangle(u,v,.49,.38),.108,'#83936b');
    art.tree(x,z,.70+(v+1.4)*.06,'#688653',true);
    art.box(x+Math.sign(u)*.29,z,.066,.34,.082,y+.086,'#bab5a7');
  }
  for(const u of [-2.23,2.23])poleLight(art,...q.at(u,1.08),.94);
}
