// shadcn/ui Base UI Tooltip and Kbd, styled with the map's theme tokens.
// https://ui.shadcn.com/docs/components/base/tooltip
// https://ui.shadcn.com/docs/components/base/kbd
import { Tooltip as Primitive } from '@base-ui/react/tooltip';
import { createRoot } from 'react-dom/client';
import type { ComponentProps } from 'react';

function Kbd(props:ComponentProps<'kbd'>){
  return <kbd data-slot="kbd" {...props}/>;
}

function TooltipContent({anchor,side,children}:Primitive.Popup.Props &
  Pick<Primitive.Positioner.Props,'anchor'|'side'>){
  return <Primitive.Portal>
    <Primitive.Positioner anchor={anchor} side={side} sideOffset={7} collisionPadding={8}
      className="tip-position" positionMethod="fixed">
      <Primitive.Popup role="tooltip" data-slot="tooltip-content" id="map-tooltip">
        {children}
        <Primitive.Arrow className="tip-arrow"/>
      </Primitive.Popup>
    </Primitive.Positioner>
  </Primitive.Portal>;
}

// One portal serves the native controls and the map's recycled vehicle pins.
const root=createRoot(document.createElement('div'));
let lastAnchor:HTMLElement|undefined;
export function renderTip(target?:HTMLElement){
  // Leave the popup mounted while Base UI runs its exit transition.
  const anchor=target??lastAnchor;
  if(!anchor)return;
  lastAnchor=target;
  const side=anchor.closest('.top-actions,.search-dock')?'bottom':
    anchor.closest('.map-tools,.camera-controls,.map-footer')?'left':'top';
  const key=anchor.dataset.key;
  root.render(<Primitive.Provider delay={0}>
    <Primitive.Root open={!!target}>
      <TooltipContent anchor={anchor} side={side}>
        {anchor.dataset.tip}
        {key&&<Kbd>{key}</Kbd>}
      </TooltipContent>
    </Primitive.Root>
  </Primitive.Provider>);
}
