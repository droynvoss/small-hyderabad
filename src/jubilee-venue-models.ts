import { gardenTree } from './alwal-scenery';
import { pointInPolygon } from './geo.mjs';
import { graniteShelf } from './hill-granite-model';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { parkingSpaces } from './landmark-parking';
import { parkedCar } from './saidabad-art';
import { exterior, frame, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { CitySiteKey } from './city-site-places';
import type { JubileeVenue } from './jubilee-venue-places';
import { kbrBuilders } from './kbr-row-models';
import { westParadeBuilders } from './west-parade-models';
import geometry from './jubilee-venue-survey.json';

type Grounds = {
  parts:{p:Ring;h:number;style:keyof typeof materials}[];
  fences:Ring[];gates:Ring[];
  patches:{p:Ring;holes:Ring[];kind:keyof typeof surfaces}[];
  paths:{p:Ring;w:number;kind:'stone'|'brick'|'gravel'}[];
  trees:[number,number,number,'shade'|'palm'|'flower'][];
  rocks:[number,number,number,number][];
  parking:{p:Ring;count:number;side:number}[];
};
type RockGarden=Grounds&{
  boulders:[x:number,z:number,radius:number,relief:number][];
  shelves:Parameters<typeof graniteShelf>[1][];
  understory:[x:number,z:number,radius:number,shore:boolean][];
};
const survey=geometry as unknown as Record<JubileeVenue,Grounds>&{rock:RockGarden};
const cream='#d6cbbb',warm='#efd3a2',dark='#374c54';
const surfaces={
  lawn:'#66794e',stone:'#b4a996',gravel:'#a59579',brick:'#a5866f',parking:'#81837a',
  games:'#556f63',court:'#96785e',ghat:'#a8a297',
};
const materials={
  civic:{wall:'#b5a799',roof:'#b7b5a6',trim:'#d4c8b1',glass:'#507581',floors:3},
  public:{wall:'#c9b595',roof:'#aca89a',trim:'#ded0b5',glass:'#547078',floors:3},
  hall:{wall:'#b5b1a2',roof:'#909b9b',trim:'#c6c2ac',glass:'#556966',floors:2},
  club:{wall:'#c8c3b3',roof:'#b5b7aa',trim:'#e2dacc',glass:'#60787a',floors:2},
  college:{wall:'#e3dbc8',roof:'#c4bfb0',trim:'#fff5db',glass:'#425f65',floors:3},
  school:{wall:'#a2755d',roof:'#b1a292',trim:'#d9c6ab',glass:'#637878',floors:3},
  schoolHall:{wall:'#ad876f',roof:'#819a9b',trim:'#d4c4a4',glass:'#587477',floors:2},
  gardenDining:{wall:'#bcab95',roof:'#b1a58e',trim:'#d4c7ac',glass:'#566259',floors:1},
  gallery:{wall:'#cfc4b2',roof:'#bfb6a5',trim:'#e4dcca',glass:'#567473',floors:1},
  arches:{wall:'#a9c9b2',roof:'#c8bbaa',trim:'#ddd2b4',glass:'#5c7472',floors:2},
  cafeWing:{wall:'#c8b698',roof:'#9d8a76',trim:'#d0c5b0',glass:'#627371',floors:1},
  curtain:{wall:'#617982',roof:'#b8b5a8',trim:'#9eacaf',glass:'#5e8395',floors:11},
  residence:{wall:'#d1cabc',roof:'#b9b4a7',trim:'#dad3bf',glass:'#647d83',floors:9},
  ratio:{wall:'#b6a690',roof:'#ab9279',trim:'#e0cdb6',glass:'#536963',floors:1},
  bungalow:{wall:'#c3ad90',roof:'#a17c61',trim:'#d7c6a7',glass:'#5f6e66',floors:1},
  brick:{wall:'#a67360',roof:'#aa9d88',trim:'#bd9f86',glass:'#4e6a6c',floors:2},
  sabha:{wall:'#b9b4a7',roof:'#a7a599',trim:'#cbc8bb',glass:'#517681',floors:2},
  bahrisons:{wall:'#d3c9b5',roof:'#ada491',trim:'#e2d8c2',glass:'#4c6b70',floors:2},
  luna:{wall:'#f2f2ec',roof:'#c3bfb4',trim:'#f4f4ed',glass:'#5f7678',floors:2},
};
const frontages={
  hakimpet:[.66,.75,'',.17,.125,'#9e9883'],
  rock:[.60,.80,'',.20,0,'#a29882'],
  sevalal:[-.98,.13,'SEVALAL BANJARA BHAVAN',.17,.105,'#c6b695'],
  adivasi:[-.98,.11,'KUMRAM BHEEM ADIVASI BHAVAN',.17,.105,'#bfa88b'],
  jagjivan:[-.98,.13,'BABU JAGJIVAN RAM BHAVAN',.19,.092,'#c2ad92'],
  gymkhana:[-.22,.98,'HYDERABAD GYMKHANA',.17,.16,'#c9beaa'],
  asci:[-.30,-.95,'ASCI',.19,.11,'#aea28d'],
  obul:[.37,-.92,'P OBUL REDDY PUBLIC SCHOOL',.19,.13,'#beaa90'],
  ashiana:[-.14,.99,'IMLI SARAI',.23,.09,'#bcae97'],
  roastery:[.48,-.86,'ROASTERY COFFEE HOUSE',.16,.10,'#b3b7a0'],
  valencia:[-.34,-.94,'JYOTHI VALENCIA',.18,.09,'#a6a497'],
  ratio:[-.61,.78,'RA TIO',.135,.105,'#c4b49f'],
  aaromale:[-.95,-.3,'AAROMALE',.18,.105,'#b5aa90'],
  sangam:[-.96,-.26,'COFFEE SANGAM',.24,.035,'#9e907a'],
  sabha:[-.08,.99,'SABHA',.125,.08,'#b0afa2'],
  bahrisons:[.51,.86,'BAHRISONS',.11,.20,'#d3c7af'],
  luna:[-.70,.71,'LUNA',.26,0,'#f0f0e9'],
} satisfies Record<JubileeVenue,[dx:number,dz:number,title:string,wall:number,rail:number,color:string]>;

function at(face:Wall,t:number,offset=0):MapPoint {
  const [x,,z]=face.point(t,0,offset);
  return [x,z];
}

function facing(faces:Wall[],dx:number,dz:number) {
  const candidates=faces.filter(face=>face.length>.49&&face.nx*dx+face.nz*dz>.68);
  return edgeFacing(candidates.length?candidates:faces,dx,dz);
}

function lettering(face:Wall,caption:string,where:number,y:number,width:number,color=warm,depth=.079) {
  const cell=Math.min(.052,width/(caption.length*4+.5));
  word(face,caption,where,y,cell,color,false,depth,'lamp');
}

function raisedShell(art:SiteArt,part:Grounds['parts'][number]) {
  const spec=materials[part.style],ring=exterior(part.p),axis=frame(ring);
  const levels=ring.map(([x,z])=>art.floor(x,z));
  const y=Math.max(...levels)+.035,top=y+part.h,foot=Math.min(...levels)-.15;
  art.prism(ring,foot,top-foot,spec.wall,spec.roof);
  roofEdge(art,ring,top+.014,spec.trim,.056);
  return {spec,ring,axis,y,top,faces:walls(art,ring)};
}

function windows(face:Wall,spec:typeof materials[keyof typeof materials],low:number,top:number,wide:boolean,seed:number) {
  if(face.length<.21||top-low<.11)return;
  const floors=spec.floors,level=(top-low-.025)/floors,n=Math.max(1,Math.round(face.length/(wide?.40:.55)));
  for(let j=0;j<floors;j++){
    const y=low+level*j+.026;
    face.ledge(.004,.996,y-.026,y-.008,wide?.043:.066,spec.trim);
    for(let i=0;i<n;i++){
      const t=(i+(wide?.035:.16))/n,u=(i+(wide?.965:.84))/n;
      const tint=[spec.glass,'#627b83','#718889',dark][(i+seed+j*3)%4];
      face.panel(t,u,y,y+level*(wide?.83:.69),tint,'glass',.018);
      if((i*31+j*11+seed*7)%9<3)
        face.panel(t+.012/n,u-.012/n,y+.011,y+level*(wide?.76:.62),warm,'window-light',.023);
      if(!wide&&n<13)
        face.panel((i+.49)/n,(i+.52)/n,y,y+level*.69,spec.trim,'solid',.031);
    }
  }
}

function portico(art:SiteArt,front:Wall,y:number,height:number,depth:number,width:number,color:string,columns:number) {
  const fraction=width*.5;
  const a=.5-fraction,b=.5+fraction;
  front.ledge(a,b,y+height,y+height+.085,depth,color);
  for(let i=0;i<columns;i++){
    const t=a+.022+(b-a-.044)*i/Math.max(1,columns-1);
    const [x,z]=at(front,t,depth*.83),ground=art.floor(x,z);
    art.cylinder(x,z,.048,Math.max(.05,y+height-ground),ground,'#aa9a81',9,.042);
    art.cylinder(x,z,.057,.035,y+height-.045,color,9);
  }
  const [x,z]=at(front,.50,depth*.7);
  art.glow(x,z,y+height-.045,2.3,5.9);
}

function civicFront(art:SiteArt,front:Wall,y:number,h:number,key:JubileeVenue) {
  const colors=key==='adivasi'?['#929c59','#bd995c','#9b6254','#aa9160']:['#c2a67f','#c1a57d','#a88764','#b1926d'];
  front.ledge(.045,.955,y+h*.44,y+h*.88,.097,'#555f58');
  front.panel(.12,.88,y+.23,y+h*.83,'#597b88','glass',.105);
  for(let i=1;i<=9;i++){
    const t=i/10;
    const col=colors[i%4];
    front.ledge(t-.013,t+.013,y+.205,y+h*.82,.145,col);
    front.ledge(t-.019,t+.019,y+.15,y+.211,.16,'#b4a892');
    if(i%2)front.panel(t+.016,t+.071,y+.26,y+.59,'#c9ad80','window-light',.112);
  }
  for(let i=0;i<5;i++){
    const bottom=.020+i*.034,depth=.21-i*.031;
    front.ledge(.13-i*.006,.87+i*.006,y-.035,y+bottom,depth,i%2?'#a3a499':'#b8b6aa');
  }
  front.ledge(.03,.97,y+h*.86,y+h*.97,.13,colors[1]);
  if(key==='adivasi'){
    for(let i=0;i<12;i++){
      const t=.04+i*.077;
      front.panel(t,t+.068,y+h*.90,y+h*.954,colors[(i*3)%4],'solid',.137);
    }
  }
  const [x,z]=at(front,.50,.19);
  art.glow(x,z,y+.72,3.25,7.6);
}

function caféArches(art:SiteArt,front:Wall,y:number,top:number) {
  const heading=Math.atan2(front.nx,front.nz);
  for(let n=0;n<5;n++){
    const t=(n+.5)/5,[x,z]=at(front,t,.073),[u,v]=at(front,t,.082);
    const width=Math.min(.48,front.length*.18),height=(top-y)*.61;
    art.arch(x,z,y+.064,width+.047,height+.048,heading,'#d9c3a1');
    art.arch(u,v,y+.075,width,height,heading,'#425c60',true,'glass');
    if(n%2===0){
      const [a,b]=at(front,t,.086);
      art.arch(a,b,y+.115,width*.76,height*.82,heading,'#e8c79d',true,'window-light');
    }
    for(const dx of [-.035,.035]){
      const [a,b]=at(front,t+dx,.052);
      art.arch(a,b,top-.236,width*.34,.153,heading,'#477274');
    }
  }
  front.ledge(.025,.975,top-.097,top-.02,.103,'#be9d8c');
}

function shopWindows(art:SiteArt,front:Wall,y:number,style:Grounds['parts'][number]['style']) {
  const bookshop=style==='bahrisons'||style==='luna';
  const bays=style==='luna'?4:5;
  const ground=style==='bahrisons'?.36:.29;
  for(let i=0;i<bays;i++){
    const a=.035+i*.93/bays,b=.035+(i+.88)*.93/bays;
    front.panel(a,b,y+.032,y+ground,'#4d6562','glass',.042);
    front.ledge(a-.01,a+.01,y+.024,y+ground,.068,style==='brick'?'#a97e62':'#c9b99c');
    if(i!==2){
      front.panel(a+.012,b-.006,y+.049,y+ground-.023,'#bf9a70','window-light',.047);
      if(bookshop) for(let shelf=0;shelf<3;shelf++){
        const s=y+.10+shelf*.047;
        front.panel(a+.013,b-.01,s,s+.012,'#715f4c','solid',.052);
        for(let n=0;n<5;n++){
          const t=a+(b-a)*(.15+n*.13);
          front.panel(t,t+(b-a)*.069,s+.012,s+.035,['#81765c','#8e6759','#ad8b70','#6e8077'][(i+n+shelf)%4],'solid',.055);
        }
      }
    }
  }
  if(style==='luna'){
    const plaster='#f5f5eb';
    front.ledge(.005,.995,y+.316,y+.486,.164,plaster);
    front.ledge(.012,.988,y+.477,y+.512,.18,'#dfded4');
    for(let i=0;i<12;i++){
      const a=.021+i*.08;
      front.panel(a,a+.076,y+.513,y+.827,'#234453','glass',.06);
      front.ledge(a-.004,a+.003,y+.511,y+.831,.071,plaster);
    }
    front.ledge(.017,.983,y+.695,y+.706,.074,'#d8e3e4');
    front.ledge(.517,.723,y+.016,y+.323,.059,'#403326');
    front.panel(.541,.701,y+.036,y+.294,'#1e3337','glass',.065);
    front.ledge(.674,.68,y+.121,y+.191,.081,'#d9af68');
    for(let i=0;i<8;i++){
      const a=.344+i*.021;
      front.ledge(a,a+.014,y+.036,y+.153,.116,plaster);
    }
    front.ledge(.338,.506,y+.069,y+.081,.126,plaster);
  }else if(style==='bahrisons'){
    front.ledge(.02,.98,y+.44,y+.538,.185,'#ded5c3');
    front.ledge(.09,.91,y+.64,y+.668,.16,'#4d5651');
    for(let i=1;i<22;i++){
      const a=i/23;
      front.panel(a-.005,a+.005,y+.523,y+.654,'#4f5c52','metal',.154);
    }
    front.ledge(.08,.92,y+.747,y+.858,.084,'#464540');
    lettering(front,'BAHRISONS BOOKSELLERS',.50,y+.803,front.length*.78,'#f5d8a6',.088);
    front.ledge(.20,.80,y+.452,y+.522,.192,'#477678');
    lettering(front,'BLUE TOKAI',.50,y+.487,front.length*.45,'#efebd7',.199);
  }else if(style==='sabha'){
    front.ledge(.03,.96,y+.353,y+.452,.102,'#aeb7b1');
    for(let i=0;i<20;i++){
      const t=.06+i*.044;
      front.ledge(t,t+.017,y+.04,y+.16,.072,i%2?'#688891':'#7d9da2');
    }
  }else if(style==='brick'){
    const [x,z]=at(front,.80,.115),center=art.floor(x,z);
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*1.66;
      art.box(x+Math.cos(a)*.109,z+Math.sin(a)*.109,.123,.067,.023,center+.04+i*.052,'#896752',a);
    }
    art.cylinder(x,z,.022,.69,center,'#775b47',8,.020);
  }
}

