export function phoneLayout(width: number, height: number, touch: boolean) {
  return width < 760 || (touch && width <= 1000 && height <= 500 && width > height);
}
export function swipe(dx: number, dy: number) {
  if (Math.abs(dx) > Math.abs(dy) * 1.25 && Math.abs(dx) >= 44) return dx < 0 ? 'left' : 'right';
  if (Math.abs(dy) > Math.abs(dx) * 1.25 && Math.abs(dy) >= 44) return dy < 0 ? 'up' : 'down';
  return null;
}
