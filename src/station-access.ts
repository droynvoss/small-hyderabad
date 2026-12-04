import { kazipetBridge, railStationById, railStationPoint } from './rail-station-sites';
import { ameerpetEntrances, lbNagarArms, lbNagarDmartWalk, mgbsEntrances, rathifileEntrance, rathifileSkywalk, westMgbsFootpath, westMgbsSkywalk,
  type StationAccessGeometry, type StationAccessId } from './station-access-points';
import { stationWalk } from './nampally-layout';
import { mmtsApproach } from './lakdikapul-layout';
import { mountIcons } from './ui-icons';
import { uppalDeckRing, uppalLandings } from './uppal-layout';

type StationItem={id:string;name:string;description?:string;geometry?:StationAccessGeometry};
type StationAccess={items:StationItem[];sources:[name:string,url:string][];note:string};

const junction=railStationById.get('rail-secunderabad-junction')!;
const kazipetEnds=[kazipetBridge.min,kazipetBridge.max].map(x=>railStationPoint(junction,[x,kazipetBridge.along]));
const railSide=(across:number,along:number):StationAccessGeometry=>({
  kind:'pins',points:[[...railStationPoint(junction,[across,along]),.24]],
});
const metroData:[string,string]=['Contains data provided by Hyderabad Metro Rail Ltd.','https://hmrl.co.in/open-data/'];
const gate=(id:string,name:string,{lift,stairs}:typeof rathifileEntrance,description=''):StationItem=>({
  id,name,
  description:`Circle for lift, diamond for stairs and escalator. ${description}`.trim(),
  geometry:{kind:'entrances',points:[[...lift,1.52],[...stairs,.57]]},
});
const nampallyWalk:StationAccessGeometry={
  kind:'walkway',points:stationWalk.map(([x,z])=>[x,z,.17]),
};
const nampallySources:[string,string][]=[
  ['Nampally metro station and street access','https://ltmetro.com/stations/nampally/'],
  ['South Central Railway redevelopment walkthrough','https://www.youtube.com/watch?v=sz9yjG-vp0U'],
];
const lakdikapulSources:[string,string][]=[
  ['Lakdi-ka-Pul station directory','https://ltmetro.com/stations/lakdi-ka-pul/'],
  ['Hyderabad Metro network map','https://ltmetro.com/wp-content/uploads/2025/01/HMRRouteMap_new.pdf'],
];
const stationAccess:Record<StationAccessId,StationAccess>={
  'metro-ameerpet':{
    items:[
      {id:'red-blue-interchange',name:'Red and Blue platforms',
        description:'The Red Line toward Miyapur or LB Nagar is above the Blue Line toward Nagole or Raidurg. Follow transfer signs between levels.',
        geometry:{kind:'platforms',lines:['metro-red','metro-blue']}},
      gate('ameerpet-arm-a','Arm A',ameerpetEntrances[0],'Miyapur-bound side, Panjagutta end.'),
      gate('ameerpet-arm-b','Arm B',ameerpetEntrances[1],'Miyapur-bound side, S.R. Nagar end.'),
      gate('ameerpet-arm-c','Arm C',ameerpetEntrances[2],'Panjagutta-bound side, S.R. Nagar end.'),
      gate('ameerpet-arm-d','Arm D',ameerpetEntrances[3],'Panjagutta-bound side, Panjagutta end.'),
      {id:'ameerpet-transport',name:'Bus stop and parking',
        description:'The operator lists a bus stop within walking distance of Arm D and parking on the Arm B side. Maitrivanam is listed as a nearby landmark.'},
    ],
    sources:[
      ['L&T Metro station directory','https://ltmetro.com/stations/ameerpet/'],
      ['L&T Metro street-level plan','https://ltmetro.com/wp-content/uploads/2025/01/LT_StationPage_Ameerpet_Street-Level_Image.png'],
      ['HMRL interchange inspection','https://hmrl.co.in/wp-content/uploads/2023/04/13.08.2017-Inspection-Media-Release.pdf'],
      metroData,
    ],
    note:'Entrance pins use the January 2026 HMRL feed. Check station signs for street directions, platform numbers and current access.',
  },
  'metro-nampally':{
    items:[
      {id:'nampally-rail-transfer',name:'Walk to Hyderabad Deccan',
        description:'Use the railway-station side of the metro and continue west at street level along Station Road.',
        geometry:nampallyWalk},
      {id:'nampally-lifts',name:'Street lifts',
        description:'The operator lists lifts at Arm B on the Lakdikapul-bound side and Arm D on the Gandhi Bhavan-bound side.'},
    ],
    sources:nampallySources,
    note:'The highlighted approach is schematic. Follow the temporary railway signs when you reach the works.',
  },
  'rail-hyderabad-deccan-nampally':{
    items:[
      {id:'hyderabad-deccan-metro-transfer',name:'Walk to Nampally metro',
        description:'Continue east from the station forecourt to Public Garden Road for the Red Line.',
        geometry:nampallyWalk},
    ],
    sources:nampallySources,
    note:'Use the signed passenger entrance during redevelopment.',
  },
  'metro-lakdi-ka-pul':{
    items:[
      {id:'lakdikapul-red-line',name:'Red Line platforms',
        description:'Trains run toward Miyapur and LB Nagar.',
        geometry:{kind:'platforms',lines:['metro-red']}},
      {id:'lakdikapul-lifts',name:'Street lifts and escalators',
        description:'The operator lists lifts and escalators at Arm A on the Ameerpet side and Arm C on the Nampally side.'},
      {id:'lakdikapul-bus',name:'Nearby bus stops',
        description:'The operator lists stops within walking distance of Arms A and D.'},
      {id:'lakdikapul-mmts',name:'Lakdikapul MMTS street approach',
        description:'Walk west toward the road bridge and use the railway entrance beside it.',
        geometry:{kind:'walkway',points:mmtsApproach.map(([x,z])=>[x,z,.12])}},
    ],
    sources:lakdikapulSources,
    note:'The highlighted path shows the street approach immediately outside the railway station. Follow the signs for your metro exit.',
  },
  'rail-lakdi-ka-pul':{
    items:[
      {id:'lakdikapul-rail-approach',name:'Railway entrance approach',
        description:'The platform stairs and covered footbridge are next to the road bridge. The Red Line station lies farther east.',
        geometry:{kind:'walkway',points:mmtsApproach.map(([x,z])=>[x,z,.12])}},
    ],
    sources:lakdikapulSources,
    note:'The highlighted path shows the street approach beside the bridge.',
  },
  'metro-mahatma-gandhi-bus-station':{
    items:[
      {id:'red-green-interchange',name:'Red and Green platforms',
        description:'Change lines inside the fare-paid station. The Green Line platforms are above the Red Line platforms.',
        geometry:{kind:'platforms',lines:['metro-red','metro-green']}},
      gate('mgbs-arm-a','Arm A · Bus terminal',mgbsEntrances[0]),
      gate('mgbs-arm-b','Arm B · Chaderghat',mgbsEntrances[1]),
      {id:'mgbs-west-skywalk',name:'West waterfront skywalk',
        description:'The covered western approach links the metro concourse to the bus station side.',
        geometry:westMgbsSkywalk},
      {id:'mgbs-west-footpath',name:'West approach footpath',
        description:'The mapped street-level path approaches the western end of the elevated skywalk.',
        geometry:westMgbsFootpath},
      {id:'mgbs-bus-terminal',name:'MGBS bus terminal',
        description:'HMRL documents a passenger entrance served by lifts and escalators. TGSRTC identifies an entrance walkway to Platform 1. Follow terminal signs for the current boarding bay.',
        geometry:{kind:'pins',points:[[208,300,.24]]}},
    ],
    sources:[
      ['HMRL interchange layout','https://hmrl.co.in/wp-content/uploads/2025/06/2020-02-06-MGBS-Interchange-Station-Write-up.pdf'],
      ['L&T Metro station directory','https://ltmetro.com/stations/m-g-bus-station/'],
      ['L&T Metro street-level plan','https://ltmetro.com/wp-content/uploads/2025/01/LT_StationPage_MGBS_Street-Level_Image-1.png'],
      ['TGSRTC terminal circulation','https://www.tgsrtc.telangana.gov.in/pdf/MGBS%20P%20Digital%20Screens%20Tender%20Document%20AUG%202024.pdf#page=22'],
      ['OpenStreetMap west skywalk','https://www.openstreetmap.org/way/771971560'],
      ['OpenStreetMap west footpath','https://www.openstreetmap.org/way/771971561'],
      metroData,
    ],
    note:'Entrance pins use the January 2026 HMRL feed. Check station signs for current access, lift availability and bay numbers.',
  },
  'metro-l-b-nagar':{
    items:[
      gate('lb-nagar-arm-a','Arm A · Victoria Memorial side',lbNagarArms.A,
        'This side serves D-Mart and the local streets toward Saroornagar. The operator lists a bus stop within walking distance.'),
      {id:'lb-nagar-arm-b',name:'Arm B · Victoria Memorial side',
        description:'Stairs and an escalator serve the Victoria Memorial end of this side. The operator opened the escalator in September 2023.',
        geometry:{kind:'pins',points:[[...lbNagarArms.B.stairs,.57]]}},
      gate('lb-nagar-arm-c','Arm C · Hayathnagar side',lbNagarArms.C,
        'The operator lists a nearby bus stop. Check local signs for services toward Hayathnagar.'),
      {id:'lb-nagar-arm-d',name:'Arm D · LB Nagar Circle end',
        description:'Stair entrance on the Hayathnagar-bound side. The operator lists first aid at this arm.',
        geometry:{kind:'pins',points:[[...lbNagarArms.D.stairs,.57]]}},
      {id:'lb-nagar-dmart-footpath',name:'D-Mart approach path',
        description:'The short mapped footpath leads from the service road to the D-Mart frontage.',
        geometry:lbNagarDmartWalk},
    ],
    sources:[
      ['L&T Metro station directory','https://ltmetro.com/stations/lb-nagar/'],
      ['L&T Metro street-level plan','https://ltmetro.com/wp-content/uploads/2025/01/LT_StationPage_LB-Nagar_Street-Level_Image.png'],
      ['L&T Metro Arm B escalator opening','https://ltmetro.com/wp-content/uploads/2025/01/Press-Release_02-09-2023-Hyderabad-Metro-Rail-to-Open-the-Escalator-at-LB-Nagar-Metro-Station-1.pdf'],
      ['OpenStreetMap frontage footpath','https://www.openstreetmap.org/way/1457463398'],
    ],
    note:'The platform canopy and arm positions are modelled from the operator’s street plan and mapped station geometry. Follow station signs for current access.',
  },
  'metro-uppal':{
    items:[
      {id:'uppal-skywalk',name:'Circular skywalk',
        description:'The elevated loop connects the metro concourse with six street approaches around Uppal Junction.',
        geometry:{kind:'walkway',levelAt:[[1011.06,38.63]],roof:.32,
          points:uppalDeckRing.map(([x,z])=>[x,z,.70])}},
      ...uppalLandings.map(({name,street},index):StationItem=>({
        id:'uppal-landing-'+(index+1),name,geometry:{kind:'pins',points:[[...street,.22]]},
      })),
    ],
    sources:[
      ['HMRL skywalk and interchange release','https://hmrl.co.in/wp-content/uploads/2025/05/2025-03-03-Skywalks-from-Metro-stations-to-commercial-and-residential-complexes.pdf'],
      ['L&T Metro station directory','https://ltmetro.com/stations/uppal-bus/'],
      ['Mapped skywalk alignment','https://www.openstreetmap.org/way/1350815290'],
      metroData,
    ],
    note:'Pins show street landings. Follow local signs for current bus stops during junction works.',
  },
  'rail-secunderabad-junction':{
    items:[
      {id:'secunderabad-north',name:'Platform 1 side',
        description:'North side of the station. Check local signs for the entrance in service during redevelopment. Platform access is ticketed.',
        geometry:railSide(11.55,-3.6)},
      {id:'secunderabad-south',name:'Platform 10 side',
        description:'South side of the station. A railway works update records a completed approach road and ground-floor arrival and departure areas on this side. Platform access is ticketed.',
        geometry:railSide(-21.6,-1.9)},
      gate('secunderabad-east-arm-c','Secunderabad East · Arm C',rathifileEntrance,
        'This is the Blue Line arm toward the railway station and Rathifile.'),
      {id:'secunderabad-rathifile-skywalk',name:'Rathifile skywalk',
        description:'The existing Arm C skywalk bends across Railway Station Road and lands by the Railway Reservation Complex and Rathifile bus terminal.',
        geometry:rathifileSkywalk},
      {id:'secunderabad-east-connection',name:'Rathifile bus terminal',
        description:'The Blue Line station lists Arm C toward the railway station and Rathifile. The existing metro footbridge serves the Rathifile side. Follow current signs for the remaining street connection.',
        geometry:{kind:'pins',points:[[422.216,-330.363,.24]]}},
      {id:'secunderabad-west-connection',name:'Secunderabad West',
        description:'Green Line station west of the junction. Follow street signs for this transfer.',
        geometry:{kind:'pins',points:[[366.76,-320.38,.24]]}},
      {id:'secunderabad-kazipet-footbridge',name:'Kazipet-end footbridge',
        description:'The August 2026 railway update lists this bridge as completed. Its mapped span crosses Platforms 1 through 10. Station signs determine access during the works.',
        geometry:{kind:'walkway',roof:.90,levelAt:kazipetEnds,
          points:kazipetEnds.map(point=>[...point,kazipetBridge.height]),
        }},
      {id:'secunderabad-works',name:'Bridge and concourse works',
        description:'The August 2026 railway update lists the Kazipet-end footbridge as completed and other bridge, skywalk and concourse works separately. A November 2026 planning deck describes the integrated East–West corridor as a proposal.'},
    ],
    sources:[
      ['Railways status update, August 2026','https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU2846_VOrc6F.pdf'],
      ['South Central Railway, September 2026','https://scr.indianrailways.gov.in/documents/press-release/preview/1783'],
      ['L&T Metro Arm C directory','https://ltmetro.com/stations/secunderabad-east/'],
      ['L&T Metro street-level plan','https://ltmetro.com/wp-content/uploads/2025/01/LT_StationPage_Secunderabad-East_Street-Level_Image.png'],
      ['IRC corridor planning deck, November 2026','https://irc.nic.in/admnis/admin/showimg.aspx?ID=3547#page=5'],
      ['OpenStreetMap Kazipet-end bridge','https://www.openstreetmap.org/way/1545679909'],
      ['OpenStreetMap Rathifile bus terminal','https://www.openstreetmap.org/node/6685486347'],
      metroData,
    ],
    note:'The Rathifile alignment is traced from aerial imagery and heights are modelled. Station approaches and platform access can change during construction.',
  },
};

