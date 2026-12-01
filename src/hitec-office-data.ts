import { unproject } from './geo.mjs';

export type Point = readonly [number, number];
export type Profile = 'thub' | 'galaxy' | 'skyview' | 'park-cube' | 'park-arc' | 'twitza' | 'commerzone' | 'knowledge-court' | 'knowledge-spine';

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
    height:10,rotation:-.74236,floors:25,heightBasis:'published',profile:'galaxy',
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
    height:8.84,rotation:.13213,floors:20,heightBasis:'estimated',profile:'twitza',
    plan:[[3.966,-2.782],[-3.852,-2.782],[-3.847,2.798],[3.86,2.722]]}),
  site({id:'commerzone-raidurg',name:'Commerzone Raidurg',center:[-901.53,-270.785],
    footprintIds:['de165d99-a1f9-4d0a-a184-6166ee4a6cd1'],width:10.20,depth:17.17,
    height:10,rotation:-.68388,floors:22,heightBasis:'mapped',profile:'commerzone',
    plan:[[-3.694,-9.613],[-3.694,7.481],[6.221,7.553],[6.506,2.031],[1.976,1.776],[2.001,-9.559]]}),
  site({id:'knowledge-city-court',name:'Sattva Knowledge City · courtyard block',center:[-890.36,-306.625],
    footprintIds:['1930eacd-3e56-4e13-b0aa-2f6aa74990e9'],width:12.22,depth:12.49,
    height:8.15,rotation:-.69754,floors:18,heightBasis:'estimated',profile:'knowledge-court',
    plan:[[2.982,4.227],[6.831,4.119],[6.707,-5.432],[-5.391,-5.327],[-5.391,7.003],[.227,7.058],
      [.228,3.417],[-2.286,3.515],[-2.228,-1.818],[2.892,-2.013]]}),
  site({id:'knowledge-city-spine',name:'Sattva Knowledge City · long block',center:[-880.79,-324.17],
    footprintIds:['d6f16134-a210-4a91-af5b-384c0d5aa0b5'],width:6.23,depth:20.86,
    height:7.32,rotation:-.69339,floors:16,heightBasis:'estimated',profile:'knowledge-spine',
    plan:[[2.274,-10.719],[-2.76,-10.722],[-2.76,10.134],[3.468,10.134],[3.469,4.503],[.337,4.505],[.343,-7.254],[2.267,-7.254]]}),
];
