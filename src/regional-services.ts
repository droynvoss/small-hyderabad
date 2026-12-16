import type { ExpressService } from './express-time.ts';
import type { ExpressRollingStock } from './secunderabad-rolling-stock.ts';

// Public timetable and rake references, checked 2026-12-16:
// https://erail.in/train-enquiry/<number> and https://radar.railjournal.in/Trains/<number>/
// SCR PR 230's revised stop table retains Malkajgiri on 67776 (08:39–08:40).
// https://scr.indianrailways.gov.in/documents/press-release/preview/1733
// Edge crossings interpolate the next off-map call. Three-minute terminal
// display windows stay internal. The first arrival and last departure are hidden.
const daily=[0,1,2,3,4,5,6] as const;
const exceptWednesday=[0,1,2,4,5,6] as const;
const exceptThursday=[0,1,2,3,5,6] as const;
const exceptSaturday=[0,1,2,3,4,5] as const;
const [GDPL,BMO,BOZ,ALW,CVB,AMQ,RKO,SFX,DYE,MJF,LGDH]=[
  'gundla-pochampally','bolarum','bolarum-bazaar','alwal','cavalry-barracks','ammuguda',
  'ramakistapuram-gate','safilguda','dayanand-nagar','malkajgiri','lalaguda-gate',
];
const [STPD,ATC,JOO,VAR,KCG,MXT,DQR,YKA,HPG,FM,NSVP,BDVL,UR]=[
  'sitaphalmandi','arts-college','jamai-osmania','vidyanagar','kacheguda','malakpet',
  'dabirpura','yakutpura','huppuguda','falaknuma','npa-shivaram-pally','budvel','umdanagar',
];
const [LPI,HFZ,SNF,BMT,SC,MLY,CHZ]=[
  'lingampalli','hafeezpet','sanat-nagar','begumpet','secunderabad-junction','moula-ali','charlapalli',
];
const [N,W,S,E]=['north-edge','west-edge','south-edge','east-edge'];

// Share the immutable vehicle order between trips using the same rake.
function unit(consist:'memu'|'demu',coaches:8|12){
  const formation=Array.from({length:coaches},(_,i):ExpressRollingStock=>
    i===0||i===coaches-1?`${consist}-cab`:`${consist}-trailer`);
  return {consist,coaches,formation};
}
function general(coaches:number){
  const formation:ExpressRollingStock[]=['wap4',...Array<ExpressRollingStock>(coaches).fill('icf-general')];
  return {consist:'icf',engine:'wap4',coaches,formation} as const;
}
const icf10=general(10),icf24=general(24);
const lhb20={consist:'lhb',engine:'wag9',coaches:20,formation:[
  'wag9','lhb-power',...Array<ExpressRollingStock>(18).fill('lhb-general'),'lhb-brake',
]} as const;
const memu8=unit('memu',8),memu12=unit('memu',12),demu8=unit('demu',8);

function passenger(number:string,origin:string,destination:string,stock:typeof icf10|typeof lhb20|typeof memu8,
  corridor:ExpressService['corridor'],days:ExpressService['days'],stops:ExpressService['stops']):ExpressService {
  const kind=stock.consist==='memu'?'MEMU Passenger':stock.consist==='demu'?'DEMU Passenger':'Passenger';
  return {number,origin,destination,name:`${origin}–${destination} ${kind}`,kind,operator:'South Central Railway',
    ...stock,corridor,days,from:'2026-12-16',stops};
}