export function renderStationAccess(target:HTMLElement,id:StationAccessId,select:(geometry?:StationAccessGeometry)=>boolean){
  const {items,sources,note}=stationAccess[id];
  const fragment=document.createDocumentFragment();
  const list=document.createElement('ul');
  const status=document.createElement('p');
  status.className='station-access-notice';
  status.setAttribute('role','status');
  status.hidden=true;
  list.className='station-access-list';
  const controls:HTMLButtonElement[]=[];
  for(const item of items){
    const row=document.createElement('li');
    row.className='station-access-item';
    if(item.geometry){
      const button=document.createElement('button');
      button.type='button';
      const icon=document.createElement('span');
      icon.dataset.icon='map-pin';
      button.append(icon,item.name);
      button.dataset.accessId=item.id;
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>{
        const showing=button.getAttribute('aria-pressed')==='true';
        const changed=select(showing?undefined:item.geometry);
        for(const control of controls)control.setAttribute('aria-pressed',String(changed&&!showing&&control===button));
        status.hidden=showing||!changed;
        status.textContent=!showing&&changed?'Highlighted on the map.':'';
      });
      controls.push(button);
      row.append(button);
    }else{
      const heading=document.createElement('h3');
      heading.textContent=item.name;
      row.append(heading);
    }
    if(item.description){
      const description=document.createElement('p');
      description.textContent=item.description;
      row.append(description);
    }
    list.append(row);
  }
  const mapNote=document.createElement('p');
  mapNote.className='station-access-notice';
  mapNote.textContent=note;
  const references=document.createElement('details');
  references.className='station-access-sources';
  const summary=document.createElement('summary');
  const caret=document.createElement('span');
  caret.dataset.icon='caret-right';
  summary.append(caret,'Sources');
  references.append(summary);
  const links=document.createElement('ul');
  for(const [name,url] of sources){
    const item=document.createElement('li'),link=document.createElement('a');
    link.href=url;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent=name;
    item.append(link);
    links.append(item);
  }
  references.append(links);
  fragment.append(list,status,mapNote,references);
  target.replaceChildren(fragment);
  mountIcons(target);
}

