import type { Road } from './region';
import { kbrApproach, kbrInnerFork, kbrJoggingCrossing, kbrWestTurn } from './kbr-visitor-layout';

// Source planting and parking anchors superseded by detailed ground floors.
// Match only the affected instance, never an entire courtyard or its perimeter.
const parking:Record<string,number[][]>={
  'vivanta-begumpet':[[-43.869,-427.514]],
  'gvk-one-mall':[[-171.14,-154.79]],
};
const tree:Record<string,number[][]>={
  'public-gardens':[[34.852,81.563],[35.72,80.605]], // Indira Priyadarshini Auditorium
  'sanjeevaiah':[[95.467,-330.647]], // Thrill City building
  'mahindra-university':[[-291.72,-1835.23]],
  'bits-hyderabad':[[1133.7,-1557.67]],
  'st-marys-basilica-secunderabad':[[394.118,-414.995]],
  'shilparamam-madhapur':[[-927.306,-524.379],[-926.845,-525.31]],
  'national-institute-of-nutrition':[[665.58,-255.42]],
  'microsoft-nanakramguda':[[-1289.04,-303.46]],
  'errum-manzil-palace':[[-106.56,-157.89]],
  'pjtau-rajendranagar':[[-512.15,915.72],[-510.643,916.731],[-500.241,933.821],[-499.464,933.641],[-498.394,933.406]],
  'mk-rao-memorial-hall':[[883.65,-899.94]],
  'jubilee-hills-international-centre':[[-530.7,-275.5]],
  'jvp-raidurg':[[-917.44,-381.72],[-913.5,-386.11]],
  'oracle-hyderabad-campus':[[-971.053,-507.053]],
  'divyasree-trinity':[[-968.053,-425.211]],
  'optum-mindspace-12b':[[-849.053,-371]],
  'optum-mindspace-14':[[-864.579,-355.158]],
  'ncc-urban-gardenia':[[-972.8,-339.3]],
};

export function retiredAnchor(id:string,kind:'tree'|'parking',x:number,z:number){
  return (kind==='tree'?tree:parking)[id]?.some(([u,v])=>Math.abs(u-x)<.001&&Math.abs(v-z)<.001);
}

