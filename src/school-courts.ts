import { gable, yard, type Yard } from './heritage-district-kit';
import { walls, type Wall } from './hitec-facade';
import { schoolSign } from './school-signs';
import type { SiteArt, Ring } from './site-model-kit';

// Colours are miniature approximations. Use the measured approach instead
// of the centroid of a school parcel (frequently in the playing field).
type Porch='arcade'|'verandah'|'ribs'|'tiles'|'glazed'|'round'|'balcony';
export type School={
  porch:Porch;
  paint:string[];
  gate?:'arch'|'green'|'blue';
  palms?:boolean;
};
function school(porch:Porch,stone:string,trim:string,iron:string,gate?:School['gate'],palms=false):School{
  return {porch,paint:[stone,trim,iron],gate,palms};
}
export const schoolCourts:Record<string,School|undefined>={
  'kv-uppal-1':school('verandah','#e2d5b7','#ac5842','#455d74'),
  'kv-uppal-2':school('balcony','#d3dfbe','#7b9a7e','#425b59'),
  'kv-golconda-1':school('ribs','#e7cfab','#a64a40','#384f64'),
  'kv-golconda-2':school('ribs','#eee6d6','#a5493e','#7a3d36'),
  'kv-gachibowli':school('arcade','#ebd2b5','#cd9069','#415971'),
  'kv-tirumalagiri':school('verandah','#eadfc7','#903d44','#713c42'),
  'kv-npa':school('verandah','#e4d0b0','#a85c49','#44616e'),
  'dps-nadergul':school('glazed','#eeece2','#8b9a8c','#2f604c',undefined,true),
  'dps-aerocity':school('glazed','#eaeae4','#8eaaa7','#356454'),
  'dps-bowrampet':school('balcony','#e4dcc2','#789e7d','#275545'),
  'dps-miyapur':school('glazed','#e9dfc7','#698e78','#2f5c4e'),
  'dps-bowenpally':school('round','#ecd79e','#fbf6e6','#41604a'),
  'bharatiya-vidya-bhavans-public-school':school('verandah','#e1c5aa','#ba8274','#76483e'),
  'bhel-higher-secondary-school':school('verandah','#e5d2ae','#946857','#486984'),
  'keyes-high-school':school('arcade','#ece8db','#c4ab87','#346754','green'),
  'keshava-reddy-high-school':school('glazed','#e9e9e2','#748593','#344558'),
  'centenary-high-school':school('balcony','#ebe9df','#889eac','#44648a'),
  'jyothi-vidyalaya-high-school':school('verandah','#e4ddca','#7189a1','#345481'),
  'keystone-international-school':school('glazed','#d4c2a5','#836e5d','#383f41'),
  'nasr-boys-school':school('tiles','#e9e2cf','#ae5b46','#725544'),
  'meridian-school':school('glazed','#e9e9e5','#969c9c','#3d5464',undefined,true),
  'bhavan-s-atmakuri-rama-rao-school':school('round','#eee7d6','#bd9170','#4c6882'),
  'geethanjali-kindergarden-school':school('round','#ecd9a9','#cb7758','#547283'),
  'rao-s-high-school':school('ribs','#dfcfb1','#966952','#755249'),
  'zphs-kukatpally':school('verandah','#e2d8bc','#a26a4b','#425f76'),
  'sanghamitra-school':school('round','#edece2','#b6b29b','#4a665d',undefined,true),
  'sri-vani-vidya-niketan-high-school':school('verandah','#ece9de','#768698','#3e5981','blue'),
  'st-paul-s-high-school':school('arcade','#e4dece','#b09b87','#3e5884'),
  'takshasila-public-school':school('balcony','#eeeade','#577699','#375978'),
  'delhi-world-school':school('balcony','#e8d6bd','#aa8269','#525c75'),
  'pratibha-high-school':school('balcony','#c4ddc4','#9c89ac','#5d536f'),
  'vikas-the-concept-school-old-campus':school('round','#ede9db','#d3814a','#8a4d32'),
  'gitanjali-vedika':school('ribs','#eee9dc','#a9634f','#734c41'),
  'mount-litera-zee-school':school('glazed','#e5dec0','#63819d','#43617c'),
  'don-bosco-school':school('verandah','#eeeadd','#948c7f','#485868'),
  'bharatiya-vidya-bhavan-vidyashram':school('ribs','#e3d2ac','#cb7332','#755139'),
  'hindu-public-school':school('arcade','#e7d7b9','#b58862','#716451','arch'),
  'idpl-high-school':school('verandah','#d7c7a3','#a67155','#615952'),
  'drs-international-school':school('balcony','#eeeee5','#99a5a4','#3c5361',undefined,true),
  'johnson-grammar-school':school('glazed','#e6e0ce','#91938a','#4f6267','arch'),
  'government-school':school('verandah','#e4decb','#8e9eaa','#556e80'),
  'sloka-school':school('glazed','#e6e2d9','#d8a23e','#515861'),
  'kb-school':school('balcony','#e3e4ce','#629573','#365c4f'),
};

