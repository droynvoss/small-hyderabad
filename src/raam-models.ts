import {walls, roofEdge, namedMark} from './hitec-facade';
import {bikeGallery,galleryShell,displayBike} from './motorcycle-gallery';
import {outlets,type RaamKey} from './raam-places';
import type {Ring,SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';

function* outlet(art:SiteArt,key:keyof typeof outlets){
  const site=outlets[key],service=key==='tirumalagiri';
  const shell:Ring=[...site.face,...site.rear],edges=walls(art,shell),f=edges[0];
  const angle=Math.atan2(f.nx,f.nz);
  const at=(t:number,d:number):MapPoint=>{
    const [x,,z]=f.point(t,0,d);
    return [x,z];
  };
  const y=Math.max(...shell.map(p=>art.floor(...p)))+.062,top=y+site.height;
  const h=service?.355:.486;
  const red='#c42634',stone='#efeae1',steel='#344356';
  const bottom=Math.min(...shell.map(p=>art.floor(...p)))-.055;
  const rectangle=(a:number,b:number,end:number):Ring=>[at(a,0),at(b,0),at(b,end),at(a,end)];
  art.grade(rectangle(0,1,site.apron),.032,'#d5c6ac');
  const half=(service?.168:.205)/f.length;
  art.grade([at(.5-half,site.apron),at(.5+half,site.apron),
    [site.door[0]+half*f.length*f.nz,site.door[1]-half*f.length*f.nx],
    [site.door[0]-half*f.length*f.nz,site.door[1]+half*f.length*f.nx]],.036,'#c7b79f');
  galleryShell(art,shell,0,bottom,y,y+h,top,stone,'#c4bbb2');
  if(!service)bikeGallery(f,y,y+h,'RAAM HONDA');
  else{
    f.panel(0,1,y,y+h,'#253146','solid',-.303);
    f.ledge(0,1,y+.235,y+h,.052,stone);
    namedMark(f,'RAAM CREST','RAAM HONDA',.5,y+.299,.567,.103,.059,red);
    for(const t of [.047,.948])f.ledge(t-.042,t+.042,y,y+.235,.022,red);
    for(let i=0;i<4;i++)f.ledge(.091,.905,y+.164+i*.018,y+.179+i*.018,.009,'#90a6b1');
    for(const t of [.276,.715]){
      art.box(...at(t,-.13),.106,.24,.016,y,'#ab3b32',angle);
      displayBike(art,...at(t,-.13),y+.016,angle-1.13,'commuter',t<.5?red:steel);
    }
  }
  yield;
  for(const [i,wall] of edges.entries()){
    const low=i?y:y+h,n=Math.max(1,Math.round((top-low)/.336));
    const rise=(top-low)/n,bays=Math.max(2,Math.round(wall.length/.39));
    for(let j=0;j<n;j++){
      const a=low+rise*j;
      for(let k=0;k<bays;k++){
        wall.panel((k+.074)/bays,(k+.926)/bays,a+.19*rise,a+.812*rise,'#27475b','glass');
        if(i===0&&k%3===1)wall.panel((k+.074)/bays,(k+.926)/bays,a+.19*rise,a+.812*rise,'#ffd89b','window-light',.014);
      }
      wall.ledge(0,1,a+rise-.022,a+rise,.035,j===0&&!i?red:stone);
    }
  }
  roofEdge(art,shell,top+.014,stone,.044);
  const p=at(.553,-.744);
  art.box(...p,.285,.31,.142,top,stone,angle);
  art.box(...p,.324,.343,.019,top+.142,steel,angle);
  art.cylinder(...p,.081,.086,top+.161,'#425367',10);
  if(!service){
    for(const t of [.05,.95]){
      const pos=at(t,site.apron-.07);
      art.cylinder(...pos,.059,.059,art.floor(...pos)+.032,'#96543e',7);
      art.tree(...pos,.276,'#73983e',false,'canopy',.065);
    }
    // Parking pads to either side of the pedestrian approach.
    for(const t of [.215,.79]){
      for(const dir of [-1,1]){
        const a=t+dir*.136/f.length;
        art.path([at(a,.036),at(a,site.apron-.024)],.009,.034,'#f6e4c4');
      }
      const pos=at(t,.143);
      displayBike(art,...pos,art.floor(...pos)+.035,angle+(t<.5?-.53:Math.PI+.55),'commuter',t<.5?red:'#1c4773');
    }
  }
}

export const raamBuilders=Object.fromEntries((Object.keys(outlets) as (keyof typeof outlets)[]).map(
  key=>['raam:'+key,(art:SiteArt)=>outlet(art,key)])) as Record<RaamKey,(art:SiteArt)=>Generator>;
