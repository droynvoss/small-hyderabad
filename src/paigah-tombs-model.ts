import { heritagePlans } from './heritage-district-places';
import { doorOn, flutedColumn, openArch, yard, type Yard } from './heritage-district-kit';
import { addDistrictTree } from './district-tree-art';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { wallLine } from './saidabad-art';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const lime='#e4dbc5', trim='#cdc1a7', paving='#c0b6a0', shade='#a99c84';
const pale=['#d9ceb8','#d6c9ae','#ddd3bd','#cdbfa6'];

function ornaments(art:SiteArt,q:Yard,u:number,v:number,y:number,w:number) {
  for(let i=0;i<Math.ceil(w/.092);i++){
    const x=u-w*.475+i*.089;
    q.box(x,v,.035,.047,.046,y,trim);
    if(i%2===0)art.rock(...q.at(x,v),.032,.037,y+.039,lime,i*.55);
  }
}

function finial(art:SiteArt,x:number,z:number,y:number,s:number) {
  art.cylinder(x,z,.094*s,.081*s,y,trim,12,.074*s);
  art.cylinder(x,z,.057*s,.11*s,y+.06*s,'#b4a68b',12,.066*s);
  art.dome(x,z,.087*s,.119*s,y+.149*s,'#b9ac95');
  art.profile(x,z,y+.248*s,[[.022*s,0],[.018*s,.044*s],[.010*s,.073*s],[0,.107*s]],'#9a8c74',8);
}

function cutArch(art:SiteArt,q:Yard,u:number,v:number,y:number,width:number,height:number,depth:number,scalloped=true) {
  const spring=y+height*.57,top=y+height+.063;
  const n=24,half=width*.5;
  for(let i=0;i<n;i++){
    const xy=(j:number)=>{
      const angle=j*Math.PI/n;
      const a=scalloped?.012*Math.sin(Math.PI*((j*7/n)%1)):0;
      return [u+(half-a)*Math.cos(angle),spring+(height*.43-a)*Math.sin(angle)] as const;
    };
    const [a,b]=xy(i),[c,d]=xy(i+1);
    for(const side of [-1,1]){
      const z=v+side*depth*.5;
      art.surface([q.point(a,z,b),q.point(c,z,d),q.point(c,z,top),q.point(a,z,top)],lime,'lime-plaster');
      for(const rib of [.009,.025]){
        const relief=z+side*(.007+rib*.17);
        art.beam(q.point(a+(a-u)*rib,relief,b+rib),
          q.point(c+(c-u)*rib,relief,d+rib),rib===.009?.009:.013,rib===.009?trim:'#ebe1c9');
      }
    }
    art.surface([q.point(a,v-depth*.5,b),q.point(c,v-depth*.5,d),
      q.point(c,v+depth*.5,d),q.point(a,v+depth*.5,b)],trim,'lime-plaster');
  }
}

function floorTiles(art:SiteArt,q:Yard,w:number,d:number,x:number,z:number,offset=.061) {
  art.grade(q.rectangle(x,z,w,d),offset,paving);
  for(let j=-d*.5+.27;j<d*.5;j+=.28)
    art.path([q.at(x-w*.5,z+j),q.at(x+w*.5,z+j)],.012,offset+.016,'#a9a08d');
  for(let i=-w*.5+.28;i<w*.5;i+=.28)
    art.path([q.at(x+i,z-d*.5),q.at(x+i,z+d*.5)],.012,offset+.016,'#a9a08d');
}

function gravestone(art:SiteArt,q:Yard,u:number,v:number,y:number,length:number,colour:string) {
  q.box(u,v,.264,length,.049,y,shade);
  q.box(u,v,.229,length*.92,.050,y+.046,trim);
  q.box(u,v,.180,length*.83,.063,y+.093,colour);
  q.box(u,v,.151,length*.77,.033,y+.151,lime);
  q.box(u,v-length*.32,.113,.069,.098,y+.168,colour);
  for(let i=0;i<4;i++)q.box(u,v+.06+i*.048,.108,.009,.005,y+.184,'#b2a48b');
}

function frontKiosk(art:SiteArt,q:Yard,u:number,v:number,y:number,scale:number) {
  const [x,z]=q.at(u,v),r=.164*scale;
  art.cylinder(x,z,r,.11*scale,y,trim,10,r*.95);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    art.cylinder(x+Math.cos(a)*r*.69,z+Math.sin(a)*r*.69,.019*scale,.151*scale,y+.10*scale,lime,7);
  }
  art.cylinder(x,z,r,.050*scale,y+.246*scale,trim,10);
  finial(art,x,z,y+.28*scale,scale*.95);
}

