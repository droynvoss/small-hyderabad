// Distinct carriageways often meet the junction at different nodes. Follow
// the actual incoming segment, with the crossing set back from the turn.
// dx,dz point outwards, so the driver approaches in the opposite direction.
// Paint and footfall share the measured pavement rise over the ground mesh.
// Climbing approaches need extra lift to clear the road triangles.
function approach(ax,az,bx,bz,halfWidth,phase,setback=1.28,twoWay=false,paintLift=.145){
  const length=Math.hypot(ax-bx,az-bz);
  const dx=(ax-bx)/length,dz=(az-bz)/length;
  return {x:bx+dx*setback,z:bz+dz*setback,dx,dz,halfWidth,phase,twoWay,paintLift,bank:0};
}

export const cityJunctions=[
  {name:'Paradise',x:238.6,z:-426.4,approaches:[
    approach(226.08,-427.43,237.96,-427.49,.54,0,1.50),
    approach(247.40,-425.39,239.22,-425.27,.54,0,2.28),
    approach(238.56,-416.37,238.08,-425.28,.485,1),
    approach(238.41,-438.87,239.11,-428.81,.56,1),
  ]},
  {name:'Ameerpet',x:-223.1,z:-352.6,approaches:[
    approach(-217.86,-341.91,-221.79,-348.07,.56,0,1.05),
    approach(-228.73,-367.77,-221.88,-352.87,.56,0,2.1,true,.179),
    approach(-211.04,-354.96,-219.61,-353.68,.435,1),
  ]},
  {name:'LB Nagar',x:912.1,z:651.7,approaches:[
    approach(928.29,662.72,913.83,653.12,.54,0,2.1),
    approach(909.96,646.39,913.06,648.86,.36,0,1.7),
    approach(918.71,646.97,915.77,650.64,.54,1,1.8),
  ]},
  {name:'Cyber Towers',x:-890.4,z:-516.5,approaches:[
    approach(-903.75,-533.94,-895.59,-524.19,.54,0,1.28,false,.155),
    approach(-882.99,-508.46,-887.10,-512.84,.358,0,1.8,true,.179),
    approach(-906.14,-508.50,-896.24,-515.71,.54,1,2.1,false,.155),
    approach(-880.99,-527.20,-885.55,-521.86,.54,1),
  ]},
  {name:'Punjagutta',x:-133.9,z:-243,approaches:[
    approach(-138.53,-251.49,-134.95,-246.06,.56,0),
    // Banked outer lane on the Punjagutta ramp.
    {...approach(-127.64,-230.56,-131.59,-237.95,.56,0,1.4,false,.185),bank:.05},
    approach(-139.79,-241.87,-137.56,-242.28,.54,1,.95),
    approach(-130.83,-244.44,-131.76,-243,.54,1,1.1),
  ]},
  {name:'Sainikpuri X Roads',x:892.96,z:-880.4,approaches:[
    approach(890.32,-882.79,893.45,-880.78,.435,0,2.30),
    approach(901.27,-874.56,893.19,-879.51,.435,0,1.55),
    approach(865.49,-875.67,891.97,-880.45,.435,1,1.5,false,.152),
  ]},
];