// Return wings and guard rooms constrain these entries. Keep the
// surveyed gate and the outer approach, turn inside the boundary.
export function schoolDrive(id:string,drive:Ring):Ring{
  switch(id){
    // The right pier stands opposite the corner of the academic block.
    // Enter one bay farther along the wall with room for the balcony.
    case 'pratibha-high-school':return [[922.61,-276.684],[922.50,-276.38],...drive.slice(1)];
    case 'kv-golconda-2':return [[-399.04,36.66],[-400.23,36.38],[-401.12,42.7],...drive.slice(1)];
    case 'dps-bowrampet':return [[-743.19,-1691.136],[-743.175,-1690.806],[-741.49,-1690.84],...drive.slice(1)];
    case 'zphs-kukatpally':return [[-545.795,-883.505],...drive.slice(1)];
    default:return drive;
  }
}

const ivory='#efe8d4';
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));

// Project the inner end of the drive onto an outward-facing wall. Where
// the drive ends on a corner, slide just far enough to support both piers.
export function schoolDoor(sides:Wall[],drive:Ring,maxWidth=.98){
  const [[x,z],[a,b]]=drive;
  const run=Math.hypot(a-x,b-z);
  if(run<.01)return;
  let best: {side:Wall;t:number;width:number;depth:number;distance:number;approach:Ring}|undefined;
  for(const side of sides){
    const facing=((a-x)*side.nx+(b-z)*side.nz)/run;
    if(side.length<.5||facing<.5)continue;
    const [u,,v]=side.point(0,0),[p,,q]=side.point(1,0);
    const width=Math.min(maxWidth,side.length*.88,.46+run*.14);
    const margin=(width*.5+.02)/side.length;
    const t=clamp(((x-u)*(p-u)+(z-v)*(q-v))/side.length**2,margin,1-margin);
    const [cx,,cz]=side.point(t,0);
    const distance=Math.hypot(x-cx,z-cz)+.36*(1-facing);
    const depth=Math.min(.36,((a-cx)*side.nx+(b-cz)*side.nz)*.52);
    if(depth>=.143&&(!best||distance<best.distance))best={side,t,width,depth,distance,approach:drive};
  }
  return best;
}
type Door=NonNullable<ReturnType<typeof schoolDoor>>;

export function schoolPorch(art:SiteArt,door:Door,school:School,base:number,roof:number,caption:string){
  const {side,t,width:w,depth:d}=door;
  const [x,,z]=side.point(t,0),q=yard(art,x,z,-Math.atan2(side.nx,side.nz));
  const [stone,trim,iron]=school.paint;
  const top=base+.305,low=q.grade(0,d)+.08;
  const sill=Math.max(base+.028,low+.016);
  const {porch}=school;
  const [u,v]=door.approach[1];
  // A short strip of paving joins the original centreline without drawing
  // a new drive across the verge, including very oblique gate openings.
  const distance=Math.hypot(u-x,v-z);
  const reach=Math.min(.8,distance*.67)/distance;
  const [px,pz]=door.approach[0];
  art.path([q.at(0,d*.65),[px+(u-px)*reach,pz+(v-pz)*reach]],Math.min(.31,w*.61),.085,'#cdbfa7');
  const a=w*.5/side.length;
  side.ledge(t-a,t+a,base,top,.064,stone);
  q.box(0,.068,w*.61,.03,top-sill-.026,sill,iron);
  q.box(0,.088,w*.56,.02,top-sill-.046,sill+.006,'#416777','glass');
  q.box(0,.1,.014,.021,top-sill-.035,sill,ivory);
  q.box(0,.101,w*.59,.019,.012,top-.085,ivory);
  for(const s of [-1,1]){
    q.box(s*.024,.114,.007,.008,.064,sill+.068,ivory);
    const u=s*w*.423;
    if(porch==='round')art.cylinder(...q.at(u,d*.79),.036,top-sill,sill,trim,10);
    else q.box(u,d*.79,.051,.059,top-sill,sill,trim);
  }
  const landing=Math.max(.085,sill-q.grade(0,d)+.028);
  q.box(0,d*.53,w,d+.036,landing,sill-landing,'#b5ad9a');
  if(sill-low>.034)q.box(0,d+.058,w*.8,.075,landing*.58,sill-landing,'#d2c6ae');
  q.box(0,d*.5,w+.022,d+.024,.038,top,porch==='tiles'?ivory:trim);
  q.box(0,d-.011,w*.78,.018,.01,top-.011,'#ffd19b','lamp');
  if(porch==='tiles')gable(art,q,0,d*.5,w+.022,d+.024,top+.038,.089,'#b75d47','#994938',d*.25);
  if(porch==='ribs'){
    for(let i=-4;i<=4;i++)q.box(w*i*.11,d*.5,.018,d,.013,top+.038,ivory);
  }
  if(porch==='arcade'){
    for(const s of [-1,1]){
      const [xx,zz]=q.at(s*w*.158,.104);
      art.arch(xx,zz,sill,w*.298,top-sill-.01,q.angle,ivory,false);
      art.arch(...q.at(s*w*.158,.112),sill,w*.245,top-sill-.034,q.angle,'#385e6a',false,'glass');
    }
  }
  if(porch==='balcony'){
    for(let i=-4;i<=4;i++)q.box(w*i*.12,d,.012,.012,.088,top+.038,iron);
    q.box(0,d,w,.016,.014,top+.126,iron);
  }
  if(porch==='glazed'&&roof>top+.36){
    side.panel(t-a*.76,t+a*.76,top+.045,roof-.035,'#486b78','glass',.079);
    for(const n of [-.78,0,.78])side.ledge(t+a*n-.01/side.length,t+a*n+.01/side.length,top+.042,roof,.09,ivory);
  }
  // Limit signage to available logos, at the entrance rather than
  // stretching generic titles across the whole academic wing.
  const faceWidth=Math.min(w,.97);
  if(roof-top>.31){
    const plate=walls(art,q.rectangle(0,.043,faceWidth,.086))[2];
    if(schoolSign(plate,caption,top+.217,.014,faceWidth,.15)){
      q.box(0,.043,faceWidth*.59,.086,.078,top+.178,iron);
    }
  }
}

