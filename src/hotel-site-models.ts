import { exterior, frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import type { SiteSurvey } from './heritage-site-models';
import type { MapPoint } from './transit-data';

const stone='#c6c1ad', warm='#e2d9c4', pale='#ede3cc', bronze='#927c64';
const slate='#647674', glazing=['#526c73','#668089','#758889','#5c757d'];

function base(art:SiteArt,ring:Ring) {
  const [x,z]=middle(ring);
  return Math.max(art.floor(x,z),...ring.map(p=>art.floor(...p)))-.07;
}

function scaled(points:Ring,factor:number,dx=0,dz=0):Ring {
  const [x,z]=middle(points);
  return exterior(points).map(([u,v])=>[x+(u-x)*factor+dx,z+(v-z)*factor+dz]);
}

type FacadeStyle = {tint:string;trim:string;span:number;height:number;windowHeight:number;levels:number;arched?:boolean;balcony?:boolean};

function *windowBays(art:SiteArt,ring:Ring,y:number,style:FacadeStyle) {
  const points=exterior(ring);
  const sign=Math.sign(points.reduce((sum,[x,z],i)=>{const [a,b]=points[(i+1)%points.length];return sum+x*b-z*a;},0));
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[(i+1)%points.length];
    const w=Math.hypot(a-x,b-z);
    if(w<.28)continue;
    const angle=-Math.atan2(b-z,a-x), nx=(b-z)/w*sign, nz=-(a-x)/w*sign;
    const bays=Math.max(1,Math.round(w/style.span)),gap=w/bays;
    for(let row=0;row<style.levels;row++){
      const floor=y+row*style.height;
      art.box((a+x)/2+nx*.036,(b+z)/2+nz*.036,w,.078,.046,floor-.03,style.trim,angle);
      for(let col=0;col<bays;col++){
        const t=(col+.5)/bays,cx=x+(a-x)*t+nx*.027,cz=z+(b-z)*t+nz*.027;
        const lit=(row*5+col*3+i*2)%9<2;
        const tint=lit?'#ad936c':style.tint;
        if(style.arched){
          art.arch(cx,cz,floor+.028,gap*.78,style.windowHeight+.056,angle,style.trim,false);
          art.arch(cx+nx*.019,cz+nz*.019,floor+.031,gap*.58,style.windowHeight,angle,tint,false,lit?'lamp':'glass');
        }else{
          art.box(cx,cz,gap*.89,.055,style.windowHeight+.046,floor+.036,style.trim,angle);
          art.box(cx+nx*.032,cz+nz*.032,gap*.72,.028,style.windowHeight,floor+.054,tint,angle,lit?'lamp':'glass');
        }
        if(style.balcony){
          art.box(cx+nx*.078,cz+nz*.078,gap*.84,.18,.042,floor-.024,pale,angle);
          art.box(cx+nx*.136,cz+nz*.136,gap*.79,.024,.075,floor+.016,'#9c927d',angle);
        }
      }
      yield;
    }
  }
}

function ridge(art:SiteArt,f:ReturnType<typeof frame>,width:number,depth:number,y:number,height:number,color:string) {
  const point=(u:number,v:number,h:number):Point3=>{const [x,z]=f.at(u,v);return[x,y+h,z];};
  const u=width/2,v=depth/2,k=u*.70;
  art.surface([point(-u,-v,0),point(u,-v,0),point(k,0,height),point(-k,0,height)],color);
  art.surface([point(-u,v,0),point(-k,0,height),point(k,0,height),point(u,v,0)],'#797a72');
  for(const side of [-1,1]){
    art.surface([point(u*side,-v,0),point(u*side,v,0),point(k*side,0,height)],'#76776f');
    art.beam(point(-u,v*side,0),point(u,v*side,0),.065,'#777970');
  }
}

function deckPool(art:SiteArt,x:number,z:number,w:number,d:number,y:number,angle:number) {
  art.box(x,z,w+.19,d+.19,.079,y,'#cbbba1',angle);
  art.box(x,z,w,d,.032,y+.069,'#62969b',angle,'glass');
  for(let i=0;i<6;i++){
    const u=w*((i+.5)/6-.5)*.88;
    art.box(x+u*Math.cos(angle),z-u*Math.sin(angle),.028,d*.84,.01,y+.102,'#85afb0',angle);
  }
}

