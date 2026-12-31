import { lakefrontEdges } from './infrastructure-places';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const paving=.104, iron='#293d3d';
type Bank='tank-bund-south'|'tank-bund-north';

// Each cross section pairs the existing rail with the dry side of the
// fitted road shoulder. Extra stations catch the bends at the crossings.
// Leave Rotary Park to its own garden model.
function sections(bank:Bank):[MapPoint,MapPoint][][]{
  const [a,b,c]=lakefrontEdges[bank].runs;
  return bank==='tank-bund-south'?[
    [[a[1],[113.98,-52.62]],[[114.98,-55.91],[115.98,-55.11]],[a[2],[117.52,-57.98]],
      [[118.44,-60.65],[118.82,-60.44]],[a[3],[120.21,-62.83]],[a[4],[126.05,-71.51]],[b[1],[127.69,-73.98]],
      [[132.33,-81.94],[132.64,-81.74]],[b[2],[137.12,-88.29]],
      [c[0],[138.81,-90.97]],[[142.2,-97.73],[142.76,-97.39]],[c[1],[144.61,-100.71]],
      [c[2],[149.39,-109.82]],[[151.03,-113.15],[151.54,-112.75]],[c[3],[172.08,-138.9]]],
  ]:[
    [[a[0],[172.08,-138.9]],[a[1],[187.4,-158.79]],[b[0],[189.38,-161.45]],
      [[193.72,-168.03],[194.21,-167.66]],[[199.01,-174.94],[199.73,-174.34]],[b[1],[201.89,-177.09]]],
    [[c[1],[214.05,-194.5]],[c[2],[215.97,-197.22]],[[217.23,-200.19],[217.77,-199.86]],
      [c[3],[219.38,-202.69]],[[219.68,-205.02],[220.23,-204.8]],[c[4],[220.9,-207.05]],
      [[222.07,-214.65],[222.66,-214.52]],[c[5],[224.28,-222.01]]],
  ];
}

// Cast-iron two-arm fittings in place of the single Necklace Road lantern.
// Both pendants share one light anchor.
export function bundLantern(art:SiteArt,x:number,z:number,turn:number){
  const h=art.floor(x,z);
  art.cylinder(x,z,.048,.046,h+.104,iron,8,.041);
  art.cylinder(x,z,.021,.511,h+.074,iron,6,.013);
  for(const y of [.202,.468])art.cylinder(x,z,.024,.014,h+y,'#c39b59',8);
  art.cylinder(x,z,.032,.09,h+.111,iron,6,.023);
  for(const side of [-1,1]){
    const u=x+side*.104*Math.cos(turn),v=z+side*.104*Math.sin(turn);
    art.beam([x,h+.489,z],[u,h+.555,v],.013,iron);
    art.cylinder(u,v,.029,.065,h+.548,'#ffe5b4',6,.043,'lamp');
    art.cylinder(u,v,.052,.042,h+.613,iron,6,.009);
  }
  art.glow(x,z,h+.57,3.1,4.8);
}

