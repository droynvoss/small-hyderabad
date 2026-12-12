import { exterior, frame, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { CampusStructure } from './campus-site-models';
import { edgeFacing, walls, word } from './hitec-facade';
import { doorOn, flutedColumn, yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { museumCentralRoof, museumWingRoof } from './salar-jung-roofs';

export type MappedFeature = { id:string|number; p:Ring; name?:string };
export type SiteSurvey = {
  shapes?:Ring[];
  grounds?:Ring[];
  paths?:Ring[];
  water?:Ring[];
  features?:MappedFeature[];
  walls?:MappedFeature[];
  stairs?:Ring[];
  holes?:Ring[];
  heights?:number[];
  structures?:CampusStructure[];
  front?:MapPoint;
  courts?:Ring[];
};

const trim='#eee2c5';

function finial(art:SiteArt,x:number,z:number,y:number,h:number,tint='#ad9765') {
  art.cylinder(x,z,h*.115,h*.38,y,tint,10);
  art.profile(x,z,y+h*.32,[[h*.10,0],[h*.22,h*.17],[h*.13,h*.31],[0,h*.65]],tint,10);
}

function domeTower(art:SiteArt,x:number,z:number,y:number,width:number,domeHeight:number,body:string,top:string) {
  art.cylinder(x,z,width*.39,.18,y,body,12);
  art.cylinder(x,z,width*.435,.105,y+.16,trim,12);
  art.dome(x,z,width*.47,domeHeight,y+.257,top);
  finial(art,x,z,y+.20+domeHeight,.20);
}

function *museum(art:SiteArt,geo:SiteSurvey) {
  const [central,...wings]=geo.shapes!;
  const white='#e1dfd2', band='#c4c2b5', blue='#54727d';
  const y=art.floor(163.7,373.8);
  museumCentralRoof(art,central,y);
  yield;
  // The main elevation follows the river-facing chord of the curved gallery.
  const left:MapPoint=[157.58,373.69],right:MapPoint=[166.92,369.69];
  const dx=right[0]-left[0],dz=right[1]-left[1],length=Math.hypot(dx,dz);
  const angle=-Math.atan2(dz,dx), nx=dz/length,nz=-dx/length;
  const [x,z]:MapPoint=[162.55,372.60];
  const [east,riverTurn,riverEast,riverWest,...rear]=exterior(geo.grounds![0]);
  const gates:Ring=[[160.28,368.23],[161.71,367.59]];
  yield* buildFrontage(art,[[riverWest,[154.87,370.68],gates[0]],
    [gates[1],[165.22,366.01],[170.65,363.59],riverEast,riverTurn,east]],
  {masonry:'#c5b69e',cap:'#dbd0b9',iron:'#4e5143',base:.163,rail:.089,pitch:.66});
  // The rear compound wall follows the cadastral turns around the adjoining plots.
  yield* buildFrontage(art,[[riverWest,...rear,east]],
    {masonry:'#afa38e',cap:'#cfc3ab',iron:'#4e5143',base:.245,rail:0,pitch:1.06});
  for(const [a,b] of gates){
    const floor=art.floor(a,b);
    art.box(a,b,.205,.211,.354,floor,'#b3a288',angle);
    art.box(a,b,.247,.251,.037,floor+.335,'#ddd4bd',angle);
  }
  const sign=yard(art,162.26,367.54,-angle),signY=art.floor(162.26,367.54);
  const nameplate=edgeFacing(walls(art,sign.rectangle(0,0,1.0,.12)),nx,nz);
  nameplate.panel(0,1,signY+.082,signY+.228,'#a38c72','solid',.026);
  word(nameplate,'SALAR JUNG MUSEUM',.5,signY+.129,.018,'#eae0c8',false,.019);
  for(const [a,b] of [[162.53,367.62],[162.76,367.52],[163.03,367.41]]){
    const floor=art.floor(a,b);
    art.ellipsoid(a,b,floor+.196,.23,.11,.16,'#687f51');
    art.ellipsoid(a,b-.028,floor+.242,.18,.063,.104,'#a95772');
  }
  const ax=x+nx*.27,az=z+nz*.27;
  art.box(ax,az,1.88,.63,2.01,y,white,angle);
  art.arch(ax+nx*.333,az+nz*.333,y+.06,1.43,1.55,angle,'#efe8d6');
  art.arch(ax+nx*.348,az+nz*.348,y+.10,1.09,1.33,angle,'#56717a',false,'glass');
  domeTower(art,ax,az,y+1.97,1.64,.64,'#e8e1d0','#d8dfdb');
  const front=yard(art,x,z,-angle);
  for(const side of [-1,1]){
    const [px,pz]=front.at(side*.58,-.60);
    flutedColumn(art,px,pz,y+.062,1.62,.074,'#ddd7c9','#f1e9d9');
  }
  const facadePanel=edgeFacing(walls(art,front.rectangle(0,-.495,1.86,.13)),nx,nz);
  facadePanel.panel(.16,.84,y+1.67,y+1.792,'#8d9a99','solid',.03);
  word(facadePanel,'SALAR JUNG MUSEUM',.5,y+1.73,.020,'#f1e6d0',false,.033,'lamp');
  for(const face of walls(art,central)){
    if(face.length<.68)continue;
    const riverFacing=face.nx*nx+face.nz*nz>.60;
    face.ledge(0,1,y+1.48,y+1.523,riverFacing?.078:.042,'#e7e4d9');
    face.ledge(0,1,y+.535,y+.559,.035,band);
    const count=Math.max(1,Math.round(face.length/(riverFacing?.41:.55)));
    for(let bay=0;bay<count;bay++){
      const t=(bay+.5)/count,[px,,pz]=face.point(t,y);
      if(Math.hypot(px-ax,pz-az)<.91)continue;
      const width=face.length/count*.62;
      for(const h of [.14,.60,1.04])doorOn(art,face,t,y+h,width,.30,'#ece8dc',blue,'round',(bay+Math.round(h*2))%7===0);
    }
  }
  for(const t of [.067,.931]){
    const tx=left[0]+dx*t,tz=left[1]+dz*t;
    domeTower(art,tx-nx*.14,tz-nz*.14,y+1.58,.76,.35,white,'#e0dfd4');
  }
  for(let step=0;step<4;step++){
    art.box(ax+nx*(.46+step*.10),az+nz*(.46+step*.10),1.72,.31,.068,y+.08-step*.036,'#c4beb1',angle);
  }
  const approach:Ring=[front.at(0,-.92),front.at(0,-1.68),front.at(0,-2.34)];
  art.path(approach,1.48,.097,'#bdb8a6');
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const [px,pz]=front.at(side*(.82+i*.07),-.98-i*.40);
    art.uplight(px,pz,3.2,6);
    front.box(side*(.82+i*.07),-.98-i*.40,.057,.057,.14,art.floor(px,pz)+.101,'#87918a');
  }
  yield;
  const links:Ring[]=[[[155.48,374.99],[157.75,374.88]],[[167.81,371.01],[169.30,368.80]]];
  for(const [a,b] of links){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const link=yard(art,(a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.atan2(dz,dx));
    const base=link.rectangle(0,0,length,.58);
    art.prism(base,y+.62,.51,'#d6d3c6','#c4b79f',[],'architectural');
    art.prism(link.rectangle(0,0,length,.63),y+1.13,.055,'#ddd5c2','#c1b196',[],'architectural');
    for(const face of walls(art,base).filter(face=>face.length>1)){
      const count=Math.round(length/.33);
      for(let cell=0;cell<count;cell++)doorOn(art,face,(cell+.5)/count,y+.765,.19,.21,'#ded8c9',blue,'round');
    }
  }
  for(const wing of wings){
    const w=frame(wing),hy=art.floor(w.x,w.z);
    art.prism(wing,hy-.12,1.71,'#d8d5c9','#c6c3b8',[],'architectural');
    museumWingRoof(art,wing,hy);
    const faces=walls(art,wing),main=edgeFacing(faces,.08,-1);
    for(const face of faces){
      if(face.length<.70)continue;
      face.ledge(.017,.983,hy+1.55,hy+1.60,.061,'#e7e1d3');
      face.ledge(0,1,hy+.76,hy+.816,.049,band);
      const n=Math.max(2,Math.round(face.length/.58));
      for(let bay=0;bay<n;bay++){
        const t=(bay+.5)/n;
        for(const h of [.21,.96]){
          if(face===main&&bay===Math.floor(n/2)&&h<.50)continue;
          const lit=(bay+Math.round(h))%4===1;
          doorOn(art,face,t,hy+h,face.length/n*.67,.366,'#ded7c8',lit?'#b7ad8c':'#6b858a','round',lit);
        }
        face.ledge(t-.46/n,t-.37/n,hy+.16,hy+1.53,.043,'#dad4c7');
      }
    }
    doorOn(art,main,.5,hy+.045,.52,.58,'#e3dccd','#657f83','round',true);
    const [px,,pz]=main.point(.5,hy,.32);
    art.uplight(px,pz,3.1,5.9);
    yield;
  }
  for(const [px,pz] of [[157,371.62],[160.7,369.36],[164.3,367.98],[169,367.1],[151.8,374.1]]){
    art.tree(px,pz,1.16,'#698461',true);
    const y=art.floor(px,pz);
    art.box(px+.35,pz+.31,1.08,.511,.07,y+.042,'#b0ab8f',angle);
    art.box(px+.35,pz+.31,.951,.427,.081,y+.070,'#7f936a',angle);
  }
}

export const heritageBuilders={museum};