function *kohenur(art:SiteArt,geo:SiteSurvey) {
  const rings=geo.shapes!, y=base(art,rings[0]);
  art.grade(geo.grounds![0],.09,'#879573');
  // The two mapped shards meet at the west end. Upper floors lean and step back.
  for(const [i,ring] of rings.entries()){
    art.prism(ring,y-.48,1.02,'#b1a891','#c6b99e');
    const ground=scaled(ring,.97,.04,.02);
    const crown=scaled(ring,.88,i?.39:.31,i?.24:-.20);
    const facets=exterior(ground);
    const top=i?4.85:5.22;
    for(let k=0;k<facets.length;k++){
      const j=(k+1)%facets.length,[a,b]=facets[k],[c,d]=facets[j];
      const [e,g]=crown[k],[h,l]=crown[j];
      const lerp=(t:number,n:number):Point3=>[
        a+(c-a)*t+(e-a+(h-c-e+a)*t)*n,
        y+.51+top*n,
        b+(d-b)*t+(g-b+(l-d-g+b)*t)*n,
      ];
      art.surface([lerp(0,0),lerp(1,0),lerp(1,1),lerp(0,1)],k%3===0?'#6e8180':'#546a70','glass');
      const bays=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.38)), floors=14;
      for(let f=0;f<=floors;f++){
        const v=f/floors;
        art.beam(lerp(0,v),lerp(1,v),f%4===0?.069:.034,f%4===0?'#a8aaa1':'#7c8c8a');
        if(f===floors)continue;
        for(let s=0;s<bays;s++){
          const u=(s+.1)/bays, t=(s+.89)/bays;
          const lower=(f+.17)/floors, upper=(f+.87)/floors;
          const shade=((s+f*3+k+i)%5);
          const [m,n]=[d-b,a-c],len=Math.hypot(m,n);
          const pane=(u:number,v:number):Point3=>{const [x,y,z]=lerp(u,v);return[x-m/len*.017,y,z-n/len*.017];};
          art.surface([pane(u,lower),pane(t,lower),pane(t,upper),pane(u,upper)],
            shade===4?'#a89676':glazing[shade],shade===4&&f%3===1?'lamp':'glass');
        }
        yield;
      }
      for(let s=0;s<=bays;s++){
        const u=s/bays;
        art.beam(lerp(u,0),lerp(u,1),s===0||s===bays?.083:.027,s===0||s===bays?'#bac0b4':'#84918e');
      }
    }
    art.prism(crown,y+.51+top,.09,'#a9aaa1','#9c9e8e');
    const roof=scaled(crown,.76);
    art.prism(roof,y+.60+top,.074,'#ab9d84','#81936f');
    const f=frame(crown);
    for(let n=0;n<8;n++){
      const [tx,tz]=f.at((n-3.5)*f.w*.076,0);
      if(Math.hypot(tx-f.x,tz-f.z)<f.w*.35)art.rock(tx,tz,.15,.16,y+.70+top,'#879470',n);
    }
    yield;
  }
  for(const [x,z] of [[-849.3,-298.3],[-851.3,-296.8],[-852.6,-296.4],[-845.7,-307.5]])art.tree(x,z,1.35,'#758964',true);
  const entry=edgeFacing(walls(art,rings[0]),-.8,.54);
  for(const t of [.22,.52,.79]){
    const [x,,z]=entry.point(t,0,.31);
    art.uplight(x,z,3.1,7.4);
  }
}