function* architecture(art:SiteArt,lot:Grounds,key:JubileeVenue) {
  const [dx,dz,title]=frontages[key];
  for(const [i,part] of lot.parts.entries()){
    const {axis,y,top,ring,faces,spec}=raisedShell(art,part);
    const front=facing(faces,dx,dz),form=part.style;
    const tower=form==='curtain'||form==='residence';
    const civic=form==='civic'||form==='public';
    for(const [j,face] of faces.entries()){
      // The downslope elevations at College Park expose a full lower level.
      // Fit its bays to the local grade instead of stretching the foundation.
      if(key==='asci'&&part.style==='college'){
        const count=Math.max(1,Math.round(face.length/.37));
        for(let n=0;n<count;n++){
          const t=(n+.5)/count,grade=art.floor(...at(face,t,.05));
          const rise=y-grade,low=grade+.055;
          if(rise<.21)continue;
          const entry=face===front&&Math.abs(t-.5)<.26;
          const l=(n+.11)/count,r=(n+.89)/count;
          face.panel(l,r,low,y-.044,entry?'#355463':'#647875','glass',.022);
          face.ledge(l,r,y-.068,y-.034,.047,cream);
          face.ledge(t-.006,t+.006,low,y-.044,.033,cream);
          if(!entry)face.ledge(l,r,low,low+.041,.039,cream);
        }
        face.ledge(.006,.994,y-.012,y+.027,.083,cream);
      }
      if(form==='luna'&&face===front)continue;
      windows(face,spec,y+(tower?.32:.112),top-.10,tower||face===front&&civic,j+i*11);
      if(tower){
        const count=Math.ceil(face.length/.28);
        for(let n=1;n<count;n++){
          const t=n/count;
          face.ledge(t-.007,t+.007,y+.34,top-.10,.049,spec.trim);
        }
        face.panel(.012,.988,y+.048,y+.266,'#4b5959','glass',.025);
      }
      if(form==='school'&&face.length>.80){
        for(const t of [.065,.34,.66,.93])
          face.ledge(t-.016,t+.016,y+.12,top-.10,.10,'#b48368');
      }
      if(form==='brick'||form==='bungalow'){
        for(let n=1;n<=Math.floor(part.h/.105);n++)
          face.panel(0,1,y+n*.105,y+n*.105+.012,form==='brick'?'#a2846c':'#c2a489','solid',.009);
      }
      yield;
    }
    const heading=Math.atan2(front.nx,front.nz);
    if(civic){
      civicFront(art,front,y,part.h,key);
    }else if(form==='arches'){
      caféArches(art,front,y,top);
    }else if(form==='club'||form==='school'||form==='college'||form==='schoolHall'){
      const columns=form==='club'?4:3;
      const depth=form==='club'?.29:.19;
      front.panel(.28,.72,y+.022,y+.41,'#465653','glass',.041);
      portico(art,front,y,.437,depth,.56,spec.trim,columns);
      if(form==='club')for(let n=0;n<7;n++){
        const t=.235+n*.089;
        const [a,b]=at(front,t,.04),[x,z]=at(front,t,depth);
        art.beam([a,y+.532,b],[x,y+.532,z],.016,'#566364');
      }
      if(form==='school'||form==='college'){
        const [x,z]=at(front,.5,.079);
        art.arch(x,z,y+.037,front.length*.24,.365,heading,'#697571',false,'glass');
      }
    }else if(!tower){
      shopWindows(art,front,y,form);
      if(form==='ratio'||form==='gardenDining'||form==='bungalow'||form==='gallery')
        portico(art,front,y,.31,.15,.75,spec.trim,3);
    }
    if(i===0&&key==='roastery'){
      front.ledge(.25,.75,top-.239,top-.027,.122,'#fffaf0');
      facadeMark(front,'ROASTERY COFFEE HOUSE',.5,top-.133,.516,.178,.127,'#771f1b');
    }else if(i===0&&form!=='bahrisons'&&form!=='luna'){
      const height=civic?top-.148:tower?y+.326:form==='arches'?top-.086:y+part.h*.73;
      if(!civic&&form!=='arches')front.ledge(.13,.87,height-.05,height+.056,.064,
        form==='sabha'?'#516a70':form==='ratio'?'#786f5f':'#615a4c');
      lettering(front,title,.50,height,front.length*.73,warm,civic?.142:form==='arches'?.112:.072);
    }
    if(form==='gallery')lettering(front,'MAISON D ART',.50,y+.45,front.length*.72,'#f1dfcb');
    if(form==='civic'||form==='hall'){
      const ribs=Math.max(5,Math.round(axis.w/.23));
      for(let n=0;n<ribs;n++){
        const u=axis.w*((n+.50)/ribs-.5)*.86;
        const span=axis.d*.43;
        const a=axis.at(u,-span),b=axis.at(u,span);
        if(pointInPolygon(...a,ring)&&pointInPolygon(...b,ring))
          art.beam([a[0],top+.022,a[1]],[b[0],top+.022,b[1]],.017,spec.trim);
      }
    }
    if(tower||part.h>1.30){
      const w=Math.min(.88,axis.w*.30),d=Math.min(.57,axis.d*.25);
      if([-1,1].every(side=>[-1,1].every(end=>pointInPolygon(...axis.at(side*w*.55,end*d*.55),ring))))
        equipment(art,axis,0,0,w,d,top,.13);
    }
    const [x,z]=at(front,.50,.123);
    art.glow(x,z,y+.28,2.7,5.0);
    yield;
  }
}

