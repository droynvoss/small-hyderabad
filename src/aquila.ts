import { yard } from './heritage-district-kit';
import { facadeMark, roofEdge, walls } from './hitec-facade';
import type { SiteArt } from './site-model-kit';

const stone='#c7b8a0',silver='#bccac9',steel='#334c5b',glass='#457282';

// The smaller solar-covered roof is on the eastern plot. The wider west block
// shares its driveway, with a separate pair of entry and exit lanes.
export function* aquila(art:SiteArt,a:boolean,height:number,floors:number){
  const q=a?yard(art,-1314.15,-131.90,.471):yard(art,-1321.94,-135.455,.471);
  const w=a?5.78:8.30,d=a?5.05:5.96;
  const outline=q.rectangle(0,0,w,d),y=q.grade(0,0),top=y+height;
  art.prism(outline,y-.17,height+.17,steel,'#b3b4a5');
  const level=height/floors,podium=level*(a?5:3);
  for(const [side,f] of walls(art,outline).entries()){
    const front=side===0;
    const bays=Math.round(f.length/.28);
    f.panel(0,1,y,y+podium,stone);
    for(let j=0;j<Math.floor(podium/level);j++){
      const low=y+j*level;
      f.panel(.02,.98,low+.08,low+level-.045,j?'#495256':'#385c6b','glass',.021);
      if(j)for(let i=0;i<6;i++){
        const t=.03+i*.16;
        f.ledge(t,t+.109,low+.08,low+.228,.047,(i+j)%3?'#53703d':'#6b874b');
      }
    }
    for(let j=0;j<=6;j++)f.panel(.003+j*.163,.021+j*.163,y,y+podium,stone,'solid',.052);
    // Stable room groups break up diagonal rows of identical lit windows.
    let seed=(a?857:613)+side*101;
    for(let j=Math.round(podium/level);j<floors;j++){
      const low=y+j*level;
      f.panel(0,1,low+.01,low+level-.037,['#548594','#50808f','#5a8996','#487681'][j%4],'glass');
      f.ledge(0,1,low+level-.037,low+level-.009,.042,silver);
      for(let i=0;i<bays;i+=2){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        if(seed/4294967296<.13)
          f.panel((i+.08)/bays,(Math.min(bays,i+2)-.06)/bays,low+.069,low+level-.055,'#81959a','window-light',.018);
      }
    }
    for(let i=1;i<bays;i++)f.panel((i-.04)/bays,(i+.04)/bays,y+podium,top,steel,'metal',.027);
    if(side%2===1)for(const t of [.19,.36,.53,.70,.87])
      f.ledge(t,t+.026,y+podium,top+.068,.092,'#49565e');
    if(front){
      const center=a?.64:.42;
      f.panel(center-.12,center+.12,y+.04,y+.486,glass,'glass',.064);
      f.ledge(center-.14,center+.14,y+.483,y+.551,.321,silver);
      for(const s of [-1,1]){
        const [x,,z]=f.point(center+s*.118,y,.237);
        art.cylinder(x,z,.024,.47,y+.02,steel,7);
        art.glow(x,z,y+.46,1.23,3.1);
      }
      const t=a?.214:.42,h=a?top-.345:y+.799,size=a?2.03:1.29;
      const half=(size+.15)/(2*w);
      f.panel(t-half,t+half,h-size*.135,h+size*.135,'#f2f3eb','floodlit',.082);
      facadeMark(f,'MICRON',t,h,size,size*.214,.094,'#005b86');
    }
    yield;
  }
  roofEdge(art,outline,top+.025,silver,.046);
  // The long solar strip on A follows the road. B has a raised screened plant deck.
  if(a){
    for(let i=0;i<9;i++)for(let j=0;j<3;j++)
      q.box(-2.08+i*.52,-2.17+j*.36,.497,.341,.048,top+.04,'#294758','glass');
  }else{
    q.box(0,-1.89,3.18,1.25,.23,top,stone);
    q.box(0,-1.89,3.25,1.31,.06,top+.23,'#e1dfce');
  }
  q.box(0,0,w*.55,1.64,.24,top+.01,'#8e918a');
  for(const s of [-1,1]){
    const count=a?5:7;
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*.64,v=s*.39;
      q.box(u,v,.562,.566,.14,top+.25,silver);
      art.cylinder(...q.at(u,v),.221,.03,top+.39,steel,12);
    }
    q.box(s*w*.385,1.69,w*.16,.76,.23,top+.02,'#8a8f8b');
    for(let i=0;i<6;i++)q.box(s*w*.385,1.4+i*.113,w*.14,.059,.029,top+.25,steel);
  }
}

