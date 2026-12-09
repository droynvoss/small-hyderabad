import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, type Point3, type Ring, type SiteArt } from './site-model-kit';

type Part = { outline:Ring; height:number };
type Point = Ring[number];

const marigolds=['#edab34','#ee842c','#deb944','#eac76b'];
const flowers=[...marigolds,'#cf465c','#b44f79','#ece7c7','#f2dbac'];
const tin=['#a1a097','#aaa69b','#b2a36a','#b7a669','#91a5ac','#859ba5'];
const centerShed:Ring=[[-329.19,217.56],[-323.48,216.91],[-323.30,218.85],[-328.98,219.57]];

function stall(art:SiteArt,[x,z]:Point,angle:number,n:number,ground:boolean) {
  const y=art.floor(x,z)+.012;
  const tray=ground?.024:.084;
  art.box(x,z,.32,.21,tray,y,n%3===0?'#9b7756':'#b4a692',angle);
  for(let j=0;j<6;j++){
    const u=(j%3-1)*.093,v=(Math.floor(j/3)-.5)*.088;
    const a=x+u*Math.cos(angle)+v*Math.sin(angle),b=z-u*Math.sin(angle)+v*Math.cos(angle);
    art.cylinder(a,b,.046,.028,y+tray,'#696351',6,.052);
    art.rock(a,b,.046,.032+(j%3)*.008,y+tray+.028,flowers[(n+Math.floor(j/2))%flowers.length],j);
  }
}

function shade(art:SiteArt,x:number,z:number,color:string) {
  const y=art.floor(x,z), radius=.19;
  art.cylinder(x,z,.009,.255,y,'#657171',6);
  art.profile(x,z,y+.226,[[radius,0],[radius,.015],[.095,.047],[.008,.084]],color,8);
}

function shopper(art:SiteArt,[x,z]:Point,color:string,angle:number) {
  const y=art.floor(x,z)+.01;
  for(const side of [-1,1]){
    const dx=Math.cos(angle)*side*.017,dz=-Math.sin(angle)*side*.017;
    art.cylinder(x+dx,z+dz,.013,.081,y,'#555a54',6);
    art.box(x+dx,z+dz,.026,.037,.012,y,'#494c45',angle);
  }
  art.box(x,z,.050,.027,.077,y+.073,color,angle);
  art.rock(x,z,.020,.030,y+.151,'#a97d5f',angle);
  art.rock(x,z,.020,.019,y+.172,'#49443c',angle);
}

function delivery(art:SiteArt,x:number,z:number,angle:number,body:string,loaded=true) {
  const y=art.floor(x,z);
  const at=(u:number,v:number):Point=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)];
  art.box(x,z,.54,.20,.056,y+.030,'#454944',angle);
  art.box(...at(.163,0),.218,.195,.113,y+.086,body,angle);
  art.box(...at(.211,0),.108,.199,.041,y+.158,'#56696d',angle,'glass');
  art.box(...at(-.113,0),.303,.19,.037,y+.082,body,angle);
  for(const side of [-1,1]){
    art.box(...at(-.113,side*.09),.31,.023,.055,y+.113,body,angle);
    for(const u of [-.172,.148])art.box(...at(u,side*.086),.078,.044,.071,y,'#313933',angle);
    art.box(...at(.273,side*.061),.012,.039,.025,y+.09,'#f5d897',angle,'lamp');
  }
  if(loaded)for(let k=0;k<3;k++){
    const [a,b]=at(-.215+k*.085,0);
    art.box(a,b,.079,.128,.057,y+.116,'#a59472',angle);
    art.rock(a,b,.045,.036,y+.17,marigolds[k],k);
  }
}

