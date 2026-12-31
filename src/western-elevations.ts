import { onRoof } from './roof-clearance';
import { facadeMark, type Wall, walls, roofEdge } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';

// The room-light shader on glass modulates the same panes after sunset.
// A night-only overlay would erase the openings during the day.
const limestone='#fff2dc', iron='#34484a';

export function casement(w:Wall,a:number,b:number,y:number,h:number,deep=false){
  const mid=(a+b)/2,bar=.007/w.length;
  w.panel(a,b,y,y+h,'#e2dfd1','solid',.014);
  w.panel(a+bar*1.7,b-bar*1.7,y+.012,y+h-.012,deep?'#254452':'#456574','glass',.019);
  if((b-a)*w.length>.16)w.panel(mid-bar,mid+bar,y+.01,y+h-.01,'#bac8c3','metal',.023);
  if(deep)w.ledge(a-bar,b+bar,y+h,y+h+.019,.046,limestone);
}

// Slabs project from the wall. Dark side reveals, a glazed door and a metal
// guard rail are separate pieces, so the depth survives a camera rotation.
export function loggia(w:Wall,a:number,b:number,y:number,h:number,depth:number,trim:string,screen=false){
  const post=Math.min((b-a)*.14,.022/w.length);
  w.panel(a,b,y,y+h,'#65574c','solid',.014);
  w.panel(a+post,b-post,y+.017,y+h*.8,screen?'#317967':'#264753','glass',.019);
  w.panel((a+b-post)/2,(a+b+post)/2,y+.015,y+h*.81,'#cfcebf','metal',.022);
  w.ledge(a,b,y,y+.026,depth,trim);
  if(screen)w.panel(a+post,b-post,y+.11,y+h-.01,'#34775d','metal',depth-.012);
  for(const at of [a+post,(a+b)/2,b-post])
    w.panel(at-post*.24,at+post*.24,y+.025,y+.126,iron,'metal',depth+.002);
  for(let j=0;j<=3;j++)w.panel(a,b,y+.041+j*.026,y+.052+j*.026,iron,'metal',depth+.005);
}

// East elevation on Kondapur Main Road, from the supplied November 2026 view.
// The two balcony stacks sit in peach panels either side of the open stair bay.
export function sarkHeights(art:SiteArt,p:Ring,base:number,top:number){
  const edges=walls(art,p);
  const front=edges.find(f=>f.nx>.8&&f.length>1);
  const storey=(top-base-.31)/5;
  for(const f of edges){
    if(f.length<.2)continue;
    if(f!==front){
      const count=Math.max(1,Math.round(f.length/.425));
      for(let j=0;j<count;j++){
        const u=(j+.5)/count,half=.245/count;
        if(count>2&&j%4===1)f.panel(u-half*1.4,u+half*1.4,base+.3,top,'#e5b28a','solid',.008);
        f.panel(u-half,u+half,base+.012,base+.258,'#474744');
        for(let row=0;row<5;row++){
          const y=base+.31+row*storey;
          if(j%4===1&&count>2)loggia(f,u-half*1.3,u+half*1.3,y,storey,.04,limestone);
          else casement(f,u-half,u+half,y+.078,.157,true);
        }
      }
      f.ledge(.002,.998,base+.272,base+.317,.033,limestone);
      continue;
    }
    f.panel(.025,.975,base+.016,base+.3,'#3d3e37');
    for(const t of [.04,.22,.41,.59,.78,.96])f.ledge(t-.018,t+.018,base,base+.31,.115,limestone);
    f.ledge(.025,.975,base+.276,base+.315,.14,'#e4b189');
    f.panel(.426,.574,base+.31,top,'#9b8063');
    for(const start of [.058,.577]){
      const l=start+.091,r=l+.157;
      f.ledge(start,l,base+.31,top,.094,'#e3ab80');
      f.ledge(r,start+.363,base+.31,top,.094,'#e3ab80');
      for(let stripe=1;stripe<30;stripe++){
        const y=base+.31+stripe*storey/6;
        f.panel(start,l,y,y+.006,'#f8d6b2','solid',.097);
        f.panel(r,start+.363,y,y+.006,'#f8d6b2','solid',.097);
      }
      for(const t of [start,l,r,start+.363])f.ledge(t-.006,t+.006,base+.3,top+.026,.115,limestone);
      for(let row=0;row<5;row++){
        const y=base+.31+row*storey;
        loggia(f,l,r,y,storey,.115,limestone,start>.5&&row>=2&&row<4);
        for(const center of [start+.048,r+.055]){
          f.panel(center-.031,center+.031,y+.105,y+.221,'#e8e5d5','solid',.101);
          f.panel(center-.026,center+.026,y+.113,y+.213,'#435c64','glass',.106);
          f.panel(center-.003,center+.003,y+.113,y+.213,'#cbd5c9','metal',.109);
        }
        if(start<.5)f.ledge(.426,.574,y,y+.044,.064,limestone);
      }
      f.ledge(l,r,top-.018,top+.03,.114,limestone);
    }
  }
  const {at,angle}=frame(p);
  for(const offset of [-1.5,1.38]){
    art.box(...at(offset,0),.54,.37,.178,top,'#eedbc3',angle);
    art.box(...at(offset,0),.59,.411,.022,top+.178,limestone,angle);
    art.cylinder(...at(offset,0),.108,.111,top+.2,'#646b64',12);
  }
  roofEdge(art,p,top+.026,limestone,.052);
}

