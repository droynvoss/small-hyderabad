import { facadeMark, type Wall } from './hitec-facade';

const cream='#f3eee2',blue='#386782',steel='#485763',warm='#ffdc91';

// The signs here follow the road side of each block. Coordinates on that
// face always run left to right as viewed from the street.
function vision(f:Wall,y:number,h:number){
  const {ledge,panel,length:L}=f;
  const top=y+h;
  for(let i=0;i<6;i++){
    const [x,,z]=f.point(.146+.042*i,y,.35);
    f.art.parkVehicle('scooter',x,z,-1.39,.18,.082,i%2?steel:'#872627');
  }
  panel(.025,.975,y,top,blue,'glass');
  for(let i=1;i<16;i++)ledge(i/16-.003,i/16+.003,y,top,.024,'#91aab1');
  for(let i=1;i<5;i++)ledge(0,1,y+i*h/5-.034,y+i*h/5,.033,steel);
  for(let i=0;i<6;i++){
    ledge(i*.01,i*.01+.007,y,top,.05,cream);
    ledge(.94+i*.01,.947+i*.01,y,top,.049,'#be7956');
  }
  for(let i=0;i<7;i++){
    const a=.065+i*.124;
    f.art.surface([f.point(a,top-.28,.028),f.point(a+.124,top,.028),f.point(a,top,.028)],'#7daaba','glass');
  }
  ledge(.48,.975,top-.046,top+.111,.055,cream);
  facadeMark(f,'SPC VISION TOWERS',.728,top+.036,L*.415,.094,.069,'#ab3636',false,null);
  ledge(.095,.442,y+.99,y+1.205,.049,'#252528');
  facadeMark(f,'THE MILITARY SPICES',.268,y+1.096,L*.31,.084,.066,cream,true,null);
  ledge(.096,.429,y+.685,y+.913,.049,'#252325');
  facadeMark(f,'FITFLIX',.261,y+.799,L*.205,.118,.066,cream,true,null);
  panel(.37,.394,y+.72,y+.878,'#ed762c','solid',.064);
  ledge(.45,.84,y+.685,y+.913,.049,'#773c85');
  facadeMark(f,'BYJU’S Tuition Centre',.645,y+.795,L*.345,.094,.066,cream,true,null);
  ledge(.075,.925,y+.316,y+.63,.061,cream);
  facadeMark(f,'MORE HYPERMART',.5,y+.502,.57,.213,.077,'#cd3628',false);
  facadeMark(f,'HYPERMART',.5,y+.356,.473,.053,.077,'#38823b',false,null);
  for(const t of [.18,.82])panel(t-.098,t+.098,y+.409,y+.431,'#49944f','solid',.07);
  ledge(.09,.91,y+.273,y+.315,.22,'#e5e3cf');
  panel(.395,.605,y+.01,y+.27,'#163847','glass',.045);
  for(const i of [.395,.5,.605])ledge(i-.005,i+.005,y,y+.27,.063,cream);
}

function railway(f:Wall,y:number,h:number,front:boolean){
  const {ledge,panel}=f;
  const n=f.length>4?6:2;
  for(let j=0;j<n;j++){
    const a=j/n,b=(j+1)/n;
    if(front&&(j===2||j===3))continue;
    for(let k=0;k<5;k++){
      const low=y+k*h/5;
      panel(a+.012,b-.012,low+.069,low+h/5-.047,'#54839a','glass');
      if(k===1||k===2)ledge(a,b,low-.048,low+.069,.034,'#d4a342');
      for(let m=1;m<4;m++)panel(a+m/(4*n)-.007/f.length,a+m/(4*n)+.007/f.length,low+.069,low+h/5-.047,steel,'metal',.023);
    }
    ledge(a,a+.045/n,y,y+h+.046,.041,cream);
  }
  ledge(0,1,y+h-.045,y+h+.064,.047,cream);
  if(!front)return;
  panel(.333,.667,y,y+h-.05,'#264558','glass');
  for(let i=0;i<=8;i++)ledge(1/3+i/24-.003,1/3+i/24+.003,y,y+h,.029,steel);
  for(let k=1;k<5;k++)ledge(.332,.668,y+k*h/5-.016,y+k*h/5+.014,.036,steel);
  ledge(.365,.635,y+.55,y+.609,.15,'#adada6');
  for(const a of [.367,.618])ledge(a,a+.014,y,y+.55,.117,'#787975');
}

