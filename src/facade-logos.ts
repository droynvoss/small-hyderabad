import { hospitalLogos } from './hospital-logos';
import { retailLogos } from './retail-logos';
import { schoolLogos } from './school-logos';
import { frontageLogos } from './frontage-logos';
import ikea from './logos/ikea.svg?no-inline';
import { commercialLogos } from './commercial-logos';
import { factoryLogos } from './factory-logos';

export const facadeLogos=new Map(Object.entries({...commercialLogos,...factoryLogos,...hospitalLogos,...retailLogos,
  ...schoolLogos,...frontageLogos,IKEA:ikea}));
