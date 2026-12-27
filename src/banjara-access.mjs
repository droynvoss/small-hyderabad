// Both the tile packer and renderer need the corrected lanes before
// clearing surrounding anonymous buildings.
import corrections from './jubilee-venue-corrections.json' with {type:'json'};
export { corrections as jubileeSurvey };

export function alignJubileeVenueRoad(road) {
  if(road.y||(road.k!=='residential'&&road.k!=='service'))return road;
  const start=road.p[0],end=road.p.at(-1);
  if(!start||!end)return road;
  for(const [kind,[x,z],[u,v],path] of corrections.roads){
    if(road.k===kind&&start[0]===x&&start[1]===z&&end[0]===u&&end[1]===v)return {...road,p:path};
  }
  return road;
}

// The old Sagar Society service loop used the bank hall as its western
// terminus. The two public entrances now meet the kerb in the site model.
const kohinoorDrives=new Set([
  '-336.13,-223.23,-338.02,-229.29',
  '-338.02,-229.29,-336.93,-229.57',
  '-338.02,-229.29,-338.33,-229.19',
  '-338.33,-229.19,-340.72,-228.41',
]);

export function banjaraRoadsideAccess(tile,road) {
  if(tile==='-2_-2'&&road.k==='service'&&!road.y&&road.p.length===2&&
    kohinoorDrives.has(road.p[0]+','+road.p[1]))return;
  const [first]=road.p,last=road.p.at(-1);
  if(tile==='-2_-2'&&road.k==='service'&&road.y===1&&first?.join(',')==='-385.1,-211.77'&&last?.join(',')==='-386.91,-215.69'){
    // This is the driveway along Imran Plaza, at the same grade as its entrance.
    return {...road,y:undefined,p:[first,[-385.36,-213.50],[-385.74,-214.50]]};
  }
  // The two side drives serve the Himayatnagar café. A short middle
  // spur is the pedestrian approach and ended underneath the steps.
  if(tile==='1_0'&&road.k==='service'&&!road.y&&first?.join(',')==='228.96,61.44'&&last?.join(',')==='229.63,62.4')return;
  if(road.y)return road;
  // The narrow lanes beside Central Plaza and Toyota run flush with the walls.
  if(road.k==='residential'){
    if(tile==='-1_-2'&&first?.join(',')==='-103.96,-226.97'&&last?.join(',')==='-83.84,-230.32')
      return {...road,pavement:.405};
    if(tile==='0_0'&&first?.join(',')==='126.36,41.01'&&last?.join(',')==='124.55,45.95')
      return {...road,pavement:.432};
  }
  if(tile==='-2_1'&&road.k==='service'&&first?.join(',')==='-378.46,368.53'&&last?.join(',')==='-378.48,372.04')
    return {...road,pavement:.299,p:[first,[-373.86,368.81],[-364.16,369.43],...road.p.slice(2)]};
  if(tile==='-1_-2'&&road.k==='service'){
    // The service lane at Satyam skirts the south and north walls.
    if(first?.join(',')==='-177.14,-355.91'&&last?.join(',')==='-177.27,-360.64')
      return {...road,pavement:.295,p:[first,[-175.62,-355.665],[-167.65,-355.139],...road.p.slice(2,6),[-174.5,-360.68],last]};
    // The Marigold drop-off passes under the canopy. Its two parallel
    // approaches run clear of the room wing and the entrance garden.
    const start=first?.join(',');
    if(start==='-117.22,-343.52'&&last?.join(',')==='-105.18,-365.12')
      return {...road,p:[first,[-111.50,-353.66],[-110.13,-355.63],[-109.65,-356.89],[-108.18,-359.16],[-105.18,-365.12]]};
    if(start==='-114.25,-348.91'&&last?.join(',')==='-105.18,-365.12')
      return {...road,pavement:.285,p:[...road.p.slice(0,7),[-114.66,-361.21],[-109.95,-367.6],
        [-109.65,-367.92],[-109.19,-367.94],[-105.66,-365.61],last]};
    if(start==='-115.88,-350.52'&&last?.join(',')==='-117.75,-345.72')
      return {...road,p:[first,[-116.68,-350.15],[-117.53,-349.54],[-117.67,-348.94],last]};
  }
  if(tile==='-2_-1'&&road.k==='residential'&&first?.join(',')==='-276.34,-80.03'&&last?.join(',')==='-249.3,-81.77'){
    // The driveway rounds the clubhouse forecourt before reaching the building.
    return {...road,p:[...road.p.slice(0,-1),[-254.6,-81.56],[-251.88,-81.12],[-249.30,-81.17]]};
  }
  if(tile==='-2_-2'&&road.k==='service'){
    if(first?.join(',')==='-351.82,-221.16'&&last?.join(',')==='-349.17,-221.6')return;
    if(first?.join(',')==='-350.79,-220.2'&&last?.join(',')==='-350.97,-221.3')return;
    if(first?.join(',')==='-364.46,-219.24'&&last?.join(',')==='-359.55,-220.4')return;
    if(first?.join(',')==='-311.74,-262.85'&&last?.join(',')==='-313.69,-267.36')return {...road,p:road.p.slice(0,4)};
    if(first?.join(',')==='-345.39,-221.31'&&last?.join(',')==='-347.83,-220.82'){
      return {...road,p:[last,[-348.76,-222.03],[-348.92,-224.02],[-348.92,-225.37]]};
    }
    if(first?.join(',')==='-349.1,-220.56'&&last?.join(',')==='-351.65,-220'){
      return {...road,p:[[-348.85,-220.57],[-348.98,-222.04],[-349.20,-224.00],[-349.78,-227.70],[-350.09,-229.64],[-350.44,-232.88],[-350.49,-233.64],[-350.77,-233.89],[-353.04,-233.90],[-353.60,-233.54],[-353.33,-230.59],[-353.10,-229.59],[-352.98,-228.73],[-353.04,-225.25],[-352.20,-222.15],[-352.02,-221.49],last]};
    }
  }
  return road;
}
