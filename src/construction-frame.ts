import { walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { deckLight, towerCrane } from './tower-crane';

// Cantilevered work platforms tied to the edges of consecutive slabs. The
// braces are double-sided strips in the site's existing solid geometry batch.
export function scaffold(face:Wall,start:number,end:number,base:number,pitch:number,levels:number){
  const {art,point}=face,steel='#697572',planks='#ae8660',safety='#e19a42';
  const bays=Math.max(2,Math.ceil(face.length*(end-start)/.59));
  const at=(i:number)=>start+(end-start)*i/bays;
  const half=.009/face.length;
  for(let i=0;i<=bays;i++){
    const t=at(i);
    art.beam(point(t,base-.035,.151),point(t,base+levels*pitch+.131,.151),.022,steel);
  }
  for(let j=0;j<=levels;j++){
    const y=base+j*pitch;
    face.ledge(start,end,y-.033,y-.007,.157,planks);
    face.panel(start,end,y,y+.031,safety,'solid',.166);
    face.panel(start,end,y+.105,y+.122,steel,'solid',.159);
    if(j===levels)break;
    for(let i=0;i<bays;i++){
      const a=at(i),b=at(i+1);
      if((i+j)%4===0)face.panel(a,b,y+.021,y+pitch-.038,'#418679','solid',.136);
      const lo=(i+j)%2?b:a,hi=lo===a?b:a;
      art.surface([point(lo-half,y,.164),point(lo+half,y,.164),
        point(hi+half,y+pitch-.016,.164),point(hi-half,y+pitch-.016,.164)],'#808985');
    }
  }
}

// Keep the whole floor count and outline, including setbacks. Above the
// cladding line air can pass between actual decks and continuous concrete piers.
export function openFloors(art:SiteArt,ring:Ring,base:number,roof:number,levels:number,index:number){
  const f=frame(ring),pitch=(roof-base)/levels,faces=walls(art,ring);
  const slab=pitch*.21,core=.66;
  for(let i=1;i<=levels;i++){
    art.prism(ring,base+i*pitch-slab,slab,'#c0b8a8',i===levels?'#b6aa97':'#918b7f');
  }
  art.box(f.x,f.z,core,1.03,roof-base+.18,base,'#918b82',f.angle);
  deckLight(art,f.x,f.z,roof+.18,f.angle);
  for(const [k,face] of faces.entries()){
    const n=Math.ceil(face.length/.93);
    for(let i=0;i<n;i++){
      const [x,,z]=face.point((i+.16)/n,0,-.099);
      art.box(x,z,.097,.105,roof-base-.01,base,'#aaa294',f.angle);
      if((i+k)%3===0)art.box(x,z,.022,.022,.195,roof,'#866048',f.angle);
    }
    face.panel(.01,.99,roof+.085,roof+.104,'#ce904d','solid',-.038);
    for(let j=0;j<n;j++){
      const t=(j+.14)/n;
      art.beam(face.point(t,roof,-.038),face.point(t,roof+.119,-.038),.017,'#787668');
    }
  }
  const long=faces.filter(face=>face.length>2.1);
  if(long.length){
    const lifts=Math.min(3,levels);
    scaffold(long[index%long.length],.09,.86,roof-lifts*pitch,pitch,lifts);
  }
}

// Working strips between the survey footprints and compound walks. Point the
// jib at the staging deck, and account for terrain and taller adjoining roofs.
const pads:Record<string,[x:number,z:number,angle:number]>={
  'rajapushpa-west-avenue':[-1327.96,77.33,2.24],
  'my-home-apas-kokapet':[-1455.44,14.05,-2.67],
  'rajapushpa-casa-luxura':[-1676.9,15.3,1],
  'my-home-grava':[-1599.89,71.17,-.145],
  'rajapushpa-pristina-kokapet':[-1482.41,106.45,2.98],
  'sas-crown':[-1341.7,38.1,1.13],
  'lansum-elena':[-1444.5,4.75,1.24],
  'the-trilight-kokapet':[-1379.58,25.13,-2.99],
  'aparna-sarovar-towers':[-1647.17,-650.11,2.49],
};

export function compoundCrane(art:SiteArt,id:string,roof:number){
  const [x,z,angle]=pads[id];
  towerCrane(art,x,z,roof+1.96-art.floor(x,z),angle,'#ce9143',4.85,0,true);
}
