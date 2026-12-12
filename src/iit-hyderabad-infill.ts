import {pointInPolygon} from './geo.mjs';
import {edgeFacing, poleLight, roofEdge, walls} from './hitec-facade';
import {exterior, frame, type Point3, type Ring, type SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import infill from './iit-hyderabad-infill.json';

const apron='#c1bba7', steel='#737c75';
const palette={
  workshop:{wall:'#9eafa9',roof:'#b4c4be',trim:'#d9d8c7',form:'shed'},
  lab:{wall:'#bdbbb0',roof:'#cbc8b7',trim:'#dedace',form:'terrace'},
  utility:{wall:'#b4b5a4',roof:'#c3c5b3',trim:'#d7d7c5',form:'shed'},
  housing:{wall:'#abaca1',roof:'#c3bfad',trim:'#d0c9b6',form:'balcony'},
  residence:{wall:'#a06658',roof:'#c8c1ad',trim:'#ded7c3',form:'balcony'},
  infill:{wall:'#bebbad',roof:'#c7c1b1',trim:'#e1dcc5',form:'terrace'},
  shop:{wall:'#afa997',roof:'#c1bbab',trim:'#d6c9ab',form:'shop'},
} as const;
type Building=[Ring,keyof typeof palette,number,'south'|'west'|'east'];
type Surface='lawn'|'planter'|'paving'|'gravel';
type Precinct={buildings:Building[];masks:Ring[];
  beds:[Ring,Ring[],Surface][];paths:[Ring,number,Surface][];lights:MapPoint[]};
const groundColor:Record<Surface,string>={lawn:'#839a63',planter:'#768958',paving:'#c2bcaa',gravel:'#b7a47f'};
const windows=['#577274','#6d8584','#819390'];
const anchor:Record<keyof typeof infill,MapPoint>={
  workshop:[-3654,-2126], 'core-labs':[-3664,-2108], 'academic-services':[-3654,-2094],
  'academic-south':[-3625,-2066], 'campus-services':[-3608,-2065], 'temporary-labs':[-3670,-1978],
  'staff-housing':[-3655,-1994], 'hostel-services':[-3597,-2138], 'precast-hostels':[-3602,-2165],
  tihan:[-3593,-2188], 'northern-annexes':[-3621,-2190], 'academic-courts':[-3626,-2103], 'old-hostel-courts':[-3597,-2148],
  'new-hostel-courts':[-3634,-2158], 'dav-grounds':[-3640,-1976]
};

function crown(art:SiteArt,ring:Ring,top:number,type:keyof typeof palette) {
  const f=frame(ring),{roof,form,trim}=palette[type];
  if(form==='shed'){
    const ridge:Point3[]=exterior(ring).map(([x,z])=>{
      const dx=x-f.x,dz=z-f.z;
      const slice=dx*Math.cos(f.angle)+dz*Math.sin(f.angle);
      return [x,top+.035+.065*Math.max(0,1-Math.abs(slice)/(f.d*.65)),z];
    });
    art.surface(ridge,roof,'metal');
    for(let u=-f.w*.39;u<f.w*.41;u+=.28){
      const a=f.at(u,-f.d*.43),b=f.at(u,f.d*.43);
      if(pointInPolygon(...a,ring)&&pointInPolygon(...b,ring))
        art.beam([a[0],top+.104,a[1]],[b[0],top+.104,b[1]],.014,trim);
    }
  } else {
    roofEdge(art,ring,top+.053,trim,.052);
    if(f.w>1.15&&f.d>1.0&&pointInPolygon(f.x,f.z,ring)){
      art.box(f.x,f.z,.54,.43,.10,top,roof,f.angle);
      if(form==='balcony')art.box(f.x,f.z,.36,.27,.046,top+.10,trim,f.angle);
    }
  }
}

function shell(art:SiteArt,[ring,style,levels,approach]:Building){
  const {wall,roof,trim,form}=palette[style],f=frame(ring);
  const floor=art.floor(f.x,f.z)+.074,base=Math.min(...ring.map(p=>art.floor(...p)))-.045;
  const storey=form==='shed'?.47:form==='balcony'?.31:.293;
  const h=storey*levels+.097,top=floor+h;
  art.prism(ring,base,Math.max(.08,floor-base),'#a09d89',apron);
  art.prism(ring,floor,h,wall,roof);
  const edges=walls(art,ring);
  for(const face of edges){
    if(face.length<.22)continue;
    const count=Math.max(1,Math.ceil(face.length/(form==='shed'?.63:.36)));
    for(let row=0;row<levels;row++){
      const y=floor+row*storey;
      if(form==='balcony'){
        face.ledge(.02,.98,y+.024,y+.065,.048,trim);
        face.panel(.048,.952,y+.071,y+.104,steel,'metal',.048);
      }
      if(form==='shed')face.ledge(.02,.98,y+.36,y+.40,.065,trim);
      for(let col=0;col<count;col++){
        const a=(col+.13)/count,b=(col+.86)/count,sill=y+(form==='shed'?.23:.11);
        face.panel(a,b,sill,sill+storey*.40,windows[(col+row)%3],'glass');
        if((row+col*3)%9===0&&form!=='shed')face.panel(a+.012/face.length,b-.012/face.length,
          sill+.013,sill+storey*.36,'#edd2aa','window-light',.023);
        if(form==='balcony'&&row===levels-1&&col%2===0)
          face.ledge((col+.02)/count,(col+.105)/count,floor+.05,top-.03,.064,trim);
      }
    }
  }
  const direction:MapPoint=approach==='west'?[-1,0]:approach==='east'?[1,0]:[0,1];
  const front=edgeFacing(edges,...direction);
  const half=Math.min(.27,.32/front.length);
  front.panel(.5-half,.5+half,floor+.009,floor+.226,'#60706a','glass',.026);
  front.ledge(.5-half,.5+half,floor+.237,floor+.275,form==='shop'?.175:.093,trim);
  if(form==='shop'){
    front.panel(.11,.89,floor+.29,floor+.38,'#8f5d4b','solid',.025);
    const [x,y,z]=front.point(.5,floor+.24,.11);
    art.glow(x,z,y,1.9,2.8);
  }
  crown(art,ring,top,style);
}

function garden(art:SiteArt,ring:Ring,holes:Ring[],style:Surface){
  const isGarden=style==='planter'||style==='lawn';
  art.grade(ring,isGarden?.067:.091,groundColor[style],holes);
  if(style==='planter')art.path(ring,.042,.086,'#bcb49d');
  const f=frame(ring),w=f.w,d=f.d;
  if(style==='paving'&&d>.39){
    for(let u=-w*.38;u<w*.44;u+=.53){
      const a=f.at(u,-d*.42),b=f.at(u,d*.42);
      const inside=(p:MapPoint)=>pointInPolygon(...p,ring)&&!holes.some(h=>pointInPolygon(...p,h));
      if(inside(a)&&inside(b)&&inside(f.at(u,0)))art.path([a,b],.031,.100,'#aaa999');
    }
  }
  if(style!=='planter'||w<.50||d<.31)return;
  for(let u=-w*.41;u<w*.43;u+=.32){
    const p=f.at(u,-d*.10);
    if(!pointInPolygon(...p,ring)||holes.some(h=>pointInPolygon(...p,h)))continue;
    const y=art.floor(...p)+.052;
    const tint=Math.floor(Math.abs(u)*10)%4===2?'#896e57':'#647b4d';
    art.rock(...p,Math.min(.14,d*.23),.12,y,tint,f.angle,'canopy');
  }
}

function *scenery(art:SiteArt,site:Precinct){
  for(const b of site.buildings){shell(art,b);yield;}
  for(const [ring,holes,style] of site.beds){garden(art,ring,holes,style);yield;}
  for(const [line,width,style] of site.paths){
    art.path(line,width+.045,.105,'#a4a18e');
    art.path(line,width,.114,groundColor[style]);
    yield;
  }
  for(const [x,z] of site.lights){
    poleLight(art,x,z,.48);
    if(Math.round(x*100)%3===0){
      const y=art.floor(x,z);
      art.box(x,z+.17,.27,.12,.038,y+.06,'#a49b84');
      art.box(x,z+.17,.22,.085,.06,y,'#bcb29b');
    }
  }
}

const precincts=infill as unknown as Record<keyof typeof infill,Precinct>;
export const iitHyderabadInfill=Object.entries(precincts).map(([id,site])=>{
  const center=anchor[id as keyof typeof anchor];
  const all=site.buildings.flatMap(([ring])=>ring).concat(site.beds.flatMap(([ring])=>ring),site.masks.flat(),site.lights);
  const radius=Math.ceil(Math.max(...all.map(([x,z])=>Math.hypot(x-center[0],z-center[1]))))+2;
  return {
    id:`iith-${id}`,center,radius,near:75,far:124,
    masks:site.masks.length?site.masks:undefined,build:(art:SiteArt)=>scenery(art,site),
  };
});
