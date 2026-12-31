import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';

const ilabsOvalCenter:[number,number]=[-813.58,-301.51];
const direction=.132;
const rx=1.22,rz=2.91,columns=40;
const tiers:[number,number][]=[[1,0],[.978,.43],[.907,.84],[.793,1.25],[.630,1.61],[.430,1.94]];
const glazing=['#5d929e','#6b9fab','#56828f','#759ea6','#628993'];
const backing=['#375c63','#456e73','#4f7d82','#31565f','#6d9c9c'];
const steel='#aec9ca',metal='#7a9698',stone='#bcbfb4';
const cos=Math.cos(direction),sin=Math.sin(direction);

function local(u:number,v:number):[number,number] {
  return [ilabsOvalCenter[0]+u*cos+v*sin,ilabsOvalCenter[1]-u*sin+v*cos];
}

function shell(j:number,y:number,s:number):Point3 {
  const angle=j/columns*Math.PI*2;
  const [x,z]=local(Math.cos(angle)*rx*s,Math.sin(angle)*rz*s);
  return [x,y,z];
}

function curvedStep(depth:number,width:number,z:number):Ring {
  return Array.from({length:17},(_,i)=>{
    const angle=Math.PI*.5+i/16*Math.PI;
    return local(-1.16+Math.cos(angle)*depth,z+Math.sin(angle)*width);
  });
}

function entrance(art:SiteArt,base:number) {
  const z=-.65,outer=-1.67,inner=-1.115,canopyY=base+.326;
  const canopy=(u:number,v:number):Point3=>{
    const [x,zz]=local(u,v);
    return [x,canopyY+(u-inner)*.048,zz];
  };
  for(const [index,depth] of [.49,.38,.28].entries()){
    const outline=curvedStep(depth,.51-index*.04,z);
    const bottom=index?base-.12+index*.039:art.gradeRange(outline).low-.04;
    art.prism(outline,bottom,base-.078+index*.039-bottom,
      '#777d7b',index%2?'#9da59f':'#aeb0a6');
  }
  art.surface([canopy(inner,z-.64),canopy(outer,z-.64),canopy(outer,z+.64),canopy(inner,z+.64)],
    '#a9cacf','roof-glazing');
  for(const v of [z-.64,z-.32,z,z+.32,z+.64])art.beam(canopy(inner,v),canopy(outer,v),.018,stone);
  for(const u of [inner,outer])art.beam(canopy(u,z-.64),canopy(u,z+.64),.023,stone);
  for(const v of [z-.55,z+.55]){
    const [x,top,zz]=canopy(outer+.055,v);
    const start:Point3=[x,art.floor(x,zz)+.018,zz];
    art.taperedRod(start,[x,top,zz],.014,.012,metal,6);
  }
  for(const [i,v] of [z-.16,z+.16].entries()){
    const [x,zz]=local(-1.20,v);
    art.box(x,zz,.022,.294,.271,base-.045,'#355e66',direction,'glass');
    art.box(x-.018,zz+(i?-.033:.033),.013,.012,.063,base+.054,'#b5c5bf',direction,'metal');
  }
  const [x,zz]=local(-1.46,z);
  art.glow(x,zz,canopyY-.04,1.85,3.4);
}

