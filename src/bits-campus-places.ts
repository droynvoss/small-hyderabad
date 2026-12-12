import { unproject } from './geo.mjs';
import type { Place } from './places';

const spots=[
  ['main-gate','BITS Main Gate',1141.0,-1583.1,11,3.35,.40,46,'The signed gate opens onto the entrance roundabout and Marine Drive.'],
  ['library','BITS Library',1139.46,-1561.91,14,1.37,1.0,50,'The library occupies G Block, near the lecture theatres and classrooms.', ['BITS Hyderabad Library','G Block']],
  ['auditorium','BITS Auditorium',1122.2,-1563.24,15,-1.47,.95,53,'The auditorium sits at the west end of the academic quadrangle.', ['BPHC Auditorium']],
  ['new-academic','New Academic Block',1113.1,-1568.5,23,1.25,1.0,57,'The newer academic wings enclose planted courtyards, including the Chess Courtyard.', ['BITS NAB','H Block','I Block','J Block','K Block']],
  ['rock-garden','Rock Garden',1145.55,-1553.94,15,1.15,.26,59,'Native granite outcrops rise from the lawns between Marine Drive and the academic wings.', ['BITS Rock Garden']],
  ['mess-1','Mess 1',1157.07,-1528.78,13,.56,.57,33,'The southern dining hall stands among the student residences.', ['Dining Hall 1','BITS Mess 1']],
  ['mess-2','Mess 2',1170.55,-1555.92,13,.50,.49,34,'The northern dining hall stands between the hostel courtyards.', ['Dining Hall 2','BITS Mess 2']],
  ['connaught-place','Connaught Place',1177.65,-1526.09,12,-.60,.33,42,'The campus shopping courtyard groups cafés, shops and day-to-day services.', ['CP BITS','Connaught Place BITS']],
  ['student-activity-centre','Student Activity Centre',1171.45,-1512.2,17,.59,.52,49,'The indoor activity centre connects to the tennis courts, football ground and swimming pool.', ['BITS SAC','Student Activity Centre BITS']],
  ['sports','BITS Sports Grounds',1186.14,-1511.3,29,.58,.12,55,'The southern sports grounds include the football field, athletics track, swimming pool and cricket ground.', ['BITS Swimming Pool','BITS Cricket Ground']],
  ['valmiki-bhavan','Valmiki Bhavan',1163.02,-1565.1,13,-.09,.81,25,'The hostel wings surround a landscaped courtyard just south of LL Road.'],
  ['shankar-bhavan','Shankar Bhavan',1163.58,-1555.8,12,.55,.81,24,'The residence is west of Mess 2.'],
  ['vyas-bhavan','Vyas Bhavan',1174.68,-1550.13,12,-.10,.81,24,'The hostel surrounds a courtyard south of Mess 2.'],
  ['vishwakarma-bhavan','Vishwakarma Bhavan',1179.66,-1554.64,15,.34,.85,26,'The hostel stands between Mess 2 and the faculty residential quarter.'],
] as const;

export const bitsCampusPlaces:Place[]=spots.map(([id,name,x,z,span,angle,lift,labelSpan,fact,aliases])=>{
  const [lon,lat]=unproject(x,z);
  return {id:'bits-'+id,name,lon,lat,span,angle,lift,labelSpan,fact,description:'',
    category:'BITS Pilani, Hyderabad Campus',aliases:aliases&&[...aliases]};
});

