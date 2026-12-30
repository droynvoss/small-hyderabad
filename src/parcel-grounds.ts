import type {SiteArt,Ring} from './site-model-kit';
import type {MapPoint} from './transit-data';

export type Lot={site:Ring;shell:Ring;trees:Ring;approach:MapPoint;gate:number};

// Use a single gate interval for the paving and both wall runs. The entrance
// point is also the target for the path from the building's own front door.
export function parcelGrounds(art:SiteArt,{site,shell,trees,approach,gate}:Lot,
  tone:string,trim:string,band:string,style:number,commission:boolean){
  art.grade(site,.032,commission?'#91a867':'#dbcaaf',[shell]);
  const edge=site[gate],end=site[(gate+1)%site.length];
  const entry:MapPoint=[(edge[0]+end[0])/2,(edge[1]+end[1])/2];
  const gap=Math.min(.72,Math.hypot(edge[0]-end[0],edge[1]-end[1])*.8);
  for(const [i,a] of site.entries()){
    const b=site[(i+1)%site.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const angle=Math.atan2(-dz,dx);
    function run(lo:number,hi:number){
      const n=Math.ceil((hi-lo)*length/1.04);
      for(let j=0;j<n;j++){
        const t=lo+(hi-lo)*j/n,u=t+(hi-lo)/n/2,w=(hi-lo)*length/n;
        const x=a[0]+dx*u,z=a[1]+dz*u,bottom=art.floor(x,z);
        if(commission){
          art.box(x,z,w,.05,.062,bottom,band,angle);
          for(let k=0;k<10;k++){
            const v=lo+(j+(k+.5)/10)*(hi-lo)/n;
            art.box(a[0]+dx*v,a[1]+dz*v,.015,.021,.103,bottom+.062,band,angle);
          }
        }else art.box(x,z,w,.04,.118,bottom,trim,angle);
        art.box(x,z,w,.045,.019,bottom+.118,band,angle);
        art.box(a[0]+t*dx,a[1]+t*dz,.06,.06,.167,art.floor(a[0]+t*dx,a[1]+t*dz),tone,angle);
      }
    }
    if(i!==gate){run(0,1);continue;}
    run(0,.5-gap/length/2);
    run(.5+gap/length/2,1);
    for(const side of [-1,1]){
      const t=.5+side*gap/length/2,x=a[0]+dx*t,z=a[1]+dz*t;
      art.box(x,z,.077,.077,.232,art.floor(x,z),band,angle);
      art.box(x,z,.063,.063,.027,art.floor(x,z)+.232,'#ffda96',angle,'lamp');
    }
  }
  art.path([entry,approach],gap,.041,'#d5bd9e');
  for(const [i,p] of trees.entries()){
    art.cylinder(...p,.092,.069,art.floor(...p),'#8b7258',8);
    art.tree(...p,(commission?.91:.44)+.115*((style+i)%3),['#51763c','#729543','#3e7656'][i%3],false,'canopy');
  }
  return entry;
}