export function schoolGate(art:SiteArt,q:Yard,w:number,y:number,school:School){
  const iron=school.gate==='blue'?'#414952':school.paint[2];
  const foot=Math.max(q.grade(-w*.5,0),q.grade(w*.5,0))+.083;
  for(const s of [-1,1]){
    // Fold the two leaves against each jamb to keep the drive clear.
    const u=s*(w*.5-.096);
    q.box(u,0,.028,.044,.211,foot,iron);
    q.box(u+s*.022,0,.048,.03,.056,foot+.083,iron);
    for(const h of [.04,.186])q.box(u,0,.039,.136,.022,foot+h,iron);
    for(const v of [-.056,0,.056])q.box(u,v,.015,.016,.225,foot,iron);
    q.box(s*w*.5,0,.119,.151,.02,y-.074,ivory);
    q.box(s*w*.5,0,.071,.088,.027,y+.105,'#ffe5b2','lamp');
  }
  if(school.gate){
    const arc=(t:number)=>q.point(w*t*.53,0,y+.11+.102*(1-t*t));
    for(let i=-4;i<4;i++)art.beam(arc(i*.25),arc((i+1)*.25),.033,school.gate==='arch'?ivory:school.paint[2]);
  }
}

export function schoolElevation(face:Wall,school:School,count:number,y:number,pitch:number,level:number){
  const [,trim,iron]=school.paint;
  const {porch}=school;
  const dx=.017/face.length;
  if(porch==='verandah'||porch==='balcony'){
    // Gallery parapet and restrained guard rail below the windows.
    face.ledge(0,1,y+.008,y+.044,.074,trim);
    if(level>0){
      face.panel(0,1,y+.086,y+.097,iron,'metal',.068);
      for(let i=1;i<count;i++)face.panel(i/count-dx*.5,i/count+dx*.5,y+.038,y+.09,iron,'metal',.068);
    }
  }else if(porch==='tiles'){
    face.ledge(0,1,y+pitch-.032,y+pitch-.008,.08,trim);
  }else if(porch==='arcade'||porch==='round'){
    face.ledge(0,1,y+pitch-.036,y+pitch-.019,.065,ivory);
  }
  const step=porch==='ribs'?1:porch==='glazed'?3:2;
  for(let i=step;i<count;i+=step){
    const u=i/count;
    face.ledge(u-dx,u+dx,y+.001,y+pitch-.002,porch==='ribs'?.087:.068,porch==='glazed'?ivory:trim);
  }
}

// Put ground cover under surveyed tree positions. Its radius stays
// smaller than a crown and shrinks near a walk, driveway or perimeter.
export function schoolBeds(art:SiteArt,school:School,trees:Ring,lines:Ring[],drive:Ring,width:number){
  for(let i=0;i<trees.length;i+=3){
    const [x,z]=trees[i];
    let r=.245;
    const fit=(line:Ring,pad:number)=>{
      for(let j=1;j<line.length;j++){
        const [a,b]=line[j-1],[p,q]=line[j];
        if(x<Math.min(a,p)-.6||x>Math.max(a,p)+.6||z<Math.min(b,q)-.6||z>Math.max(b,q)+.6)continue;
        const dx=p-a,dz=q-b;
        const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
        r=Math.min(r,Math.hypot(x-a-dx*t,z-b-dz*t)-pad);
      }
    };
    fit(drive,width*.5+.045);
    for(const line of lines)fit(line,.094);
    if(r<.106)continue;
    const y=art.floor(x,z)+.049;
    art.rock(x-r*.31,z,r*.61,.082,y,i%2?'#567442':'#49744e',i,'canopy');
    art.rock(x+r*.34,z+r*.18,r*.52,.114,y,'#698848',i+.4,'canopy');
    if(i%2===0)art.rock(x+r*.28,z-r*.25,r*.38,.072,y+.012,school.palms?'#b8685b':'#899c56',i,'canopy');
  }
}
