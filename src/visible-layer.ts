import { Group } from 'three';

// Fixed map layers often hold hundreds of parked models, trains and boats.
// Skip hidden branches only while the layer's world transform is unchanged.
// Three still propagates reparenting, forced updates and scene transforms.
export class VisibleLayer extends Group {
  constructor(){
    super();
    this.matrixAutoUpdate=false;
  }
  override updateMatrixWorld(force?:boolean){
    if(force||this.matrixAutoUpdate||this.matrixWorldNeedsUpdate){
      super.updateMatrixWorld(force);
      return;
    }
    for(const child of this.children)if(child.visible)child.updateMatrixWorld(false);
  }
}
