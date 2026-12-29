import type { MapPoint } from './transit-data';

// Local metres / 10. U follows Octave towards Gate 3. V points across to Magma.
// Anchor the tenant pins on the surveyed walls, since some directory pins fall
// inside the office cores behind the actual storefronts.
export const courtTurn=-.8774;
const c=Math.cos(courtTurn),s=Math.sin(courtTurn);
export function courtPoint(u:number,v:number):MapPoint {
  return [-878.99+c*u-s*v,-322.58+s*u+c*v];
}

const octave=-courtTurn,magma=octave-Math.PI;
export const gardenDining=[
  {id:'baan-phadthai-knowledge-city',viewAngle:1.17,name:'Baan Phadthai',sign:'BAAN PHADTHAI',
    center:courtPoint(-1.73,-2.06),width:1.94,angle:octave,
    fact:'Baan Phadthai occupies ground-floor Unit 3 at Octave, near Gate 3.'},
  {id:'burma-burma-knowledge-city',viewAngle:.935,name:'Burma Burma Restaurant & Tea Room',sign:'BURMA BURMA',
    center:courtPoint(.63,-2.06),width:2.68,angle:octave,
    fact:'The Burmese restaurant and tea room opens onto the garden at Octave near Gate 3.'},
  {id:'cream-centre-knowledge-city',viewAngle:.806,name:'Cream Centre',sign:'CREAM Centre',
    center:courtPoint(2.716,-2.06),width:1.41,angle:octave,
    fact:'A striped awning and timber screens frame this vegetarian restaurant on the Octave side of the garden.'},
  {id:'haldirams-knowledge-city',viewAngle:1.015,name:'Haldiram’s',sign:'Haldiram’s',
    center:courtPoint(4.46,-2.06),width:1.96,angle:octave,
    fact:'The sweet and snack counter faces the covered walkway near Gate 3.'},
  {id:'toscano-knowledge-city',viewAngle:0.07,name:'Toscano at Knowledge City',sign:'TOSCANO',
    center:courtPoint(7.30,-.955),width:1.756,angle:octave-Math.PI/2,
    fact:'Toscano’s striped awnings wrap around the corner of Octave, with tables along the glass frontage.'},
  {id:'raasta-knowledge-city',viewAngle:2.14,name:'Raasta',sign:'RAASTA',
    center:courtPoint(-4.39,-.88),width:1.87,angle:octave+Math.PI/2,
    fact:'A colourful illuminated sign marks the entrance to Raasta’s terrace.'},
  {id:'third-wave-knowledge-city',viewAngle:-2.38,name:'Third Wave Coffee',sign:'THIRD WAVE COFFEE',
    center:courtPoint(-1.66,3.40),width:1.45,angle:magma,
    fact:'Striped awnings shade the outdoor tables at the southern end of the Magma block.'},
  {id:'karachi-bakery-knowledge-city',viewAngle:-2.12,name:'Karachi Bakery & Café',sign:'Karachi Bakery & Café',
    center:courtPoint(-.052,3.414),width:1.68,angle:magma,
    fact:'A glass pastry counter and café seating face the covered walk at Magma.'},
  {id:'starbucks-knowledge-city',viewAngle:-2.29,name:'Starbucks Coffee',sign:'STARBUCKS',
    center:courtPoint(2.97,3.437),width:2.28,angle:magma,
    fact:'The coffee shop looks across the shaded garden towards Octave.'},
];
