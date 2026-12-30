import {facadeMark,roofEdge,walls,type Wall} from './hitec-facade';
import type {SiteArt,Ring} from './site-model-kit';
import type {MapPoint} from './transit-data';
import {commissionFront,courtWells,solarRacks,storageShed} from './nampally-offices';
import {parcelGrounds} from './parcel-grounds';
import parcels from './abids-parcels.json';

// The site and shell are separate inset rings fitted against the street
// network and neighbouring footprints. Only the road-facing gate is open.
type Parcel={site:Ring;shell:Ring;core:MapPoint;trees:Ring;approach:MapPoint;
  gate:number;front:number;height:number;style:number};

const finishes=[
  ['#d79d7b','#ffebcf','#7e4f3a'], // recessed balconies
  ['#abc0b9','#fff0ce','#285762'], // blue-green shop court
  ['#e7cf99','#f8ead1','#825e39'], // ochre screens
  ['#c9bcaf','#ebdfcd','#315869'], // glazed office bays
] as const;

function* drawParcel(art:SiteArt,id:string,{site,shell,core,trees,approach,gate,front,height,style}:Parcel){
  const commission=id==='prathibha';
  const [tone,trim,band]=commission?['#f4ebda','#e6c79f','#394752']:
    id==='cto'?['#e5dfd1','#fff7ea','#505e6a']:finishes[style];
  // The north wing steps up towards the metro. Keep all its shop glass
  // above the sloped pavement, with a continuous foundation below it.
  const grade=art.floor(...core);
  const elevations=id==='cto'?shell.map(p=>art.floor(...p)):[grade];
  const y=Math.max(grade,...elevations),foundation=Math.min(grade,...elevations)-.096;
  const top=y+height;
  const entry=parcelGrounds(art,{site,shell,trees,approach,gate},tone,trim,band,style,commission);
  yield;
  if(id==='godown-east'||id==='godown-west'){
    storageShed(art,shell,front,y,height,id==='godown-east');
    return;
  }
  const wells=id==='manoranjan'?courtWells(art,y,top):[];
  art.prism(shell,foundation,top-foundation,tone,'#d4c9b6',wells);
  roofEdge(art,shell,top+.018,trim,.049);
  const levels=wells.length?3:Math.max(3,Math.round(height/.336)),rise=height/levels;
  for(const [i,f] of walls(art,shell).entries()){
    if(f.length<.245)continue;
    const count=Math.max(1,Math.round(f.length/(style===3?.62:.48)));
    const facing=front===i;
    // The two adjoining Abids Road arcades have visibly different
    // tenants and entrances in the April 2026 street panoramas.
    const retail=facing&&(id==='bank-annex'||id==='gunfoundry-south');
    const axis=id==='cto'&&i===16;
    if(axis){
      const [x,,z]=f.point(.5,0);
      const steps=Math.max(2,Math.ceil((y-art.floor(x,z)+.06)/.027));
      for(let j=0;j<steps;j++){
        const low=y+.062-(steps-j)*.027;
        f.ledge(.39,.61,low,low+.027,.23-.159*j/steps,'#cebda9');
      }
      for(let j=0;j<10;j++)f.panel((j+.035)/10,(j+.965)/10,y+.062,y+.28,'#294858','glass');
      f.panel(.46,.54,y+.062,y+.28,'#102c40','glass',.025);
      f.ledge(.29,.71,y+.284,y+.608,.074,'#961546');
      for(const offset of [0,.72])for(let j=0;j<3;j++){
        const a=offset+(j+.08)*.093;
        f.panel(a,a+.079,y+.373,y+.638,'#38525b','glass');
      }
      facadeMark(f,'AXIS BANK',.5,y+.446,1.102,.278,.088,'#ffffff');
    }else if(commission&&facing)commissionFront(art,f,entry,y,rise);
    else if(retail)shopRow(f,y,id==='bank-annex');
    else if(facing){
      // The tax office lobby opens below the level of the bank wing.
      const [x,,z]=f.point(.5,0);
      const threshold=id==='cto'?art.floor(x,z):y;
      porch(f,entry,threshold,rise,band,trim);
      if(y-threshold>.075){
        f.panel(.08,.92,threshold+rise,y+rise*.93,'#33505c','glass');
        for(const t of [.08,.49,.9])f.ledge(t,t+.025,threshold+rise,y+rise,.035,trim);
      }
    }
    for(let floor=retail||axis||commission&&facing?2:facing?1:0;floor<levels;floor++){
      const base=y+floor*rise;
      const gallery=style===0&&floor>0&&f.length>1.3;
      const glass=style===3||style===1&&floor===0;
      const inset=glass?.028:gallery?.12:.205;
      for(let k=0;k<count;k++){
        const a=(k+inset)/count,b=(k+1-inset)/count;
        const sill=base+rise*(glass?.14:.27);
        f.panel(a,b,sill,base+rise*.83,glass?'#265063':'#38525b','glass');
        if((floor*3+k+i)%7===1)f.panel(a,b,sill,base+rise*.83,'#ffcf87','window-light',.015);
        if(f.length>.4)f.panel((k+.479)/count,(k+.521)/count,base+rise*.26,base+rise*.82,trim,'solid',.018);
        if(style===2&&k%3===0)f.ledge(a,b,base+rise*.82,base+rise*.9,.067,band);
      }
      if(gallery){
        f.ledge(.014,.986,base,base+.022,.086,trim);
        f.panel(.016,.984,base+.02,base+.085,band,'solid',.082);
        f.panel(.016,.984,base+.086,base+.103,trim,'solid',.085);
      }else f.ledge(0,1,base+rise-.032,base+rise,.03,trim);
    }
    if(facing||style===3)for(let k=1;k<count;k+=3){
      f.ledge((k-.042)/count,(k+.042)/count,y+rise,top,.048,trim);
    }
  }
  if(commission)solarRacks(art,top);
  // The core is the centre of a fitted clear circle, even on L-shaped roofs.
  art.box(...core,.37,.32,.218,top,tone);
  art.box(...core,.41,.36,.028,top+.218,trim);
  art.cylinder(...core,.112,.139,top+.246,'#586062',10);
}