// Additional mapped signal nodes matched to the incoming carriageways.
// Keep separate from the crossings with authored pedestrian paths.
export const additionalJunctions=[
  {x:760.21,z:-855.31,approaches:[approach(761.1,-852.2,760.02,-854.86,0.435,0,1.53,false),approach(775.38,-861.89,760.02,-854.86,0.435,1,2.24,false),approach(742.38,-847.07,759.73,-855.45,0.347,1,1.51,false)]},
  {x:206.24,z:-182.81,approaches:[approach(201.6,-176.01,206.24,-182.81,0.284,0,1.88,false),approach(208.9,-181.36,207.11,-182.23,0.435,1,1.15,false),approach(218.6,-198.86,207.99,-183.37,0.388,0,1.15,false)]},
  {x:239.22,z:-410.4,approaches:[approach(242.11,-400,239.28,-409.97,0.397,0,1.45,false),approach(228.71,-410.93,239.16,-410.83,0.36,1,1.82,false),approach(239.51,-416.22,240.16,-410.78,0.442,0,1.61,false),approach(255.83,-408.72,240.34,-410.02,0.285,1,1.15,false)]},
  {x:212.54,z:-576.91,approaches:[approach(211.72,-571.49,212.04,-576.66,0.382,0,1.6,false),approach(220,-580.72,213.04,-577.17,0.36,1,1.32,false),approach(212.76,-582.04,213.06,-578.58,0.36,0,1.15,false),approach(200,-571.09,210.35,-577.26,0.326,1,1.15,false)]},
  {x:436.78,z:162.5,approaches:[approach(437.47,165.3,436.76,162.38,0.292,0,2,false),approach(438.91,161.71,436.76,162.38,0.56,1,1.87,false),approach(431.48,164.94,436.56,161.76,0.285,1,2.08,false)]},
  {x:1156.17,z:760.95,approaches:[approach(1150.53,759.68,1156.17,760.95,0.56,0,1.88,true),approach(1156.42,763.83,1156.17,760.95,0.36,1,1.88,true),approach(1200,766.52,1156.17,760.95,0.56,0,1.88,false)]},
  {x:700.78,z:-242.49,approaches:[approach(681.12,-224.73,699.81,-242.22,0.394,0,1.15,false),approach(707.95,-235.69,699.81,-242.22,0.54,1,2.47,false),approach(699.07,-246.05,701.76,-243.82,0.54,1,1.78,false),approach(717.97,-256.99,702.72,-243.07,0.451,0,1.15,false)]},
  {x:336.63,z:-20.23,approaches:[approach(342.96,-32.68,336.63,-20.23,0.54,0,1.88,false),approach(306.75,-30.8,335,-20.81,0.54,1,1.15,false),approach(334.23,-18.73,335,-20.81,0.54,0,1.86,false)]},
  {x:244.92,z:48.46,approaches:[approach(238.62,47.2,244.92,48.46,0.397,0,1.88,false),approach(247.17,48.37,245.35,49.48,0.54,0,2.05,false),approach(220.59,66.55,244.01,49.2,0.435,1,1.15,false)]},
  {x:301.55,z:74.02,approaches:[approach(312.43,82.72,300.76,74.8,0.36,0,2.1,false),approach(297.32,69.96,302.35,73.24,0.36,0,2.12,false),approach(304.62,71.36,302.35,73.24,0.54,1,1.15,false),approach(291.07,82.43,299.71,74.07,0.54,1,1.15,false)]},
  {x:260.92,z:-47.22,approaches:[approach(250.5,-50.95,260.92,-47.22,0.54,0,1.88,false),approach(259.49,-51.17,260.92,-47.22,0.435,1,1.88,true),approach(261.1,-44.96,260.92,-47.22,0.435,1,1.88,true)]},
  {x:322.62,z:-394.22,approaches:[approach(323.54,-396.64,323.12,-394.1,0.54,0,1.92,false),approach(319.46,-394.79,322.12,-394.33,0.435,1,1.37,false),approach(326.17,-392.72,322.94,-393.1,0.435,1,1.43,false),approach(318.18,-373.13,321.92,-393.28,0.462,0,1.15,false)]},
  {x:-1540.75,z:-829.3,approaches:[approach(-1541.67,-822.45,-1541.31,-828.95,0.451,0,1.5,false),approach(-1581.03,-833.54,-1541.26,-829.76,0.4,1,1.33,false),approach(-1539.99,-833.09,-1540.13,-830.7,0.435,0,1.15,false)]},
  {x:242.4,z:-262.11,approaches:[approach(231.12,-266.05,242.4,-262.11,0.435,0,1.88,false),approach(228.18,-234.6,241.92,-261.18,0.346,1,1.15,false),approach(244.94,-265.91,243.54,-262.07,0.467,1,1.53,false),approach(249.26,-261.6,243.08,-260.95,0.54,0,1.32,false)]},
  {x:-128.08,z:17.68,approaches:[approach(-139.57,5.55,-127.94,17.09,0.54,0,1.56,false),approach(-126.92,19.36,-128.88,17.83,0.54,0,2.42,false),approach(-132.07,20.72,-128.88,17.83,0.54,1,1.19,false)]},
  {x:-1291.15,z:-151.12,approaches:[approach(-1302.34,-132.81,-1290.97,-151.42,0.36,0,2.23,true),approach(-1339.29,-180.92,-1290.97,-151.42,0.36,1,1.88,false),approach(-1263.05,-133.04,-1291.34,-150.81,0.36,1,1.88,false)]},
  {x:493.52,z:-886.76,approaches:[approach(497.78,-908.16,493.99,-886.69,0.391,0,1.87,false),approach(489.13,-861.43,493.04,-886.84,0.392,0,1.88,false),approach(521.91,-880.95,493.8,-885.49,0.36,1,1.4,false)]},
  {x:-969.19,z:-583.7,approaches:[approach(-959.11,-583.13,-968.84,-583.73,0.54,0,1.53,true),approach(-970.54,-581.56,-969.84,-583.96,0.435,1,1.94,false),approach(-980.16,-584.81,-969.84,-583.96,0.479,0,1.21,true)]},
  {x:-989.72,z:-413.8,approaches:[approach(-1000,-418.83,-989.59,-414.28,0.435,0,1.81,false),approach(-990.83,-400,-989.85,-413.31,0.435,1,1.38,false),approach(-976.72,-408.35,-988.43,-412.79,0.435,0,1.15,false)]},
  {x:-1373.74,z:-242.18,approaches:[approach(-1369.04,-240.63,-1374.32,-242.56,0.435,0,2.56,false),approach(-1380.17,-232.24,-1373.72,-243.72,0.36,1,3.23,false),approach(-1377.8,-244.67,-1373.72,-243.72,0.435,0,1.55,false)]},
  {x:-252.73,z:-417.44,approaches:[approach(-253.61,-420.07,-252.18,-417.79,0.56,0,1.88,false),approach(-255.27,-415.99,-253.61,-417,0.435,1,1.15,false),approach(-244.08,-400,-253.03,-415.93,0.56,0,1.15,false),approach(-248.92,-417.58,-251.41,-416.65,0.183,1,1.15,false)]},
  {x:813.24,z:-156.37,approaches:[approach(809.72,-159.76,813.24,-156.37,0.54,0,1.89,true),approach(814.95,-157.88,813.24,-156.37,0.435,1,1.88,false),approach(823.74,-144.73,812.15,-154.96,0.54,0,1.76,false)]},
  {x:-1325.29,z:-230.08,approaches:[approach(-1329.66,-230.41,-1325.83,-231.01,0.274,0,1.49,false),approach(-1337.16,-207.5,-1323.55,-230.22,0.435,1,2.89,false),approach(-1321,-230.99,-1323.55,-230.22,0.435,0,1.15,false)]},
  {x:-933.62,z:-571.54,approaches:[approach(-932.24,-575.17,-932.91,-571.83,0.36,0,1.46,false),approach(-944.47,-580.64,-934,-572.59,0.54,1,1.15,true),approach(-931.26,-567.77,-933.28,-570.38,0.54,1,1.15,false)]},
  {x:-204.84,z:-410.79,approaches:[approach(-200,-409.94,-204.84,-410.79,0.202,0,1.88,false),approach(-206.24,-404.48,-204.84,-410.79,0.36,1,1.88,true),approach(-200.84,-422.05,-204.62,-411.26,0.36,1,1.36,true),approach(-222.91,-414.2,-204.62,-411.26,0.196,0,2.02,false)]},
  {x:-1001.82,z:-590.66,approaches:[approach(-1009.16,-573.07,-1001.82,-590.66,0.36,0,1.88,true),approach(-1010.29,-593.67,-1001.38,-591.68,0.54,1,2.09,false),approach(-989.19,-586.64,-1000,-590.22,0.479,1,1.15,true)]},
  {x:986.86,z:319.11,approaches:[approach(986.43,338.52,987.99,318.81,0.36,0,2.27,true),approach(988.69,309.54,987.99,318.81,0.36,0,1.49,false),approach(993.41,318.07,987.99,318.81,0.36,1,1.15,true),approach(974.9,320.25,984.62,318.15,0.36,1,1.15,false)]},
  {x:238.88,z:223.27,approaches:[approach(235.48,218.58,240.43,224.07,0.435,0,3.51,false),approach(232.28,224.08,240.43,224.07,0.355,1,3.43,false),approach(245.96,225.16,240.52,224.9,0.419,1,1.15,false)]},
  {x:86.19,z:-33.75,approaches:[approach(97.07,-34.45,86.58,-32.93,0.56,0,1.61,false),approach(83.15,-35.12,86.58,-32.93,0.435,0,2.65,false),approach(86.75,-27.14,85.3,-32.61,0.435,1,1.15,false)]},
  {x:112.55,z:42.7,approaches:[approach(98.57,41.29,112.09,42.31,0.435,0,1.39,false),approach(110.1,46.85,111.71,43.14,0.435,1,1.15,false),approach(118.9,29.02,113.52,42.71,0.435,1,1.53,false),approach(116.42,42.63,113.52,42.71,0.435,0,1.15,true)]},
  {x:-331.01,z:-1517.32,approaches:[approach(-334.67,-1519.05,-331.01,-1517.32,0.435,0,1.88,false),approach(-331.57,-1531.6,-331.01,-1517.32,0.227,1,1.88,false),approach(-330.91,-1505.05,-331.51,-1517.6,0.268,1,2.18,false)]},
  {x:196.43,z:83.9,approaches:[approach(183.04,74.54,196.87,83.97,0.435,0,2.28,false),approach(200,81.6,196.87,83.97,0.336,1,1.57,false),approach(199.7,86.88,196.53,84.91,0.36,0,1.26,false)]},
  {x:-344.51,z:-438.95,approaches:[approach(-344.53,-429.72,-344.94,-438.76,0.294,0,1.71,false),approach(-344.02,-442.64,-344.08,-439.18,0.295,0,1.64,false),approach(-352.02,-442.4,-344.87,-439.54,0.201,1,1.33,false),approach(-321.38,-432.71,-344.18,-438.33,0.251,1,1.41,false)]},
  {x:1046.81,z:-802.74,approaches:[approach(1051.6,-800.62,1046.81,-802.74,0.435,0,1.88,false),approach(1047.47,-808.17,1047.02,-803.74,0.36,1,1.15,false),approach(1045.1,-800,1045.7,-803.17,0.36,1,2.1,false),approach(1034.23,-809.79,1046,-804.24,0.435,0,1.15,false)]},
  {x:-450.66,z:-547.91,approaches:[approach(-451.11,-540.34,-451.37,-548.4,0.435,0,2.39,false),approach(-455.32,-547.67,-451.37,-548.4,0.435,1,1.27,false),approach(-434.54,-549.77,-449.86,-547.42,0.435,1,1.17,false),approach(-450.72,-557.85,-450.06,-548.66,0.36,0,1.18,false)]},
  {x:-375.34,z:192.44,approaches:[approach(-369.18,176.26,-373.97,191.31,0.54,0,1.15,false),approach(-377.34,198.08,-376.76,193.64,0.286,0,1.15,false),approach(-373.27,196.14,-374.72,194.53,0.36,1,1.15,true)]},
  {x:-100.6,z:-335.74,approaches:[approach(-102.91,-333.54,-101.96,-336.73,0.36,0,2.44,false),approach(-93.56,-349.87,-99.24,-336.88,0.36,0,1.15,false),approach(-104.09,-338.05,-101.71,-337.5,0.435,1,1.15,false)]},
  {x:79.78,z:200.22,approaches:[approach(65.95,179.64,79.63,200,0.56,0,1.61,false),approach(70.12,207.19,79.47,202.33,0.36,1,1.15,true),approach(80.78,204.33,79.47,202.33,0.56,0,1.15,false)]},
  {x:-1076.04,z:-1513.89,approaches:[approach(-1079.19,-1513.6,-1076.04,-1513.89,0.54,0,1.89,false),approach(-1075.72,-1519.34,-1074.89,-1513.85,0.278,1,2.09,false),approach(-1072.87,-1511.7,-1074.7,-1512.16,0.54,0,1.15,false)]},
  {x:117.56,z:404.1,approaches:[approach(116.75,406.59,117.56,404.1,0.56,0,1.88,false),approach(119.82,402.86,118.01,403.18,0.56,1,1.27,true),approach(119.82,402.86,118.88,404.49,0.56,0,1.56,false)]},
  {x:442.85,z:587.32,approaches:[approach(443.28,589.42,442.14,587.04,0.481,0,2.44,false),approach(442.52,584.92,443.07,586.31,0.54,0,1.15,false),approach(438.28,586.89,441.84,586.12,0.277,1,1.15,false)]},
  {x:-1349.1,z:-186.75,approaches:[approach(-1361.87,-167.47,-1350.04,-186.9,0.435,0,1.52,false),approach(-1363.58,-195.71,-1349.56,-187.6,0.36,1,1.15,false),approach(-1327.31,-172.61,-1347.94,-185.58,0.36,1,1.15,false)]},
  {x:-1391.1,z:-244.91,approaches:[approach(-1390.52,-249.7,-1390.63,-244.97,0.36,0,1.8,false),approach(-1398.43,-244.27,-1391.99,-244.86,0.435,1,1.15,false),approach(-1384.61,-244,-1391.84,-243.4,0.435,1,2.75,false)]},
  {x:-1421.11,z:-704.3,approaches:[approach(-1418.86,-704.76,-1420.58,-704.05,0.435,0,1.49,true),approach(-1424.47,-709.55,-1421.26,-704.99,0.419,1,1.23,true),approach(-1400,-676.67,-1421.41,-703.54,0.407,1,1.47,false)]},
  {x:488.13,z:153.18,approaches:[approach(489.18,156.62,487.94,154.44,0.36,0,1.15,false),approach(487.83,148.84,488.31,151.9,0.401,0,1.15,false),approach(457.26,156.6,487.43,152.06,0.36,1,1.35,false),approach(505.71,151.81,488.86,154.32,0.269,1,1.33,false)]},
  {x:163.35,z:331.45,approaches:[approach(166.24,333,163.7,331.64,0.54,0,1.48,false),approach(159.09,337.78,163.21,330.9,0.341,1,2.28,false),approach(165.75,327.9,164.1,330.98,0.379,1,1.15,false)]},
  {x:1296.01,z:2.84,approaches:[approach(1287.87,4.6,1295.44,2.47,0.374,0,1.43,false),approach(1306.52,0,1295.67,3.44,0.287,0,2.38,false),approach(1296.03,0,1296.44,2.26,0.36,1,1.38,false)]},
  {x:-1051.59,z:-600.26,approaches:[approach(-1052.25,-596.04,-1051.6,-599.97,0.54,0,1.59,false),approach(-1048.87,-600.47,-1051.54,-600.75,0.54,1,1.88,false),approach(-1049.2,-605.04,-1049.99,-600,0.54,0,1.89,false)]},
  {x:141.33,z:-86.93,approaches:[approach(151.1,-99.87,142.11,-86.52,0.318,0,1.79,false),approach(138,-82.1,140.66,-85.97,0.339,0,1.15,false),approach(154,-81.22,141.76,-85.37,0.54,1,1.15,false)]},
  {x:956.87,z:-557.37,approaches:[approach(908.69,-570.45,957.88,-557.05,0.36,0,2.94,false),approach(964.45,-569.48,958.07,-557.47,0.299,1,1.23,false),approach(949.51,-541.97,956.18,-555.54,0.296,1,1.15,false)]},
  {x:-1401.54,z:-100.41,approaches:[approach(-1400,-99,-1401.52,-99.77,0.36,0,1.58,false),approach(-1400,-102.22,-1400.86,-100.85,0.435,1,1.15,true),approach(-1429.55,-110.13,-1401.59,-101.36,0.36,0,1.55,false)]},
  {x:-1361.52,z:-166.82,approaches:[approach(-1338.18,-152.55,-1361.87,-167.47,0.36,0,2.52,true),approach(-1371.93,-149.85,-1361.87,-167.47,0.435,1,2.27,false),approach(-1382.3,-179.83,-1361.87,-167.47,0.36,0,1.24,true),approach(-1351.55,-180.64,-1360.26,-167.22,0.435,1,1.15,true)]},
  {x:-1318.83,z:-232.9,approaches:[approach(-1316.82,-231.52,-1318.75,-231.48,0.435,0,1.83,true),approach(-1321,-230.99,-1318.75,-231.48,0.435,0,1.65,true),approach(-1297.57,-269.44,-1318.97,-234.9,0.435,1,1.15,true)]},
  {x:87.86,z:557.82,approaches:[approach(84.54,572.76,87.5,557.89,0.368,0,1.74,false),approach(90.99,545.03,88.29,557.73,0.361,0,1.71,false),approach(91.4,557.61,89.44,557.49,0.56,1,1.15,true)]},
];

