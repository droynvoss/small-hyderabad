// Ten metres per scene unit. Heights exclude plaza paving.
// Casts and pedestals are separate so a revised figure stays on its footing.
// Cast heights in metres, excluding stonework. The two unmeasured figures
// use photographic estimates, not dimensions of other memorials to them.
export const figureMetres={
  rao:16*.3048, // Telugu360, 28 June 2021, bronze alone
  bapuji:15*.3048, // New Indian Express, 22 September 2022, procurement
  rajiv:4.9, // Secretariat, estimated
  kaka:3.7, // Tank Bund, estimated to crown
};

// Vertical measurements in the source casting. The waving hand reaches
// above the crown used to scale the body.
export const castCrown=1711,kakaFingertip=1919;
export const bundPaving=.076;
export const bundPlinths={
  // Estimates from the garden footprints and neighbouring people in photos.
  papanna:{width:.49,depth:.71,plinth:.37,figure:.67}, // hoof to spear tip
  bapuji:{width:.39,depth:.39,plinth:.29},
  kaka:{width:.36,depth:.36,plinth:.33},
};
// Retain the cast and base heights while the detailed mesh streams in.
export const memorialTops:Readonly<Record<string,number>>={
  'g-venkatswamy-statue':bundPaving+bundPlinths.kaka.plinth+figureMetres.kaka/10*kakaFingertip/castCrown,
  'konda-laxman-bapuji':bundPaving+bundPlinths.bapuji.plinth+figureMetres.bapuji/10,
  'sarvai-papanna-goud':bundPaving+bundPlinths.papanna.plinth+bundPlinths.papanna.figure,
  'rajiv-gandhi-statue':.54+figureMetres.rajiv/10,
  'pv-narasimha-rao-statue':.056+12*.3048/10+figureMetres.rao/10,
};
export const buddhaHeight=18/10; // Telangana Tourism, Gibraltar Rock