function *hyatt(art:SiteArt,geo:SiteSurvey) {
  const ring=geo.shapes![0],f=frame(ring),y=base(art,ring);
  art.prism(ring,y-.30,.96,'#948b7e','#a9a491');
  const upper=scaled(ring,.93);
  art.prism(upper,y+.64,2.61,'#aa9e89','#bab3a0');
  yield* windowBays(art,upper,y+.71,{tint:'#607b84',trim:'#a79c88',span:.40,height:.304,windowHeight:.207,levels:8});
  const u=frame(upper);
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const [x,z]=u.at((i-5.5)*u.w/12.5,side*u.d*.485);
      art.box(x,z,.043,.095,2.34,y+.81,['#a99378','#a08367','#ae9679'][i%3],u.angle);
    }
    const [x,z]=u.at(0,u.d*.493*side);
    art.box(x,z,u.w*.98,.10,.092,y+3.18,'#d1c7ae',u.angle);
    const [cx,cz]=u.at(u.w*.22*side,0);
    art.box(cx,cz,u.w*.23,u.d*.74,.16,y+3.24,'#b0a997',u.angle);
  }
  art.box(f.x,f.z,f.w*.25,f.d*.66,.068,y+3.26,'#7e9898',f.angle,'glass');
  for(let i=0;i<13;i++){
    const [x,z]=f.at(0,f.d*.65*(i/12-.5));
    art.box(x,z,f.w*.26,.03,.044,y+3.31,'#a6ada0',f.angle);
  }
  const [x,z]=f.at(0,f.d*.52);
  art.box(x,z,f.w*.46,1.38,.09,y+.68,'#857e6f',f.angle);
  for(const u of [-.20,.20]){
    const [px,pz]=f.at(u*f.w,f.d*.55);
    art.box(px,pz,.10,.13,.68,y,'#9e9582',f.angle);
    art.lamp(px,pz,y+.62);
  }
  const entry=edgeFacing(walls(art,ring),Math.sin(f.angle),Math.cos(f.angle));
  entry.ledge(.23,.77,y+.085,y+.534,.093,'#715e50');
  for(let i=0;i<7;i++){
    const a=.242+i*.074;
    entry.panel(a,a+.067,y+.119,y+.491,i%3?'#af9269':'#657274',i%3?'lamp':'glass',.101);
  }
  word(entry,'PARK HYATT',.50,y+.580,Math.min(.028,entry.length*.014),'#e3d3b9',false,.047);
  for(const t of [.22,.48,.74]){
    const [a,,b]=entry.point(t,0,.48);
    art.glow(a,b,y+.51,2.25,8.1);
    art.uplight(...u.at((t-.5)*u.w,-u.d*.523),2.6,6.6);
  }
  for(const v of [-.22,.07,.23]){
    const [x,z]=f.at(0,f.d*v);
    art.box(x,z,f.w*.20,f.d*.049,.018,y+3.332,'#a39880',f.angle,'lamp');
  }
}

function *leela(art:SiteArt,geo:SiteSurvey) {
  const ring=geo.shapes![0],f=frame(ring),y=base(art,ring);
  art.prism(ring,y-.29,3.05,'#ccc3ad','#c2baaa');
  const shoulder=scaled(ring,.91);
  art.prism(shoulder,y+2.76,.59,'#d3cbb7','#b4ad9c');
  yield* windowBays(art,ring,y+.32,{tint:'#777a76',trim:'#e4dac6',span:.47,height:.36,windowHeight:.257,levels:7,arched:true});
  for(const side of [-1,1]){
    const [x,z]=f.at(f.w*.27*side,0);
    const w=f.w*.31,d=f.d*.47;
    const ring=oval(x,z,w*.52,d*.58,4,f.angle+Math.PI*.25);
    const wing={...f,at:(u:number,v:number):MapPoint=>{const [a,b]=f.at(u,v);return[a+x-f.x,b+z-f.z];}};
    art.prism(ring,y+3.04,.18,'#aaa69b');
    ridge(art,wing,w,d,y+3.40,.46,'#6c706b');
  }
  const face=f.d*.49, [x,z]=f.at(0,face);
  art.box(x,z,f.w*.22,.47,2.47,y+.05,'#d6cbb1',f.angle);
  const [wx,wz]=f.at(0,face+.26);
  art.arch(wx,wz,y+.12,f.w*.18,1.92,f.angle,'#e3d5b8',true);
  const [ix,iz]=f.at(0,face+.278);
  art.arch(ix,iz,y+.15,f.w*.143,1.82,f.angle,'#a69171',true,'lamp');
  for(const side of [-1,1]){
    const [a,b]=f.at(side*f.w*.09,face+.29);
    art.cylinder(a,b,.085,2.13,y+.20,'#e3d5bc',8,.074);
    for(let i=0;i<6;i++)art.lamp(a,b,y+.23+i*.33);
    art.uplight(...f.at(side*f.w*.35,face+.21),3.6,8.0);
    const [tx,tz]=f.at(side*f.w*.46,face+.58);
    art.tree(tx,tz,1.05,'#6f8761',side>0);
  }
  const [ax,az]=f.at(0,face+.36);
  art.box(ax,az,f.w*.28,.74,.085,y+.76,'#ae9e7a',f.angle);
  const [cx,cz]=f.at(0,-.07);
  art.box(cx,cz,f.w*.32,f.d*.45,.45,y+3.16,'#bcb29c',f.angle);
  art.box(cx,cz,f.w*.35,f.d*.46,.11,y+3.59,'#cfbe9e',f.angle);
}

