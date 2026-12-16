// The offline rail and bus pathfinders order entries by the first tuple item.
export class MinHeap {
  values = [];
  push(value) {
    const items = this.values;
    let index = items.length;
    items.push(value);
    while (index) {
      const parent = (index - 1) >> 1;
      if (items[parent][0] <= value[0]) break;
      items[index] = items[parent];
      index = parent;
    }
    items[index] = value;
  }
  pop() {
    const items = this.values;
    const first = items[0];
    const last = items.pop();
    if (items.length) {
      let index = 0;
      while (index * 2 + 1 < items.length) {
        let child = index * 2 + 1;
        if (child + 1 < items.length && items[child + 1][0] < items[child][0]) child++;
        if (last[0] <= items[child][0]) break;
        items[index] = items[child];
        index = child;
      }
      items[index] = last;
    }
    return first;
  }
}