function* entrance(art:SiteArt) {
  // The lane panorama places the street door just west of the turn toward Owaisi Nagar.
  const door=yard(art,413.47,682.91,-.040),y=door.grade(0,0);
  openArch(art,door,1.29,.57,y-.034,.60,.88,.40,lime,trim);
  const front=edgeFacing(walls(art,door.rectangle(0,0,1.29,.40)),0,1);
  for(const t of [.19,.50,.81]){
    front.panel(t-.063,t+.063,y+.585,y+.753,'#bdc4b3','solid',.016);
    front.panel(t-.049,t+.049,y+.595,y+.726,'#71827a','solid',.018);
    front.panel(t-.006,t+.006,y+.591,y+.741,'#c6c8b4','solid',.022);
    if(t!==.50)front.ledge(t-.071,t+.071,y+.575,y+.60,.052,trim);
  }
  for(const side of [-1,1]){
    const [x,z]=door.at(side*.65,.047);
    finial(art,x,z,y+.998,.66);
    door.box(side*.148,side*.02,.274,.037,.427,y+.004,'#695346');
    for(let n=0;n<7;n++)door.box(side*(.024+n*.039),.045,.009,.019,.422,y+.007,'#816b55');
  }
  door.box(0,.075,1.38,.105,.047,y+.863,trim);
  for(let i=0;i<11;i++){
    const u=-.57+i*.114;
    door.box(u,.052,.034,.089,.097,y+.90,lime);
  }
  door.box(0,.066,1.31,.109,.032,y+.986,trim);
  word(front,'PAIGAH TOMBS',.50,y+.535,.012,'#857c66',false,.041);
  wallLine(art,[[409.81,682.45],[411.19,682.78],[412.80,682.89]],.24,trim);
  wallLine(art,[[414.16,682.91],[415.17,682.81],[417.62,682.64],[418.43,682.21]],.24,trim);
  const lane:Ring=[[413.74,683.29],[413.49,683.08],[413.48,682.91],[413.54,681.53],[412.50,680.54],[411.94,678.47]];
  art.path(lane,.50,.058,paving);
  art.path(lane,.40,.073,'#c9bca1');
  const axis=yard(art,413.50,681.32,.015);
  for(const u of [-.76,.77]){
    const [x,z]=axis.at(u,0);
    art.uplight(x,z,1.7,2.5);
    art.grade(oval(x,z,.32,.72,15,.12),.08,'#82906c');
    for(let j=0;j<4;j++){
      const a=z-.46+j*.29;
      art.rock(x,a,.083,.125,art.floor(x,a)+.064,'#687d5b',j*.72);
    }
  }
  yield;
}

function* mosque(art:SiteArt) {
  // The ablution pool faces the three-bay prayer hall, whose roofline carries four finials.
  const q=yard(art,410.17,677.46,-Math.PI*.5+.021),y=q.grade(0,0)+.024;
  q.box(0,-.24,1.78,.47,.76,y-.071,'#c9bea8');
  for(const u of [-.861,.861])q.box(u,-.025,.16,.76,.79,y-.073,lime);
  q.box(0,.11,1.88,.56,.093,y-.073,shade);
  q.box(0,.031,1.91,.89,.104,y+.599,'#c6ba9f');
  q.box(0,.054,1.99,.94,.049,y+.692,trim);
  for(const u of [-.61,0,.61]){
    cutArch(art,q,u,.388,y+.06,.44,.508,.137,true);
    for(const j of [-1,1]){
      q.box(u+j*.249,.382,.076,.176,.38,y+.050,lime);
      q.box(u+j*.249,.382,.101,.194,.043,y+.416,trim);
      q.box(u+j*.249,.382,.101,.193,.052,y+.056,trim);
    }
    yield;
  }
  q.box(0,.379,1.88,.116,.042,y+.745,trim);
  for(let i=0;i<19;i++){
    const u=-.85+i*.093;
    q.box(u,.379,.035,.095,.124,y+.784,lime);
  }
  q.box(0,.386,1.85,.104,.034,y+.898,trim);
  ornaments(art,q,0,.389,y+.931,1.83);
  for(const side of [-1,1]){
    frontKiosk(art,q,side*.845,.388,y+.759,1.11);
    finial(art,...q.at(side*.30,.38),y+.955,.70);
  }
  floorTiles(art,q,1.91,.39,0,.67);
  for(const u of [-.59,0,.59]){
    const top=q.grade(u,.78)+.066;
    q.box(u,.78,.25,.080,.031,top+.104,trim);
    for(const side of [-1,1])q.box(u+side*.091,.78,.046,.073,.11,top,shade);
  }
  for(const u of [-.63,.63])art.uplight(...q.at(u,.65),1.88,3.6);
}

