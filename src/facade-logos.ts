import { bakeryShopLogos } from './bakery-shop-logos';
import { defenceShopLogos } from './defence-shop-logos';
import { districtLogos } from './district-logos';
import { northAvenueLogos } from './north-avenue-logos';
import { eastAvenueLogos } from './east-avenue-logos';
import { westAvenueLogos } from './west-avenue-logos';
import { northParadeLogos } from './north-parade-logos';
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
import { factoryLogos } from './factory-logos';

export const facadeLogos=new Map(Object.entries({...commercialLogos,...highStreetLogos,...chutneysLogos,...roasteryLogos,...broadwayLogos,...eastRetailLogos,...lvpeiLogos,...techCorridorLogos,...industrialWorksLogos,...factoryLogos,...hospitalLogos,...retailLogos,
  ...districtLogos,...bakeryShopLogos,...defenceShopLogos,
  ...northAvenueLogos,...eastAvenueLogos,...westAvenueLogos,
  ...schoolLogos,...kbrRowLogos,...northParadeLogos,...eastParadeLogos,...westParadeLogos,...frontageLogos,...westMultiplexLogos,...jubileeDiningLogos,...banjaraDiningLogos,...neighbourLogos,...lunaEastLogos,...lunaWestLogos,...lunaCafeLogos,LUNA:lunaBooks,IKEA:ikea}));
