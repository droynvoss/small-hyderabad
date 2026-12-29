import * as T from 'three';
import type {Point3,SiteArt} from './site-model-kit';
import {applyIllustratedMaterial} from './illustrated-material';

// Front elevation coordinates follow the Secretariat statue, with depth toward
// the viewer. Keep fine details local to the plinth, in one indexed draw.
export function telanganaThalli(art:SiteArt,base:number) {
  const positions:number[]=[],colors:number[]=[],indices:number[]=[];
  const skin='#db9772',light='#efb48b',hair='#302128',gold='#efb84c',red='#b62229';
  const green='#238351',leaf='#328f48',blue='#1658a0',tau=Math.PI*2;
  const {sin,cos}=Math;
  const tint=new T.Color();
  function patch(cols:number,rows:number,color:string,point:(u:number,v:number)=>Point3,closed=true){
    const start=positions.length/3,stride=closed?cols:cols+1;
    tint.set(color);
    for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++){
      const [x,y,z]=point(i/cols,j/rows);
      positions.push(x-620,1496-y,z);
      colors.push(tint.r,tint.g,tint.b);
      if(j<rows&&i<cols){
        const a=start+j*stride+i,b=a+(i+1===stride?1-stride:1);
        indices.push(a,a+stride,b,b,a+stride,b+stride);
      }
    }
  }
  function oval(x:number,y:number,z:number,w:number,h:number,d:number,color:string,n=9){
    patch(n,Math.ceil(n*.56),color,(u,v)=>{
      const r=sin(v*Math.PI);
      return [x+w*r*sin(u*tau),y-h*cos(v*Math.PI),z+d*r*cos(u*tau)];
    });
  }
  // A tapered sweep, with a stable frame even at the bend in the elbow.
  function cord(points:Point3[],radii:number[],color:string,sides=7){
    let axis=new T.Vector3(0,0,1);
    const frames=points.map(([x,y,z],i)=>{
      const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
      const tangent=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      if(Math.abs(axis.dot(tangent))>.99)axis.set(1,0,0);
      const right=new T.Vector3().crossVectors(tangent,axis).normalize();
      axis=new T.Vector3().crossVectors(right,tangent);
      return {x,y,z,right,axis,r:radii[i]??radii[0]};
    });
    patch(sides,points.length-1,color,(u,v)=>{
      const {x,y,z,right,axis,r}=frames[Math.round(v*(points.length-1))];
      const a=sin(u*tau)*r,b=cos(u*tau)*r;
      return [x+right.x*a+axis.x*b,y+right.y*a+axis.y*b,z+right.z*a+axis.z*b];
    });
  }
  // Sample sections as [height on elevation, centre, half-width, half-depth].
  function profile(sections:number[][],y:number){
    let i=1;
    while(i<sections.length-1&&sections[i][0]<y)i++;
    const a=sections[i-1],b=sections[i],t=(y-a[0])/(b[0]-a[0]);
    return [1,2,3].map(k=>a[k]+(b[k]-a[k])*t);
  }
  const skirt=[[744,610,98,73],[788,608,116,86],[855,603,136,98],[930,602,146,107],
    [1010,603,141,100],[1180,610,122,88],[1295,617,113,85],[1420,631,102,82],[1499,640,114,97]];
  function silk(a:number,y:number,out=0):Point3{
    const [x,w,d]=profile(skirt,y);
    const gather=Math.max(0,Math.min(1,(y-820)/370));
    const pleat=sin(16*a+.004*(y-1170)+.75*sin(y*.012))*(1+gather*10);
    return [x+(w+pleat+out)*sin(a),y,(d+pleat+out)*cos(a)];
  }
  patch(72,24,green,(u,v)=>silk(tau*u,744+v*755));
  patch(72,1,gold,(u,v)=>silk(tau*u,1475+v*20+4*sin(7*tau*u),3));
  // Overlaid diagonal pleats gather into the knot over the left hip.
  const fold=(u:number,v:number,offset=0):Point3=>{
    const a=.88-2.67*u;
    const y=778+u*(198+260*v)+50*sin(u*Math.PI*(v-1));
    const [x,w,d]=profile(skirt,y);
    const tuck=1-Math.max(0,u-.80)*5;
    const r=(14+(1+9*sin(v*Math.PI))*cos(u*26+v*7)+offset)*tuck-13*(1-tuck);
    return [x+(w+r)*sin(a),y,(d+r)*cos(a)];
  };
  patch(44,12,'#39a45d',fold,false);
  for(const v of [0,1]){
    const seam=Array.from({length:45},(_,i)=>fold(i/44,v,2));
    cord(seam,[v?8:10],gold);
    cord(seam.map(([x,y,z])=>[x,y-4,z+5]),[2.5],'#ffe092',5);
  }
  cord([[703,778,63],[728,826,55],[752,908,39],[748,918,36]],[12,17,10,1],'#26683b');
  cord([[703,778,73],[732,835,66],[751,913,43]],[5],gold);
  const torso=[[525,617,49,40],[544,617,103,59],[572,616,133,75],[612,615,130,94],
    [648,613,122,107],[690,612,110,93],[742,610,98,74],[778,610,103,76]];
  function wrap(a:number,y:number,offset=0):Point3{
    const [x,w,d]=profile(torso,y);
    const r=offset+5*sin(17*a+(y-548)*.056);
    return [x+(w+r)*sin(a),y,(d+r)*cos(a)];
  }
  patch(56,18,green,(u,v)=>wrap(tau*u,548+v*229));
  const neckline=(u:number)=>555-21*sin(tau*u);
  oval(613,552,19,77,34,55,light,16);
  patch(56,14,'#339659',(u,v)=>wrap(tau*u,neckline(u)+(745-neckline(u))*v,7));
  patch(56,1,gold,(u,v)=>wrap(tau*u,neckline(u)+v*5,9));
  patch(56,2,gold,(u,v)=>{
    const a=tau*u;
    return [610+113*sin(a),736+14*v+7*sin(a),89*cos(a)];
  });
  cord([[723,541,33],[739,592,40],[729,665,41],[701,775,47]],[7],gold);
  cord([[723,541,-27],[743,626,-56],[739,770,-75],[715,926,-69],[695,957,-66]],[20,31,29,23,2],'#17643e');

  // Centre-parted hair, bun and the exposed neckline above the sari.
  oval(616,473,-61,50,46,46,hair,14);
  oval(614,508,4,43,59,41,skin,16);
  oval(615,438,-9,68,87,70,hair,20);
  const face=[[370,613,2,2],[376,613,33,40],[392,613,47,58],[416,614,55,63],
    [437,614,57,66],[458,614,53,64],[479,614,42,58],[495,614,27,46],[502,614,8,30]];
  patch(24,face.length-1,light,(u,v)=>{
    const [y,x,w,d]=face[Math.round(v*(face.length-1))];
    return [x+w*sin(tau*u),y,12+d*cos(tau*u)];
  });
  for(const side of [-1,1]){
    const p=(x:number,y:number,z:number):Point3=>[614+x*side,y,z];
    cord([p(1,366,39),p(23,365,36),p(44,381,27),p(60,411,17),p(60,444,-1)],[5,12,12,10,4],hair,10);
    oval(...p(59,454,6),10,19,11,skin);
    oval(...p(56,482,14),8,12,8,gold);
    oval(...p(56,494,14),11,8,10,gold);
    oval(...p(25,417,70),12,5,3,'#fff0d6');
    oval(...p(24,417,73),5,5,2,hair);
    cord([p(12,418,76),p(21,412,75),p(30,412,71),p(39,417,62)],[1,2,2,1],hair,5);
    cord([p(10,404,75),p(22,400,73),p(33,401,67),p(43,407,58)],[2,3,2,1],hair,5);
  }
  oval(614,393,73,6,6,3,red);
  cord([[614,408,72],[614,429,80],[614,435,83],[614,440,75]],[3,5,8,5],skin,9);
  cord([[596,458,75],[608,454,79],[614,455,80],[620,454,79],[632,458,75]],[1,3,4,3,1],'#9a3031');
  oval(614,460,77,12,3,3,'#c2504c');
  oval(614,522,4,47,10,50,gold,15);
  for(const depth of [0,32]){
    const chain:Point3[]=Array.from({length:23},(_,i)=>{
      const t=i/11-1;
      return [614+69*t,574+depth-(36+depth)*t*t,95+depth*.74-(62+depth*.74)*t*t];
    });
    cord(chain,[4],gold,6);
    for(let i=1;i<22;i+=2)oval(...chain[i],5,6,5,'#ffda77',6);
    oval(...chain[11],10,11,7,gold);
    oval(...chain[11],5,6,9,red);
  }

  // Red blouse sleeves, forearms, stacked glass bangles and raised palm.
  for(const side of [-1,1]){
    const left=side<0;
    const a:Point3=left?[523,572,0]:[709,566,0];
    const b:Point3=left?[470,657,23]:[767,636,17];
    const elbow:Point3=left?[436,731,52]:[810,697,52];
    const wrist:Point3=left?[498,587,193]:[715,542,174];
    const along=(p:Point3,q:Point3,t:number):Point3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
    cord([a,along(a,b,.36),along(a,b,.9),b],[29,47,41,38],red,12);
    cord([along(a,b,.89),b],[42,40],gold,12);
    const bend=(t:number)=>along(along(b,elbow,.45+t*.55),along(elbow,wrist,t*.25),t);
    cord([b,bend(0),bend(.25),bend(.5),bend(.75),bend(1),along(elbow,wrist,.69),wrist],
      [36,34,32,31,33,34,26,21],skin,14);
    for(let i=0;i<5;i++){
      const t=.56+i*.042;
      cord([along(elbow,wrist,t),along(elbow,wrist,t+.044)],[32-i*.5,32-i*.5],i===0||i===4?red:'#0e6040',12);
    }
  }
  oval(504,561,196,32,43,18,light,12);
  for(let i=0;i<4;i++){
    const x=483+i*12,y=[501,486,478,489][i];
    cord([[x,552,200],[x+2,y+9,200],[x+3,y,199]],[8,6,2],light);
  }
  cord([[516,572,201],[533,553,205],[539,526,202]],[13,9,3],light);
  // Grain heads bend down beside the hand. The cut stems emerge below it.
  for(let i=0;i<4;i++){
    cord([[650+8*i,602-i*8,192],[707,514,178+i*4],[756+i*24,412+i*15,133]],[4,5,4],i>1?'#654130':'#57652e');
  }
  oval(709,520,181,30,33,25,skin,12);
  for(let i=0;i<4;i++)oval(705+i*3,500+i*11,199,24,8,10,light);
  cord([[724,524,204],[703,512,212],[683,529,207]],[12,10,5],light);
  for(let i=0;i<7;i++){
    const t=i/6;
    cord([[717,490,152],[698+92*t,431+35*t,154],[672+143*t,473-73*t,145]],
      [5,15,1],i%2?leaf:'#166534');
  }
  cord([[730,462,167],[744,437,173],[766,415,165],[773,412,165]],[8,15,10,1],'#efc653',10);
  for(const j of [0,1]){
    const stalk:Point3[]=Array.from({length:12},(_,i)=>{
      const t=i/11;
      return [739+(83+j*14)*sin(t*1.57),487+104*t*t-18*j*t,155+j*10];
    });
    cord(stalk,[5],'#aa782e');
    for(let i=2;i<12;i++)oval(...stalk[i],9-i*.28,10,7,i%2?'#cf9d43':'#efc762',6);
  }

  // Cobalt fluted pedestal with a ring of raised fists and flower offerings.
  const rim=[[1496,0],[1496,337],[1513,345],[1524,337],[1576,309],[1604,272],[1728,272],[1734,333]];
  patch(96,rim.length-1,blue,(u,v)=>{
    const [y,r]=rim[Math.round(v*(rim.length-1))],radius=r+(y===1576?9*cos(32*tau*u):0);
    return [620+radius*sin(tau*u),y,radius*cos(tau*u)];
  });
  for(let i=0;i<18;i++){
    const a=tau*i/18;
    const p=(angle:number,r:number,y:number):Point3=>[620+r*sin(angle),y,r*cos(angle)];
    const color=i%2?'#2066b3':'#134d94';
    cord([p(a,302,1730),p(a,292,1660),p(a,300,1638)],[44,28,35],color,6);
    oval(...p(a,298,1630),39,33,39,color,6);
    for(let k=0;k<4;k++)oval(...p(a+(k-1.5)*.045,316,1614),10,18,10,'#2675c4',5);
    oval(...p(a+.055,328,1639),16,15,16,blue,5);
    for(let k=0;k<3;k++)oval(...p(a+.09*k,342,1715-3*cos(i*3+k)),19,16,19,k===1?'#db243b':'#a91435',5);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // The 17-foot figure occupies 1,143 elevation units above the blue relief.
  const scale=17*.3048/(10*1143);
  geometry.scale(scale,scale,scale);
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.59,side:T.DoubleSide});
  applyIllustratedMaterial(material,.94,'sculpture');
  const statue=new T.Mesh(geometry,material);
  statue.name='telangana-thalli-figure';
  statue.rotation.y=Math.PI/2;
  statue.position.y=base+238*scale;
  art.addPaintedMesh(statue);
}