// The visual lenses, drivers and pedestrians all read the same simulation
// clock, including while paused. Each change has one second of all-red.
export function signalCycle(x,z,phase,seconds,period=40){
  return (seconds+Math.floor(Math.abs(x*.37+z*.29)%40)+phase*20)%period;
}
export function signalPhase(x,z,phase,seconds){
  const t=signalCycle(x,z,phase,seconds);
  return t<16?2:t<19?1:0;
}

// Nearby cars need a continuous distance to the line to brake. Keep the
// lookup local to one cell, even at a junction shared with a flyover.
const cell=(x,z)=>Math.floor(x/8)*65536+Math.floor(z/8);
export class SignalStops {
  cells=new Map();
  stops=[];

  constructor(junctions,elevation){
    for(const {x:cx,z:cz,approaches} of junctions){
      for(const approach of approaches){
        const {x,z}=approach;
        const stop={...approach,cx,cz,y:elevation(x,z),slot:2};
        this.stops.push(stop);
        for(let a=Math.floor((x-4)/8);a<=Math.floor((x+4)/8);a++){
          for(let b=Math.floor((z-4)/8);b<=Math.floor((z+4)/8);b++){
            const key=a*65536+b;
            const list=this.cells.get(key);
            if(list)list.push(stop);else this.cells.set(key,[stop]);
          }
        }
      }
    }
  }

