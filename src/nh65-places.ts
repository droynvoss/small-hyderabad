import { westernFactoryPlaces } from './factory-places';
import type { Place } from './places';

export const nh65Places:Place[]=[
  ...westernFactoryPlaces,
  {id:'bhanur',name:'Bhanur',category:'Patancheru · Village',lon:78.1787392,lat:17.4899467,
    span:105,description:'',fact:'Local roads connect Bhanur to the villages between Patancheru and the Shankarpalli road.',
    aliases:['Bhanoor']},
  {id:'janwada',name:'Janwada',category:'Shankarpalli · Village',lon:78.2595742,lat:17.4021826,
    span:100,description:'',fact:'Janwada sits north of Osman Sagar on the Shankarpalli road approach.',aliases:['Janvada']},

  {id:'gitam-library',name:'GITAM Knowledge Resource Center',category:'Rudraram · Library',
    lon:78.1664986,lat:17.5502256,span:31,lift:2.15,description:'',
    fact:'GITAM’s central library is in G Block, off the academic courtyard.',aliases:['GITAM Central Library','GITAM KRC']},
  {id:'gitam-sports-complex',name:'GITAM Sports Complex',category:'Rudraram · Sports',
    lon:78.166249,lat:17.54833,span:43,description:'',
    fact:'The sports hall sits beside the playing ground, outdoor courts and cricket practice nets.'},
  {id:'divine-word-centre',name:'Divine Word Centre',category:'Muthangi · Retreat house',
    lon:78.217454,lat:17.544193,span:52,angle:-.42,lift:2.15,description:'',
    fact:'The Society of the Divine Word runs this retreat centre on the Mumbai Highway.',aliases:['Divine Retreat Centre','St Mary’s Church Muthangi']},
  {id:'isnapur-cross-roads',name:'Isnapur Cross Roads',category:'Isnapur · Junction',
    lon:78.2131863,lat:17.5465024,span:88,description:'',
    fact:'Students travelling out to Rudraram and Kandi catch their campus buses at this junction.',aliases:['Isnapur X Roads','Isnapur Junction']},
  {id:'rudraram',name:'Rudraram',category:'Sangareddy · Village',
    lon:78.1667103,lat:17.5636265,span:115,description:'',
    fact:'At Rudraram, local streets lead off NH 65 to the village, while the GITAM approach heads south.'},
  {id:'koulampet',name:'Koulampet',category:'Kandi · Village',
    lon:78.1417058,lat:17.5780571,span:89,description:'',
    fact:'Koulampet lies between the Rudraram and IIT Hyderabad stops on the Mumbai Highway.',aliases:['Kowlampet','Kaulampet']},
  {id:'muthangi-orr-exit',name:'Muthangi ORR Exit 3',category:'Patancheru · Interchange',
    lon:78.23465,lat:17.53761,span:110,description:'',
    fact:'Exit 3 links the Outer Ring Road to NH 65 toward Patancheru, Sangareddy and IIT Hyderabad.',
    aliases:['Patancheru Exit 3','Muthangi interchange']},
];
