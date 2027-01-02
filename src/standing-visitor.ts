import type { SiteArt } from './site-model-kit';

// Small stationary groups bake into the site's solid batch. The caller
// supplies the foot level, including any kerb, landing or platform lift.
export function standingVisitor(art:SiteArt,x:number,z:number,y:number,angle:number,shirt:string,skin:string){
  const dx=Math.cos(angle)*.012,dz=-Math.sin(angle)*.012;
  art.box(x-dx,z-dz,.019,.024,.076,y,'#514e49',angle);
  art.box(x+dx,z+dz,.019,.024,.076,y,'#514e49',angle);
  art.box(x,z,.052,.033,.068,y+.072,shirt,angle);
  // SiteArt.rock offsets the centre by .4 of its vertical radius.
  // The upper icosahedron vertices reach .146 + (.4 + .851) * .024.
  art.rock(x,z,.018,.024,y+.146,skin,angle);
}