// Southern projecting platform, 17.41158 N, 78.47690 E. The triangular
// screen follows the walk. Only the short south bay has a flat canopy.
function landing(art:SiteArt){
  const [south,north]=lakefrontEdges['tank-bund-south'].runs;
  const a=south.at(-1)!,b=north[0];
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
  const y=art.floor((a[0]+b[0])/2,(a[1]+b[1])/2)+paving;
  const at=(u:number,v:number):MapPoint=>[a[0]+dx*u+dz*v,a[1]+dz*u-dx*v];
  const box=(u:number,v:number,w:number,d:number,h:number,base:number,color:string)=>
    art.box(...at(u,v),w,d,h,y+base,color,-Math.atan2(dz,dx));
  box(length/2,.55,length,1.1,.56,-.58,'#918674');
  box(length/2,.55,length+.018,1.13,.052,-.02,'#cfc1a9');
  for(const end of [.036,length-.036])box(end,.58,.069,1.061,.131,.032,'#b3a489');
  box(length/2,1.063,length-.105,.078,.15,.032,'#baaa90');
  box(length/2,1.063,length-.09,.087,.022,.182,'#e2d5bc');
  for(const u of [.173,.942])for(const v of [.277,.915])
    box(u,v,.036,.036,.353,.032,iron);
  box(.558,.596,1.007,.856,.035,.381,'#706b60');
  box(.558,.596,1.029,.873,.017,.416,'#dbcfb7');

  const panels:Point3[][]=[];
  const point=(u:number,h:number):Point3=>{
    const [x,z]=at(u,.126);
    return [x,y+h,z];
  };
  // Solid triangular webs alternating with open cutouts, batched as faces.
  for(let i=0;i<11;i++){
    const u=.175+i*.204;
    box(u,.126,.014,.023,.348,.032,iron);
    for(let j=0;j<4;j++)for(let k=0;k<2;k++){
      const lo=u+k*.102,hi=lo+.102,h=.034+j*.085;
      const rise=(i+j+k)%2===0;
      panels.push([point(lo,h),point(hi,h),point(rise?lo:hi,h+.085)]);
    }
  }
  art.surfaces(panels,iron);
  box(2.419,.126,.014,.023,.348,.032,iron);
  box(1.297,.126,2.264,.026,.014,.374,iron);
  box(1.297,.126,2.264,.026,.021,.032,iron);
}

// Low, backless stone seats leave the view through the ironwork open.
// Seating and bin intervals are approximate, fitted into the wider bays.
function seat(art:SiteArt,x:number,z:number,angle:number){
  const y=art.floor(x,z)+paving;
  for(const t of [-.106,.106])
    art.box(x+t*Math.cos(angle),z+t*Math.sin(angle),.038,.076,.058,y-.006,'#846e5a',-angle);
  art.box(x,z,.311,.093,.02,y+.052,'#c49774',-angle);
  art.box(x,z,.315,.096,.008,y+.072,'#ebceaa',-angle);
}

