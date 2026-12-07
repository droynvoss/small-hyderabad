import type { Ring } from './site-model-kit';

// Aerial survey shows continuous canopy around the quieter north/east edges, with
// a distinct south grove. Monument forecourts and the central orchard stay open.
export const qutbGroves: {ring:Ring;spacing:number}[]=[
  {ring:[[-750,79],[-719,75],[-701,78],[-704,84],[-723,86],[-737,91],[-740,103],[-748,107]],spacing:3.2},
  {ring:[[-710,78],[-692,78],[-687,86],[-691,100],[-690,117],[-695,127],[-703,129],[-712,117],[-709,108],[-697,96],[-704,93],[-708,86]],spacing:3.1},
  {ring:[[-741,125],[-734,117],[-722,117],[-713,124],[-710,134],[-735,136],[-742,136]],spacing:2.8},
  {ring:[[-767,109],[-761,111],[-761,132],[-763,135],[-766,135]],spacing:2.8},
  {ring:[[-724,107],[-715,107],[-707,114],[-711,122],[-722,117]],spacing:3.7},
];

export const qutbGroundWash:{outline:Ring;color:string}[]=[
  // Low scrub and open dusty ground, between the established canopy groves.
  {color:'#a1a182',outline:[[-751,81],[-721,77],[-699,76],[-691,81],[-688,94],
    [-693,107],[-690,120],[-697,132],[-722,137],[-760,137],[-768,132],[-768,113],
    [-754,108],[-752,98]]},
  // The formal garden and adjoining dry forecourts are lighter than the wooded buffer.
  {color:'#afa38a',outline:[[-758,108],[-749,105],[-746,100],[-735,98],[-726,101],
    [-721,105],[-724,114],[-734,118],[-741,124],[-751,132],[-759,130]]},
  ...qutbGroves.map(({ring},i)=>({outline:ring,color:['#728463','#687d5e','#718461','#7b8b66','#81906e'][i]})),
];
