import sprite from './map-icons.svg?raw';
import caretDown from '@phosphor-icons/core/regular/caret-down.svg?raw';
import caretRight from '@phosphor-icons/core/regular/caret-right.svg?raw';
import x from '@phosphor-icons/core/regular/x.svg?raw';

const lineIcons:Record<string,string>={
  'caret-down':caretDown,
  'caret-right':caretRight,
  x,
};

// One sheet of shared geometry and paints, including for recycled search rows.
document.body.insertAdjacentHTML('afterbegin',sprite);

export function mountIcons(root:ParentNode=document) {
  for(const element of root.querySelectorAll<HTMLElement>('[data-icon]')){
    const name=element.dataset.icon!;
    const symbol=document.getElementById('ui-'+name);
    if(!symbol&&!Object.hasOwn(lineIcons,name))continue;
    if(!element.hasAttribute('aria-label'))element.setAttribute('aria-hidden','true');
    element.innerHTML=symbol
      ? '<svg viewBox="0 0 32 32" focusable="false"><use width="32" height="32" href="#'+symbol.id+'"/></svg>'
      : lineIcons[name];
  }
}