export function* bundLakeside(art:SiteArt,bank:Bank){
  if(bank==='tank-bund-south')landing(art);
  else{
    // Palms flanking the existing pavilion. Keep the path down the middle free.
    for(const [x,z,height] of [[185.56,-157.27,.89],[186.25,-158.15,.96],[189.75,-162.6,1.02],[190.44,-163.5,.9]]){
      art.cylinder(x,z,.089,.027,art.floor(x,z)+paving,'#716352',8);
      const y=art.floor(x,z)+paving;
      art.cylinder(x,z,.026,height,y,'#91765a',7,.019);
      for(let j=0;j<10;j++){
        const angle=j*Math.PI/5+height,lift=j%2?.073:.138,r=j%2?.34:.24;
        const leaf=(along:number,across:number,h:number):Point3=>[
          x+along*Math.cos(angle)-across*Math.sin(angle),y+height+h,
          z+along*Math.sin(angle)+across*Math.cos(angle),
        ];
        const base=leaf(0,0,-.012),tip=leaf(r,0,j%2?-.14:.074);
        const mid=leaf(.45*r,0,lift);
        for(const side of [-1,1]){
          const edge=leaf(.48*r,side*.046,lift-.033);
          art.surface([mid,base,edge,tip],side>0?'#64823b':'#406431');
        }
      }
    }
  }
  yield;
  // Continue the lakeside paving into the garden gates. These corners
  // share the existing gateposts and the two Rotary Park path endpoints.
  if(bank==='tank-bund-south'){
    art.grade([[112.88,-53.62],[113.98,-52.62],[112.61,-51.18],[111.75,-50.17],
      [111.06,-50.4],[112.12,-52.14],[112.66,-53.35]],paving,'#deceb4');
    art.path([[112.66,-53.35],[112.91,-53.08],[113.17,-52.83],[113.61,-52.21]],.039,paving+.005,'#937962');
  }else{
    // The bank widens on the south side of the iron pavilion. Follow
    // the railing around its granite plinth instead of cutting the corner.
    const [bankEdge,next]=lakefrontEdges[bank].runs;
    art.grade([...bankEdge.slice(1),[187.38,-159.99],next[0]],paving,'#deceb4');
    art.grade([[201.08,-177.64],[201.89,-177.09],[202.55,-178.04],
      [202.86,-178.51],[202.38,-178.94],[202.11,-179.1],[201.64,-179.69],[201.37,-178.88]],paving,'#deceb4');
    art.grade([[213.45,-194.92],[214.05,-194.5],[213.25,-193.33],[212.71,-192.56],[211.82,-193.26],
      [210.85,-194.05],...lakefrontEdges[bank].runs[1].slice(-5)],paving,'#deceb4');

  }
  for(const run of sections(bank)){
    let walk:Ring=[];
    const shorten=(p:MapPoint,q:MapPoint)=>{
      const dx=q[0]-p[0],dz=q[1]-p[1],dist=Math.hypot(dx,dz);
      p[0]+=.85*dx/dist;
      p[1]+=.85*dz/dist;
    };
    let startAfterSteps=false;
    // Keep walkers in the clear lane between the seats and rail.
    for(const [rail,kerb] of run){
      const point:MapPoint=[rail[0]*.55+kerb[0]*.45,rail[1]*.55+kerb[1]*.45];
      const last=walk.at(-1);
      if(last){
        const midX=(point[0]+last[0])/2,midZ=(point[1]+last[1])/2;
        if(Math.hypot(midX-137.62,midZ+90.77)<1.5||Math.hypot(midX-187.78,midZ+161.08)<1.5){
          // Both the temple steps and the main pavilion protrude into the walk.
          shorten(last,walk[walk.length-2]);
          art.lakeWalk(walk,paving);
          walk=[];
          startAfterSteps=true;
        }else if(startAfterSteps){
          shorten(last,point);
          startAfterSteps=false;
        }
      }
      walk.push(point);
    }
    art.lakeWalk(walk,paving);
    for(let i=1;i<run.length;i++){
      const [a,b]=run[i-1],[c,d]=run[i];
      art.grade([a,b,d,c],paving,'#deceb4');
      const length=Math.hypot(d[0]-b[0],d[1]-b[1]),angle=Math.atan2(d[1]-b[1],d[0]-b[0]);
      const at=(s:number,inset:number):MapPoint=>[
        b[0]+(d[0]-b[0])*s/length+Math.sin(angle)*inset,
        b[1]+(d[1]-b[1])*s/length-Math.cos(angle)*inset,
      ];
      // Two staggered rows of charcoal setts inside the kerb.
      const tile=(s:number,inset:number):Point3=>{
        const [x,z]=at(s,inset);
        return [x,art.floor(x,z)+paving+.004,z];
      };
      const inlay:Point3[][]=[],brass:Point3[][]=[];
      for(let j=0;j<2;j++)for(let u=.06+j*.067;u<length-.127;u+=.134){
        const v=.016+j*.056;
        const row=j===0&&Math.round((u-.06)/.134)%9===4?brass:inlay;
        row.push([tile(u,v),tile(u+.066,v),tile(u+.066,v+.056),tile(u,v+.056)]);
      }
      art.surfaces(inlay,'#59564f','ground');
      if(brass.length)art.surfaces(brass,'#bc844a','ground');

      const bays=Math.round(length/3.58);
      for(let j=0;j<bays;j++){
        const s=(j+.5)*length/bays;
        const [x,z]=at(s,.104);
        if(Math.hypot(x-(a[0]+(c[0]-a[0])*s/length),z-(a[1]+(c[1]-a[1])*s/length))<.415)continue;
        if(Math.hypot(x-187.78,z+161.08)<2||Math.hypot(x-137.62,z+90.77)<1.95)continue;
        seat(art,x,z,angle);
        if((i+j)%3===0){
          const [u,v]=at(s+.29,.114),y=art.floor(u,v)+paving;
          art.cylinder(u,v,.037,.105,y,'#aa7e4a',8,.046);
          art.cylinder(u,v,.049,.01,y+.105,iron,8);
          art.cylinder(u,v,.03,.004,y+.115,'#202e2b',8);
        }
      }
      yield;
    }
  }
}