function grounds(art:SiteArt) {
  const apron:Ring=[[-814.97,-303.20],[-815.32,-302.62],[-815.40,-301.30],[-815.31,-299.70],
    [-815.12,-298.42],[-814.31,-297.39],[-813.41,-297.00],[-812.64,-297.18],
    [-812.00,-297.84],[-811.88,-298.84],[-811.95,-300.04],[-812.09,-302.55],
    [-812.22,-303.11],[-812.61,-303.89],[-813.42,-304.25],[-814.17,-304.37],[-814.76,-304.19]];
  art.grade(apron,.025,'#aeafa2');
  for(const [index,u] of [-1.43,-1.58,-1.73].entries()){
    for(let j=0;j<12;j++){
      const v=-1.01+j*.14;
      if((index+j)%2)continue;
      art.grade([local(u-.062,v-.061),local(u+.062,v-.061),local(u+.062,v+.061),local(u-.062,v+.061)],
        .029,'#9ba39b');
    }
  }
  const link:Ring=[[-815.65,-302.476],[-815.43,-302.44],[-815.19,-302.37],[-815.04,-302.30]];
  art.path(link,.205,.032,'#a9ada0');
  const lowEdge:Ring=[[-815.10,-301.12],[-815.11,-300.24],[-815.01,-299.61],[-814.86,-299.19]];
  for(let i=1;i<lowEdge.length;i++){
    const [x,z]=lowEdge[i-1],[xx,zz]=lowEdge[i];
    for(let n=0;n<7;n++){
      const from=n/7,to=(n+1)/7;
      const ax=x+(xx-x)*from,az=z+(zz-z)*from,bx=x+(xx-x)*to,bz=z+(zz-z)*to;
      art.beam([ax,art.floor(ax,az)+.047,az],[bx,art.floor(bx,bz)+.047,bz],.035,n%2?'#4d594c':'#c3a962',.067);
    }
  }
  const fence:Ring=[[-812.22,-304.12],[-811.94,-303.41],[-811.72,-302.52],[-811.56,-301.24],
    [-811.48,-299.88],[-811.51,-298.55],[-811.70,-297.74],[-812.06,-297.13],[-812.54,-296.74],
    [-813.31,-296.45],[-814.02,-296.62],[-814.67,-297.04],[-815.05,-297.76]];
  for(let i=1;i<fence.length;i++){
    const [x,z]=fence[i-1],[xx,zz]=fence[i];
    const point=(t:number,height:number):Point3=>{
      const a=x+(xx-x)*t,b=z+(zz-z)*t;
      return [a,art.floor(a,b)+height,b];
    };
    art.beam(point(0,.049),point(1,.049),.078,'#9b9d8f',.107);
    for(const height of [.118,.231])art.beam(point(0,height),point(1,height),.018,'#63726b');
    const count=Math.max(2,Math.ceil(Math.hypot(xx-x,zz-z)/.22));
    for(let j=0;j<count;j++)art.beam(point(j/count,.09),point(j/count,.25),j?.015:.042,'#69796f');
  }
  for(const [u,v,height] of [[-1.53,-.01,.36],[-1.39,-1.77,.26],[.88,2.66,.44],[-.10,3.18,.31]]){
    const [x,z]=local(u,v);
    art.cylinder(x,z,.105,.079,art.floor(x,z)+.027,'#7d8374',10,.12);
    art.tree(x,z,height,'#657b55',true);
  }
  for(const [u,v] of [[-1.51,.62],[-1.36,-1.55],[.96,2.59]]){
    const [x,z]=local(u,v);
    art.uplight(x,z,2.7,3.5);
  }
}

export function* buildIlabsOval(art:SiteArt) {
  const surrounding=oval(...ilabsOvalCenter,rx,rz,columns,direction);
  const {low,high}=art.gradeRange(surrounding);
  const base=Math.max(art.floor(...ilabsOvalCenter)+.10,high+.043,art.gradeRange(curvedStep(.49,.51,-.65)).high+.116);
  grounds(art);
  art.prism(surrounding,low-.064,base-low+.064,'#a6b4b3',stone);
  for(let tier=0;tier<tiers.length-1;tier++){
    const [sa,ya]=tiers[tier],[sb,yb]=tiers[tier+1];
    const low=base+ya,high=base+yb;
    for(let i=0;i<columns;i++){
      const next=i+1;
      const pane=(lo:number,hi:number,offset:number):Point3[]=>[
        shell(i,low+(high-low)*lo,sa+(sb-sa)*lo+offset),
        shell(i,low+(high-low)*hi,sa+(sb-sa)*hi+offset),
        shell(next,low+(high-low)*hi,sa+(sb-sa)*hi+offset),
        shell(next,low+(high-low)*lo,sa+(sb-sa)*lo+offset),
      ];
      art.surface(pane(0,1,-.018),backing[(i*3+Math.floor(i/3)+tier)%backing.length],'metal');
      art.surface(pane(0,1,0),glazing[(i*7+tier*3)%glazing.length],'roof-glazing');
      if((i*7+tier*3)%14<4){
        art.surface(pane(.19,.82,-.014),'#b6ab80','window-light');
      }
      art.beam(shell(i,low,sa+.001),shell(i,high,sb+.001),.008,'#8daeb0');
      art.beam(shell(i,(low+high)*.5,(sa+sb)*.5+.001),shell(next,(low+high)*.5,(sa+sb)*.5+.001),.008,'#91aaab');
      art.beam(shell(i,low,sa+.002),shell(next,low,sa+.002),.021,metal);
      const [x,y,z]=shell(i,(low+high)*.5,(sa+sb)*.5+.006);
      art.box(x,z,.020,.017,.014,y-.007,'#bac7be',direction,'metal');
    }
    for(let i=0;i<columns;i+=2){
      if(tier===0&&(i===20||i===22))continue;
      const bottom=shell(i,low,sa-.005),top=shell(i+1,high,sb-.005),end=shell(i+2,low,sa-.005);
      art.taperedRod(bottom,top,.018,.015,steel,6);
      art.taperedRod(top,end,.015,.018,steel,6);
    }
    yield;
  }
  const cap=oval(...ilabsOvalCenter,rx*.432,rz*.432,columns,direction);
  art.prism(cap,base+1.927,.058,'#aab5af','#d9d3be');
  for(let i=0;i<columns;i+=2){
    const [x,z]=local(0,Math.sin(i/columns*Math.PI*2)*rz*.40);
    art.beam([x,base+1.987,z],shell(i,base+1.987,.429),.009,'#c4bca4');
  }
  entrance(art,base);
}