function cinema(f:Wall,y:number,h:number,front:boolean,arcade:boolean){
  const {panel,ledge}=f;
  const count=Math.ceil(f.length/(arcade?.52:.65));
  for(let i=0;i<count;i++){
    const a=i/count,b=(i+1)/count;
    ledge(a,a+.043/count,y,y+h,.025,'#c9b494');
    if(arcade){
      for(let k=0;k<3;k++)panel(a+.05/count,b-.05/count,y+k*h/3+.03,y+(k+1)*h/3-.046,blue,'glass');
    }else if(front){
      panel(a+.025,b-.025,y+.08,y+.35,'#403f43','glass');
      panel(a+.025,b-.025,y+.51,y+.93,'#786253');
    }
  }
  ledge(0,1,y+h-.048,y+h+.033,.033,cream);
  if(!front)return;
  if(!arcade){
    ledge(.026,.974,y+.353,y+.395,.085,'#995247');
    return;
  }
  ledge(.01,.98,y+.299,y+.342,.157,cream);
  for(const a of [.404,.576])ledge(a,a+.02,y,y+.33,.119,'#cbab76');
  panel(.424,.576,y,y+.292,'#262c31','solid',.041);
  ledge(.64,.892,y+.148,y+.293,.082,'#812d2a');
  facadeMark(f,'Rajadhani',.766,y+.22,.80,.095,.092,'#ffd075',true,null);
  ledge(.723,.943,y+.395,y+.912,.046,'#613734');
  panel(.733,.933,y+.42,y+.79,'#b27c45','solid',.061);
  facadeMark(f,'RAJDHANI',.833,y+.851,.64,.076,.061,cream,false,null);
}

function hall(f:Wall,y:number,h:number,front:boolean,white:boolean){
  const {ledge,panel,length}=f;
  const n=Math.max(1,Math.round(length/.65));
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n;
    ledge(a,a+.105/n,y,y+h,.036,white?'#fffdf6':'#565257');
    if(front||!white){
      panel(a+.11/n,b-.015/n,y+.03,y+h*.68,front?'#28505a':'#506778','glass');
      panel(a+.11/n,b-.015/n,y+h*.68,y+h*.711,warm,'lamp',.023);
    }
    if(white&&length>7){
      ledge(a,a+.073/n,y,y+.45,.086,cream);
      panel(a+.1/n,b-.02/n,y+.44,y+.457,warm,'lamp',.043);
    }
  }
  if(white&&length>7)ledge(0,1,y+.46,y+.5,.122,cream);
  ledge(0,1,y+h-.07,y+h+.05,.045,cream);
  if(!front)return;
  ledge(.065,.935,y+h*.66,y+h*.74,.29,white?cream:'#b69b75');
  for(const t of [.09,.88])ledge(t,t+.03,y,y+h*.67,.249,cream);
  panel(.37,.63,y,y+.45,'#1d3640','glass',.032);
  for(const t of [.37,.5,.63])ledge(t-.006,t+.006,y,y+.45,.041,cream);
}

export function streetElevation(id:string,face:Wall,base:number,h:number,front:boolean,i:number){
  switch(id){
    case 'spc-vision-towers':
      if(front)vision(face,base,h);
      else {
        face.ledge(0,1,base+h-.053,base+h+.042,.028,cream);
        const n=Math.ceil(face.length/.5);
        for(let b=0;b<n;b++)for(let j=0;j<5;j++)
          face.panel((b+.18)/n,(b+.82)/n,base+j*h/5+.07,base+(j+1)*h/5-.065,blue,'glass');
      }
      break;
    case 'scr-construction-office':railway(face,base,h,front);break;
    case 'rajdhani-70mm':cinema(face,base,h,front,i===1);break;
    case 'momentous-convention':case 'syr-convention':hall(face,base,h,front,id==='momentous-convention');break;
    default:return false;
  }
  return true;
}

// Low standing-seam roofs over the two auditoriums and long-span halls.
// Each run follows its own walls, including the turn in the SYR side wing.
export function hallRoof(id:string,faces:Wall[],top:number,block:number){
  const shed=(face:Wall,inset:number,run:number,width:number)=>{
    const {art,length}=face;
    const at=(u:number,v:number)=>face.point(u,top+.009+.098*(1-Math.abs(2*v-1)),-inset-v*width);
    // Allow for the splayed end wall of the west auditorium.
    const margin=Math.max(.015,.13/length);
    const start=margin,end=run/length-margin;
    for(const side of [0,1]){
      art.surface([at(start,side),at(end,side),at(end,.5),at(start,.5)],side?'#d6cdbd':'#ede4cf','metal');
      const n=Math.ceil(run/.36);
      for(let i=0;i<=n;i++){
        const t=start+(end-start)*i/n;
        art.beam(at(t,side),at(t,.5),.013,'#c4bbaa');
      }
    }
    for(const t of [start,end])art.surface([at(t,0),at(t,.5),at(t,1)],cream);
    art.beam(at(start,.5),at(end,.5),.027,'#f7eddc');
  };
  if(id==='rajdhani-70mm'&&block===0){
    shed(faces[0],.054,3.91,1.956);
    shed(faces[5],.061,3.49,1.79);
  }else if(id==='syr-convention'){
    shed(faces[1],.056,4.88,3.02);
    shed(faces[2],.072,4.53,2.70);
  }else if(id==='momentous-convention'){
    // Western wall runs north to south.
    shed(faces[1],.069,9.04,2.96);
  }else return false;
  return true;
}
