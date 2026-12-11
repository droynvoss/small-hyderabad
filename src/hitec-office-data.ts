import { unproject } from './geo.mjs';

export type Point = readonly [number, number];
export type Profile = 'thub' | 'galaxy' | 'skyview' | 'park-cube' | 'park-arc' | 'twitza' | 'commerzone' | 'knowledge-court' | 'knowledge-spine' | 'knowledge-magma' | 'campus-office';

export type HitecOffice = {
  id: string;
  name: string;
  lon: number;
  lat: number;
  center: Point;
  footprintIds: readonly string[];
  width: number;
  depth: number;
  height: number;
  rotation: number;
  floors: number;
  heightBasis: 'published' | 'mapped' | 'estimated';
  plan: readonly Point[];
  profile: Profile;
  aliases?: string[];
  fact?: string;
  style?: 'stone'|'fins'|'ribbon'|'diamond'|'inset';
  sign?: string;
};

function site(record: Omit<HitecOffice, 'lon' | 'lat'>): HitecOffice {
  const [lon, lat]=unproject(...record.center);
  return {...record,lon,lat};
}

export const hitecOffices: readonly HitecOffice[] = [
  site({id:'t-hub-2',name:'T-Hub 2.0',center:[-911.41,-322.835],
    footprintIds:['def1631e-4bfa-436e-97ae-94eb2d12a672'],width:4.52,depth:9.39,
    height:4.65,rotation:-.69324,floors:10,heightBasis:'estimated',profile:'thub',
    plan:[[-2.141,-4.533],[-2.141,4.84],[1.91,4.725],[2.384,-4.548]]}),
  site({id:'auro-galaxy',name:'Auro Galaxy',center:[-943.98,-349.865],
    footprintIds:['40309333-ec12-4e3b-98db-576570368bf9'],width:19.56,depth:3.89,
    height:10,rotation:-.74236,floors:25,heightBasis:'published',profile:'galaxy',sign:'AURO GALAXY',
    plan:[[9.777,-1.946],[-9.779,-1.946],[-9.777,1.946],[9.779,1.946]]}),
  site({id:'skyview-10',name:'The Skyview 10',center:[-950.905,-306.855],
    footprintIds:['140c35f2-a1f0-420c-b8ba-70835369e928'],width:4.60,depth:15.17,
    height:10.60,rotation:.14824,floors:22,heightBasis:'estimated',profile:'skyview',
    plan:[[-2.30,-7.588],[-2.30,7.578],[2.301,7.578],[2.30,-7.578]]}),
  site({id:'skyview-20',name:'The Skyview 20',center:[-950.18,-289.19],
    footprintIds:['aefc520f-9612-4273-a6e5-e35a2c9727f8'],width:4.72,depth:15.22,
    height:10.60,rotation:.13642,floors:22,heightBasis:'estimated',profile:'skyview',
    plan:[[-2.357,-7.611],[-2.357,7.61],[2.357,7.611],[2.367,-7.609]]}),
  site({id:'knowledge-park-1',name:'Sattva Knowledge Park Tower 1',center:[-912.24,-288.885],
    footprintIds:['3c6f8782-1ab3-454a-824a-a4679e2e5afb'],width:5.85,depth:5.69,
    height:10,rotation:-.69702,floors:22,heightBasis:'published',profile:'park-cube',
    plan:[[2.237,2.516],[2.798,1.785],[2.865,-1.531],[2.687,-2.087],[2.23,-2.617],[1.679,-2.886],
      [-1.473,-2.881],[-1.962,-2.733],[-2.482,-2.311],[-2.932,-1.477],[-2.98,1.145],[-2.674,2.102],[-2.178,2.586],[-1.629,2.805],[1.736,2.805]]}),
  site({id:'knowledge-park-2',name:'Sattva Knowledge Park Tower 2',center:[-907.52,-280.99],
    footprintIds:['99b2e532-5852-4026-a023-92075683f49b'],width:11.62,depth:14.34,
    height:10.5,rotation:-.13103,floors:23,heightBasis:'published',profile:'park-arc',
    plan:[[-5.634,5.695],[-5.44,6.94],[-.235,6.94],[.571,5.402],[.464,3.368],[3.206,-.927],
      [5.312,-1.789],[5.974,-3.117],[3.695,-7.396],[.276,-6.169],[-1.348,-4.946],[-3.49,-2.223],[-4.701,-.308],[-5.336,1.298],[-5.647,4.143]]}),
  site({id:'my-home-twitza',name:'My Home Twitza',center:[-951.325,-324.95],
    footprintIds:['1aa8c761-2b41-4907-9be0-f80fabff0c1c'],width:7.82,depth:5.58,
    height:8.84,rotation:.13213,floors:20,heightBasis:'estimated',profile:'twitza',sign:'TWITZA',
    plan:[[3.966,-2.782],[-3.852,-2.782],[-3.847,2.798],[3.86,2.722]]}),
  site({id:'commerzone-raidurg',name:'Commerzone Raidurg',center:[-901.53,-270.785],
    footprintIds:['de165d99-a1f9-4d0a-a184-6166ee4a6cd1'],width:10.20,depth:17.17,
    height:10,rotation:-.68388,floors:22,heightBasis:'mapped',profile:'commerzone',sign:'COMMERZONE',
    plan:[[-3.694,-9.613],[-3.694,7.481],[6.221,7.553],[6.506,2.031],[1.976,1.776],[2.001,-9.559]]}),
  site({id:'knowledge-city-court',name:'Sattva Knowledge City Orwell',sign:'ORWELL',
    aliases:['Orwell Block','Orwell 1','Orwell 2','Orwell 3','Orwell Parcel 3'],fact:'Orwell’s three office wings share a landscaped arrival court and cloud-shaped canopies.',center:[-890.36,-306.625],
    footprintIds:['1930eacd-3e56-4e13-b0aa-2f6aa74990e9'],width:12.22,depth:12.49,
    height:8.15,rotation:-.69754,floors:14,heightBasis:'estimated',profile:'knowledge-court',
    // The east wall is behind the curb of the existing service lane.
    plan:[[2.982,4.227],[6.714,4.119],[6.590,-5.432],[-5.391,-5.327],[-5.391,7.003],[.227,7.058],
      [.228,3.417],[-2.286,3.515],[-2.228,-1.818],[2.892,-2.013]]}),
  site({id:'knowledge-city-spine',name:'Sattva Knowledge City Octave',sign:'OCTAVE',
    aliases:['Octave Block','Sattva Octave'],fact:'Octave has a long blue-glass frontage and a large shared entrance court.',center:[-880.79,-324.17],
    footprintIds:['d6f16134-a210-4a91-af5b-384c0d5aa0b5'],width:6.23,depth:20.86,
    height:7.32,rotation:-.69339,floors:17,heightBasis:'estimated',profile:'knowledge-spine',
    plan:[[2.274,-10.719],[-2.76,-10.722],[-2.76,10.134],[3.468,10.134],[3.469,4.503],[.337,4.505],[.343,-7.254],[2.267,-7.254]]}),
  site({id:'knowledge-city-magma',name:'Sattva Knowledge City Magma',center:[-872.41,-321.79],
    footprintIds:['5829d936-a2c2-4a59-8736-625582bb6329'],width:11.3,depth:11.77,
    height:7.15,rotation:0,floors:17,heightBasis:'estimated',profile:'knowledge-magma',sign:'MAGMA',
    plan:[[5.81,-4.08],[3.56,-5.95],[.85,-2.69],[.02,-3.37],[-5.49,3.26],[-2.42,5.82]],
    aliases:['Magma Block','Block E1 Magma','Magma Parcel 4','Magma Knowledge City'],
    fact:'Magma is the blue-glass office block along Knowledge City Road, between Octave and Elixir. Its ground-floor frontage has cafés and restaurants.'}),
  site({id:"knowledge-city-nova",name:"Sattva Knowledge City Nova",center:[-888.11,-334.51],
    footprintIds:["9e8c91b9-a509-46fd-a873-c6853582dd56"],width:13.5,depth:13.44,height:5.02,rotation:0,floors:9,heightBasis:"estimated",profile:"campus-office",
    plan:[[-2.32,3.8],[0.47,6.02],[7.3,-1.95],[4.51,-4.23],[1.83,-1.04],[0.58,-2.01],[3.2,-5.2],[0.64,-7.42],[-6.2,0.78],[-3.58,2.95],[-2.67,1.75],[-1.47,2.78]],style:"stone",sign:"NOVA",aliases:["Novartis Knowledge City","Nova Block","Parcel 1"],fact:"Nova is the Novartis office building at the north end of Knowledge City."}),
  site({id:"knowledge-city-argus",name:"Sattva Knowledge City Argus",center:[-902.35,-315.61],
    footprintIds:["7e5fd024-20c5-4584-8f00-53793fde4b94"],width:13.53,depth:13.24,height:7.95,rotation:0,floors:18,heightBasis:"estimated",profile:"campus-office",
    plan:[[6.49,-0.51],[-1.66,-7.2],[-7.04,-0.66],[-4.47,1.45],[-1.22,-2.51],[1.78,-0.04],[-1.47,3.92],[1.11,6.04]],style:"fins",sign:"ARGUS",aliases:["Argus Block","Parcel 2","Knowledge City Gate 11"],fact:"Argus is the office block beside T-Hub, accessed from Knowledge City’s Gate 11."}),
  site({id:"avance-rover",name:"aVance Rover (H01A)",center:[-998.38,-466.79],
    footprintIds:["c45145d9-4806-4778-8181-caf9b81c4435"],width:7.5,depth:7.02,height:4.35,rotation:0,floors:10,heightBasis:"estimated",profile:"campus-office",
    plan:[[3.06,0.14],[-2.09,-3.85],[-4.44,0.38],[0.42,3.17]],style:"ribbon",sign:"ROVER",aliases:["aVance H01A","Rover Block","Phoenix aVance H01-A"],fact:"CapitaLand lists Rover with two stilt levels and seven office floors."}),
  site({id:"avance-kepler",name:"aVance Kepler (H06A)",center:[-1005.95,-471.93],
    footprintIds:["ca3cc5cd-f501-4fc6-970d-28bb05bb7d49"],width:8.52,depth:8.66,height:4.63,rotation:0,floors:10,heightBasis:"estimated",profile:"campus-office",
    plan:[[-2.74,0.27],[-4.16,2.77],[0.87,5.09],[3.82,-0.47],[4.36,-1.13],[1.77,-3.57],[0.02,-1.63],[-1.21,-1.6]],style:"fins",sign:"KEPLER",aliases:["aVance H06A","Kepler Block","Phoenix aVance H06A"],fact:"Kepler stands along the internal drive between Astro and Rover."}),
  site({id:"avance-astro",name:"aVance Astro (H08)",center:[-1017.01,-467.63],
    footprintIds:["3bbefca3-cf6e-4f52-9df4-f71714d624f3"],width:8.25,depth:9.120000000000001,height:3.75,rotation:0,floors:9,heightBasis:"estimated",profile:"campus-office",
    plan:[[1.69,3.95],[4.73,0.52],[-1.69,-5.17],[-3.52,-3.11],[-0.86,-0.75],[-2.07,0.61]],style:"stone",sign:"ASTRO",aliases:["aVance H08","Astro Block","Phoenix aVance H08"],fact:"Astro sits on the western side of the campus, north of H09."}),
  site({id:"avance-atlas",name:"aVance Atlas (H06)",center:[-997.27,-477.35],footprintIds:["2a36fb86-eeda-4a73-b4c3-9937c0a7e3a8"],
    width:13.89,depth:11.35,height:4.41,rotation:0,floors:10,heightBasis:'estimated',profile:'campus-office',
    plan:[[3.46,1.94],[4.99,0.3],[-3.18,-7.32],[-8.9,-1.19],[-3.3,4.03],[0.65,-0.21],[1.29,0.39],[1.53,0.14]],style:"ribbon",sign:"ATLAS",aliases:["aVance H06","Atlas Block","Phoenix aVance H06"],
    fact:"Atlas is the broad northern office block. CapitaLand lists seven office floors above the ground and stilt levels."}),
  site({id:"knowledge-city-elixir",name:"Sattva Knowledge City Elixir",center:[-877.92,-313.47],footprintIds:["cd6c0e02-7416-40cf-91d9-0df24dce1c73"],
    width:4.97,depth:5.76,height:3.48,rotation:0,floors:7,heightBasis:'estimated',profile:'campus-office',
    plan:[[-1.26,2.84],[1.88,-1.08],[1.56,-1.33],[1.85,-1.69],[0.34,-2.92],[-3.09,1.35]],style:"diamond",sign:"ELIXIR",aliases:["Elixir Tower","Knowledge City Gate 6"],
    fact:"Elixir is the lower amenities building at Gate 6, home to The Quorum and district150."}),
  site({id:'knowledge-city-opel',name:'Sattva Knowledge City Opel',center:[-896.85,-324.72],
    footprintIds:['a1433a6a-643d-40d5-bbdb-538434f9c60e'],width:8.78,depth:8.24,height:7.08,rotation:0,floors:13,heightBasis:'estimated',profile:'campus-office',
    plan:[[3.89,2.02],[-2.43,-3.31],[-4.89,-0.4],[1.43,4.93]],style:'inset',sign:'OPEL',aliases:['Opel Block','Opal Block','Parcel 5','Goldman Sachs Knowledge City','Citco Knowledge City'],
    fact:'At Gate 11, Opel has a blue glass façade with a square opening framed high above the entrance.'}),
];