function* shed(art:SiteArt,outline:Ring,height:number,index:number,stripes:boolean) {
  const f=frame(outline),y=Math.min(...outline.map(([x,z])=>art.floor(x,z)));
  const eave=y+height, ridge=eave+Math.min(.13,f.d*.093);
  const p=(u:number,v:number,h:number):Point3=>{const [x,z]=f.at(u,v);return [x,h,z];};
  const bays=Math.ceil(f.w/.68), panelCount=Math.ceil(f.w/.51);
  const back=index===0?1:-1;
  const front=edgeFacing(walls(art,outline),-Math.sin(f.angle)*back,-Math.cos(f.angle)*back);
  const rear=edgeFacing(walls(art,outline),Math.sin(f.angle)*back,Math.cos(f.angle)*back);
  for(const side of [-1,1]){
    for(let k=0;k<panelCount;k++){
      const a=f.w*(k/panelCount-.5),b=f.w*((k+1)/panelCount-.5);
      const roof=stripes?(Math.floor(k/2)+index)%tin.length:(index%2?0:4);
      art.surface([p(a,0,ridge),p(b,0,ridge),p(b,side*f.d/2,eave),p(a,side*f.d/2,eave)],tin[roof],'architectural');
      art.beam(p(a,0,ridge+.006),p(a,side*f.d/2,eave+.006),.012,'#767b73');
    }
    art.beam(p(-f.w/2,side*f.d/2,eave),p(f.w/2,side*f.d/2,eave),.057,'#676d63');
  }
  art.beam(p(-f.w/2,0,ridge),p(f.w/2,0,ridge),.046,'#757d77');
  for(let k=0;k<=bays;k++){
    const u=f.w*(k/bays-.5);
    const left=p(u,-f.d/2+.026,eave-.055),right=p(u,f.d/2-.026,eave-.055);
    for(const [x,,z] of [left,right]) {
      const base=art.floor(x,z);
      art.cylinder(x,z,.024,Math.max(.08,eave-base),base,'#53665e',6);
      art.box(x,z,.081,.081,.055,base,'#a29f90',f.angle);
    }
    art.beam(left,right,.024,'#68746a');
    art.beam(left,p(u,0,ridge-.03),.022,'#68746a');
    art.beam(p(u,0,ridge-.03),right,.022,'#68746a');
    if(k<bays){
      const [x,z]=f.at(u+f.w/bays*.48,-back*f.d*.33);
      stall(art,[x,z],f.angle,index*3+k,k%3!==0);
      if(k%2===0)art.lamp(x,z,eave-.052);
      rear.panel((k+.034)/bays,(k+.96)/bays,y+.045,eave-.08,k%2?'#566e58':'#697567','solid');
      for(let stripe=1;stripe<5;stripe++){
        const h=y+.06+(eave-y-.14)*stripe/5;
        rear.panel((k+.05)/bays,(k+.95)/bays,h,h+.011,'#859084','solid',.018);
      }
    }
  }
  if(index===1){
    front.ledge(.10,.90,eave-.11,eave-.026,.045,'#4f6056');
    word(front,'FLOWER MARKET',.5,eave-.069,.015,'#f5e9c8',false,.05,'lamp');
  }
  yield;
}

