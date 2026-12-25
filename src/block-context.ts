import type { Building } from './region';

// One map unit is ten metres. Compare only similarly sized plots in the
// same 125 m block, so a single tower cannot lift a street of houses.
export function* fillBlockHeights(buildings:Building[],protectedSite:(id:string)=>boolean) {
  const samples=new Map<number,number[]>();
  const missing:number[]=[];
  for(let i=0;i<buildings.length;i++){
    if(i&&i%384===0)yield;
    const b=buildings[i];
    if(b.holes?.length||b.p.length<4||b.p.length>18||b.id&&protectedSite(b.id)||
      b.k&&b.k!=='yes'&&b.k!=='building'&&b.k!=='residential'&&b.k!=='house'&&b.k!=='apartments')continue;
    let x=0,z=0,area=0;
    const p=b.p,n=p.length;
    for(let j=0,k=n-1;j<n;k=j++){
      const a=p[j],c=p[k];
      x+=a[0];z+=a[1];area+=a[0]*c[1]-a[1]*c[0];
    }
    area=Math.abs(area)*.5;
    if(area<.55||area>7.5)continue;
    const band=area<1.35?0:area<3?1:2;
    const key=(Math.floor(x/(n*12.5))+Math.floor(z/(n*12.5))*4096)*3+band;
    const height=b.h||b.estimatedHeight||(b.levels&&b.levels*.32);
    if(!height){
      if(!b.roofMaterial&&(!b.roofShape||b.roofShape==='flat'))missing.push(i,key,band);
    }else if(height>=.23&&height<2.25){
      let counts=samples.get(key);
      if(!counts)samples.set(key,counts=[0,0,0,0,0]);
      counts[0]++;
      counts[Math.min(4,Math.round(height/.32))]++;
    }
  }
  for(let i=0;i<missing.length;i+=3){
    if(i&&i%1152===0)yield;
    const counts=samples.get(missing[i+1]);
    if(!counts||counts[0]<5)continue;
    // Use the lower median and a conservative cap. Never feed inferred
    // values back as evidence for another plot or modify the survey record.
    let floor=1,total=counts[1];
    while(total*2<counts[0]&&floor<2+missing[i+2])total+=counts[++floor];
    if(floor>1){
      const index=missing[i];
      buildings[index]={...buildings[index],estimatedHeight:floor*.32};
    }
  }
}

// Complementary sets, including on an exact edge. Use the same centroid
// convention as the renderer and keep both sets in source order.
export function* focusBlock(buildings:Building[],x:number,z:number,radius:number) {
  const first:Building[]=[],rest:Building[]=[];
  for(let i=0;i<buildings.length;i++){
    if(i&&i%512===0)yield;
    const b=buildings[i],p=b.p;
    const last=p.length-1;
    const n=last>0&&p[0][0]===p[last][0]&&p[0][1]===p[last][1]?last:p.length;
    let dx=0,dz=0;
    for(let j=0;j<n;j++){dx+=p[j][0];dz+=p[j][1];}
    (Math.abs(dx-x*n)<=radius*n&&Math.abs(dz-z*n)<=radius*n?first:rest).push(b);
  }
  return {first,rest};
}

// Base district mass on projected storey size. The gap between thresholds
// avoids swapping meshes repeatedly during small pinch reversals.
export function districtOverview(span:number,screenHeight:number,mobile:boolean,previous:boolean) {
  const threshold=(mobile?540:250)*Math.min(1.08,Math.max(.82,screenHeight/(mobile?780:720)));
  return span>=threshold*(previous ? .94 : 1.04);
}
