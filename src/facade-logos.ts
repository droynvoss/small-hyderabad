// Academy crest from loyolaacademy.edu.in.
import loyolaCrest from './logos/loyola-academy.webp?no-inline';
import { bakeryShopLogos } from './bakery-shop-logos';
import { defenceShopLogos } from './defence-shop-logos';
import { districtLogos } from './district-logos';
import { northAvenueLogos } from './north-avenue-logos';
import { eastAvenueLogos } from './east-avenue-logos';
import { westAvenueLogos } from './west-avenue-logos';
import { northParadeLogos } from './north-parade-logos';
import hegde from './logos/ranigunj-mgk-hegde.svg?no-inline';
import tataCapital from './logos/ranigunj-mgk-tata.svg?no-inline';
import carCare from './logos/ranigunj-mgk-3d.svg?no-inline';
import hondaWing from './logos/ranigunj-honda.svg?no-inline';
import havells from './logos/ranigunj-havells.svg?no-inline';
import libertyBanquets from './logos/ranigunj-liberty.webp?no-inline';
import { eastParadeLogos } from './east-parade-logos';
import { westParadeLogos } from './west-parade-logos';
import { kbrRowLogos } from './kbr-row-logos';
import { hospitalLogos } from './hospital-logos';
import { retailLogos } from './retail-logos';
import { schoolLogos } from './school-logos';
import { frontageLogos } from './frontage-logos';
import ikea from './logos/ikea.svg?no-inline';
import { techCorridorLogos } from './tech-corridor-logos';
import { lvpeiLogos } from './lvpei-logos';
import { eastRetailLogos } from './lvpei-east-logos';
import { chutneysLogos } from './chutneys-logos';
import { roasteryLogos } from './roastery-logos';
import { broadwayLogos } from './broadway-logos';
import { highStreetLogos } from './high-street-logos';
import { commercialLogos } from './commercial-logos';
import { industrialWorksLogos } from './industrial-works-logos';
// Street-facing white lettering from https://lunabooks.in/cdn/shop/files/Luna_COLOR.png
import lunaBooks from './logos/luna-books.webp?no-inline';
import { westMultiplexLogos } from './west-multiplex-logos';
import { jubileeDiningLogos } from './jubilee-dining-logos';
import { neighbourLogos } from './churrolto-neighbours-logos';
import { banjaraDiningLogos } from './banjara-dining-logos';
import { lunaEastLogos } from './luna-east-logos';
import { lunaWestLogos } from './luna-west-logos';
import { lunaCafeLogos } from './luna-cafes-logos';
// White Canara lockup from canarabank.bank.in and clinic mark from swarupeye.com.
import canara from './logos/canara-bank.png?no-inline';
import swarup from './logos/swarup-eye.svg?no-inline';
import { blueMetroLogos } from './blue-metro-logos';
import { kompallyLogos } from './kompally-logos';
import { kompallyMoreLogos } from './kompally-more-logos';
import { trimulgherryLogos } from './trimulgherry-logos';
import { suchitraLogos } from './suchitra-logos';
import { raamLogos } from './raam-logos';
import { bowenpallyLogos } from './bowenpally-logos';
import { westMetroLogos } from './west-metro-logos';
import { factoryLogos } from './factory-logos';

export const facadeLogos=new Map(Object.entries({'LOYOLA CREST':loyolaCrest,'CANARA BANK':canara,'SWARUP EYE':swarup,...commercialLogos,...highStreetLogos,...chutneysLogos,...roasteryLogos,...broadwayLogos,...eastRetailLogos,...lvpeiLogos,...techCorridorLogos,...industrialWorksLogos,...blueMetroLogos,...westMetroLogos,...bowenpallyLogos,...raamLogos,...suchitraLogos,...trimulgherryLogos,...kompallyMoreLogos,...kompallyLogos,...factoryLogos,...hospitalLogos,...retailLogos,
  ...districtLogos,...bakeryShopLogos,...defenceShopLogos,
  ...northAvenueLogos,...eastAvenueLogos,...westAvenueLogos,
  ...schoolLogos,...kbrRowLogos,...northParadeLogos,...eastParadeLogos,
  'HEGDE FERTILITY':hegde,'TATA CAPITAL':tataCapital,'3D CAR CARE':carCare,
  'HONDA WING':hondaWing,'HAVELLS':havells,'A LA LIBERTY':libertyBanquets,...westParadeLogos,...frontageLogos,...westMultiplexLogos,...jubileeDiningLogos,...banjaraDiningLogos,...neighbourLogos,...lunaEastLogos,...lunaWestLogos,...lunaCafeLogos,LUNA:lunaBooks,IKEA:ikea}));
