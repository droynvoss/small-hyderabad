import { facadeMark, type Wall } from './hitec-facade';
import type { schoolLogos } from './school-logos';

type Mark=keyof typeof schoolLogos;
// Fit fascia widths to each wordmark. Import only the type so overview
// rendering never pulls in the sign textures.
const ratios=new Map<string,number>([
  ['BHAVAN MARK',3.5],['MERIDIAN MARK',3.1],['DELHI SCHOOL OF EXCELLENCE',3.9],
  ['APS BOLARUM',4.4],['OAKRIDGE GACHIBOWLI',5.4],['BACHPAN PLAY SCHOOL',1.9],
  ['BACHPAN SCHOOL',1.9],['ACADEMIC HEIGHTS PUBLIC SCHOOL',3.4],
  ['NARAYANA HIGH SCHOOL',8.8],['NARAYANA HIGH SCHOOL BODUPPAL',8.8],
  ['SRI CHAITANYA IIT',6.6],['SRI CHAITANYA TECHNO SCHOOL',6.6],['SRI CHAITANYA SCHOOL',6.6],
  ['SRI CHAITANYA RESIDENTIAL SCHOOL',6.6],['DRS INTERNATIONAL SCHOOL',2],
  ['BHASHYAM HIGH SCHOOL',1.4],['THE CREEK PLANET SCHOOL - MERCURY CAMPUS',2.1],
  ['VIKAS THE CONCEPT SCHOOL OLD CAMPUS',1.2],['CANARY THE SCHOOL',2.5],
  ['GLOBAL EDGE SCHOOL',2.2],['AMITY',3.5],['GANGES VALLEY SCHOOL',2.4],
  ['JUBILEE HILLS PUBLIC SCHOOL',7.5],['IIIT HYDERABAD',2.1],['UNIVERSITY OF HYDERABAD',4.2],
] satisfies [Mark,number][]);

// Pair standalone emblems with the branch name rather than replacing it.
const crests:Record<string,Mark>={
  'GOWTHAM MODEL SCHOOL':'GOWTHAM MODEL SCHOOL',
  'NASR BOYS SCHOOL':'NASR CREST',
  'THE SRI RAM UNIVERSAL SCHOOL':'TSUS CREST',
  'JNTUH':'JNTUH CREST',
};

export function schoolSign(face:Wall,title:string,y:number,depth:number,maxWidth:number,maxHeight:number,branch?:Mark){
  const crest=title.startsWith('KV ')||title.startsWith('KENDRIYA VIDYALAYA')?'KVS CREST':
    title.startsWith('DPS ')||title==='DELHI PUBLIC SCHOOL'?'DPS CREST':crests[title];
  const logo=branch??(title.startsWith('BHARATIYA VIDYA BHAVAN')||title.startsWith('BHAVANS ATMAKURI')?
    'BHAVAN MARK':title==='MERIDIAN SCHOOL'?'MERIDIAN MARK':title);
  const ratio=crest?1.32+title.length*.45:ratios.get(logo);
  if(!ratio)return false;
  const lightInk=(!!crest&&crest!=='JNTUH CREST')||logo==='BHAVAN MARK'||logo==='CANARY THE SCHOOL'||
    logo==='AMITY'||logo.startsWith('SRI CHAITANYA ');
  const panel=lightInk?(crest==='DPS CREST'?'#145640':'#213e61'):'#f1eee2';
  const ink=lightInk?'#fff7dd':'#213e61';
  const height=Math.min(maxHeight,maxWidth*.39,face.length*.35);
  const width=Math.min(maxWidth,face.length*.91,height*(ratio+.23));
  const half=width*.5/face.length;
  face.ledge(.5-half,.5+half,y-height*.5,y+height*.5,depth,panel);
  if(crest){
    const size=Math.min(width*.21,height*.86);
    const span=Math.min(width*.92-size*1.22,title.length*height*.42);
    const start=.5-face.textDirection*(span+size*.22)/2/face.length;
    facadeMark(face,'\u2022',start,y,size,size,depth+.009,ink,true,crest);
    facadeMark(face,title,.5+face.textDirection*size*.61/face.length,y,span,
      Math.min(height*.55,span*1.4/title.length),depth+.009,ink,true,null);
  }else facadeMark(face,title,.5,y,width*.94,height*.86,depth+.009,ink,true,logo);
  return true;
}