  setTime(seconds){
    for(const stop of this.stops){
      const t=signalCycle(stop.cx,stop.cz,stop.phase,seconds);
      stop.slot=signalPhase(stop.cx,stop.cz,stop.phase,seconds);
      stop.pedestrians=stop.twoWay&&t>=21&&t<37;
    }
  }

  // Green approaches are still junctions. Keep passing traffic in lane
  // before the signal changes and ignore a street under a flyover.
  approach(x,z,dx,dz,y){
    const nearby=this.cells.get(cell(x,z));
    if(!nearby)return;
    for(const stop of nearby){
      if(dx*stop.dx+dz*stop.dz>-.78||Math.abs(y-stop.y-.12)>.24)continue;
      const ax=x-stop.x,az=z-stop.z,along=ax*stop.dx+az*stop.dz;
      if(along>=-1&&along<=3.5&&Math.abs(ax*stop.dz-az*stop.dx)<stop.halfWidth+.1)return stop;
    }
  }

  distance(x,z,dx,dz,half,y,newcomer=false,tolerance=0){
    const nearby=this.cells.get(cell(x,z));
    if(!nearby)return Infinity;
    let remaining=Infinity;
    for(const stop of nearby){
      if(stop.slot===2||Math.abs(y-stop.y-.12)>.24)continue;
      const direction=dx*stop.dx+dz*stop.dz;
      if(direction>-.78&&(!stop.pedestrians||direction<.78))continue;
      const ax=x-stop.x,az=z-stop.z;
      if(Math.abs(ax*stop.dz-az*stop.dx)>stop.halfWidth+.035)continue;
      const along=(ax*stop.dx+az*stop.dz)*(direction>0?-1:1);
      // Let committed vehicles clear, but never introduce one on the stripes.
      const gap=along-half-.32;
      if(newcomer?along>=-half-.32:gap>=-tolerance)remaining=Math.min(remaining,gap);
    }
    return remaining;
  }

  blocks=(x,z,dx,dz,half,newcomer,y)=>this.distance(x,z,dx,dz,half,y,newcomer,.25)<=0;
}