export function* buildFlowerMarket(art:SiteArt,parts:Part[]) {
  const pairs:Ring[]=[
    parts[0].outline.map(([x,z])=>[x+Number(x<-328)*.24,z]),centerShed,parts[1].outline,
    parts[6].outline.map(([x,z])=>[x+Number(x<-322)*.19,z]),parts[7].outline,
    [[-333.43,216.22],[-332.51,216.14],[-332.04,220.55],[-333,220.64]],
    [[-332.97,220.73],[-330.13,220.47],[-330.04,221.56],[-332.86,221.81]],
    [[-332.53,216.16],[-330.65,215.98],[-330.55,216.77],[-332.44,216.94]],
  ];
  for(const [i,outline] of pairs.entries()) {
    art.grade(outline,.022,'#aaa394');
    yield* shed(art,outline,i===1?.44:.41,i,i<2||i===3);
  }

  for(const [i,part] of parts.entries()){
    if(i<3||i===6||i===7)continue;
    const outline:Ring=i===8?part.outline.map(([x,z])=>[x+Number(x<-322)*.13,z]):part.outline;
    const f=frame(outline);
    const y=Math.min(...outline.map(([x,z])=>art.floor(x,z)))-.028;
    const top=y+part.height;
    art.prism(outline,y,part.height,'#a79f8d',i===8?'#92958c':'#848d87');
    roofEdge(art,outline,top+.026,'#7b8179',.043);
    const front=edgeFacing(walls(art,outline),i===8?0:1,i===8?1:.25);
    const bays=Math.max(1,Math.round(front.length/.37));
    for(let n=0;n<bays;n++){
      const from=(n+.12)/bays,to=(n+.88)/bays;
      front.panel(from,to,y+.035,top-.06,n%3?'#54645a':'#777b6b','glass');
      front.panel(from,to,top-.12,top-.076,n%2?'#b29b73':'#849b86');
      if(n%3===1){
        const [x,,z]=front.point((n+.5)/bays,0,.13);
        art.lamp(x,z,top-.07);
      }
    }
    if(i===8)for(let k=-3;k<=3;k++) equipment(art,f,k*.57,0,.17,.14,top,.063);
    yield;
  }

  // The trading lane stays open between paired rows of baskets and delivery bays.
  const marketLane=frame(centerShed);
  art.path([marketLane.at(-2.65,.97),marketLane.at(2.68,.97)],.52,.016,'#a5967c');
  for(const [side,offset] of [[0,.73],[1,1.23]]){
    for(let n=0;n<15;n++){
      const u=-2.52+n*.36;
      stall(art,marketLane.at(u,offset),marketLane.angle,n+3*side,true);
      if((n+side)%5===1)shade(art,...marketLane.at(u,offset),side?'#c86d72':'#a94455');
      if((n+side)%3===1)shopper(art,marketLane.at(u,offset+(side?-.16:.15)),
        ['#915b68','#848c83','#9c775d','#6d858c'][(n+side)%4],marketLane.angle);
    }
    yield;
  }

  art.grade([[-328.8,221.76],[-323.08,221.32],[-322.64,224.91],[-323.51,225.34],[-328.36,224.70]],.014,'#a39a86');
  art.grade([[-322.04,221.89],[-317.56,221.45],[-317.11,224.66],[-318.77,225.36],[-321.50,224.95]],.015,'#a09480');
  for(const [i,[x,z,angle]] of [[-326.74,222.12,-.09],[-325.51,222.06,3.06],[-324.07,222.04,-.08],[-320.97,222.02,-.10],[-319.93,222.08,-.10],[-318.23,223.15,1.48]].entries()){
    delivery(art,x,z,angle,['#77968b','#ac986f','#7c95a4'][i%3],i!==3);
  }
  for(let i=0;i<9;i++){
    const x=-326.57+i*.30,z=223.42+i*.045;
    stall(art,[x,z],.12,3*i,true);
    if(i%3===1)shade(art,x,z,i<5?'#a28367':'#8e756c');
  }
  for(let i=0;i<6;i++){
    const x=-321.22+i*.30,z=223.67+i*.064,y=art.floor(x,z)+.018;
    art.box(x,z,.227,.183,.020,y,'#857258',.1);
    for(const side of [-1,1])
      art.rock(x+side*.061,z,.053,.047,y+.020,i%2?'#bca78a':'#c6b596',i);
  }
  for(const [x,z] of [[-327.13,222.12],[-323.59,222.3],[-321.30,222.60],[-318.68,223.02]])shopper(art,[x,z],'#a4a89b',.3);
  for(const [x,z] of [[-328.06,224.34],[-323.59,224.93],[-321.52,224.58],[-317.81,223.95],[-333.25,215.90]])poleLight(art,x,z,.53);
}
