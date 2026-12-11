import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import type { SiteSurvey } from './heritage-site-models';
import { exterior, frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const sand='#cbb799',trim='#deccb1',stone='#a8987f',darkStone='#6d6a60';
const clearGlass=['#788b88','#869591','#738784','#8f998c'];
const roofPlan:Ring=[
  [-846.96,-303.96],[-851.54,-303.98],[-855.99,-299.26],[-855.04,-297.31],[-853.26,-299.30],
  [-851.53,-301.81],[-846.69,-301.80],[-842.99,-306.36],[-844.24,-306.70],
];
const poolTerrace:Ring=[
  [-853.04,-298.39],[-851.12,-300.54],[-849.64,-300.53],[-848.08,-299.95],
  [-848.56,-299.42],[-850.03,-297.45],[-851.36,-296.83],[-852.37,-297.25],
];

function* hotelWing(art:SiteArt,outline:Ring,base:number) {
  const ground=exterior(outline),crown=roofPlan,top=base+5.3,levels=13;
  const wallBase=base+.39,wallHeight=top-wallBase;
  const crownWalls=walls(art,crown);
  const sign=edgeFacing(crownWalls,-.31,-.95);
  art.prism(ground,base-.28,.70,stone,'#b8a88e',[],'architectural');
  for(let k=0;k<ground.length;k++){
    const i=(k+1)%ground.length,[a,b]=ground[k],[c,d]=ground[i],[e,f]=crown[k],[g,h]=crown[i];
    const width=Math.hypot(c-a,d-b);
    const point=(u:number,v:number,offset:number):Point3=>{
      const diagonal=Math.min(u,v);
      return [
        a+(c-a)*u+(e-a)*v+(g-c-e+a)*diagonal-(d-b)/width*offset,
        wallBase+wallHeight*v,
        b+(d-b)*u+(f-b)*v+(h-d-f+b)*diagonal-(a-c)/width*offset,
      ];
    };
    // The crown and plinth edges aren't parallel on every facet. Keep each insert
    // on the same two triangles as the wall, even where it crosses their diagonal.
    const panel=(u0:number,u1:number,v0:number,v1:number,color:string,depth:number,finish:'architectural'|'glass'|'window-light'|'lamp'='architectural')=>{
      const corners:MapPoint[]=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
      if(u0>=v1||u1<=v0){
        art.surface(corners.map(([u,v])=>point(u,v,depth)),color,finish);
        return;
      }
      for(const side of [-1,1]){
        const vertices:Point3[]=[];
        for(let n=0;n<4;n++){
          const [u,v]=corners[n],[x,y]=corners[(n+1)%4];
          const distance=u-v,next=x-y;
          if(distance*side>=0)vertices.push(point(u,v,depth));
          if(distance*next<0){
            const t=distance/(distance-next),at=u+(x-u)*t;
            vertices.push(point(at,at,depth));
          }
        }
        art.surface(vertices,color,finish);
      }
    };
    panel(0,1,0,1,k%2===0?sand:'#bdab8e',0);
    const end=k===2||k===7;
    const ribbon=k===0||k===5;
    const bays=end?Math.max(2,Math.floor(width/.54)):Math.max(2,Math.ceil(width/.63));
    for(let row=0;row<levels;row++){
      const low=.044+row*.0645;
      if(!end)panel(.004,.996,low-.006,low+.006,trim,.043);
      for(let bay=0;bay<bays;bay++){
        const center=(bay+.5)/bays;
        if(end&&(bay*3+row*5+k)%6===1)continue;
        const half=(end?.18:ribbon?.446:.35)/bays,l=low+(end?.012:.007),t=low+(end?.050:.052);
        panel(center-half,center+half,l,t,clearGlass[(row*3+bay+k)%4],.024,'glass');
        if(!end){
          for(const p of [center-half,center+half]){
            const inset=.012/width;
            panel(p-inset,p+inset,l,t,trim,.042);
          }
          if(!ribbon&&(bay+k)%3===1&&row>1){
            panel(center-half,center+half,l-.002,l+.004,'#a0aaa3',.055);
          }
        }
        if((bay+row*3+k*2)%7<4){
          panel(center-half*.66,center+half*.80,l+.004,t-.004,'#cfab73',.029,'window-light');
        }
      }
      if(row%4===3)yield;
    }
    if(end){
      panel(.22,.77,.88,.937,'#897e6f',.020,'glass');
      panel(.29,.72,.891,.932,'#f1c995',.026,'window-light');
      for(const u of [.14,.18,.83,.87]){
        for(let row=0;row<15;row++){
          const v=.12+row*.039;
          panel(u,u+.009,v,v+.007,'#ad9970',.014);
        }
      }
    }
    panel(0,1,.946,1,'#d0bea1',.008);
    panel(0,1,.987,1,trim,.026);
    if(crownWalls[k]===sign){
      word({...sign,panel:(a,b,low,high,color)=>panel(a,b,(low-wallBase)/wallHeight,
        (high-wallBase)/wallHeight,color,.023,'lamp')},
      'ITC KOHENUR',.36,top-.16,.045,'#ead5a7');
    }
  }
  art.prism(crown,top-.02,.08,trim,'#8d8e80',[],'architectural');
  roofEdge(art,crown,top+.072,trim,.060);
  // The three service banks follow the individual roof wings visible from above.
  for(const [x,z,width,depth,angle] of [
    [-853.40,-300.32,2.30,.70,.86],
    [-849.82,-302.87,2.80,.91,0],
    [-844.86,-304.82,2.50,.49,.91],
  ]){
    art.box(x,z,width,depth,.049,top+.06,'#a39d8d',angle,'architectural');
    for(let i=0;i<5;i++){
      const along=width*(i-2)*.182;
      art.box(x+Math.cos(angle)*along,z-Math.sin(angle)*along,
        width*.145,depth*.69,.084,top+.109,'#777a72',angle,'architectural');
    }
  }
}

function coveredHall(art:SiteArt,outline:Ring) {
  const y=art.floor(...middle(outline));
  const [cx,cz]=middle(outline);
  const hall:Ring=exterior(outline).map(([x,z])=>[cx+(x-cx)*.91,cz+(z-cz)*.91]);
  art.prism(hall,y-.10,.91,'#9d8e73','#738057',[],'architectural');
  roofEdge(art,hall,y+.815,'#bcb297',.068);
  for(const [i,face] of walls(art,hall).entries()){
    if(face.length<.42)continue;
    face.panel(.06,.94,y+.10,y+.53,i%2?'#727768':'#666c60','glass',.012);
    const n=Math.min(30,Math.ceil(face.length/.22));
    for(let k=0;k<n;k++){
      const u=(k+.5)/n;
      art.beam(face.point(u,y+.085,.034),face.point(u,y+.77,.034),.036,'#b0a389');
    }
  }
  const roof=frame(hall);
  for(let u=-.27;u<=.28;u+=.12){
    const [x,z]=roof.at(roof.w*u,0);
    art.ellipsoid(x,z,y+.84,.39,.075,.22,'#68794d',roof.angle);
  }
}

function entrance(art:SiteArt,center:MapPoint,towardRoad:MapPoint,width:number,banquet=false) {
  const [x,z]=center,[tx,tz]=towardRoad;
  const length=Math.hypot(tx,tz),nx=tx/length,nz=tz/length;
  const angle=Math.atan2(nx,nz);
  const at=(u:number,v:number):MapPoint=>[x+u*nz+v*nx,z-u*nx+v*nz];
  const height=banquet?.47:.63;
  const y=art.floor(x,z),half=width/2;
  const ring:Ring=[at(-half-.18,-.24),at(half+.18,-.24),at(half+.18,.23),at(-half-.18,.23)];
  const grade:Ring=[at(-half-.02,-.60),at(half+.02,-.60),at(half+.02,.58),at(-half-.02,.58)];
  art.grade(grade,.027,'#a29a89');
  for(const side of [-1,1]){
    const [i,j]=at(side*(half+.155),0);
    art.box(i,j,.17,.43,height-.10,art.floor(i,j)-.025,trim,angle,'architectural');
    art.box(i,j,.26,.46,.10,y+height-.14,trim,angle,'architectural');
    const [b,c]=at(side*(half+.13),-.26);
    art.box(b,c,.044,.044,.19,art.floor(b,c),'#6d7064',angle,'metal');
  }
  art.prism(ring,y+height-.045,.071,trim,'#bab4a6',[],'architectural');
  roofEdge(art,ring,y+height+.021,'#a99c89',.037);
  const lights=banquet?3:5;
  for(let i=0;i<lights;i++){
    const a=(i+.5)/lights-.5;
    art.box(...at(width*a,0),.084,.084,.024,y+height-.072,'#e7d6a4',angle+Math.PI/4,'lamp');
  }
  const signStart=banquet?half+.28:1.42;
  const monument=[at(signStart,.18),at(signStart+.45,.18),at(signStart+.45,.34),at(signStart,.34)];
  const [sx,sz]=middle(monument);
  const level=art.floor(sx,sz);
  art.prism(monument,level,.31,darkStone,'#8f8470',[],'architectural');
  const face=edgeFacing(walls(art,monument),nx,nz);
  word(face,banquet?'BANQUETS':'ITC KOHENUR',.5,level+.18,banquet?.012:.009,'#dbcba8');
  art.uplight(sx,sz,2.2,4.8);
  for(const side of [-1,1]){
    const u=side>0&&!banquet?1.68:side*(half+.44);
    const [p,q]=at(u,-.30);
    art.tree(p,q,banquet?.52:.79,'#61774e',true);
  }
}

function perimeter(art:SiteArt,edges:Ring[],lakeside=false) {
  for(const edge of edges){
    for(let i=1;i<edge.length;i++){
      const [a,b]=edge[i-1],[c,d]=edge[i],count=Math.ceil(Math.hypot(c-a,d-b)/.83);
      const at=(t:number):MapPoint=>[a+(c-a)*t,b+(d-b)*t];
      for(let s=0;s<count;s++){
        const [x,z]=at(s/count),[p,q]=at((s+1)/count);
        const y=art.floor(x,z),l=art.floor(p,q);
        art.beam([x,y+(lakeside?.098:.061),z],[p,l+(lakeside?.098:.061),q],lakeside?.193:.127,stone,.118);
        const wire=lakeside?'#8b7360':'#677062';
        art.beam([x,y+(lakeside?.29:.21),z],[p,l+(lakeside?.29:.21),q],.019,wire);
        art.box(x,z,.086,.086,lakeside?.305:.218,y,'#b8aa93',0,'architectural');
        for(let j=1;j<=4;j++){
          const [u,v]=at((s+j/5)/count);
          art.box(u,v,.013,.013,.115,art.floor(u,v)+(lakeside?.176:.087),wire,0,'metal');
        }
        if(lakeside){
          const len=Math.hypot(p-x,q-z),nx=(q-z)/len*.135,nz=(x-p)/len*.135;
          const u=x+nx,v=z+nz,a=p+nx,b=q+nz;
          const mid=[(u+a)/2,(v+b)/2] as MapPoint;
          art.beam([u,art.floor(u,v)+.025,v],[mid[0],art.floor(...mid)+.025,mid[1]],.06,'#879775');
          art.beam([mid[0],art.floor(...mid)+.025,mid[1]],[a,art.floor(a,b)+.025,b],.06,'#d4cdbc');
        }
      }
    }
  }
}

function grounds(art:SiteArt,geo:SiteSurvey) {
  art.grade(geo.grounds![0],.017,'#839468');
  art.grade(poolTerrace,.039,'#b2a68e');
  const water:Ring=[[-850.71,-297.34],[-849.05,-299.44],[-848.60,-299.04],[-850.21,-297.03]];
  art.water(water,.051,'#5b9198');
  const guest:MapPoint=[-840.73,-308.28],banquet:MapPoint=[-844.78,-311.68];
  entrance(art,guest,[.64,-.76],1.30);
  entrance(art,banquet,[.66,-.75],1.19,true);

  // Curbs and railings stop at both working drive mouths and the south access.
  perimeter(art,[
    [[-845.56,-312.26],[-846.07,-312.67]],
    [[-847.29,-312.46],[-854.33,-303.18],[-854.30,-303.00]],
    [[-854.38,-301.88],[-858.81,-296.20],[-859.10,-295.46],[-859.05,-294.81],[-858.65,-294.02],
      [-855.54,-291.39],[-854.29,-291.24],[-853.56,-291.45],[-853.00,-291.90],[-852.38,-292.64]],
    [[-843.94,-311.07],[-843.16,-310.48]],
    [[-842.59,-310.09],[-841.74,-309.48]],
  ]);
  perimeter(art,[
    [[-840.11,-307.71],[-841.03,-306.54],[-842.48,-304.78]],
    [[-842.77,-303.14],[-849.51,-296.08]],
  ],true);
  for(const [x,z] of [[-857.51,-295.94],[-854.44,-294.38],[-853.26,-294.81],[-852.21,-296.71],
    [-846.73,-305.37],[-844.99,-306.09],[-844.53,-303.62],[-841.76,-306.55]]){
    art.tree(x,z,.77,'#698057',true);
  }

  // Documented on-site parking is reached from the hotel approach. It is
  // shown as a signed lower-level drive, keeping the landscaped grounds open.
  const parking:Ring=[[-845.74,-306.38],[-845.33,-306.70],[-845.14,-306.46],[-845.55,-306.14]];
  const [x,z]=middle(parking),base=art.floor(x,z);
  art.prism(parking,base+.20,.20,stone,trim,[],'architectural');
  const ramp=edgeFacing(walls(art,parking),.64,-.76);
  ramp.panel(.07,.93,base+.014,base+.202,'#535852','solid',.010);
  word(ramp,'PARKING',.54,base+.295,.014,'#e1d2b3');
  art.path([[-845.46,-306.43],[-844.99,-306.71],[-843.94,-307.09],[-843.44,-307.61]],.31,.021,'#8d8c80');
  for(const [p,q] of [[-846.16,-305.83],[-844.61,-307.13],[-853.61,-295.44],[-857.09,-296.81],[-846.85,-303.62]]){
    poleLight(art,p,q,.46);
  }
}

export function* buildItcKohenur(art:SiteArt,geo:SiteSurvey) {
  const [hotel,hall]=geo.shapes!;
  const topGround=Math.max(art.floor(...middle(hotel)),...hotel.map(p=>art.floor(...p)));
  coveredHall(art,hall);
  grounds(art,geo);
  yield;
  yield* hotelWing(art,hotel,topGround-.12);
}