function* connectedGallery(art:SiteArt) {
  const q=yard(art,414.17,677.51,.015),y=q.grade(0,0)+.041;
  const half=1.37,depth=1.00;
  floorTiles(art,q,2.92,1.22,0,0,.073);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const u=-half+i*half*.5;
      const [x,z]=q.at(u,side*.47);
      flutedColumn(art,x,z,y,.515,.044,lime,trim);
    }
    for(let i=0;i<4;i++){
      cutArch(art,q,-half+(i+.5)*half*.5,side*.47,y+.075,.585,.441,.112);
      yield;
    }
    q.box(0,side*.49,2.89,.134,.045,y+.564,trim);
    ornaments(art,q,0,side*.49,y+.637,2.86);
  }
  for(const end of [-1,1]){
    const arch=yard(art,...q.at(end*half,0),Math.PI*.5+.015);
    cutArch(art,arch,0,0,y+.077,.79,.44,.125);
  }
  art.prism(q.rectangle(0,0,2.90,1.10),y+.610,.050,'#bfaf96','#c5b79d',
    [q.rectangle(0,0,.62,depth*.53)]);
  for(const v of [-.44,.44])for(const u of [-half,half])finial(art,...q.at(u,v),y+.657,.72);
  yield;
}

function lattice(art:SiteArt,s:ReturnType<typeof yard>,u:number,v:number,y:number,w:number,h:number,tone:string,pattern:number) {
  const halfW=w/2;
  const strip=(a:number,b:number,x:number,z:number,thickness:number)=>{
    const length=Math.hypot(x-a,z-b);
    const dx=(z-b)/length*thickness*.5,dz=(a-x)/length*thickness*.5;
    art.surface([s.point(a+dx,v,b+dz),s.point(x+dx,v,z+dz),
      s.point(x-dx,v,z-dz),s.point(a-dx,v,b-dz)],tone);
  };
  for(const x of [-halfW,halfW]){
    art.beam(s.point(u+x,v,y),s.point(u+x,v,y+h),.021,tone);
  }
  for(const z of [y,y+h]){
    art.beam(s.point(u-halfW,v,z),s.point(u+halfW,v,z),.022,tone);
  }
  const columns=Math.max(3,Math.ceil(w/.21)),rows=3;
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const x=u+(col+.5-columns*.5)*w/columns,yy=y+h/rows*(row+.5);
    const rx=w/columns*.46,ry=h/rows*.46;
    const p:[number,number][]=[[x-rx,yy],[x,yy+ry],[x+rx,yy],[x,yy-ry]];
    for(let k=0;k<4;k++)strip(...p[k],...p[(k+1)%4],.012);
    if(pattern%3===0){
      strip(...p[0],...p[2],.009);
      strip(...p[1],...p[3],.009);
    }else if(pattern%3===1){
      const star=Array.from({length:16},(_,i):[number,number]=>{
        const a=i*Math.PI/8,r=i%2?.30:.83;
        return [x+Math.cos(a)*rx*r,yy+Math.sin(a)*ry*r];
      });
      for(let i=0;i<star.length;i++)strip(...star[i],...star[(i+1)%star.length],.0065);
      for(const j of [0,4,8,12])strip(...p[(j/4+2)%4],...star[j],.006);
    }else{
      const flower=Array.from({length:12},(_,i):[number,number]=>{
        const a=i*Math.PI/6,petal=i%2===0?.66:.37;
        return [x+Math.cos(a)*rx*petal,yy+Math.sin(a)*ry*petal];
      });
      for(let i=0;i<flower.length;i++)strip(...flower[i],...flower[(i+1)%flower.length],.008);
      for(const j of [0,3,6,9])strip(...flower[j],...p[j/3],.0075);
    }
  }
}

const roofed=new Set([1,3,7,9,11,13,17,18,20,24,28]);

