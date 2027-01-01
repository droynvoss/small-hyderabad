import { Color } from 'three';
import type { RoadClearance } from './road-clearance';
import type { Ring } from './site-model-kit';
import type { Building } from './region';
import { neighbourhoodNameAt } from './neighbourhood-facades.ts';
import { illustratedQuarter } from './illustrated-quarter.ts';

const ivory=new Color('#fff0cb'),stone=new Color('#f3c398'),iron=new Color('#315266');
const paint=['#027f80','#bf4439','#285d96','#e49839','#789447'].map(c=>new Color(c));
const leaf=new Color('#4f922f'),tip=new Color('#a4c641'),pot=new Color('#c1563a');

// These upper storeys join the deferred terrace cell. Each balcony is tested
// against the same building index as the street. Keep a second projection's
// depth free across a shared gap, even when both houses face each other.
export function addStreetBays(positions:number[],colors:number[],points:Ring,building:Building,
    top:number,height:number,floors:number,seed:number,front:number[]|undefined,clearance?:RoadClearance){
  if(!clearance||height<.52||floors<2||floors>14||building.facadeColor||building.facadeMaterial||
    !/^(building|yes|residential|detached|apartments|house|bungalow|commercial|shop|retail)$/.test(building.k??'yes'))return;
  const [px,pz]=points[0];
  const quarter=illustratedQuarter(px,pz),area=quarter??neighbourhoodNameAt(px,pz);
  const historic=area==='old'||area==='begum';
  const western=area==='madhapur'||area==='hitec';
  if(!area)return;
  // Keep the expansion to the selected districts. Outlying residential
  // streets need an identified frontage before they get projecting bays.
  if(!quarter&&!historic){
    if(!front)return;
    if(western){
      if(building.k==='commercial'||floors>7)return;
    }else if(area!=='kphb'&&area!=='habsiguda'&&area!=='banjara'&&area!=='miyapur')return;
  }
  const pitch=(height+.26)/floors;
  if(pitch<.244||pitch>.56)return;
  const bazaar=area==='abids'||area==='secunderabad'||area==='ranigunj';
  const villa=area==='jubilee'||area==='somajiguda'||area==='banjara';
  const garden=area==='habsiguda'||area==='kphb'||area==='sainikpuri'||area==='tarnaka'||area==='sanjeevaiah'||area==='kavadiguda';
  const cornice=villa||bazaar||historic||western||area==='saifabad'?ivory:stone;
  const canvas=area==='ranigunj'?paint[seed%2?1:2]:paint[seed%paint.length];
  const source=front?points.indexOf(front as Ring[number]):-1;
  let winding=0;
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    winding+=a[0]*b[1]-b[0]*a[1];
  }
  // Prefer the actual entrance. A second long side gets a lighter treatment.
  // On plots without a clear street address only fit shallow sun shades.
  let remaining=2;
  for(let k=0;k<points.length&&remaining;k++){
    const i=(Math.max(0,source)+k)%points.length;
    const [x,z]=points[i],[u,v]=points[(i+1)%points.length];
    const len=Math.hypot(u-x,v-z);
    if(len<.81||len>7.8)continue;
    const dx=(u-x)/len,dz=(v-z)/len,nx=winding<0?-dz:dz,nz=winding<0?dx:-dx;
    const balcony=i===source&&(!bazaar||seed%4===0)&&len<4.8;
    const depth=balcony?(villa?.131:.108):bazaar?.073:.059;
    const width=balcony?Math.min(len*.76,1.75):len*.89;
    const l=(len-width)*(balcony?.24+.26*(seed%3):.5),r=l+width;
    const probe=depth+.048,steps=Math.ceil(width/.107);
    let free=true;
    for(let j=0;j<=steps;j++){
      const a=l+width*j/steps;
      if(clearance.nearbyDistance(x+a*dx+nx*probe,z+a*dz+nz*probe,-Infinity,probe)<probe-.004){
        free=false;break;
      }
    }
    if(!free)continue;
    remaining--;
    const vertex=(a:number,d:number,y:number,c:Color,f=1)=>{
      positions.push(x+a*dx+nx*d,y,z+a*dz+nz*d);
      colors.push(c.r*f,c.g*f,c.b*f);
    };
    // Fold strips into projecting hoods, ledges, sills and railings.
    const strip=(a:number,b:number,d:number,e:number,h:number,y:number,c:Color)=>{
      const t=h===y?1.1:.82;
      vertex(a,d,h,c,t);vertex(a,e,y,c,1);vertex(b,e,y,c,1);
      vertex(a,d,h,c,t);vertex(b,e,y,c,1);vertex(b,d,h,c,t);
    };
    const slab=(a:number,b:number,h:number,d:number,c:Color)=>{
      strip(a,b,-.002,d,h,h,c);
      strip(a,b,d,d,h-.025,h,c);
      for(const edge of [a,b]){
        vertex(edge,0,h,c,1);vertex(edge,d,h,c,1);vertex(edge,d,h-.025,c,.7);
        vertex(edge,0,h,c,1);vertex(edge,d,h-.025,c,.7);vertex(edge,0,h-.025,c,.7);
      }
    };
    const levels=balcony?Math.min(floors-1,4):Math.min(floors-1,bazaar?4:2);
    slab(l,r,top-.026,depth*.81,cornice);
    if(historic&&width>1.04){
      // Short pairs of corbels below a stepped lime cornice.
      strip(l+.024,r-.024,depth*.62,depth*.62,top-.078,top-.052,stone);
      const count=Math.min(7,Math.ceil(width/.47));
      for(let j=0;j<count;j++){
        const a=l+width*(j+.5)/count;
        strip(a-.03,a+.03,.008,depth*.57,top-.135,top-.078,ivory);
      }
    }
    // Deep reveals to the western galleries, paired white pilasters on
    // the civic blocks. These use only the already cleared projection.
    if((area==='somajiguda'||area==='saifabad')&&width>.95){
      const bottom=top-pitch*levels,cap=top-.026;
      for(const end of [l,r-.045]){
        strip(end,end+.045,depth*.79,depth*.79,bottom,cap,ivory);
        for(const edge of [end,end+.045])strip(edge,edge,0,depth*.79,bottom,cap,stone);
      }
      if(area==='saifabad')strip(l,r,depth*.81,depth*.81,cap-.056,cap-.025,iron);
    }
    for(let j=1;j<=levels;j++){
      const y=top-pitch*j+.014;
      if(!balcony){
        // Separated runs of little rain hoods between the ribbon windows.
        const bays=Math.min(4,Math.max(1,Math.round(width/(bazaar?1.65:.94))));
        for(let n=0;n<bays;n++){
          const a=l+width*n/bays,b=l+width*(n+1)/bays-.035;
          if(area==='ranigunj'&&j===levels){
            // Folded metal shop shades with a pale rolled edge.
            strip(a,b,0,depth,y-.014,y-.066,canvas);
            strip(a,b,depth,depth,y-.08,y-.066,ivory);
            continue;
          }
          const tint=bazaar&&j===levels&&(seed+i)%3!==0?canvas:cornice;
          strip(a,b,0,depth,y-.023,y-.044,tint);
          strip(a,b,depth,depth,y-.067,y-.044,tint);
        }
        continue;
      }
      slab(l,r,y,depth,cornice);
      const rail=y+.103;
      strip(l,r,depth,depth,y,y+.039,villa?iron:cornice);
      if(historic){
        strip(l,r,depth,depth,y+.039,rail-.016,seed%2?paint[0]:stone);
        for(const end of [l,r-.036])strip(end,end+.036,depth,depth,rail,y+pitch-.043,ivory);
        strip(l,r,depth,depth,rail-.016,rail,ivory);
        continue;
      }
      strip(l,r,depth,depth,rail-.016,rail,iron);
      const bars=Math.ceil(width/.185);
      if(area==='kavadiguda')strip(l,r,depth,depth,rail-.045,rail-.036,iron);
      for(let n=0;n<=bars;n++){
        const a=l+(width-.014)*n/bars;
        strip(a,a+.014,depth,depth,y+.039,rail-.016,iron);
      }
      if((garden||villa)&&(seed+j)%3!==0){
        const a=(seed+j)%2?l+.034:r-.261;
        strip(a,a+.227,depth+.018,depth+.018,y+.032,y+.088,pot);
        strip(a,a+.227,depth-.037,depth+.018,y+.088,y+.088,leaf);
        for(let n=0;n<3;n++){
          const t=a+.076*n;
          vertex(t,depth+.018,y+.087,leaf);
          vertex(t+.04,depth+.009,rail+.031+.02*(n%2),tip);
          vertex(t+.077,depth+.018,y+.087,leaf);
        }
      }else if(j===1&&seed%4===0){
        for(let n=0;n<3;n++){
          const a=l+.033+n*.134;
          strip(a,a+.119,depth+.007,depth+.013,rail,rail-.067-(n%2)*.022,n===1?ivory:paint[(seed+n)%5]);
        }
      }
    }
  }
}
