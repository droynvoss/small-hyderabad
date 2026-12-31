import { bundBench, bundLamp } from './bund-furniture';
import { northWalk, middleWalk, southWalk } from './bund-walk';
import { walls } from './hitec-facade';
import { lettering } from './streetscape-model-kit';
import { bronzes } from './tank-bund-bronzes';
import type { SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Run=typeof northWalk;
// Interpolate the verge normals at bends so adjacent paving edges share vertices.
function strip(run:Run){
  const normals=run.map((_,i)=>{
    // The two streamed models share one cross section. Compute its
    // normal from both neighbours to avoid a hairline seam at the split.
    const joint=run[i]===southWalk[0];
    const [,x,z]=joint?middleWalk[middleWalk.length-2]:run[Math.max(0,i-1)];
    const [,u,v]=joint?southWalk[1]:run[Math.min(run.length-1,i+1)];
    return Math.atan2(z-v,x-u);
  });
  return (d:number)=>{
    let i=1;
    while(i<run.length-1&&d>run[i][0])i++;
    const [start,x,z,w]=run[i-1],[end,u,v,h]=run[i],t=(d-start)/(end-start);
    const angle=t===1?normals[i]:normals[i-1]+(normals[i]-normals[i-1])*t;
    const c=Math.cos(angle),s=Math.sin(angle);
    const at=(inset:number,along=0):MapPoint=>[x+(u-x)*t-inset*s+along*c,z+(v-z)*t+inset*c+along*s];
    return {at,angle,width:t===1?h:w+(h-w)*t};
  };
}
type Frame=ReturnType<ReturnType<typeof strip>>;

// The April 2026 roadside panoramas show an open colonnade, a pair of
// low kitchen roofs and a smaller, square stone shelter further south.
function shelters(art:SiteArt,frame:Frame,inset:number,bays:number){
  const {angle,at}=frame;
  const w=bays*.53,d=.56;
  const pad=[at(1,-w/2-.11),at(1,w/2+.11),at(inset+.39,w/2+.11),at(inset+.39,-w/2-.11)];
  art.grade(pad,.035,'#cbaa86');
  const {low,high}=art.gradeRange(pad);
  const y=high+.056;
  const box=(u:number,v:number,width:number,depth:number,h:number,b:number,color:string)=>
    art.box(...at(inset+v,u),width,depth,h,y+b,color,-angle);
  box(0,0,w+.09,d+.09,high-low+.072,low-high-.072,'#9e7562');
  box(0,0,w+.1,d+.1,.018,0,'#ede0c5');
  for(let j=0;j<=bays;j++){
    const u=j*.53-w/2;
    for(const v of [-.218,.218]){
      box(u,v,.077,.077,.056,.018,'#916754');
      box(u,v,.047,.047,.265,.074,'#e1cda9');
      box(u,v,.084,.084,.036,.31,'#e9d9b6');
    }
    if(j<bays)bundBench(art,...at(inset+.145,u+.265),angle,y+.018);
  }
  box(0,0,w+.094,d+.054,.042,.342,'#94634c');
  box(0,0,w+.166,d+.136,.031,.384,'#f2dfbc');
  box(0,0,w+.09,d+.07,.019,.415,'#dec59e');
  art.glow(...at(inset),y+.318,1.16,1.2);
}

function foodCourt(art:SiteArt,f:Frame){
  const {angle,at}=f;
  const y=art.floor(...at(2.55));
  art.grade([at(1,-1.93),at(1,1.83),at(3.18,1.83),at(3.18,-1.93)],.033,'#c1a38a');
  for(const [i,v] of [2.48,2.96].entries()){
    const roof=i?'#91a6ae':'#a84935';
    art.box(...at(v),1.84,.42,.38,y-.06,'#cbab82',-angle);
    art.box(...at(v),1.94,.46,.032,y+.32,roof,-angle);
    for(let k=-8;k<=8;k++)art.box(...at(v,k*.11),.009,.46,.008,y+.352,roof,-angle);
  }
  for(const u of [-.63,0,.63]){
    art.box(...at(2.263,u),.55,.024,.17,y+.103,'#453331',-angle);
    art.box(...at(2.22,u),.57,.115,.023,y+.09,'#ece1c6',-angle);
  }
  art.box(...at(2.23),1.89,.078,.122,y+.242,'#a02119',-angle);
  const [front]=walls(art,[at(2.19,-.94),at(2.19,.94),at(2.27,.94),at(2.27,-.94)]);
  lettering(front,'BADE MIYAN KABABS',y+.305,'#ffe67c',.016,.5,.009);
  // Square granite seats surround the shade trees in the forecourt.
  for(const u of [-1.37,1.32]){
    const base=art.floor(...at(1.85,u))+.032;
    art.tree(...at(1.85,u),1.03,'#42723d');
    for(const side of [-1,1]){
      art.box(...at(1.85+side*.166,u),.41,.081,.087,base,'#9f604c',-angle);
      art.box(...at(1.85,u+side*.166),.081,.245,.087,base,'#9f604c',-angle);
    }
  }
}

const foliage=['#3d713f','#527d3a','#375e39','#679345','#436835'];
const crossPaths=[32.94,44.61,67,74,86,101.7,113,125.7,133.3,147,155,161,171,177,194,204];
// Preserve the plaza in front of each plinth, including its two flanking pots.
function besideBronze([x,z]:MapPoint,distance:number){
  return bronzes.some(([, ,a,b])=>(x-a)**2+(z-b)**2<distance**2);
}

function* garden(art:SiteArt,run:Run){
  const frame=strip(run),start=run[0][0],end=run[run.length-1][0];
  const junction=(d:number,r:number)=>crossPaths.some(p=>Math.abs(p-d)<r);
  const court=(d:number)=>(d>125.9&&d<133.1)||(d>145.75&&d<148.35)||(d>163.92&&d<165.73);
  for(let i=1;i<run.length;i++){
    const from=run[i-1][0],to=run[i][0];
    const a=frame(from),b=frame(to);
    art.grade([a.at(1.17),a.at(a.width),b.at(b.width),b.at(1.17)],.012,'#79a052');
    art.grade([a.at(.55),a.at(1.17),b.at(1.17),b.at(.55)],.028,'#dfc8a4');
    art.path([a.at(1.13),b.at(1.13)],.031,.032,'#b28364');
    yield;
  }
  for(const d of crossPaths){
    if(d<start||d>=end)continue;
    const {at,width}=frame(d);
    art.path([at(.57),at(width)],.225,.034,'#d3bb98');
  }
  // Low clipped roadside beds with gaps at access paths and lamp bases.
  const lamps=Math.round((end-start)/3.25),pitch=(end-start)/lamps;
  for(let j=0;j<lamps;j++){
    const d=start+(j+.5)*pitch,light=frame(d);
    if(!junction(d,.36)&&!besideBronze(light.at(.644),.48))
      bundLamp(art,...light.at(.644),light.angle);
    for(const side of [-1,1]){
      const n=Math.ceil(pitch/.93);
      for(let k=0;k<n;k++){
        const delta=(pitch/2-.11)/n,p=d+side*(.11+(k+.5)*delta);
        // The plinth nearest the bend leaves no room for a hedge.
        if(junction(p,.19+delta*.5)||Math.abs(p-152.4)<.68+delta*.5)continue;
        const a=frame(p-delta/2).at(.645),b=frame(p+delta/2).at(.645);
        const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
        const width=Math.hypot(a[0]-b[0],a[1]-b[1]);
        const y=art.floor(x,z),angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
        art.box(x,z,width+.002,.124,.044,y+.017,'#ab7659',angle);
        art.box(x,z,width,.098,.066+.012*((j+k)%3),y+.05,k%2?'#688c3e':'#749749',angle);
      }
    }
    if(j%4===0)yield;
  }

  for(let d=start+1.26;d<end-.5;d+=2.23){
    const {at,angle}=frame(d);
    if(junction(d,.48)||court(d)||besideBronze(at(1.09),.88))continue;
    bundBench(art,...at(1.054),angle);
  }
  // Stagger a second canopy only in the deeper garden bays. Keep the
  // sight line from the road to the bronzes open through the foliage.
  for(let i=0,d=start+.56;d<end-.34;i++,d+=.71+.29*Math.sin(8*i)**2){
    if(court(d)||junction(d,.29)||(d>17.4&&d<20.9))continue;
    const {at,width}=frame(d);
    const h=Math.min(1.06+.52*Math.sin(d*31)**2,(width-1.08)*1.25);
    const v=1.18+(width-1.18)*(.49+.09*Math.sin(12*d));
    if(!besideBronze(at(v),.74))art.tree(...at(v),h,foliage[i%5]);
    if(width>2.88&&i%3)art.tree(...at(width-.38,-.36),1.27+.26*Math.cos(i),foliage[(i+2)%5]);
    if(width>1.96&&i%3!==1&&!besideBronze(at(1.34),.73)){
      for(let k=-1;k<=1;k++){
        const [x,z]=at(1.335,k*.145);
        art.ellipsoid(x,z,art.floor(x,z)+.081,.112,.081,.113,k?'#567b38':'#89a343');
      }
    }
    if(i%8===0)yield;
  }
}

// Walk into the Rotary Park crossing at full width, neck down only at
// the tight shop thresholds and return the green edge around the corner.
function shops(art:SiteArt){
  const {at}=strip(middleWalk)(64);
  const road:MapPoint[]=[[207.33,-181.61],[205.6,-179.33],[202.6,-175.38],[200.42,-172.74],at(.55)];
  const back:MapPoint[]=[[207.84,-181.23],[207.26,-180.42],[206.63,-179.63],[206.16,-179.22],
    [205.75,-178.56],[205.23,-177.97],[203.9,-176.06],[203.25,-175.32],[202.95,-174.94],
    [202.14,-173.97],[201.1,-172.81],[200.41,-171.98],[200.16,-171.67],[199.86,-171.32],at(1.17)];
  art.grade([...road,...back.slice().reverse()],.028,'#dfc8a4');
  art.path([...back.slice(0,-1),at(1.13)],.031,.032,'#b28364');
  // A curved return around the last house, with a paved walk beside it.
  const returnEdge:MapPoint[]=[at(1.17),back[back.length-2],[200.05,-171.43],[200.27,-171.43],
    [200.46,-171.31],[200.66,-171.05],[200.86,-170.5],[201.02,-169.95],[201,-169.74],[200.89,-169.58],at(3.25)];
  art.grade(returnEdge,.012,'#79a052');
  art.path(returnEdge.slice(1),.073,.025,'#cfb893');
  // Narrow planting and a stone landing between the two shop entrances.
  art.grade([[203.04,-175.01],[203.37,-175.44],[203.6,-175.49],[203.98,-175.12],
    [204,-174.83],[203.56,-174.2],[203.3,-174.16],[202.87,-174.45],[202.85,-174.72]],.012,'#79a052');
  art.tree(203.49,-174.75,1.11,'#4c793c');
  for(const [x,z] of [[203.01,-174.67],[203.13,-174.56],[203.25,-174.46],[203.38,-174.36]]){
    art.ellipsoid(x,z,art.floor(x,z)+.09,.124,.1,.123,'#73993b');
  }
  for(const [x,z,h] of [[200.48,-170.39,1.01],[199.96,-170.94,.79],[200.36,-169.88,.85]]){
    art.tree(x,z,h,'#4f7535');
  }
  art.grade([[207.25,-180.4],[207.59,-180.22],[207.57,-179.83],[207.18,-179.27],
    [206.7,-178.82],[206.35,-178.88],[206.29,-179.28]],.034,'#75954a');
  art.tree(207.18,-179.86,1.13,'#476c38');
  art.tree(206.66,-179.24,.83,'#71943f');
  bundBench(art,206.92,-180.19,-.92);
  for(const [x,z] of [[207.04,-181.06],[203.48,-176.37],[199.7,-171.61]])bundLamp(art,x,z,-.91);
}

// Beside the walled grounds the two kiosks sit closer to the road than
// the first statue. Align the walk with their sills, then flare to the corner.
function northEntry(art:SiteArt){
  const {at}=strip(northWalk)(16);
  const curb:MapPoint[]=[[228.69,-226.23],[227.82,-226.35],[227.42,-226.33],
    [227.2,-226.22],[227.04,-225.95],[226.09,-221.99],at(.55)];
  const edge:MapPoint[]=[[228.62,-225.79],[227.96,-225.87],[227.76,-225.84],[227.64,-225.75],
    [226.69,-221.86],[226.1,-219.02],[225.61,-216.69],[225.14,-214.7],[224.89,-213.12],
    [224.84,-212.52],[224.71,-211.81],at(1.17)];
  art.grade([...curb,...edge.slice().reverse()],.028,'#dfc8a4');
  art.path([...edge.slice(0,-1),at(1.13)],.032,.032,'#b28364');
  art.grade([edge[3],edge[4],edge[5],[226.12,-218.69],[226.37,-218.53],[226.96,-218.43],
    [227.14,-218.5],[227.23,-218.76],[228.51,-225.31],[228.41,-225.59],[228.17,-225.75]],.012,'#79a052');
  art.grade([edge[6],edge[7],[225.99,-214.52],[226.35,-214.37],[226.78,-216.39]],.028,'#d6c4a8');
  art.grade([edge[7],edge[8],edge[9],edge[10],at(1.17),at(1.44),[224.98,-211.24],
    [225.59,-211.41],[225.94,-211.58],[226.02,-212.12],[226.24,-214.28],[225.99,-214.52]],.012,'#79a052');
  for(const [x,z,h] of [[227.8,-224.72,.97],[227.47,-223.32,1.2],[226.98,-221.29,.98],
    [226.76,-220.31,1.1],[226.54,-219.28,.87],[225.69,-213.86,.91],[225.48,-212.58,1.18],[225.29,-211.89,.78]]){
    art.tree(x,z,h,'#4c773c');
  }
  for(const [x,z] of [[226.93,-225.04],[226.2,-222.03],[225.52,-218.73],[224.27,-212.53]])bundLamp(art,x,z,-1.36);
  bundBench(art,226.32,-220.63,-1.36);
  bundBench(art,225.02,-213.83,-1.36);
}

// The last trees lead into the low, tapering island beneath the flyover.
// Front and rear walks meet at its rounded nose instead of hitting a lawn.
function southReturn(art:SiteArt){
  const last=strip(southWalk),{at}=last(211.94);
  const edge:MapPoint[]=[at(1.17),[114.4,-49.01],[113.85,-47.78],[113.36,-46.62],
    [113.24,-46.11],[113.25,-45.91],[113.35,-45.83],[113.47,-45.84],
    [113.65,-45.99],[114.3,-46.93],[115.04,-48.07],at(2.17)];
  const kerb:MapPoint[]=[at(.55),[113.89,-49.36],[113.18,-47.88],[112.66,-46.69],
    [112.54,-45.83],[112.47,-44.93],[112.46,-44.33],[112.52,-44.07],[112.66,-43.94],
    [112.88,-43.96],[113.24,-44.19],[113.71,-44.88],[114.88,-46.66],at(2.87)];
  // Return under the viaduct, following the service-side kerb back
  // to the transverse walk. Share the exact verge vertices at the join.
  const turn=last(204),bend=last(205.52);
  const inside=[at(2.17),bend.at(bend.width),turn.at(turn.width)];
  art.grade([...inside,turn.at(2.99),bend.at(2.98),at(2.87)],.028,'#dfc8a4');
  art.path(inside,.032,.032,'#b28364');
  art.grade([...kerb,...edge.slice().reverse()],.028,'#dfc8a4');
  art.grade(edge,.012,'#79a052');
  art.path([at(1.13),...edge.slice(1)],.032,.032,'#b28364');
  for(const [x,z,h] of [[114.82,-48.84,.82],[114.28,-47.94,.7],[113.98,-47.39,.61]])art.tree(x,z,h,'#5e8837');
  for(let i=0;i<9;i++){
    const x=113.39+i*.056,z=-46.13-i*.105;
    art.ellipsoid(x,z,art.floor(x,z)+.09,.118,.092,.104,i%3?'#6b9033':'#97ae42');
  }
  bundBench(art,113.64,-47.66,-1.16);
  bundLamp(art,113.72,-48.71,-1.14);
  // A band of setts follows the curve around the tip.
  art.path([[112.81,-46.61],[112.62,-45.82],[112.55,-44.95],[112.55,-44.36],
    [112.61,-44.13],[112.7,-44.05],[112.85,-44.06],[113.18,-44.27],
    [113.64,-44.94],[114.81,-46.72],at(2.78),bend.at(2.89),turn.at(2.9)],.037,.034,'#b28364');
}

export function* sculptureWalk(art:SiteArt,key:'tank-bund-south'|'tank-bund-north'){
  if(key==='tank-bund-north'){
    northEntry(art);
    yield* garden(art,northWalk);
    shops(art);
    yield* garden(art,middleWalk);
  }else{
    yield* garden(art,southWalk);
    southReturn(art);
    const frame=strip(southWalk);
    shelters(art,frame(127.45),1.87,4);
    foodCourt(art,frame(130.96));
    yield;
    shelters(art,frame(147),2.18,1);
    shelters(art,frame(164.85),1.82,1);
  }
}
