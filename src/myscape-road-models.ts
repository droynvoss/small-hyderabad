import { yard } from './heritage-district-kit';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import type { Ring, SiteArt } from './site-model-kit';

// The two blocks share the 12 m atrium and a lounge at level 31.
// Keep the balconies within the survey outline and the drop-off on the north.
export function* yooResidence(art:SiteArt){
  const q=yard(art,-1338.24,-86.02,.205),base=q.grade(0,0),ivory='#dfdacf',iron='#5e534b';
  const site=q.rectangle(0,-.29,9.18,3.66);
  art.grade(site,.048,'#b2a89a');
  yield* buildFrontage(art,[[q.at(.73,-2.12),site[1],site[2],site[3],site[0],q.at(-.73,-2.12)]],{base:.097,rail:.097,masonry:ivory,cap:ivory,iron,pitch:.97});
  const lobby=q.rectangle(0,0,8.56,2.35);
  art.prism(lobby,base-.14,1.35,iron,'#968873');
  for(const f of walls(art,lobby)){
    f.panel(.015,.985,base+.09,base+1.11,'#43616c','glass',.013);
    const n=Math.ceil(f.length/.34);
    for(let i=1;i<n;i++)f.ledge(i/n-.005,i/n+.005,base+.064,base+1.18,.061,iron);
  }
  q.box(0,-1.51,1.43,.71,.074,base+.56,ivory);
  art.path([q.at(0,-1.18),q.at(0,-2.42),[-1337.54,-90.85]],.73,.058,'#aa9681');
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)art.tree(...q.at(s*(1.20+i*.73),-1.70),.54+.09*(i%3),'#517341',i%2===1);
    const cx=s*2.121,p=q.rectangle(cx,0,4.045,2.34),top=base+19.83;
    art.prism(p,base+1.21,18.62,'#bba68a',ivory);
    for(const f of walls(art,p)){
      const wide=f.length>3;
      f.panel(.032,.968,base+1.225,top-.06,'#466775','glass',.025);
      for(let j=0;j<51;j++){
        const y=base+1.21+j*(18.62/51),sky=j===29;
        f.ledge(.012,.988,y,y+(sky?.105:.043),wide?.145:.064,sky?iron:ivory);
        if(wide){
          f.panel(.024,.976,y+.044,y+.136,'#72909a','glass',.141);
          if((j+3*s)%7===0)f.panel(.39,.52,y+.14,y+.32,'#a59071','window-light',.033);
          if(sky)for(let k=0;k<5;k++)art.rock(...q.at(cx-.82+k*.42,Math.sign(f.nz)*1.257),.104,.127,y+.139,'#59744d',k);
        }
      }
      for(let i=1;i<(wide?9:5);i++){
        const t=i/(wide?9:5);
        f.panel(t-.005,t+.005,base+1.23,top,iron,'metal',.049);
      }
      for(const t of [.008,.945])f.ledge(t,t+.047,base+1.21,top+.061,.146,ivory);
      yield;
    }
    roofEdge(art,p,top+.06,ivory,.108);
    q.box(cx,0,2.65,1.33,.156,top,'#6e8889','roof-glazing');
    q.box(cx+s*.79,0,.74,1.51,.26,top,'#ad9e8b');
  }
  q.box(0,0,.24,1.41,18.62,base+1.21,iron);
  art.glow(...q.at(0,-1.71),base+.48,2.9,4.2);
}