export const regionalServices:readonly ExpressService[]=[
  passenger('57301','Kacheguda','Medak',icf24,'north-south',daily,[
    [KCG,'07:47','07:50'],[VAR,'07:52','07:53'],[JOO,'07:54','07:55'],[ATC,'07:56','07:57'],[STPD,'07:59','08:00'],
    [LGDH,'08:04','08:05'],[MJF,'08:09','08:10'],[DYE,'08:12','08:13'],[SFX,'08:14','08:15'],[RKO,'08:17','08:18'],
    [AMQ,'08:20','08:21'],[CVB,'08:24','08:25'],[ALW,'08:26','08:27'],[BOZ,'08:29','08:30'],[BMO,'08:34','08:35'],
    [GDPL,'08:39','08:40'],[N,'08:43']
  ]),
  passenger('57302','Medak','Kacheguda',icf24,'north-south',daily,[
    [N,'18:32'],[GDPL,'18:44','18:45'],[BMO,'18:49','18:50'],[BOZ,'18:54','18:55'],[ALW,'18:59','19:00'],
    [CVB,'19:09','19:10'],[AMQ,'19:12','19:13'],[RKO,'19:14','19:15'],[SFX,'19:17','19:18'],[DYE,'19:19','19:20'],
    [MJF,'19:34','19:35'],[LGDH,'19:39','19:40'],[STPD,'19:44','19:45'],[ATC,'19:46','19:47'],[JOO,'19:48','19:49'],
    [VAR,'19:50','19:51'],[KCG,'20:25','20:28']
  ]),
  passenger('57411','Guntakal','Bodhan',icf10,'north-south',daily,[
    [S,'14:05'],[UR,'14:09','14:10'],[BDVL,'14:15','14:16'],[FM,'14:40','14:41'],[HPG,'14:44','14:45'],
    [YKA,'14:47','14:48'],[DQR,'14:49','14:50'],[MXT,'14:51','14:52'],[KCG,'15:10','15:20'],[VAR,'15:22','15:23'],
    [JOO,'15:24','15:25'],[ATC,'15:26','15:27'],[STPD,'15:29','15:30'],[LGDH,'15:34','15:35'],[MJF,'16:03','16:05'],
    [DYE,'16:06','16:07'],[SFX,'16:08','16:09'],[RKO,'16:10','16:11'],[AMQ,'16:12','16:13'],[CVB,'16:19','16:20'],
    [ALW,'16:21','16:22'],[BOZ,'16:23','16:24'],[BMO,'16:29','16:30'],[GDPL,'16:39','16:40'],[N,'16:48']
  ]),
  passenger('57412','Kacheguda','Guntakal',icf10,'south',daily,[
    [KCG,'11:42','11:45'],[MXT,'11:47','11:48'],[DQR,'11:50','11:51'],[YKA,'11:53','11:54'],[HPG,'11:57','11:58'],
    [FM,'11:59','12:00'],[BDVL,'12:07','12:08'],[UR,'12:15','12:16'],[S,'12:19']
  ]),
  passenger('57414','Bodhan','Kacheguda',icf10,'north-south',daily,[
    [N,'09:33'],[GDPL,'09:38','09:39'],[BMO,'09:49','09:50'],[BOZ,'09:52','09:53'],[ALW,'09:54','09:55'],
    [CVB,'10:00','10:01'],[AMQ,'10:02','10:03'],[RKO,'10:05','10:06'],[SFX,'10:07','10:08'],[DYE,'10:09','10:10'],
    [MJF,'10:19','10:20'],[LGDH,'10:22','10:23'],[STPD,'10:35','10:36'],[ATC,'10:38','10:39'],[JOO,'10:40','10:41'],
    [VAR,'10:42','10:43'],[KCG,'11:30','11:33']
  ]),
  passenger('57606','Vikarabad','Kacheguda',lhb20,'west-south',daily,[
    [W,'11:40'],[LPI,'11:54','11:55'],[HFZ,'12:04','12:05'],[SNF,'12:14','12:15'],[BMT,'12:24','12:25'],
    [SC,'12:55','13:00'],[STPD,'13:05','13:06'],[KCG,'13:45','13:48']
  ]),
  passenger('67759','Secunderabad','Chittapur',memu12,'through',daily,[
    [SC,'17:57','18:00'],[BMT,'18:11','18:12'],[SNF,'18:21','18:22'],[HFZ,'18:34','18:35'],[LPI,'18:44','18:45'],
    [W,'18:51']
  ]),
  passenger('67760','Chittapur','Secunderabad',memu12,'through',daily,[
    [W,'07:55'],[LPI,'08:09','08:10'],[HFZ,'08:19','08:20'],[SNF,'08:29','08:30'],[BMT,'08:39','08:40'],
    [SC,'09:30','09:33']
  ]),
  passenger('67761','Secunderabad','Warangal',memu12,'through',daily,[
    [SC,'09:32','09:35'],[MLY,'09:49','09:50'],[CHZ,'09:59','10:00'],[E,'10:08']
  ]),
  passenger('67762','Warangal','Secunderabad',memu12,'through',daily,[
    [E,'16:21'],[CHZ,'16:28','16:30'],[MLY,'16:39','16:40'],[SC,'17:55','17:58']
  ]),
  passenger('67763','Secunderabad','Kazipet',memu12,'through',daily,[
    [SC,'18:57','19:00'],[MLY,'19:14','19:15'],[CHZ,'19:24','19:25'],[E,'19:33']
  ]),
  passenger('67764','Kazipet','Secunderabad',memu12,'through',daily,[
    [E,'07:56'],[CHZ,'08:04','08:05'],[MLY,'08:19','08:20'],[SC,'09:10','09:13']
  ]),
  passenger('67775','Kacheguda','Miryalaguda',memu12,'east-south-via-malkajgiri',daily,[
    [KCG,'18:32','18:35'],[VAR,'18:37','18:38'],[JOO,'18:39','18:40'],[ATC,'18:41','18:42'],[STPD,'18:43','18:44'],
    [MJF,'18:54','18:55'],[CHZ,'19:34','19:35'],[E,'19:43']
  ]),
  passenger('67776','Miryalaguda','Kacheguda',memu12,'east-south-via-malkajgiri',daily,[
    [E,'08:07'],[CHZ,'08:15','08:16'],[MJF,'08:39','08:40'],[STPD,'08:54','08:55'],[ATC,'08:57','08:58'],
    [JOO,'09:00','09:01'],[VAR,'09:04','09:05'],[KCG,'10:20','10:23']
  ]),
  passenger('67779','Kacheguda','Nadikude',memu8,'east-south-via-malkajgiri',exceptSaturday,[
    [KCG,'09:17','09:20'],[VAR,'09:22','09:23'],[JOO,'09:24','09:25'],[ATC,'09:26','09:27'],[STPD,'09:29','09:30'],
    [MJF,'09:38','09:40'],[CHZ,'10:09','10:10'],[E,'10:18']
  ]),
  passenger('67780','Nadikude','Kacheguda',memu8,'east-south-via-malkajgiri',exceptSaturday,[
    [E,'20:01'],[CHZ,'20:09','20:10'],[MJF,'20:44','20:45'],[LGDH,'20:46','20:47'],[STPD,'20:52','20:53'],
    [ATC,'20:54','20:55'],[JOO,'20:56','20:57'],[VAR,'20:59','21:00'],[KCG,'21:15','21:18']
  ]),
  passenger('67781','Kacheguda','Mahbubnagar',memu8,'south',daily,[
    [KCG,'21:42','21:45'],[MXT,'21:46','21:47'],[DQR,'21:49','21:50'],[YKA,'21:51','21:52'],[HPG,'21:54','21:55'],
    [FM,'21:59','22:00'],[BDVL,'22:06','22:07'],[UR,'22:14','22:15'],[S,'22:18']
  ]),
  passenger('67782','Mahbubnagar','Kacheguda',memu8,'south',daily,[
    [S,'07:56'],[UR,'07:59','08:00'],[BDVL,'08:09','08:10'],[NSVP,'08:14','08:15'],[FM,'08:29','08:30'],
    [HPG,'08:32','08:33'],[YKA,'08:35','08:36'],[DQR,'08:38','08:39'],[MXT,'08:41','08:42'],[KCG,'09:10','09:13']
  ]),
  passenger('67785','Falaknuma','Wadi',memu12,'west-south',daily,[
    [FM,'04:57','05:00'],[HPG,'05:02','05:03'],[YKA,'05:06','05:07'],[DQR,'05:08','05:09'],[MXT,'05:11','05:12'],
    [KCG,'05:13','05:15'],[VAR,'05:19','05:20'],[JOO,'05:21','05:22'],[ATC,'05:23','05:24'],[STPD,'05:25','05:26'],
    [SC,'05:48','05:50'],[BMT,'06:04','06:05'],[SNF,'06:14','06:15'],[HFZ,'06:24','06:25'],[LPI,'06:34','06:35'],
    [W,'06:42']
  ]),
  passenger('67786','Wadi','Kacheguda',memu12,'west-south',daily,[
    [W,'16:13'],[LPI,'16:24','16:25'],[HFZ,'16:34','16:35'],[SNF,'16:44','16:45'],[BMT,'16:54','16:55'],
    [SC,'17:45','17:50'],[STPD,'17:54','17:55'],[ATC,'17:56','17:57'],[JOO,'17:58','17:59'],[VAR,'18:01','18:02'],
    [KCG,'18:20','18:23']
  ]),
  passenger('67787','Kacheguda','Raichur',memu12,'south',daily,[
    [KCG,'10:32','10:35'],[MXT,'10:37','10:38'],[DQR,'10:39','10:40'],[YKA,'10:41','10:42'],[HPG,'10:44','10:45'],
    [FM,'10:49','10:50'],[NSVP,'10:54','10:55'],[BDVL,'10:59','11:00'],[UR,'11:07','11:08'],[S,'11:11']
  ]),
  passenger('67788','Raichur','Kacheguda',memu12,'south',daily,[
    [S,'20:53'],[UR,'20:59','21:00'],[BDVL,'21:11','21:12'],[NSVP,'21:15','21:16'],[FM,'21:29','21:30'],
    [HPG,'21:31','21:32'],[YKA,'21:33','21:34'],[DQR,'21:35','21:36'],[MXT,'21:39','21:40'],[KCG,'22:10','22:13']
  ]),
  passenger('77601','Kacheguda','Nizamabad',demu8,'north-south',daily,[
    [KCG,'09:47','09:50'],[STPD,'09:59','10:00'],[MJF,'10:09','10:10'],[BMO,'10:24','10:25'],[N,'10:35']
  ]),
  passenger('77602','Nizamabad','Kacheguda',demu8,'north-south',daily,[
    [N,'17:14'],[BMO,'17:24','17:25'],[MJF,'17:59','18:00'],[STPD,'18:14','18:15'],[KCG,'18:55','18:58']
  ]),
  passenger('77603','Kacheguda','Medak',demu8,'north-south',daily,[
    [KCG,'19:07','19:10'],[VAR,'19:11','19:12'],[JOO,'19:13','19:14'],[ATC,'19:15','19:16'],[STPD,'19:19','19:20'],
    [LGDH,'19:25','19:26'],[MJF,'19:27','19:28'],[DYE,'19:31','19:32'],[SFX,'19:33','19:34'],[RKO,'19:35','19:36'],
    [AMQ,'19:37','19:38'],[CVB,'19:43','19:44'],[ALW,'19:45','19:46'],[BOZ,'19:47','19:48'],[BMO,'19:49','19:50'],
    [GDPL,'19:54','19:55'],[N,'19:58']
  ]),
  passenger('77604','Medak','Kacheguda',demu8,'north-south',daily,[
    [N,'06:56'],[GDPL,'07:02','07:03'],[BMO,'07:14','07:15'],[BOZ,'07:16','07:17'],[ALW,'07:18','07:19'],
    [CVB,'07:24','07:25'],[AMQ,'07:27','07:28'],[RKO,'07:29','07:30'],[SFX,'07:31','07:32'],[DYE,'07:34','07:35'],
    [MJF,'07:44','07:45'],[LGDH,'07:47','07:48'],[STPD,'07:54','07:55'],[ATC,'07:57','07:58'],[JOO,'07:59','08:00'],
    [VAR,'08:01','08:02'],[KCG,'08:30','08:33']
  ]),
  passenger('77605','Kacheguda','Purna',demu8,'north-south',daily,[
    [KCG,'13:07','13:10'],[STPD,'13:19','13:20'],[LGDH,'13:24','13:25'],[MJF,'13:33','13:35'],[CVB,'13:44','13:45'],
    [BMO,'13:54','13:55'],[GDPL,'14:04','14:05'],[N,'14:10']
  ]),
  passenger('77641','Kacheguda','Mahbubnagar',demu8,'south',daily,[
    [KCG,'13:17','13:20'],[MXT,'13:22','13:23'],[DQR,'13:25','13:26'],[YKA,'13:27','13:28'],[HPG,'13:30','13:31'],
    [FM,'13:34','13:35'],[NSVP,'13:39','13:40'],[BDVL,'13:44','13:45'],[UR,'13:49','13:50'],[S,'13:53']
  ]),
  passenger('77642','Mahbubnagar','Kacheguda',demu8,'south',daily,[
    [S,'17:41'],[UR,'17:44','17:45'],[BDVL,'17:49','17:50'],[NSVP,'17:54','17:55'],[FM,'18:01','18:02'],
    [HPG,'18:04','18:05'],[YKA,'18:06','18:07'],[DQR,'18:09','18:10'],[MXT,'18:14','18:15'],[KCG,'18:45','18:48']
  ]),
  passenger('77643','Kacheguda','Nizamabad',demu8,'north-south',daily,[
    [KCG,'18:52','18:55'],[STPD,'19:04','19:05'],[MJF,'19:14','19:15'],[BMO,'19:29','19:30'],[N,'19:40']
  ]),
  passenger('77644','Nizamabad','Kacheguda',demu8,'north-south',daily,[
    [N,'07:33'],[BMO,'07:39','07:40'],[MJF,'08:18','08:20'],[STPD,'08:30','08:31'],[KCG,'09:15','09:18']
  ]),
  passenger('77649','Kacheguda','Karimnagar',demu8,'north-south',daily,[
    [KCG,'05:27','05:30'],[STPD,'05:39','05:40'],[LGDH,'05:44','05:45'],[MJF,'05:48','05:50'],[CVB,'05:54','05:55'],
    [BMO,'06:04','06:05'],[GDPL,'06:09','06:10'],[N,'06:15']
  ]),
  passenger('77650','Karimnagar','Kacheguda',demu8,'north-south',daily,[
    [N,'20:52'],[GDPL,'20:59','21:00'],[BMO,'21:16','21:17'],[MJF,'22:05','22:07'],[STPD,'22:20','22:21'],
    [KCG,'23:25','23:28']
  ]),
  passenger('77653','Secunderabad','Siddipet',demu8,'north-west',exceptWednesday,[
    [SC,'10:32','10:35'],[MJF,'10:44','10:45'],[CVB,'10:54','10:55'],[BMO,'11:04','11:05'],[GDPL,'11:12','11:13'],
    [N,'11:19']
  ]),
  passenger('77654','Siddipet','Secunderabad',demu8,'north-west',exceptWednesday,[
    [N,'16:11'],[GDPL,'16:14','16:15'],[BMO,'16:21','16:22'],[CVB,'16:39','16:40'],[MJF,'16:58','17:00'],
    [SC,'17:35','17:38']
  ]),
  passenger('77655','Secunderabad','Siddipet',demu8,'north-west',exceptWednesday,[
    [SC,'17:47','17:50'],[MJF,'17:57','17:58'],[CVB,'18:05','18:06'],[BMO,'18:15','18:16'],[GDPL,'18:24','18:25'],
    [N,'18:30']
  ]),
  passenger('77656','Siddipet','Secunderabad',demu8,'north-west',exceptThursday,[
    [N,'08:50'],[GDPL,'08:55','08:56'],[BMO,'09:05','09:06'],[CVB,'09:13','09:14'],[MJF,'09:34','09:35'],
    [SC,'10:15','10:18']
  ]),
];
