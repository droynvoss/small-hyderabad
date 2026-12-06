import type { ExpressService } from './express-time.ts';

const reviewed='2026-12-06';
const daily=[0,1,2,3,4,5,6] as const;
const exceptMonday=[0,2,3,4,5,6] as const;
const exceptTuesday=[0,1,3,4,5,6] as const;
const scr='South Central Railway';
const [HYB,SC,BMT,LPI,HTCY,KCG,BMO,MJF]=[
  'hyderabad-deccan-nampally','secunderabad-junction','begumpet','lingampalli',
  'hitec-city','kacheguda','bolarum','malkajgiri',
];
const east='east-edge',west='west-edge',north='north-edge';
const hitecHolidayHalt=(stops:ExpressService['stops'])=>({from:'2026-11-01',through:'2027-01-31',stops});

export const additionalHyderabadExpress:readonly ExpressService[]=[
  // Central Railway's 14-car rake includes a Vistadome and two generator cars.
  // SCR's temporary HITEC City calls run from Nov 1 through Jan 31.
  {number:'12025',name:'Pune–Hyderabad Deccan Shatabdi Express',operator:'Central Railway',consist:'lhb',coachLivery:'shatabdi',engine:'wap7',coaches:14,
    corridor:'nampally',days:exceptTuesday,from:reviewed,stops:[[west,'13:22'],[LPI,'13:29','13:30'],[BMT,'13:39','13:40'],[HYB,'14:12','14:15']],
    temporaryStops:hitecHolidayHalt([[west,'13:22'],[HTCY,'13:33','13:34'],[BMT,'13:39','13:40'],[HYB,'14:12','14:15']])},
  {number:'12026',name:'Hyderabad Deccan–Pune Shatabdi Express',operator:'Central Railway',consist:'lhb',coachLivery:'shatabdi',engine:'wap7',coaches:14,
    corridor:'nampally',days:exceptTuesday,from:reviewed,stops:[[HYB,'14:37','14:40'],[BMT,'14:51','14:52'],[LPI,'15:09','15:10'],[west,'15:20']],
    temporaryStops:hitecHolidayHalt([[HYB,'14:37','14:40'],[BMT,'14:51','14:52'],[HTCY,'15:00','15:01'],[west,'15:20']])},
  {number:'12701',name:'Mumbai CSMT–Hyderabad Deccan Hussainsagar Express',operator:scr,consist:'lhb',engine:'wap7',coaches:16,
    corridor:'nampally',days:daily,from:reviewed,stops:[[west,'10:54'],[LPI,'11:04','11:05'],[BMT,'11:14','11:15'],[HYB,'12:05','12:08']],
    temporaryStops:hitecHolidayHalt([[west,'10:54'],[HTCY,'11:07','11:08'],[BMT,'11:14','11:15'],[HYB,'12:05','12:08']])},
  {number:'12702',name:'Hyderabad Deccan–Mumbai CSMT Hussainsagar Express',operator:scr,consist:'lhb',engine:'wap7',coaches:16,
    corridor:'nampally',days:daily,from:reviewed,stops:[[HYB,'14:52','14:55'],[BMT,'15:04','15:05'],[LPI,'15:29','15:30'],[west,'15:39']],
    temporaryStops:hitecHolidayHalt([[HYB,'14:52','14:55'],[BMT,'15:04','15:05'],[HTCY,'15:17','15:18'],[west,'15:39']])},

  // Falaknuma shares the east corridor up to the off-map Pagidipalli junction.
  {number:'12703',name:'Howrah–Secunderabad Falaknuma Express',operator:scr,consist:'lhb',engine:'wap7',coaches:23,
    corridor:'through',days:daily,from:reviewed,stops:[[east,'10:02'],[SC,'10:30','10:33']]},
  {number:'12704',name:'Secunderabad–Howrah Falaknuma Express',operator:scr,consist:'lhb',engine:'wap7',coaches:23,
    corridor:'through',days:daily,from:reviewed,stops:[[SC,'15:52','15:55'],[east,'16:11']]},

  // These trains use the east connection from Nampally through Secunderabad.
  {number:'12721',name:'Hyderabad Deccan–Hazrat Nizamuddin Dakshin Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[HYB,'22:57','23:00'],[SC,'23:20','23:25'],[east,'23:44']]},
  {number:'12722',name:'Hazrat Nizamuddin–Hyderabad Deccan Dakshin Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[east,'02:17'],[SC,'02:50','02:55'],[HYB,'03:50','03:53']]},
  {number:'12723',name:'Hyderabad Deccan–New Delhi Telangana Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[HYB,'05:57','06:00'],[SC,'06:20','06:25'],[east,'06:38']]},
  {number:'12724',name:'New Delhi–Hyderabad Deccan Telangana Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[east,'15:37'],[SC,'15:55','16:00'],[HYB,'17:10','17:13']]},
  {number:'12727',name:'Visakhapatnam–Hyderabad Deccan Godavari Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[east,'04:55'],[SC,'05:15','05:20'],[HYB,'06:15','06:18']]},
  {number:'12728',name:'Hyderabad Deccan–Visakhapatnam Godavari Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[HYB,'17:02','17:05'],[SC,'17:25','17:30'],[east,'17:46']]},
  {number:'12759',name:'Tambaram–Hyderabad Deccan Charminar Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[east,'06:30'],[SC,'06:50','06:55'],[HYB,'08:10','08:13']]},
  {number:'12760',name:'Hyderabad Deccan–Tambaram Charminar Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally-east',days:daily,from:reviewed,stops:[[HYB,'17:57','18:00'],[SC,'18:20','18:25'],[east,'18:42']]},

  {number:'12437',name:'Secunderabad–Hazrat Nizamuddin Rajdhani Express',operator:'Northern Railway',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'through',days:[3],from:reviewed,stops:[[SC,'12:47','12:50'],[east,'13:06']]},
  {number:'12438',name:'Hazrat Nizamuddin–Secunderabad Rajdhani Express',operator:'Northern Railway',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'through',days:[1],from:reviewed,stops:[[east,'13:17'],[SC,'13:40','13:43']]},

  // The other Hyderabad Vande Bharat pairs are independent of 20833/20834.
  {number:'20701',name:'Secunderabad–Tirupati Vande Bharat Express',operator:scr,consist:'vande-bharat',livery:'saffron',coaches:20,
    corridor:'through',days:exceptTuesday,from:reviewed,stops:[[SC,'06:07','06:10'],[east,'06:25']]},
  {number:'20702',name:'Tirupati–Secunderabad Vande Bharat Express',operator:scr,consist:'vande-bharat',livery:'saffron',coaches:20,
    corridor:'through',days:exceptTuesday,from:reviewed,stops:[[east,'23:19'],[SC,'23:42','23:45']]},
  {number:'20707',name:'Secunderabad–Visakhapatnam Vande Bharat Express',operator:scr,consist:'vande-bharat',livery:'saffron',coaches:20,
    corridor:'through',days:exceptMonday,from:reviewed,stops:[[SC,'04:57','05:00'],[east,'05:16']]},
  {number:'20708',name:'Visakhapatnam–Secunderabad Vande Bharat Express',operator:scr,consist:'vande-bharat',livery:'saffron',coaches:20,
    corridor:'through',days:exceptMonday,from:reviewed,stops:[[east,'23:02'],[SC,'23:25','23:28']]},

  // Both Mumbai routes use the northern line via Nizamabad and Nanded.
  {number:'17057',name:'Mumbai CSMT–Lingampalli Devagiri Express',operator:'South Coast Railway',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'north-west',days:daily,from:reviewed,stops:[[north,'13:45'],[BMO,'13:59','14:00'],[SC,'14:55','15:00'],[BMT,'15:14','15:15'],[LPI,'16:20','16:23']]},
  {number:'17058',name:'Lingampalli–Mumbai CSMT Devagiri Express',operator:'South Coast Railway',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'north-west',days:daily,from:reviewed,stops:[[LPI,'12:22','12:25'],[BMT,'12:54','12:55'],[SC,'13:05','13:10'],[BMO,'13:47','13:48'],[north,'13:57']]},
  {number:'17063',name:'Manmad–Kacheguda Ajanta Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'north-south',days:daily,from:reviewed,stops:[[north,'08:10'],[BMO,'08:19','08:20'],[MJF,'08:48','08:50'],[KCG,'09:45','09:48']]},
  {number:'17064',name:'Kacheguda–Manmad Ajanta Express',operator:scr,consist:'lhb',engine:'wap7',coaches:22,
    corridor:'north-south',days:daily,from:reviewed,stops:[[KCG,'18:27','18:30'],[MJF,'18:48','18:50'],[BMO,'19:04','19:05'],[north,'19:15']]},
];
