type Bounds = {x:number; y:number; width:number; height:number};
type Viewport = {width:number; height:number};

export function fitWindow(box:Bounds, viewport:Viewport) {
  const right = Math.max(0, viewport.width - 8);
  const bottom = Math.max(0, viewport.height - 78);
  const width = Math.min(right, Math.max(340, box.width));
  const height = Math.min(bottom, Math.max(280, box.height));
  return {
    width, height,
    x: Math.max(0, Math.min(box.x, right - width)),
    y: Math.max(0, Math.min(box.y, bottom - height)),
  };
}

export function resizeWindow(box:Bounds, dx:number, dy:number, viewport:Viewport) {
  return fitWindow({
    ...box,
    width:Math.min(box.width + dx, viewport.width - box.x - 8),
    height:Math.min(box.height + dy, viewport.height - box.y - 78),
  }, viewport);
}
