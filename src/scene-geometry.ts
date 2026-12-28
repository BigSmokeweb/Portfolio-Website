export type Rect = { left: number; top: number; width: number; height: number };

export function screenCamera(screen: Rect, viewport: { width: number; height: number }, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  if(p===0)return {scale:1,x:0,y:0};
  const eased = p * p * (3 - 2 * p);
  const scale = Math.max(viewport.width / screen.width, viewport.height / screen.height);
  return {
    scale: 1 + (scale - 1) * eased,
    x: ((viewport.width - screen.width * scale) / 2 - screen.left * scale) * eased,
    y: ((viewport.height - screen.height * scale) / 2 - screen.top * scale) * eased,
  };
}

// Fit the live desktop to the visible part of the monitor as its bezel leaves the viewport.
export function desktopFrame(screen: Rect, viewport: {width:number; height:number}, progress:number) {
  const camera = screenCamera(screen,viewport,progress);
  const left = Math.max(0,screen.left*camera.scale+camera.x);
  const top = Math.max(0,screen.top*camera.scale+camera.y);
  const right = Math.min(viewport.width,(screen.left+screen.width)*camera.scale+camera.x);
  const bottom = Math.min(viewport.height,(screen.top+screen.height)*camera.scale+camera.y);
  const scale = Math.min((right-left)/viewport.width,(bottom-top)/viewport.height);
  return {left,top,scale,width:(right-left)/scale,height:(bottom-top)/scale,
    opacity:Math.min(1,Math.max(0,progress/.12))};
}