// Keep unnamed satellite footprints as context. Only District One carries
// a name and the street-side label. The north pair are unfinished frames.
export function* myscapeFrontage(art:SiteArt){
  const plan:Ring=[[-1376.19,-83.73],[-1375.41,-86.61],[-1382.05,-88.15],[-1382.08,-87.51]];
  const tones=['#446779','#3f5360','#587b85','#375464','#647c80','#537783','#718383'];
  const parcels=[
    [-1378.6,-86.44,0,0,.226,13],
    [-1378.10,-105.75,6.33,6.18,.076,18],[-1369.78,-104.05,6.49,6.32,.086,16],
    [-1377.26,-95.49,3.55,4.24,.188,10],[-1371.8,-94.32,4.94,4.41,.184,13],
    [-1366.68,-93.77,3.46,5.65,.174,11],[-1360.44,-92.84,5.97,4.68,.178,14],
  ];
  for(const [i,[x,z,w,d,r,levels]] of parcels.entries()){
    const q=yard(art,x,z,r),p=i?q.rectangle(0,0,w,d):plan;
    const y=Math.max(...p.map(([a,b])=>art.floor(a,b)))+.059,h=levels*.39,top=y+h;
    const trim=i%2?'#cdc6b6':'#959fa1',skin=tones[i],shell=i===1||i===2;
    if(i)art.grade(q.rectangle(0,0,w+.69,d+.7),.042,'#adab9f');
    art.prism(p,y-.196,h+.196,skin,'#979891');
    const faces=walls(art,p);
    for(const f of faces){
      if(f.length<.62)continue;
      f.panel(.008,.992,y,top-.075,skin,'glass',.019);
      const bays=Math.ceil(f.length/.49);
      for(let n=1;n<bays;n++){
        const t=n/bays,a=.017/f.length;
        f.ledge(t-a,t+a,y,top,.053,n%3===0?trim:'#66747a');
      }
      for(let j=0;j<levels;j++){
        const b=y+j*.39;
        const raw=shell&&j>=levels-4;
        f.ledge(0,1,b,b+(raw?.054:.045),raw?.127:.084,raw?'#a29b89':trim);
        if(raw){
          f.panel(.01,.99,b+.057,b+.38,i===2?'#7f5544':'#686258','solid',.059);
          for(let k=0;k<=6;k++)f.ledge(k*.16,k*.16+.033,b+.05,b+.39,.09,'#b7ab9b');
        }else if(bays>6&&j%3===1)f.panel(.205,.387,b+.084,b+.326,'#9e9879','window-light',.03);
      }
      if(!shell&&i%2===1)for(const t of [.05,.12,.84,.91])f.ledge(t,t+.032,y,top+.07,.136,'#b59472');
    }
    const entry=edgeFacing(faces,0,i>2?1:-1);
    entry.ledge(.355,.645,y+.474,y+.546,.26,trim);
    if(!i){
      entry.ledge(.22,.78,top-.454,top-.079,.099,'#273c46');
      word(entry,'DISTRICT ONE',.5,top-.274,.047,'#eedab7',false,.114,'lamp');
    }
    roofEdge(art,p,top+.062,trim,.085);
    if(i){
      q.box(0,0,w*.52,d*.32,shell?.52:.21,top,'#b3ac9f');
      for(const s of [-1,1]){
        q.box(s*w*.346,0,w*.121,d*.64,.04,top+.03,'#405563','roof-glazing');
        for(const v of [-.31,.31])art.cylinder(...q.at(s*w*.19,d*v),.185,.16,top,'#777b74',9);
        for(const v of [-.36,-.21,.22,.37])art.tree(...q.at(s*(w/2+.267),v*d),.503,'#5a7944',false,'canopy');
      }
      // Two gaps leave the street entrance and rear loading bay open.
      for(const s of [-1,1]){
        const a=w/2+.39,b=d/2+.37;
        const edge=[q.at(s*.76,-b),q.at(s*a,-b),q.at(s*a,b),q.at(s*.76,b)];
        for(let k=1;k<edge.length;k++){
          const [u,v]=edge[k-1],[m,n]=edge[k];
          art.beam([u,art.floor(u,v)+.138,v],[m,art.floor(m,n)+.138,n],.145,trim);
        }
      }
    }else{
      q.box(.73,.05,1.64,.85,.213,top,trim);
      for(let j=0;j<3;j++)art.cylinder(...q.at(.2+.48*j,.06),.163,.069,top+.216,'#666866',10);
    }
    yield;
  }
}
