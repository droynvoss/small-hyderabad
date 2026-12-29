import type { Point3, Ring, SiteArt } from './site-model-kit';
import { bronzeFigure } from './rajiv-bronze';
import { poleLight } from './hitec-facade';

// NTR Marg lies on the west. The two transverse walks divide the paired
// lawns from the larger southern bed around the monument.
export function* buildRajivGarden(art:SiteArt){
  const rect=(x:number,z:number,w:number,d:number):Ring=>[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2],
  ];
  const x=71.77,z=-41.8;
  const trim='#d1c7ae',paving='#a8a49c',iron='#445d57';
  art.grade(rect(x,-45.45,3.96,11.7),.055,paving);
  const hedge=(a:number,b:number,w:number,d:number)=>{
    // A single level hedge sinks at the high end of the sloping lawns.
    const width=Math.min(w,d),length=Math.max(w,d),count=Math.ceil(length/.46);
    const point=(i:number):Point3=>{
      const offset=length*(i/count-.5);
      const u=w>d?a+offset:a,v=w>d?b:b+offset;
      return [u,art.floor(u,v)+.113,v];
    };
    for(let i=0;i<count;i++)art.beam(point(i),point(i+1),width,'#48774e');
  };
  for(const [u,v,w,d] of [
    [70.83,-49.35,1.55,3.39],[72.71,-49.35,1.55,3.39],
    [70.83,-45.56,1.55,3.12],[72.71,-45.56,1.55,3.12],
    [x,-41.82,3.43,3.34],
  ]){
    art.grade(rect(u,v,w+.076,d+.076),.067,trim);
    art.grade(rect(u,v,w,d),.075,'#65925b');
    for(const side of [-1,1]){
      hedge(u+side*(w/2-.046),v,.087,d);
      if(w>3&&side===-1){
        for(const s of [-1,1])hedge(u+s*.944,v-d/2+.046,1.53,.085);
      }else hedge(u,v+side*(d/2-.046),w,.085);
    }
  }
  art.grade(rect(x,-42.89,.32,1.24),.085,paving);
  // Low planting at the corners keeps the central sightline and lawns open.
  for(const a of [70.23,73.31]){
    for(const b of [-50.84,-47.84,-45.23,-44.2,-43.26,-40.37]){
      const y=art.floor(a,b);
      art.rock(a,b,.096,.098,y+.076,'#467347',b,'canopy');
      for(const dx of [-.04,.04])art.rock(a+dx,b,.038,.027,y+.176,'#e6bb72',a);
    }
  }
  // Masonry coping and slim, open ironwork. Keep both aligned entrances.
  function rail(a:number,b:number,c:number,d:number){
    const n=Math.ceil(Math.hypot(a-c,b-d)/.54);
    const point=(i:number,h:number):Point3=>{
      const u=a+(c-a)*i/n,v=b+(d-b)*i/n;
      return [u,art.floor(u,v)+h,v];
    };
    for(let i=0;i<n;i++){
      art.beam(point(i,.086),point(i+1,.086),.072,'#908777');
      for(const h of [.147,.226])art.beam(point(i,h),point(i+1,h),.014,iron);
      for(const t of [0,.25,.5,.75])art.beam(point(i+t,.11),point(i+t,.24),t?.012:.026,iron);
    }
  }
  for(const a of [69.82,73.72]){
    rail(a,-51.26,a,-47.64);
    rail(a,-47.12,a,-44);
    rail(a,-43.48,a,-39.65);
    rail(a,-51.26,x+Math.sign(a-x)*.21,-51.26);
  }
  rail(69.82,-39.65,73.72,-39.65);
  yield;

  // Broad pedestrian apron on the eastern side of the garden with a
  // continuous inset drive up to the ticket canopy and the memorial lane.
  art.grade([[73.73,-51.3],[76.6,-51.3],[76.6,-46.85],[76.19,-46.1],[76.3,-42.92],
    [77.55,-39.68],[73.73,-39.6]],.049,'#bcb09d');
  art.grade([[74.11,-51.28],[74.77,-49.34],[75.67,-48.25],[76.07,-46.42],
    [76.15,-39.32],[74.1,-39.29]],.061,'#8b8781');
  art.path([[75.12,-46.85],[75.12,-39.56]],.027,.069,'#c9bda3');
  for(let j=0;j<8;j++){
    const b=-45.74+j*.725;
    art.path([[74.16,b],[74.59,b]],.018,.075,trim);
    if(j!==3&&j!==6)art.parkVehicle('car',74.38,b+.35,Math.PI/2,.421,.071,
      ['#e1e2dc','#5e696d','#803d38','#dac3a3'][j%4]);
  }
  for(const b of [-46.85,-43.18,-40.24])poleLight(art,73.94,b,.51);
  for(const b of [-48.9,-48.59,-48.28,-47.97])art.parkVehicle('scooter',74.34,b,.25,.213,.075);
  // A planted verge closes the wedge between the drop-off and Amara Deepam.
  art.grade([[76.62,-46.24],[76.97,-46.23],[77.43,-44.28],[78.03,-42.72],[79.26,-41.08],
    [80.42,-39.91],[77.68,-39.82],[76.53,-42.83]],.053,'#798e57');
  for(const [a,b] of [[76.92,-45.41],[77.06,-44.69],[77.34,-43.59],[77.53,-42.87],[78.06,-41.96],
    [78.55,-41.22],[79.15,-40.55],[77.99,-40.39]])
    art.tree(a,b,.71,'#497447');
  yield;

  // Stepped granite plinth and a static bronze figure in kurta and waistcoat.
  const base=art.floor(x,z);
  for(const [width,low,h,color] of [[.99,.077,.033,'#b6a894'],[.89,.11,.033,'#dcc8a6'],
    [.79,.143,.033,'#c5b299'],[.53,.176,.045,'#66544a'],[.45,.221,.265,'#584d47'],
    [.5,.486,.03,'#9d8464'],[.44,.516,.024,'#443f38']] as const)
    art.box(x,z,width,width,h,base+low,color);
  // The inscription and the figure face up the long walk towards Lumbini.
  art.box(x,z-.229,.36,.014,.155,base+.28,'#282e2f');
  art.signs??=[];
  art.signs.push({caption:'RAJIV GANDHI',logo:null,lit:false,color:'#edce8e',backing:'#282e2f',
    a:[x+.165,base+.337,z-.239],b:[x-.165,base+.337,z-.239],c:[x+.165,base+.383,z-.239]});
  bronzeFigure(art,x,base+.54,z);
  for(const s of [-1,1])art.uplight(x+s*.47,z-.48,1.48,3.6);
}