function *krishna(art:SiteArt,geo:SiteSurvey) {
  const ring=geo.shapes![0],f=frame(ring),y=base(art,ring);
  art.prism(ring,y-.25,1.99,'#d5cdb7','#d8cfb7');
  const step=scaled(ring,.86,-.04,-.09),crown=scaled(ring,.65,-.04,-.12);
  art.prism(step,y+1.73,.93,'#d6cbb3','#d4cbb3');
  art.prism(crown,y+2.65,.59,'#dfd5bd','#d2c9b3');
  yield* windowBays(art,ring,y+.21,{tint:'#787b74',trim:'#e7dcc2',span:.44,height:.37,windowHeight:.25,levels:4,arched:true,balcony:true});
  yield* windowBays(art,step,y+1.80,{tint:'#77807a',trim:'#ded4ba',span:.45,height:.35,windowHeight:.238,levels:2,arched:true,balcony:true});
  yield* windowBays(art,crown,y+2.72,{tint:'#687871',trim:'#ede1c5',span:.45,height:.34,windowHeight:.25,levels:1,arched:true});
  const garden=scaled(geo.grounds![0],.92);
  art.grade(garden,.076,'#949e76');
  const p=geo.shapes![1],g=frame(p),gy=base(art,p);
  art.prism(p,gy-.09,.69,'#c6b99f','#cdbba4');
  const [px,pz]=g.at(0,g.d*.69);
  deckPool(art,px,pz,g.w*.62,1.35,art.floor(px,pz)+.10,g.angle);
  for(const edge of [-1,1]) for(let i=0;i<5;i++){
    const [x,z]=g.at(g.w*.40*edge,g.d*(.22+i*.19));
    art.tree(x,z,.88+i*.10,'#748965',true);
  }
  for(const edge of [-1,1]){
    const [x,z]=f.at(edge*f.w*.27,f.d*.12);
    art.box(x,z,.81,.59,.16,y+2.67,'#8c9a72',f.angle);
    for(let i=0;i<4;i++)art.rock(x+i*.13-.2,z,.17,.15,y+2.83,'#81936c',i);
  }
  const [x,z]=f.at(0,f.d*.41), floor=art.floor(x,z);
  art.box(x,z,2.1,1.16,.11,floor+.83,'#c3b393',f.angle);
  for(const u of [-.86,.86])for(const v of [.21,.74]){
    const [i,j]=f.at(u,f.d*.39+v);
    art.cylinder(i,j,.08,.81,floor,'#d7cab0',8);
    if(v>.5)art.lamp(i,j,floor+.72);
  }
  for(const t of [-.36,-.18,.18,.36]){
    art.uplight(...f.at(t*f.w,f.d*.52),2.8,7.4);
    poleLight(art,...g.at(t*g.w,g.d*.50),.61);
  }
}