function gatePosts(art:SiteArt,gate:Ring,key:JubileeVenue,color:string,seed:number) {
  const [a,b]=gate;
  const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const heading=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(const [x,z] of gate){
    const y=art.floor(x,z)-.026,h=key==='luna'?.30:.37;
    art.box(x,z,.126,.128,h,y,color,heading);
    art.box(x,z,.157,.159,.043,y+h-.017,cream,heading);
    if(seed===0&&key!=='luna')art.lamp(x,z,y+h+.016);
  }
  if(key==='luna'&&seed===0){
    const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
    const ground=art.floor(x,z),r=length*.5;
    const post=(u:number,h:number):Point3=>[x+dx*u,ground+h,z+dz*u];
    const arc=(theta:number)=>post(r*Math.cos(theta),.443+r*Math.sin(theta));
    for(const side of [-1,1])art.beam(post(side*r,.29),post(side*r,.443),.012,'#fbfaf2');
    for(let i=0;i<20;i++)art.beam(arc(i*Math.PI/20),arc((i+1)*Math.PI/20),.012,'#fbfaf2');
    const cy=ground+.510;
    art.beam(arc(Math.PI/2),post(0,.634),.01,'#192d2e');
    const disk='#143d37';
    art.taperedRod([x-dz*.014,cy,z+dx*.014],[x+dz*.014,cy,z-dx*.014],.128,.128,disk,32);
    const rim=(u:number,v:number):MapPoint=>[x+dx*u+dz*v,z+dz*u-dx*v];
    const faces=walls(art,[rim(-.124,-.014),rim(.124,-.014),rim(.124,.014),rim(-.124,.014)]);
    for(const face of faces)facadeMark(face,'LUNA',.5,cy,.232,.117,.003,'#ffffff');
    // Stagger the paving strips along the line from the gate to the door.
    for(let i=0;i<14;i++){
      const t=(i+.5)/14;
      const u=x+.91*t,v=z-.834*t;
      art.box(u,v,.257,.067,.013,art.floor(u,v)+.059,'#d3c4ab',heading);
    }
    for(const side of [-1,1])for(let k=0;k<7;k++){
      const u=side*(r+.114+k*.044);
      const [px,pz]=rim(u,-.074);
      art.rock(px,pz,.054,.083,art.floor(px,pz)+.064,k%2?'#618c39':'#47733b',k,'canopy');
    }
    // Open pedestrian gate against the inside return.
    for(let k=0;k<8;k++){
      const [px,pz]=rim(-r+.035,-.064-k*.034);
      art.box(px,pz,.016,.029,.214,art.floor(px,pz)+.055,'#f2f2eb',heading);
    }
  }
}

