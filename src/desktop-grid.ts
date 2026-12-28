export type Point = { x: number; y: number };
export type Slots = Record<string, Point>;
export function coordinates(x: number, y: number, el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return { x: ((x - r.left) * el.offsetWidth) / r.width, y: ((y - r.top) * el.offsetHeight) / r.height };
}
export function place(ids: string[], saved: Slots, cols: number, rows: number) {
  const result: Slots = {},
    used = new Set<number>();
  for (const id of ids) {
    const p = saved[id];
    const index = p?.x * rows + p?.y;
    if (
      p &&
      Number.isInteger(p.x) &&
      Number.isInteger(p.y) &&
      p.x >= 0 &&
      p.y >= 0 &&
      p.x < cols &&
      p.y < rows &&
      !used.has(index)
    ) {
      result[id] = p;
      used.add(index);
    }
  }
  for (const id of ids)
    if (!result[id]) {
      let i = 0;
      while (used.has(i)) i++;
      result[id] = { x: Math.floor(i / rows), y: i % rows };
      used.add(i);
    }
  return result;
}
export function moveIcons(
  layout: Slots,
  group: string[],
  dx: number,
  dy: number,
  cols: number,
  rows: number,
) {
  const clamp = (k: 'x' | 'y', v: number, n: number) => {
    const values = group.map((id) => layout[id][k]);
    return Math.max(-Math.min(...values), Math.min(n - 1 - Math.max(...values), v));
  };
  dx = clamp('x', dx, cols);
  dy = clamp('y', dy, rows);
  const moved: Slots = {};
  for (const id of group) moved[id] = { x: layout[id].x + dx, y: layout[id].y + dy };
  return place(
    [...group, ...Object.keys(layout).filter((id) => !group.includes(id))],
    { ...layout, ...moved },
    cols,
    rows,
  );
}

export function neighbor(slots:Slots,from:string,key:string){
 const origin=slots[from];
 if(!origin)return Object.keys(slots)[0];
 const horizontal=key==='ArrowLeft'||key==='ArrowRight';
 const sign=key==='ArrowUp'||key==='ArrowLeft'?-1:1;
 let answer=from,best=Infinity;
 for(const [id,p] of Object.entries(slots)){
  const dx=p.x-origin.x,dy=p.y-origin.y;
  const along=sign*(horizontal?dx:dy),cross=Math.abs(horizontal?dy:dx);
  if(along>0&&along+cross*3<best){answer=id;best=along+cross*3}
 }
 return answer;
}
