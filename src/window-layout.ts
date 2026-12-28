type Bounds = { x: number; y: number; width: number; height: number };
type Viewport = { width: number; height: number };

export function fitWindow(box: Bounds, viewport: Viewport) {
  const right = Math.max(0, viewport.width - 8);
  const bottom = Math.max(0, viewport.height - 78);
  const width = Math.min(right, Math.max(340, box.width));
  const height = Math.min(bottom, Math.max(280, box.height));
  return {
    width,
    height,
    x: Math.max(0, Math.min(box.x, right - width)),
    y: Math.max(0, Math.min(box.y, bottom - height)),
  };
}

export function resizeWindow(box: Bounds, dx: number, dy: number, viewport: Viewport) {
  return fitWindow(
    {
      ...box,
      width: Math.min(box.width + dx, viewport.width - box.x - 8),
      height: Math.min(box.height + dy, viewport.height - box.y - 78),
    },
    viewport,
  );
}

export function resizeEdge(box: Bounds, edge: string, dx: number, dy: number, view: Viewport) {
  const right = box.x + box.width,
    bottom = box.y + box.height;
  const x = edge.includes('w') ? Math.max(0, Math.min(box.x + dx, right - 340)) : box.x;
  const y = edge.includes('n') ? Math.max(0, Math.min(box.y + dy, bottom - 280)) : box.y;
  return resizeWindow(
    { x, y, width: right - x, height: bottom - y },
    edge.includes('e') ? dx : 0,
    edge.includes('s') ? dy : 0,
    view,
  );
}
export function snapTarget(x: number, y: number, view: Viewport) {
  const side = x <= 16 ? 'left' : x >= view.width - 16 ? 'right' : null;
  if (!side) return y <= 12 ? 'maximize' : null;
  const width = (view.width - 8) / 2,
    height = view.height - 78;
  const corner = height >= 560 && (y < 55 || y > height - 55);
  return {
    x: side === 'left' ? 0 : width,
    y: corner && y > height / 2 ? height / 2 : 0,
    width,
    height: corner ? height / 2 : height,
  };
}
