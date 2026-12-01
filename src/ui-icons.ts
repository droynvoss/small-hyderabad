import airplaneTilt from '@phosphor-icons/core/regular/airplane-tilt.svg?raw';
import arrowClockwise from '@phosphor-icons/core/regular/arrow-clockwise.svg?raw';
import buildings from '@phosphor-icons/core/regular/buildings.svg?raw';
import car from '@phosphor-icons/core/regular/car.svg?raw';
import caretDown from '@phosphor-icons/core/regular/caret-down.svg?raw';
import caretRight from '@phosphor-icons/core/regular/caret-right.svg?raw';
import caretUp from '@phosphor-icons/core/regular/caret-up.svg?raw';
import clock from '@phosphor-icons/core/regular/clock.svg?raw';
import database from '@phosphor-icons/core/regular/database.svg?raw';
import keyboard from '@phosphor-icons/core/regular/keyboard.svg?raw';
import magnifyingGlass from '@phosphor-icons/core/regular/magnifying-glass.svg?raw';
import mapPin from '@phosphor-icons/core/regular/map-pin.svg?raw';
import minus from '@phosphor-icons/core/regular/minus.svg?raw';
import moonStars from '@phosphor-icons/core/regular/moon-stars.svg?raw';
import plus from '@phosphor-icons/core/regular/plus.svg?raw';
import sailboat from '@phosphor-icons/core/regular/sailboat.svg?raw';
import shareNetwork from '@phosphor-icons/core/regular/share-network.svg?raw';
import stack from '@phosphor-icons/core/regular/stack.svg?raw';
import sun from '@phosphor-icons/core/regular/sun.svg?raw';
import sunHorizon from '@phosphor-icons/core/regular/sun-horizon.svg?raw';
import train from '@phosphor-icons/core/regular/train.svg?raw';
import trainRegional from '@phosphor-icons/core/regular/train-regional.svg?raw';
import tram from '@phosphor-icons/core/regular/tram.svg?raw';
import tree from '@phosphor-icons/core/regular/tree.svg?raw';
import x from '@phosphor-icons/core/regular/x.svg?raw';
import airplaneTiltFill from '@phosphor-icons/core/fill/airplane-tilt-fill.svg?raw';
import buildingsFill from '@phosphor-icons/core/fill/buildings-fill.svg?raw';
import clockFill from '@phosphor-icons/core/fill/clock-fill.svg?raw';
import moonStarsFill from '@phosphor-icons/core/fill/moon-stars-fill.svg?raw';
import stackFill from '@phosphor-icons/core/fill/stack-fill.svg?raw';
import sunFill from '@phosphor-icons/core/fill/sun-fill.svg?raw';
import sunHorizonFill from '@phosphor-icons/core/fill/sun-horizon-fill.svg?raw';
import trainFill from '@phosphor-icons/core/fill/train-fill.svg?raw';
import tramFill from '@phosphor-icons/core/fill/tram-fill.svg?raw';

const regular={
  'airplane-tilt':airplaneTilt,
  'arrow-clockwise':arrowClockwise,
  buildings,
  car,
  'caret-down':caretDown,
  'caret-right':caretRight,
  'caret-up':caretUp,
  clock,
  database,
  keyboard,
  'magnifying-glass':magnifyingGlass,
  'map-pin':mapPin,
  minus,
  'moon-stars':moonStars,
  plus,
  sailboat,
  'share-network':shareNetwork,
  stack,
  sun,
  'sun-horizon':sunHorizon,
  train,
  'train-regional':trainRegional,
  tram,
  tree,
  x,
};
const filled:Partial<Record<keyof typeof regular,string>>={
  'airplane-tilt':airplaneTiltFill,
  buildings:buildingsFill,
  clock:clockFill,
  'moon-stars':moonStarsFill,
  stack:stackFill,
  sun:sunFill,
  'sun-horizon':sunHorizonFill,
  train:trainFill,
  tram:tramFill,
};

export function mountIcons(root:ParentNode=document) {
  for(const element of root.querySelectorAll<HTMLElement>('[data-icon]')){
    const name=element.dataset.icon as keyof typeof regular;
    if(!Object.hasOwn(regular,name))continue;
    element.setAttribute('aria-hidden','true');
    element.innerHTML=regular[name]+(filled[name]??'');
  }
}