function* gardenRelief(art:SiteArt,lot:RockGarden) {
  for(const [i,shelf] of lot.shelves.entries()){
    graniteShelf(art,shelf,i);
    if(i%4===3)yield;
  }
  for(const [i,[x,z,r,relief]] of lot.boulders.entries()){
    art.rock(x,z,r,r*relief,art.floor(x,z)+.018,['#a29b85','#a8a08d','#8f8d7a'][i%3],i*.27,'granite');
    if(i%16===15)yield;
  }
  for(const [i,[x,z,r,shore]] of lot.understory.entries()){
    const y=art.floor(x,z);
    art.rock(x,z,r,r*(shore?.66:.46),y+.024,shore?'#617f57':'#7b865e',i*.73);
    if(i%3===0)art.rock(x+r*.35,z-r*.28,r*.53,r*.54,y+.032,'#819068',i*.37);
    if(i%24===23)yield;
  }
}

// College Park has a single internal drive. The public road renderer supplies
// its pavement. Only the outside perimeter and the two gate returns are fenced.
function collegeGardens(art:SiteArt){
  // Two playing surfaces with a perimeter strip and centre nets.
  for(const x of [-264.31,-263.53]){
    const z=-242.125;
    art.grade([[x-.332,z-.765],[x+.332,z-.765],[x+.332,z+.765],[x-.332,z+.765]],.054,'#387975');
    for(const s of [-1,1]){
      art.path([[x+s*.298,z-.717],[x+s*.298,z+.717]],.012,.066,cream);
      for(const d of [.265,.717])art.path([[x-.298,z+s*d],[x+.298,z+s*d]],.012,.066,cream);
      art.cylinder(x+s*.33,z,.011,.18,art.floor(x+s*.33,z)+.052,'#57706c',6);
    }
    art.beam([x-.33,art.floor(x-.33,z)+.219,z],[x+.33,art.floor(x+.33,z)+.219,z],.012,cream);
  }
  // Raised parking court south of the side hall. Grade each bay separately.
  for(let i=0;i<8;i++){
    const x=-252.37+.289*i,z=-242.092-i*.028;
    art.path([[x-.149,z-.23],[x-.112,z+.23]],.014,.057,cream);
    if(i===4||i===6)continue;
    if(i===2){
      for(const dx of [-.063,.063])art.parkVehicle('scooter',x+dx,z,1.48,.193,.063);
    }else art.parkVehicle('car',x,z,1.48,.398,.063,[cream,'#757a82','#9e443c'][i%3]);
  }
  for(const [x,z] of [[-251.34,-241.56],[-254.52,-243.51],[-259.52,-242.03],[-267.59,-244.11]]){
    const y=art.floor(x,z);
    art.cylinder(x,z,.138,.092,y+.036,'#b88464',9);
    art.rock(x,z,.142,.11,y+.12,'#53723d',x);
  }
}