function shopRow(f:Wall,y:number,methodist:boolean){
  const bays=methodist?9:7;
  for(let i=0;i<bays;i++){
    const t=i/bays;
    f.panel(t+.006,t+1/bays-.006,y+.052,y+.361,'#183748','glass');
    f.ledge(t,t+.014,y+.059,y+.399,.052,'#e0d7bd');
  }
  for(let i=0;i<3;i++)f.ledge(.032,.968,y+.039+i*.022,y+.061+i*.022,.174-i*.043,'#d2c5ac');
  const mark=(a:number,b:number,name:string,back:string,ink:string)=>{
    f.ledge(a,b,y+.36,y+.6,.081,back);
    facadeMark(f,name,(a+b)/2,y+.48,(b-a)*f.length*.91,.186,.092,ink);
  };
  if(methodist){
    mark(.01,.338,'VIVO','#f6f5ee','#245baa');
    mark(.343,.674,'METHODIST COMPLEX','#903e33','#ffedd4');
    mark(.681,.794,'MI','#fffaf0','#e96a2f');
    mark(.8,.99,'TIMEX','#f9f0db','#353535');
  }else{
    mark(.01,.45,'AIRTEL','#fff8ec','#ac1115');
    f.ledge(.455,.56,y+.36,y+.6,.081,'#dec8aa');
    mark(.565,.99,'INDUSIND BANK','#fff7e6','#8f2117');
    f.ledge(.01,.99,y+.604,y+.649,.094,'#9d332e');
  }
}

function porch(f:Wall,entry:MapPoint,y:number,rise:number,band:string,trim:string){
  const [x,,z]=f.point(0,0),[a,,b]=f.point(1,0);
  const half=Math.min(.38,.237/f.length);
  const t=Math.max(half,Math.min(1-half,((entry[0]-x)*(a-x)+(entry[1]-z)*(b-z))/f.length**2));
  const n=Math.ceil(f.length/.4);
  for(let i=0;i<n;i++)f.panel((i+.04)/n,(i+.96)/n,y+.064,y+rise*.85,'#405a60','glass');
  f.ledge(t-half,t+half,y+.034,y+.058,.103,trim);
  f.panel(t-half*.73,t+half*.73,y+.058,y+rise*.819,'#18333c','glass',.03);
  f.panel(t-.01,t+.01,y+.058,y+rise*.819,trim,'solid',.038);
  f.ledge(t-half,t+half,y+rise*.823,y+rise*.958,.123,band);
  f.panel(t-half*.81,t+half*.81,y+rise*.85,y+rise*.882,'#ffdead','lamp',.125);
}

export const abidsParcelBuilders=Object.fromEntries(Object.entries(parcels).map(([id,data])=>
  ['koti-abids:'+id,(art:SiteArt)=>drawParcel(art,id,data as unknown as Parcel)]));