export function* buildPaigah(art:SiteArt) {
  art.grade(heritagePlans.grounds.paigah,.037,'#aaa18b');
  yield* entrance(art);
  for(const [i,{p}] of heritagePlans.paigah.entries()){
    if(i===4||i===19)continue;
    const f=frame(p),q=yard(art,f.x,f.z,-f.angle),y=q.grade(0,0)+.025;
    const colour=pale[i%pale.length];
    if(roofed.has(i)){
      const h=i===11||i===17?.70:.53;
      art.prism(p,y-.080,h+.080,colour,'#b6aa95');
      roofEdge(art,p,y+h,trim,.060);
      for(const face of walls(art,p)){
        if(face.length<.26)continue;
        const bays=Math.min(9,Math.max(1,Math.round(face.length/.31)));
        for(let j=0;j<bays;j++)doorOn(art,face,(j+.5)/bays,y+.076,Math.min(.204,face.length*.64/bays),h*.67,lime,'#776c5e','scallop');
        face.ledge(0,1,y+.031,y+.065,.043,shade);
        face.ledge(0,1,y+h-.105,y+h-.075,.052,lime);
      }
      if(i===1||i===11)for(const u of [-.36,.36])finial(art,...q.at(u*f.w,.10*f.d),y+h,.78);
    }else{
      art.prism(p,y-.063,.134,shade,colour);
      for(const v of [-f.d*.46,f.d*.46]){
        lattice(art,q,0,v,y+.093,f.w*.86,.265,lime,i+Number(v>0));
        q.box(0,v,f.w*.89,.055,.031,y+.356,trim);
      }
      for(const u of [-f.w*.447,f.w*.447]){
        const end=yard(art,...q.at(u,0),q.turn+Math.PI*.5);
        lattice(art,end,0,0,y+.095,f.d*.86,.249,colour,i+2);
        end.box(0,0,f.d*.90,.058,.034,y+.355,trim);
      }
      for(const v of [-f.d*.46,f.d*.46])for(const u of [-f.w*.45,f.w*.45]){
        q.box(u,v,.083,.091,.31,y+.073,trim);
        if(i%4===0)finial(art,...q.at(u,v),y+.356,.47);
      }
      const bodies=f.w>.91?[-f.w*.19,f.w*.19]:[0];
      for(const u of bodies)gravestone(art,q,u,0,y+.071,Math.min(.62,f.d*.71),colour);
    }
    yield;
  }
  yield* mosque(art);
  yield* connectedGallery(art);

  for(const path of [
    [[410.87,678.93],[411.81,678.40],[416.81,678.45],[417.56,677.25]],
    [[410.64,675.62],[410.60,675.02],[412.60,675.02],[414.06,675.17],[416.87,675.16],[418.20,675.30]],
    [[411.08,676.65],[414.15,676.48],[417.32,676.47],[418.48,676.22]],
    [[416.99,675.21],[416.99,673.10],[416.95,671.20],[416.75,670.53]],
  ] as Ring[]){
    art.path(path,.187,.075,paving);
    art.path(path,.122,.089,'#c8bda4');
    yield;
  }
  const tank=yard(art,411.48,677.48,-.014),ty=tank.grade(0,0)+.047;
  const rim=tank.rectangle(0,0,.95,1.04),water=tank.rectangle(0,0,.77,.84);
  art.prism(rim,ty-.052,.113,'#b5a98d','#c7b89a',[water]);
  art.water(water,0,'#687f76',[],ty+.012);
  roofEdge(art,rim,ty+.059,'#d8cbb3',.041);
  for(const u of [-.40,.40])for(let i=0;i<4;i++){
    const v=-.34+i*.226;
    tank.box(u,v,.026,.026,.068,ty+.05,trim);
    if(i<3)art.beam(tank.point(u,v,ty+.096),tank.point(u,v+.226,ty+.096),.011,'#a79c85');
  }
  art.cylinder(...tank.at(0,0),.051,.09,ty+.02,trim,10,.023);
  for(const v of [-.43,.43])for(const u of [-.28,0,.28])tank.box(u,v,.053,.055,.085,ty+.06,trim);
  for(const section of [
    [[409.52,670.90],[413.91,670.96],[416.65,670.88]],
    [[417.28,670.89],[418.72,670.91],[418.88,673.43]],
    [[418.94,674.15],[419.00,675.74]],
    [[409.52,670.90],[409.50,673.17],[409.50,674.70]],
    [[409.49,675.38],[409.43,678.70],[410.72,679.23]],
    [[419,676.47],[418.98,679.34],[418.71,681.43],[418.43,682.21]],
    [[410.72,679.23],[409.98,680.47],[409.81,682.45]],
  ] as Ring[]){
    wallLine(art,section,.25,trim);
    yield;
  }
  for(const [i,[x,z]] of ([[409.15,677.79],[411.95,680.91],[415.85,680.78],[416.56,678.96],[418.45,677.27],
    [408.69,673.44],[418.65,672.44]] as MapPoint[]).entries())
    addDistrictTree(art,x,z,.82+i%3*.14,i===4?2:0,24+i,'oldCity');
}