// Key by both original endpoints. Preserve adjacent tile joins, and leave
// arterial traffic, bridges and elevated segments alone.
const lanes:Record<string,(path:number[][])=>number[][]>={
  // Minister Road showroom row and Rashtrapati Nilayam gatehouse
  '135.24,-423.28,147.41,-409.08':p=>[p[0],[136.05,-423.21]],
  '615.52,-1078.96,600,-1112.44':p=>[...p.slice(0,9),[602.7,-1113.02],[600,-1113.16]],
  '600,-1112.44,593.62,-1094.23':p=>[[600,-1113.16],[596,-1112.86],[592.87,-1112.82],...p.slice(1)],
  '145.53,-421.79,143.08,-416.08':p=>p.slice(0,-1).concat([[145.2,-417.49]]),
  // Swanlake perimeter and NIMS approach
  '-501.33,-817.41,-503.96,-819.16':p=>[p[0],[-502,-814.5],[-503.6,-808],[-502.5,-806.7],
    [-500.4,-806.1],[-497.8,-805.98],[-495.75,-807.65],[-494.95,-807.7],[-494.22,-807.2],
    [-494.82,-804.89],[-495.43,-802.39],[-497.1,-801.06],[-501.5,-801.4],[-504.66,-802.02],
    [-512.6,-804.18],[-512.72,-806],[-511.52,-810.15],[-510.5,-814.3],[-509.38,-818.8],
    [-508.1,-821.47],[-503.51,-820.31]],
  '-503.96,-819.16,-498.52,-826.56':p=>[[-503.51,-820.31],p[1]],
  '-503.96,-819.16,-501.33,-817.41':p=>[[-503.51,-820.31],...p.slice(1)],
  // NIMS expansion now occupies the old roundabout. Join the surveyed
  // perimeter drives instead of running through the construction slabs.
  '-140.09,-166.14,-140.09,-166.14':()=>[],
  '-140.19,-164.32,-142.07,-161.19':()=>[],
  '-139.35,-164.43,-133.49,-153.01':()=>[],
  '-132.27,-168.98,-130.67,-157.38':()=>[],
  '-126.51,-167.72,-128.19,-160.84':p=>[[-125.21,-159.09],p.at(-1)!],
  '-142.07,-161.19,-151.63,-170.03':p=>[p[0],[-143.25,-160.40]],
  '-130.45,-155.84,-133.49,-153.01':p=>[[-128.19,-160.84],[-128.03,-154.54],p[1]],
  '-130.67,-157.38,-130.45,-155.84':()=>[],
  // Zenon now draws the internal drives. Keep the north approach.
  '-1128.28,-33.82,-1132.47,0':p=>p.slice(0,3),
  '-1128.28,-33.82,-1112.48,0':p=>[...p.slice(0,5),[-1119.05,-31.02],[-1117.3,-31.64],...p.slice(7,18),
    [-1114.94,-22.61],[-1115.78,-22.02],[-1117.02,-21.92],...p.slice(20)],
  '-1114.36,18.93,-1133.48,8.69':p=>[...p.slice(0,3),[-1128.51,16.34],[-1130.64,15.71],...p.slice(4)],
  '-1135.82,-19.35,-1135.61,0':()=>[],
  '-1132.47,0,-1132.5,4.37':()=>[],
  // Aparna One and Srila Heights
  '-717.43,-55.38,-718.69,-48.18':p=>[p[0],[-719.91,-54.53],[-720.52,-53.98],[-720.65,-52.49],[-720.62,-49.08],p.at(-1)!],
  '-726.37,-46.28,-726.37,-46.28':p=>p.map(([x,z])=>[x,z-.64]),
  '453.02,-427.64,451.96,-422.1':p=>[[452.12,-427.62],[451.97,-425.33],p[1]],
  '457.84,-421,453.02,-427.64':p=>[p[0],[459.4,-421.47],[459.89,-426.84],[459.48,-427.18],[453.56,-428.32],[452.44,-428.21],[452.12,-427.62]],
};

// The detailed Public Gardens paving replaces these tile strokes. Keep the
// radial garden, the service carriageway and the gate connections intact.
const gardenPaths=new Set([
  '47.86,64.19', '47.92,77.05', '49.35,77.31', '49.32,78.16',
  '48.72,80.08', '49.95,79.73', '47.77,86.14','46.54,85.86','45.5,85.65',
]);

// Private service drives reconstructed with the gates, not through the fences.
// Use both endpoints so public through roads and surrounding access stay intact.
const modeledOfficeDrives=new Set([
  '-1004.04,-600,-1002.43,-600','-1000.41,-593.76,-1005.4,-595.99',
  '-1006.36,-592.83,-1004.04,-600','-1002.43,-600,-1000,-598.96',
  '-1000,-594.1,-1001.38,-591.68','-1000,-598.96,-1000,-594.1',
  '-1041.35,-347.75,-1034.48,-355.65',
  '-1024.45,-592.87,-1025.42,-586.42','-1024.27,-594.04,-1024.45,-592.87',
  '-1077.08,-496.87,-1074.8,-496.55',
]);