// Masjid Banda Road. The low office and the square hall behind it have
// different roof spans. Only the street building carries the entrance sign.
export function cyberabadOffice(art:SiteArt,outline:Ring,base:number,top:number,index:number){
  const cream='#fff4db', sill='#d6ccba', steel='#475d68';
  roofEdge(art,outline,top+.021,cream,.064);
  const roof=frame(outline);
  if(index>=2){
    if(index===3)for(let u=-1.4;u<=1.4;u+=.37)
      art.box(...roof.at(u,0),.025,.28,.018,top+.01,steel,roof.angle);
    return;
  }
  const floor=(top-base)/2;
  for(const f of walls(art,outline)){
    if(f.length<.45)continue;
    const front=!index&&f.nz>.6&&f.nx>.5&&f.length>4;
    const count=front?11:Math.max(2,Math.round(f.length/.567));
    const trim=.033/f.length;
    for(let i=0;i<count;i++){
      const l=i/count,r=(i+1)/count;
      if(front&&i>=4&&i<=6)continue;
      for(let j=0;j<2;j++){
        const y=base+j*floor;
        casement(f,l+.17/count,r-.17/count,y+.091,.22,true);
        f.ledge(l+.11/count,r-.11/count,y+.306,y+.326,.056,sill);
      }
      if(i%2===0)f.ledge(l,l+trim,base,top,.051,cream);
    }
    f.ledge(0,1,base+floor-.036,base+floor+.016,.047,cream);
    f.ledge(0,1,top-.047,top,.083,cream);
    if(!front)continue;
    const mid=base+floor;
    for(const t of [.383,.617])f.ledge(t-.011,t+.011,base,top,.152,cream);
    f.panel(.396,.604,base,mid-.035,'#ad9676','solid',.019);
    f.panel(.445,.555,base,mid-.094,'#233a3d','glass',.028);
    for(const t of [.445,.5,.555])f.panel(t-.002,t+.002,base,mid-.091,steel,'metal',.031);
    for(let j=0;j<3;j++)casement(f,.431+j*.048,.471+j*.048,mid+.065,.183,true);
    f.ledge(.379,.621,mid-.04,mid+.006,.205,cream);
    f.ledge(.391,.609,top-.127,top+.028,.138,'#294881');
    const left=.5-f.textDirection*.062;
    f.panel(left-.035,left+.035,top-.108,top+.012,'#ffffff','solid',.143);
    facadeMark(f,'SBI',left,top-.05,.384,.101,.151,'#174a95',false,'SBI');
    for(const [j,w] of [.112,.077].entries()){
      const t=.5-f.textDirection*.018;
      f.panel(f.textDirection>0?t:t-w,f.textDirection>0?t+w:t,top-.047-j*.024,top-.041-j*.024,'#c7d8e6','metal',.147);
    }
  }
  // Tilt the individual module strips relative to the two roof grids.
  const turn=index?-.094:roof.angle;
  for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++){
    const u=i*.462,v=j*(index?.61:.396);
    if(index&&Math.abs(j)>2)continue;
    const x=roof.x+u*Math.cos(turn)+v*Math.sin(turn),z=roof.z-u*Math.sin(turn)+v*Math.cos(turn);
    if(!onRoof(outline,x,z,.52,.425,turn))continue;
    art.box(x,z,.454,.325,.038,top,'#314e5e',turn,'metal');
    art.box(x,z,.009,.324,.006,top+.038,'#82949b',turn);
  }
}

// Keep each occupied room between its own sill and head. The existing
// wall behind the panes doubles as the pale spandrel between floors.
export function* regentTower(art:SiteArt,outline:Ring,base:number,top:number,levels:number){
  const roof=frame(outline),pale='#fcf2d9',ochre='#c19e77';
  const step=(top-base)/levels;
  roofEdge(art,outline,top+.039,pale,.089);
  for(const f of walls(art,outline)){
    if(f.length<.6)continue;
    const bays=Math.max(2,Math.round(f.length/.424));
    for(let i=0;i<bays;i++){
      const l=i/bays,r=(i+1)/bays;
      const balcony=i===1||bays>=5&&i===bays-2;
      const a=l+(balcony?.09:.249)/bays,b=r-(balcony?.09:.249)/bays;
      for(let j=0;j<levels;j++){
        const y=base+j*step;
        if(j===0&&f.nx>.95&&f.length>1&&a<.72&&b>.28)continue;
        f.panel(a,b,y+(balcony?.09:.073),y+step-.047,balcony?'#3a494b':'#435d65','glass',.013);
        if(balcony)f.panel(a,b,y+.018,y+.09,'#879392','metal',.031);
      }
      if(!balcony)continue;
      for(const t of [l,r-.056/bays])f.ledge(t,t+.056/bays,base,top+.268,.073,pale);
      f.ledge(l,r,top+.18,top+.278,.075,ochre);
    }
    f.ledge(0,1,base+.337,base+.401,.074,ochre);
    if(f.nx>.95&&f.length>1){
      f.ledge(.14,.86,base+.302,base+.34,.17,pale);
      f.panel(.28,.72,base,base+.288,'#213c41','glass',.026);
    }
    yield;
  }
  for(const u of [-.135,.135]){
    const at=roof.at(u*roof.w,0);
    if(!onRoof(outline,...at,.79,.94,roof.angle))continue;
    art.box(...at,.75,.89,.32,top,pale,roof.angle);
    art.box(...at,.68,.82,.017,top+.32,'#9c9186',roof.angle);
    art.box(...at,.49,.41,.063,top+.337,'#64787b',roof.angle);
  }
}