function *thepark(art:SiteArt,geo:SiteSurvey) {
  const ring=geo.shapes![0], f=frame(ring),y=base(art,ring);
  art.prism(ring,y-.56,1.53,'#a8a395','#c4bba9');
  const r=scaled(ring,.95), voidRing=scaled(ring,.55);
  // The eastern side is the lake-facing opening of the raised courtyard.
  const wings:Ring[]=[ [r[0],r[1],voidRing[1],voidRing[0]], [r[1],r[2],voidRing[2],voidRing[1]], [r[2],r[3],voidRing[3],voidRing[2]] ];
  const facade=['#aab1ad','#c3c4b5','#b2b9b4','#a2aaa7','#d2d2c2'];
  for(const [i,wall] of wings.entries()){
    art.prism(wall,y+.92,2.09,'#929f9a','#c8c9b9');
    const [aCourt,bCourt]=[wall[2],wall[3]],cwidth=Math.hypot(bCourt[0]-aCourt[0],bCourt[1]-aCourt[1]);
    const facing=-Math.atan2(bCourt[1]-aCourt[1],bCourt[0]-aCourt[0]);
    for(let row=0;row<5;row++){
      const h=y+1.11+row*.35;
      const bays=Math.ceil(cwidth/.39);
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays,lit=(i+row+j*3)%7<2;
        const x=aCourt[0]+(bCourt[0]-aCourt[0])*t-Math.sin(facing)*.018;
        const z=aCourt[1]+(bCourt[1]-aCourt[1])*t-Math.cos(facing)*.018;
        art.box(x,z,.303,.045,.21,h,lit?'#b19978':glazing[(row+j)%4],facing,lit?'lamp':'glass');
      }
    }
    const a=wall[0],b=wall[1], length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]),nx=(a[1]-b[1])/length,nz=(b[0]-a[0])/length;
    for(let n=0;n<6;n++){
      const h=y+1+n*.331;
      const ribbon=(q:number,high:number):Point3=>[a[0]+(b[0]-a[0])*q+nx*(.06+n*.014),h+high+.07*Math.sin(q*Math.PI),a[1]+(b[1]-a[1])*q+nz*(.06+n*.014)];
      for(let j=0;j<22;j++){
        const v=j/22,u=(j+1)/22;
        art.surface([ribbon(v,.04),ribbon(u,.04),ribbon(u,.26),ribbon(v,.26)],facade[(j*3+n+i)%5]);
        if(j%2===0){
          const q=(j+.7)/22,a=ribbon(q,.095),b=ribbon(q-.012,.207);
          art.beam(a,b,.023,'#828e87');
        }
        // Small facets represent the light that comes through the perforated metal screen.
        for(let facet=0;facet<3;facet++){
          if((n*3+j+facet*4+i)%8>4)continue;
          const t=(j+(facet+1)/4)/22,h=.087+(.05*((facet+n)%3));
          const corner=(du:number,dv:number):Point3=>{
            const [x,y,z]=ribbon(t+du,h+dv);
            return [x+nx*.014,y,z+nz*.014];
          };
          art.surface([corner(-.006,0),corner(0,.048),corner(.006,0),corner(0,-.039)],
            (j+n)%5===0?'#aaa1a2':'#7e8993','accent-lamp');
        }
      }
      art.beam(ribbon(0,0),ribbon(1,0),.05,'#7a8885');
      yield;
    }
  }
  deckPool(art,f.x,f.z,f.w*.48,f.d*.22,y+.99,f.angle);
  for(const t of [-.30,-.16,.16,.30]){
    const [x,z]=f.at(f.w*t,-f.d*.231);
    art.box(x,z,.141,.077,.035,y+1.05,'#cbbb9f',f.angle,'lamp');
    art.glow(x,z,y+1.27,2.8,7.9);
  }
  const podium=edgeFacing(walls(art,ring),-.77,-.4);
  for(let j=0;j<6;j++){
    const a=.12+j*.126;
    podium.panel(a,a+.113,y+.17,y+.49,j%2?'#af9071':'#607076',j%2?'lamp':'glass',.035);
  }
  for(const t of [.23,.68]){
    const [x,,z]=podium.point(t,0,.37);
    art.glow(x,z,y+.47,2.3,6.5);
  }
  const rx=f.w*.23;
  for(let i=0;i<8;i++){
    const [x,z]=f.at(rx*(i/7-.5)*2,-f.d*.205);
    art.box(x,z,.24,.11,.055,y+1.073,'#d3c9b2',f.angle);
  }
}

export const hotelSiteBuilders={kohenur,hyatt,leela,krishna,thepark};