export function landmarkLane(road:Road):Road|undefined{
  // Replace the four unaligned centre lines with the continuous paved
  // statue walk. Leave the short crossing itself in the road network.
  if(!road.y&&road.k==='footway'&&road.p.length){
    const [x,z]=road.p[0],end=road.p.at(-1)!;
    if(x===114.8&&z===-49.28&&end[0]===200)return;
    if(x===200&&z===-171.97&&end[0]===207.45)return;
    if(x===208.97&&z===-183.6&&end[0]===220.22)return;
    if(x===220.22&&z===-200&&end[0]===228.63)return;
  }
  // The Fernandez OP drop-off is paved within the gated forecourt.
  if(road.k==='service'&&road.p[0]?.join(',')==='233.56,-271.09'&&road.p.at(-1)?.join(',')==='233.95,-273.09')return;
  if(road.k==='service'&&road.p[0]?.join(',')==='-132.51,-173.88'&&road.p.at(-1)?.join(',')==='-132.27,-168.98')
    return {...road,p:[...road.p.slice(0,-1),[-133.37,-170.57]]};
  // The spur ends at the walking loop around Hill County's cricket field.
  if(road.k==='residential'&&road.p[0]?.[0]===-945.78&&road.p[0][1]===-1362.69&&road.p.at(-1)?.[0]===-949.26)
    return {...road,p:[...road.p.slice(0,-1),[-948.82,-1357.96]]};
  // The old diagonal walk cuts through Bapu Ghat's rear fence. The
  // memorial model joins its own entry court, museum and stepwell.
  if(road.k==='path'&&road.p[0]?.[0]===-541.47&&road.p[0][1]===355.11)return;
  // KBR's mapped service triangle crosses the pedestrian forecourt.
  // Preserve the through service lane, and join the outer jogging track
  // and both woodland branches to the same axis as the detailed gate.
  if(!road.y&&road.p.length>=2){
    const [x,z]=road.p[0];
    if(x>=-414&&x<=-400&&z>=-200&&z<=-192){
      const [u,v]=road.p.at(-1)!;
      if(road.k==='service'&&(
        (x===-409.06&&z===-199.21&&u===-411.33&&v===-196.8)||
        (x===-411.33&&z===-196.8&&u===-410.57&&v===-199.87)))return;
      if(road.k==='footway'){
        if(x===-411.33&&z===-196.8&&u===-411.5&&v===-196.17)return {...road,p:kbrApproach};
        if(x===-411.33&&z===-196.8&&u===-418.35&&v===-200)return {...road,p:[kbrJoggingCrossing,...road.p.slice(1)]};
        if(x===-400&&z===-192.07&&u===-411.33&&v===-196.8)return {...road,p:[...road.p.slice(0,-1),kbrJoggingCrossing]};
        if(x===-413.95&&z===-196.9&&u===-411.5&&v===-196.17)return {...road,p:[...road.p.slice(0,-1),kbrWestTurn,kbrInnerFork]};
        if(x===-411.5&&z===-196.17&&u===-419.23&&v===-149.23)return {...road,p:[kbrInnerFork,...road.p.slice(1)]};
      }
    }
  }
  // Spire's model supplies the raised span and steps. Retain both level walks.
  if(road.k==='footway'&&road.p.length===2){
    const [[x,z],[a,b]]=road.p;
    if((x===-853.46&&z===-318.93&&a===-851.23&&b===-321.83)||
      (a===-853.46&&b===-318.93&&x===-851.85&&z===-317.74)||
      (a===-851.23&&b===-321.83&&x===-849.69&&z===-320.59))return;
  }
  // Capital Park's service loop returns to the entry beside the cafe.
  // Join the loop at grade so the short spur has no floating abutment.
  if(road.y===1&&road.k==='residential'&&road.p[0]?.join(',')==='-839.24,-471.78'&&road.p.at(-1)?.join(',')==='-837.53,-471.68'){
    const junction=[-837.81,-471.695];
    return {...road,k:'service',y:undefined,p:[road.p[0],junction,...road.p.slice(1,-1),junction]};
  }
  if(road.y||road.p.length<2)return road;
  // Lumbini Park supplies connected, draped paths and a pedestrian south
  // gate. Retire only their original tile strokes, never the through roads.
  const [x,z]=road.p[0];
  if(x>74&&x<89&&z<-38&&z>-62){
    const [u,v]=road.p.at(-1)!;
    // The statue garden's paved drop-off replaces the old hairpin and its stub.
    if(road.k==='service'){
      if((x===75.29&&z===-39.57&&u===75.29&&v===-39.57)||
         (x===75.32&&z===-38.9&&u===75.29&&v===-39.57))return;
      if(x===75.39&&z===-45.67&&u===92.41&&v===-46.8)
        return {...road,p:[[75.94,-46.56],...road.p.slice(1)]};
    }
    if((road.k==='footway'&&x===87.97&&z===-59.74&&u===88.17&&v===-61.18)||
       (road.k==='path'&&x===75.13&&z===-59.11&&u===93.02&&v===-49.58)||
       (road.k==='pedestrian'&&u===89.1&&v===-62.73&&((x===88.17&&z===-61.18)||(x===84.45&&z===-61.63)))||
       (road.k==='service'&&x===74.92&&z===-46.18&&u===74.28&&v===-49.31))return;
  }
  if(road.k==='footway'&&gardenPaths.has(road.p[0].join(',')))return;
  if(road.k==='service'){
    if(road.p[0][0]<-1418&&road.p[0][0]>-1424){
      // Keep the Q-City perimeter drive and join the southern entry at its
      // bend. The former dead ends ran through the western office wing.
      const id=road.p[0]+','+road.p.at(-1);
      if(id==='-1422.77,-243.8,-1420.05,-248.97')return {...road,p:road.p.slice(0,-2)};
      if(id==='-1418.26,-244.41,-1419.02,-244.46'||id==='-1420.05,-248.97,-1420.69,-249.75'||
        id==='-1420.69,-249.75,-1422.95,-252.49')return;
      if(id==='-1418.14,-243.82,-1419.68,-248.52')
        return {...road,p:[road.p[0],[-1418.22,-245.88],[-1418.17,-247.3]]};
    }
    // Keep the shared Platina service road and the southern HSBC car park.
    if(road.p[0][0]<-940&&road.p[0][0]>-1080){
      const id=road.p[0]+','+road.p.at(-1);
      if(modeledOfficeDrives.has(id))return;
      if(id==='-1074.75,-497.37,-1077.75,-493.5')
        return {...road,p:[[-1075.21,-496.66],[-1075.37,-494.47],[-1077.75,-493.5]]};
      if(id==='-1076.98,-497.66,-1080.25,-483.35')
        return {...road,p:[[-1075.29,-502.09],[-1077.05,-502.16],...road.p.slice(3)]};
      if(id==='-951.21,-441.5,-954.79,-447.15')return {...road,p:[...road.p.slice(0,3),[-955.1,-445.38]]};
      if(id==='-950.55,-446.35,-951.21,-441.5')return {...road,p:[[-950.36,-444.58],...road.p.slice(1)]};
    }
    // Use one carriageway past the museum and join the east loop to it.
    if(road.p[0][0]===48.94&&road.p[0][1]===70.03)return;
    if(road.p[0][0]===46.55&&road.p[0][1]===80.69)
      return {...road,p:[[47.30,80.83],...road.p.slice(1)]};
    // The old KIMS loop lies under the hospital and Spanish Mosque.
    // End Yashoda's approach lanes at the new side gates.
    const [first,last]=[road.p[0],road.p.at(-1)!];
    if(first[0]===75.4&&first[1]===-434.49&&last[0]===75.33&&last[1]===-432.17)return;
    if(first[0]===337.26&&first[1]===-406.22&&last[0]===338.77&&last[1]===-415.91)
      return {...road,p:[first,[338.06,-410.28]]};
    if(first[0]===344.96&&first[1]===-413.96&&last[0]===338.54&&last[1]===-414.55)
      return {...road,p:[first,[342.99,-414.14]]};
    return road;
  }
  if(road.k!=='residential')return road;
  const change=lanes[road.p[0]+','+road.p.at(-1)];
  if(!change)return road;
  const p=change(road.p);
  return p.length?{...road,p}:undefined;
}
