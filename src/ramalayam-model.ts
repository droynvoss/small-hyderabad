import { yard, wideSteps } from './heritage-district-kit';
import { ironBoundary } from './landmark-boundary-kit';
import { type SiteArt } from './site-model-kit';

const cream='#e1c77b', gold='#d3a755', vermilion='#b34e36', blue='#426c9b', lime='#96a84c';
const stone='#9d9281', shadow='#594e43';

export function* buildRamalayam(art:SiteArt) {
  // The gate, steps and roof crest face the northern carriageway of Road No. 2.
  const q=yard(art,-390.793,-210.810,-.269);
  const street=q.grade(0,.01)+.119;
  const veranda=street+.142;
  const eave=veranda+.295;
  const base=Math.min(...q.rectangle(0,-.56,1.075,1.10).map(at=>art.floor(...at)))-.036;
  art.prism(q.rectangle(0,-.57,1.065,1.125),base,street-base,'#969080','#ad9f8a');
  q.box(0,-.655,1.05,.935,veranda-street,street,'#ab997c');
  q.box(0,-.665,1.073,.965,.029,veranda-.008,'#b0a28a');
  wideSteps(art,q,0,-.020,.325,veranda-street+.014,.194,street,stone,7);
  // Full plot enclosure with a clear opening on the approach and returns behind the shrine.
  const boundary=[q.at(-.505,.003),q.at(-.53,-.30),q.at(-.52,-1.11),
    q.at(.53,-1.112),q.at(.53,-.36),q.at(.508,-.058),q.at(.508,.003)];
  yield* ironBoundary(art,[[q.at(-.180,.003),boundary[0]],boundary,[boundary.at(-1)!,q.at(.18,.003)]],{
    wall:'#9a8f7a',cap:'#b3a388',metal:'#ab5140',post:'#b25642',
    plinth:.041,height:.127,postPitch:.34,picketPitch:.114,
  },()=>street-.018);

  // Red slatted gates are drawn in their open position beside the stairs.
  for(const u of [-.306,.306]){
    q.box(u,-.145,.235,.025,.228,street,'#754337');
    q.box(u,-.127,.206,.015,.195,street+.021,'#514341');
    for(let i=0;i<8;i++)q.box(u,-.116,.211,.012,.011,street+.033+i*.023,'#b5523c');
    for(const dx of [-.122,.122])q.box(u+dx,-.113,.018,.026,.241,street,vermilion);
  }
  q.box(0,-.765,.945,.726,.29,veranda,'#ad9880');
  // The covered forecourt sits ahead of the recessed enclosure.
  q.box(0,-.417,1.119,.591,.067,eave,'#ceac80');
  q.box(0,-.116,1.12,.039,.047,eave+.014,'#cf916a');
  q.box(0,-.119,1.103,.038,.019,eave+.06,'#416990');
  for(const x of [-.439,-.172,.172,.439]){
    q.box(x,-.207,.091,.088,.26,veranda+.015,cream);
    for(const [offset,h,w,color] of [[.018,.028,.102,vermilion],[.051,.023,.108,blue],
      [.200,.026,.105,lime],[.227,.025,.116,blue],[.252,.041,.118,vermilion]] as const){
      q.box(x,-.207,w,w,h,veranda+offset,color);
    }
    for(const dx of [-.022,0,.022])q.box(x+dx,-.158,.007,.007,.13,veranda+.078,vermilion);
  }
  const chamber=veranda+.038;
  q.box(0,-.278,.698,.018,.223,chamber,shadow);
  q.box(0,-.268,.245,.026,.207,chamber-.003,'#343735');
  for(const x of [-.133,.133])q.box(x,-.245,.023,.022,.199,chamber,'#c7a577');
  q.box(0,-.239,.282,.018,.026,chamber+.194,gold);
  q.box(0,-.251,.085,.018,.043,chamber+.022,'#edb963','lamp');
  art.glow(...q.at(0,-.254),chamber+.16,.69,2.5);
  yield;

  // Small tile awning and thin steel posts visible above the roadside stairs.
  for(let i=0;i<24;i++){
    const u=-.547+i*.047;
    art.surface([q.point(u,-.345,street+.276),q.point(u+.043,-.345,street+.276),
      q.point(u+.043,-.025,street+.226),q.point(u,-.025,street+.226)],i%3===0?'#b5785b':'#a9654c');
    art.beam(q.point(u,-.345,street+.278),q.point(u,-.025,street+.228),.008,'#bc7d62');
  }
  for(const u of [-.51,-.183,.183,.51]){
    q.box(u,-.027,.022,.023,.226,street,vermilion);
    q.box(u,-.027,.044,.042,.019,street,vermilion);
  }
  for(const u of [-.51,.51]){
    q.box(u,-.55,.046,.67,.075,veranda+.021,'#ae5544');
    for(let i=0;i<10;i++)q.box(u,-.86+i*.067,.028,.021,.071,veranda+.032,'#bb6049');
    q.box(u,-.55,.055,.67,.021,veranda+.105,cream);
  }
  const crest=eave+.082;
  q.box(0,-.17,1.106,.145,.046,crest,blue);
  q.box(0,-.17,1.106,.140,.036,crest+.042,gold);
  for(let i=0;i<23;i++){
    const u=-.529+i*.048;
    const [x,z]=q.at(u,-.104);
    art.cylinder(x,z,.012,.024,eave+.014,vermilion,7,.015);
  }
  for(const u of [-.428,-.259,.259,.428]){
    q.box(u,-.185,.131,.157,.107,crest+.07,cream);
    q.box(u,-.185,.167,.165,.024,crest+.151,lime);
    q.box(u,-.185,.181,.173,.018,crest+.175,gold);
    const [x,z]=q.at(u,-.18);
    art.profile(x,z,crest+.188,[[.035,0],[.035,.017],[.019,.038],[0,.059]],vermilion,10);
    for(const dx of [-.047,.047])q.box(u+dx,-.102,.014,.014,.093,crest+.079,lime);
  }
  const [cx,cz]=q.at(0,-.084);
  art.arch(cx,cz,crest+.060,.296,.264,q.angle,blue,false);
  const [ax,az]=q.at(0,-.073);
  art.arch(ax,az,crest+.070,.257,.225,q.angle,cream,false);
  const [bx,bz]=q.at(0,-.061);
  art.arch(bx,bz,crest+.080,.203,.193,q.angle,'#607248',false);
  // The central painted relief and flagstaff break the horizontal parapet.
  art.ellipsoid(bx,bz+.014,crest+.164,.032,.062,.021,'#b87348');
  art.ellipsoid(bx,bz+.016,crest+.234,.020,.023,.017,'#cd9d67');
  art.ellipsoid(bx,bz+.016,crest+.257,.015,.009,.014,gold);
  q.box(0,-.043,.098,.041,.023,crest+.088,vermilion);
  art.beam(q.point(.40,-.227,crest+.185),q.point(.40,-.227,crest+.623),.011,'#796649');
  const pennant=q.point(.406,-.227,crest+.615),tip=q.point(.526,-.212,crest+.584);
  art.flag(pennant,.125,.078,Math.atan2(tip[2]-pennant[2],tip[0]-pennant[0]),'pennant','#c96331');
  q.box(0,-.81,.985,.59,.035,eave+.019,'#aca294');
  q.box(0,-1.08,.983,.041,.087,eave+.027,'#b4a891');
  for(const u of [-.395,.389])art.glow(...q.at(u,-.097),veranda+.19,.82,2.8);
}
