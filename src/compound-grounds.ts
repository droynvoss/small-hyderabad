import { buildFrontage } from './landmark-boundaries';
import { yard } from './heritage-district-kit';
import { facadeMark, namedMark, walls, word } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import grounds from './compound-grounds.json';

// Baked offline against road widths, neighbouring footprints and the site's
// own amenities. Each model owns its grounds, including during LOD transitions.
type Plan={lawns:Ring[][];small:boolean;walls:Ring[];gate:Ring;entry:Ring[];walk:Ring[];trees:Ring};
const plans=grounds as unknown as Record<string,Plan|undefined>;
const leaves=['#477150','#67844d','#537a55','#708b55','#3f694e'];

export function* compoundGrounds(art:SiteArt,id:string,caption?:string){
  const plan=plans[id];
  if(!plan)return;
  if(id==='the-trilight-kokapet')art.grade(plan.walls[0],.038,'#c8bda9');
  const stone=plan.small?'#ae9f8c':'#aba692',cap='#dfd5bc';
  yield* buildFrontage(art,plan.walls,{base:.224,rail:.078,masonry:stone,cap,
    iron:'#465856',pitch:1.92,picketSpacing:.21});
  for(const [i,[outline,...holes]] of plan.lawns.entries()){
    art.grade(outline,.045,i%2?'#8f9f73':'#839865',holes);
  }
  for(const run of plan.walk)art.path(run,.19,.071,'#c5b99f');
  if(plan.gate.length){
    const [[x,z],[a,b]]=plan.gate,w=Math.hypot(x-a,z-b);
    const q=yard(art,(x+a)/2,(z+b)/2,Math.atan2(b-z,a-x));
    const h=Math.max(q.grade(-w/2,0),q.grade(w/2,0))+.51;
    for(const run of plan.entry)art.path(run,Math.min(w-.22,w*.68),.084,'#b6ab96');
    for(const u of [-w/2,w/2]){
      const base=q.grade(u,0);
      q.box(u,0,.15,.17,h-base,base,stone);
      q.box(u,0,.17,.19,.04,h,cap);
      art.lamp(...q.at(u,0),h+.044);
    }
    q.box(0,0,w+.1,.116,.097,h-.073,caption==='NPCI'?'#f1efe5':'#475752');
    if(caption){
      for(const face of walls(art,q.rectangle(0,0,w+.1,.116))){
        if(face.length<=w)continue;
        if(caption==='NPCI')facadeMark(face,caption,.5,h-.024,w*.9,.084,.01,'#24477a');
        else if((id==='bhooja'||id.startsWith('my-home-'))&&caption.startsWith('MY HOME '))
          namedMark(face,'MY HOME',caption.slice(8),.5,h-.024,w*.85,.082,.01,'#fff7de',1.9);
        else if(id.startsWith('aparna-sarovar'))
          namedMark(face,'APARNA',caption.replace(/^APARNA /,''),.5,h-.024,w*.94,.083,.01,'#fff7de',1.55);
        else word(face,caption,.5,h-.024,Math.min(.012,w/(caption.length*5.5)),cap,false,.009,'lamp');
      }
    }
  }
  yield;
  for(const [i,[x,z]] of plan.trees.entries()){
    const height=(plan.small ? .37 : .67)+(i*7%13)*(plan.small ? .01 : .019);
    art.grade(oval(x,z,plan.small ? .21 : .39,plan.small ? .18 : .32,9),.053,'#839565');
    art.tree(x,z,height,leaves[i%leaves.length],i%11===4,'canopy');
    if(i%16===15)yield;
  }
}
