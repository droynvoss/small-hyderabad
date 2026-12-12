import { yard, type Yard } from './heritage-district-kit';
import { oval, type Point3, type SiteArt } from './site-model-kit';

type Section = [u:number,centerY:number,radiusY:number,radiusZ:number];

function skin(art:SiteArt,s:Yard,y:number,stations:Section[],color:string) {
  const scallop=10;
  const rings=stations.map(([u,h,ry,rz])=>Array.from({length:scallop},(_,i)=>{
    const a=i*2*Math.PI/scallop;
    return s.point(u,Math.sin(a)*rz,y+h+Math.cos(a)*ry);
  }));
  for(let i=1;i<rings.length;i++)for(let j=0;j<scallop;j++){
    const next=(j+1)%scallop;
    art.surface([rings[i-1][j],rings[i-1][next],rings[i][next],rings[i][j]],color,'floodlit');
  }
}

function skinPanel(art:SiteArt,s:Yard,y:number,coords:Point3[],color:string) {
  for(const offset of [-.010,.008]){
    const face=coords.map(([u,h,v])=>s.point(u,v,y+h+offset));
    art.surface(face,color,'floodlit');
  }
}

export function hpsJaguar(art:SiteArt) {
  const x=-58.90,z=-427.49,turn=-.70, s=yard(art,x,z,turn),y=s.grade(0,0)+.073;
  const grey='#939b9a',lightGrey='#a8aeaa',body='#858e8e',dark='#505b5e';
  art.grade(oval(x,z,1.43,.92,36,-turn),.051,'#a4a48f');
  art.grade(oval(x,z,1.28,.75,36,-turn),.071,'#8b6d58',[],'floodlit');
  for(const u of [-.31,.56]){
    const floor=s.grade(u,0);
    s.box(u,0,.25,.24,.16,floor+.06,'#52544e');
    art.beam(s.point(u,0,floor+.22),s.point(u-.035,0,y+.29),.064,'#525956');
  }
  skin(art,s,y,[[-.84,.426,.041,.133],[-.61,.43,.102,.142],[-.23,.441,.127,.124],
    [.24,.466,.096,.103],[.53,.48,.076,.081],[.66,.468,.063,.057],
    [.84,.433,.042,.041],[.95,.409,.014,.015],[.991,.409,.002,.002]],body);
  // The flat-sided canopy sits above the forward fuselage, behind the pointed nose.
  skin(art,s,y,[[.20,.526,.016,.073],[.36,.553,.044,.071],[.49,.537,.035,.066],[.61,.507,.004,.055]],'#647c82');
  art.beam(s.point(.47,0,y+.567),s.point(.54,0,y+.548),.018,'#b0b3aa');
  for(const k of [-1,1]){
    skinPanel(art,s,y,[[.09,.465,k*.07],[-.305,.458,k*.47],[-.42,.453,k*.46],[-.43,.453,k*.176],[-.46,.452,k*.08]],grey);
    skinPanel(art,s,y,[[-.53,.455,k*.066],[-.76,.423,k*.30],[-.85,.415,k*.29],[-.85,.431,k*.079]],lightGrey);
    s.box(.10,k*.131,.26,.094,.119,y+.365,body);
    s.box(.239,k*.132,.014,.079,.091,y+.382,dark);
    s.box(.248,k*.133,.012,.093,.011,y+.479,lightGrey);
    for(const [r,c,i] of [[.034,'#c96e50',.0],[.025,'#e5dfc5',.002],[.014,'#658457',.004]] as const){
      const circle=Array.from({length:14},(_,n)=>{
        const a=n*Math.PI/7;
        return s.point(.42+Math.cos(a)*r,k*(.089+i),y+.457+Math.sin(a)*r);
      });
      art.surface(circle,c);
    }
    const end=s.point(-.825,k*.077,y+.409);
    art.beam(end,s.point(-.886,k*.078,y+.409),.064,dark);
  }
  for(const v of [-.015,.015]){
    art.surface([s.point(-.83,v,y+.47),s.point(-.615,v,y+.47),s.point(-.644,v,y+.51),
      s.point(-.825,v,y+.787),s.point(-.993,v,y+.821),s.point(-.938,v,y+.53)],lightGrey,'metal');
  }
  const edge=oval(x,z,1.45,.94,16,-turn);
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length];
    const ai=art.floor(...a)+.054,bi=art.floor(...b)+.054;
    art.cylinder(...a,.018,.126,ai,'#a8a8a1',6);
    art.beam([a[0],ai+.089,a[1]],[(a[0]+b[0])/2,(ai+bi)/2+.058,(a[1]+b[1])/2],.007,'#9c9e94');
    art.beam([(a[0]+b[0])/2,(ai+bi)/2+.058,(a[1]+b[1])/2],[b[0],bi+.089,b[1]],.007,'#9c9e94');
  }
  for(const u of [-1.01,0,1.01]){
    const p=s.at(u,.67),base=s.grade(u,.67);
    s.box(u,.67,.121,.11,.048,base+.045,'#646964');
    s.box(u,.65,.083,.057,.018,base+.092,'#dfd4aa','floodlight');
    art.glow(...p,base+.32,2.6,5.8);
  }
}

