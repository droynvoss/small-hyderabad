import type { BundPose } from './bund-sculptures';

// Height in metres to the crown, measured from the plinth.
export function bronzeHeight(pose:BundPose){
  return pose==='mounted'?4.36:pose==='ramadasu'?4.2:pose==='seated'?2.43:3.53;
}

// Secunderabad to Hyderabad. Names and sequence cross-checked against
// https://en.wikipedia.org/wiki/Hussain_Sagar#Statues_of_icons_in_Tank_Bund,_Hyderabad
// Positions without a separate map pin use the gap between known neighbours.
// Coordinates are fitted to the rendered promenade, keeping the paving clear.
// Name, silhouette, x, z, angle along road, description, optional search spellings.
export const bronzes:[string,BundPose,number,number,number,string,string[]?][]=[
  ['Komaram Bheem','warrior',223.97,-208.91,-1.33,'Gond leader',['Kumaram Bheem','Komuram Bheem']],
  ['Rani Rudrama Devi','mounted',223.73,-207.24,-1.31,'Kakatiya ruler',['Rani Rudramamba']],
  ['Mir Mahbub Ali Khan','king',221.6,-201.4,-1.09,'Sixth Nizam of Hyderabad',['Mahboob Ali Khan','Asaf Jah VI']],
  ['Sarvepalli Radhakrishnan','radhakrishnan',218.25,-196.3,-.97,'Philosopher and second President of India'],
  ['C. R. Reddy','scholar',215.12,-191.23,-.97,'Educationist',['CR Reddy']],
  ['Gurajada Apparao','scholar',212.37,-187.26,-.97,'Playwright',['Gurajada Appa Rao']],
  ['Bellary Raghava','orator',210.04,-184.24,-.97,'Stage actor',['Ballary Raghava','Ballari Raghava']],
  ['Alluri Sitarama Raju','warrior',195.99,-166.1,-.90,'Leader of the Rampa rebellion',['Alluri Seetharama Raju']],
  ['Sir Arthur Cotton','statesman',194.67,-164.52,-.92,'Irrigation engineer'],
  ['Tripuraneni Ramaswamy','orator',191.02,-160.04,-.92,'Poet and social reformer'],
  ['Pingali Venkayya','statesman',187.6,-155.39,-.92,'Designer of the flag that inspired the Indian tricolour',['Pingali Venkaiah']],
  ['Kandukuri Veeresalingam','scholar',184.15,-150.91,-.92,'Writer and social reformer',['Kandukuri Vireshalingam Pantulu']],
  ['Makhdoom Mohiuddin','orator',180.23,-145.78,-.92,'Urdu poet',['Maqdoom Mohiuddin']],
  ['Suravaram Pratapa Reddy','statesman',176.88,-141.49,-.92,'Historian and editor'],
  ['Gurram Jashuva','scholar',173.46,-137.24,-.91,'Telugu poet'],
  ['Mutnuri Krishna Rao','statesman',170.17,-132.9,-.91,'Editor of Krishna Patrika'],
  ['Sri Sri','orator',166.91,-128.54,-.91,'Modernist Telugu poet',['Srirangam Srinivasa Rao']],
  ['Raghupathi Venkataratnam Naidu','scholar',164.62,-125.57,-.91,'Educationist and reformer'],
  ['Tyagaraja','musician',162.26,-122.67,-.91,'Carnatic composer',['Tyagayya','Thyagaraja']],
  ['Bhakta Ramadasu','ramadasu',159.14,-118.81,-.91,'Devotional composer',['Kancherla Gopanna','Bhadrachala Ramadas']],
  ['Sri Krishnadevaraya','king',156.16,-114.86,-.91,'Vijayanagara emperor',['Krishna Deva Raya']],
  ['Kshetrayya','musician',152.9,-110.57,-.91,'Composer of Telugu padams'],
  ['Potuluri Veerabrahmendra Swamy','saint',150.72,-105.86,-1.06,'Spiritual teacher'],
  ['Brahma Naidu','warrior',146.37,-99.83,-1.06,'Military leader of Palnadu',['Brama Nayudu','Brahma Nayudu']],
  ['Atukuri Molla','queen',144.39,-95.22,-1.02,'Poet who retold the Ramayana in Telugu',['Molla Statue']],
  ['Abul Hasan Tana Shah','king',141.66,-90.81,-1.02,'Last Qutb Shahi ruler of Golconda',['Tanishah']],
  ['Siddhendra Yogi','monk',138.59,-86.14,-.98,'Teacher associated with Kuchipudi dance'],
  ['Yogi Vemana','seated',135.23,-81.3,-.98,'Poet and philosopher'],
  ['Bammera Pothana','poet',132.14,-76.29,-.98,'Poet who translated the Bhagavatam into Telugu',['Potana']],
  ['Annamacharya','musician',128.76,-71.46,-.98,'Devotional composer',['Annamayya']],
  ['Errana','poet',125.66,-66.87,-.98,'One of the three poets of the Telugu Mahabharatam',['Yerrapragada']],
  ['Tikkana','poet',122.66,-62.25,-1.01,'One of the three poets of the Telugu Mahabharatam'],
  ['Nannaya','scholar',119.95,-57.46,-1.04,'One of the three poets of the Telugu Mahabharatam',['Nannayya']],
  ['Gautamiputra Satakarni','mounted',117.17,-52.57,-.99,'Satavahana ruler',['Salivahana','Shalivahana']],
];
