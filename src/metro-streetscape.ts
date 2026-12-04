import { edgeFacing, equipment, walls, word } from './hitec-facade';
import { pointInPolygon } from './geo.mjs';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import type { Frontage } from './metro-station-data';
import type { MapPoint } from './transit-data';

const styles:Record<Frontage[1],[body:string,trim:string,glaze:string,shade:string]>={
  glass:['#839799','#a7b2ae','#426b77','#a3aba3'],
  office:['#a49c92','#c3bbae','#637b7f','#a7aaa0'],
  retail:['#bab1a4','#d6c7b3','#657977','#9b6557'],
  cinema:['#b6a18b','#dfc6a2','#526b70','#6f7f83'],
  civic:['#b5ad9f','#dad2bd','#7a8d8b','#bfc0ad'],
  apartment:['#b1aca0','#d7c9b7','#687d76','#9aaca1'],
  row:['#bcb7a8','#d5cbbb','#748580','#758f86'],
  market:['#a6a69a','#ccc5b7','#6c827e','#889e9a'],
};
const awnings=['#8f6862','#78908a','#b09062','#879499','#b49e81'];

export function addMetroFrontage(art:SiteArt,outline:Ring,station:MapPoint,style:Frontage[1],
  base:number,top:number,name:string) {
  const f=frame(outline);
  const faces=walls(art,outline);
  if(!faces.length)return;
  const galleria=name==='Next Galleria Mall'||name==='PVR Icon';
  const [body,trim,glaze,accent]=galleria?['#a4a9a4','#d4d0c6','#638389','#676e6e']:styles[style];
  const front=edgeFacing(faces,station[0]-f.x,station[1]-f.z);
  const height=top-base;
  const busy=style==='retail'||style==='cinema'||style==='market';
  const glassy=style==='glass'||style==='office';
  for(const face of faces){
    if(face.length<.48)continue;
    face.ledge(0,1,top-.062,top+.046,.042,trim);
    if(height>1.2)face.ledge(0,1,base+.49,base+.53,.037,body);
  }
  const bays=Math.min(name?18:9,Math.max(1,Math.ceil(front.length/(busy?.60:.51))));
  const low=base+.074,high=base+Math.min(height*.77,busy?.47:.35);
  if(high>low+.05){
    front.panel(.015,.985,low-.025,high+.022,body,'solid',.026);
    for(let i=0;i<bays;i++){
      const a=(i+.12)/bays,b=(i+.89)/bays;
      const active=(busy||glassy)&&i%4!==2;
      front.panel(a,b,low,high,active?glaze:'#898d81','glass',.035);
      front.ledge(a,b,high+.031,high+.070,busy?.16:.092,busy?awnings[i%awnings.length]:accent);
      if(busy&&i%3!==0)front.panel(a,b,high+.082,high+.167,awnings[(i+2)%awnings.length],'lamp',.04);
      front.panel(a,(i+.19)/bays,low,high,trim,'solid',.046);
    }
  }
  if(name&&height>1.15){
    if(glassy){
      const levels=Math.min(24,Math.max(3,Math.round(height/.40)));
      const step=(height-.49)/levels;
      const wings=faces.filter(face=>face===front||face.length>2.1);
      for(const [k,face] of wings.entries())for(let n=0;n<levels;n++){
        const y=base+.48+n*step,count=Math.min(16,Math.max(2,Math.round(face.length/.52)));
        for(let j=0;j<count;j++){
          const lit=(j*5+n*11+k)%19===4;
          face.panel((j+.018)/count,(j+.971)/count,y+.02,y+step-.044,lit?'#a9a798':glaze,lit?'lamp':'glass',.05);
        }
        face.ledge(.015,.985,y+step-.036,y+step,.068,n%5===4?accent:trim);
      }
    }else if(galleria){
      for(const face of faces.filter(face=>face.length>.62)){
        face.panel(.01,.99,base+.60,top-.065,body,'solid',.038);
        const atrium=face===front||face.length>2.4;
        for(let floor=0;floor<4;floor++){
          const y=base+.60+(height-.72)*floor/4,h=(height-.72)/4;
          face.panel(.035,.965,y+.065,y+h-.11,atrium?glaze:accent,atrium?'glass':'metal',.047);
          face.ledge(.01,.99,y+.02,y+.10,.085,floor%2===0?trim:body);
          if(atrium)for(let n=1;n<Math.ceil(face.length/.57);n++){
            const at=n/Math.ceil(face.length/.57);
            face.panel(at,at+.009,y+.10,y+h-.11,trim,'solid',.052);
          }
        }
      }
      const at=base+height*.61;
      const caption=name==='PVR Icon'?'PVR ICON':'NEXT GALLERIA';
      front.panel(.11,.88,at-.12,at+.13,'#657175','solid',.10);
      word(front,caption,.5,at,Math.min(.040,front.length*.68/(caption.length*4)),'#ede7d6',false,.108);
    }else if(busy){
      const fascia=base+Math.min(.94,height*.65);
      front.ledge(.03,.97,fascia,fascia+.18,.082,accent);
      front.ledge(.04,.96,fascia-.05,fascia-.015,.20,trim);
      if(style==='cinema'){
        front.ledge(.17,.83,fascia+.17,Math.min(top-.06,fascia+.64),.126,trim);
        for(let i=0;i<5;i++)front.panel(.18+i*.13,.25+i*.13,fascia+.20,Math.min(top-.07,fascia+.56),
          awnings[(i+1)%awnings.length],'solid',.131);
      }
    }
  }
  if(name==='South India Shopping Mall'){
    for(const face of faces.filter(face=>face.length>2)){
      face.panel(.02,.98,base+.83,top-.14,'#b9b7aa','solid',.033);
      face.panel(.025,.975,top-.65,top-.20,'#747a76','metal',.056);
      for(let i=0;i<7;i++){
        const y=top-.62+i*.063;
        face.ledge(.025,.975,y,y+.020,.065,'#bbb9ad');
      }
    }
    const y=base+Math.min(height*.67,1.76);
    front.panel(.14,.86,y-.12,y+.14,'#606562','metal',.050);
    word(front,'SOUTH INDIA SHOPPING MALL',.5,y,.023,'#eee3c8',false,.057,'lamp');
  }
  if(f.w>1.29&&f.d>.83&&pointInPolygon(f.x,f.z,outline)){
    if(glassy||busy||f.w>3)equipment(art,f,0,0,Math.min(f.w*.5,1.1),Math.min(f.d*.4,.62),top+.018,.124);
    else if(style==='apartment'||style==='row'){
      const [x,z]=f.at(0,0);
      art.cylinder(x,z,.095,.15,top+.024,'#687777',8);
    }
  }
}