function* precinct(art:SiteArt,key:JubileeVenue) {
  const lot=survey[key], [,,,base,rail,masonry]=frontages[key];
  yield* buildFrontage(art,lot.fences,{masonry,base,rail,cap:cream,iron:'#5d675d',
    pitch:key==='rock'||key==='hakimpet'?1.85:1.12,picketSpacing:key==='rock'||key==='hakimpet'?.13:.067});
  for(const [i,gate] of lot.gates.entries())gatePosts(art,gate,key,masonry,i);
  for(const [i,patch] of lot.patches.entries()){
    art.grade(patch.p,.037,key==='asci'&&patch.kind==='lawn'?'#568646':surfaces[patch.kind],patch.holes);
    if(key!=='asci'&&(patch.kind==='court'||patch.kind==='games')){
      const axis=frame(patch.p);
      const a=axis.at(-axis.w*.32,0),b=axis.at(axis.w*.32,0);
      if(pointInPolygon(...a,patch.p)&&pointInPolygon(...b,patch.p)){
        art.path([a,b],.018,.046,'#e9e0bc');
        art.path([axis.at(-axis.w*.28,-axis.d*.13),axis.at(-axis.w*.28,axis.d*.13)],.015,.047,'#eee2c6');
        for(const t of [-1,1]){
          const [x,z]=axis.at(t*axis.w*.29,0),ground=art.floor(x,z);
          art.cylinder(x,z,.022,.26,ground+.035,'#d1c8b0',6);
          art.box(x,z,.043,.118,.072,ground+.247,'#ddcfb7',axis.angle);
        }
      }
    }
    if(patch.kind==='ghat'){
      const axis=frame(patch.p);
      for(let j=0;j<6;j++){
        const p=axis.at((j-2.5)*.24,0);
        if(pointInPolygon(...p,patch.p))
          art.box(...p,.172,.28,.068,art.floor(...p)+.048,j%2?'#b3a893':'#bcb1a0',axis.angle);
      }
    }
    if(i%5===0)yield;
  }
  for(const [i,walk] of lot.paths.entries()){
    art.path(walk.p,walk.w+.035,.042,'#a49b85');
    art.path(walk.p,walk.w,.052,surfaces[walk.kind]);
    if(i%4===0)yield;
  }
  for(const [i,[x,z,h,kind]] of lot.trees.entries()){
    if(key==='rock'){
      const colors=['#466a4e','#57794f','#668052','#4b7152','#718453'];
      if(i%12===0)gardenTree(art,x,z,h,182+i);
      else{
        art.tree(x,z,h,colors[i%5]);
        if(i%4===1){
          const y=art.floor(x,z);
          art.rock(x+h*.19,z-h*.19,h*.31,h*.33,y+h*.64,colors[(i+2)%5],i*.29);
        }
      }
    }else if(key==='asci'){
      const shade=['#33603d','#46753f','#3e6c4a','#618145','#456438'][i%5];
      art.tree(x,z,h,shade,kind==='palm');
      if(kind==='flower')art.rock(x+h*.12,z,h*.24,h*.19,art.floor(x,z)+h*.66,'#ce7771',i);
    }else if(key==='hakimpet'){
      if(i%6===0||kind==='palm')gardenTree(art,x,z,h,120+i,kind);
      else art.tree(x,z,h,['#506c49','#63794d','#5e754d','#778250'][i%4]);
    }else gardenTree(art,x,z,h,71+i,kind);
    if(i%14===13)yield;
  }
  if(key==='asci')collegeGardens(art);
  if(key==='rock')yield* gardenRelief(art,survey.rock);
  for(const [i,row] of lot.parking.entries()){
    const [a,b]=row.p;
    parkingSpaces(art,a,b,row.count,row.side);
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len/row.count>.14){
      const [x,z]=[a[0]+dx*.50-dz/len*.21*row.side,a[1]+dz*.50+dx/len*.21*row.side];
      parkedCar(art,x,z,-Math.atan2(dx,-dz),i%2?'#74817b':'#c2b6a6');
    }
  }
  if(key==='obul'||key==='hakimpet'){
    for(const [i,walk] of lot.paths.entries()){
      if(i%3===0){
        const p=walk.p.at(-1);
        if(p)poleLight(art,...p,.51);
      }
    }
  }
  yield* architecture(art,lot,key);
}

export const jubileeVenueBuilders={...kbrBuilders,...westParadeBuilders,...Object.fromEntries(
  (Object.keys(survey) as JubileeVenue[]).map(key=>[`jubilee-venue:${key}`,(art:SiteArt)=>precinct(art,key)]),
)} as Partial<Record<CitySiteKey,(art:SiteArt)=>Generator<void>>>;
