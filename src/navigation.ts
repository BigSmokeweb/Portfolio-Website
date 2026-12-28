export function nextItem(key: string, index: number, count: number, columns: number) {
  if (count === 0) return -1;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const step: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -columns,
    ArrowDown: columns,
  };
  if (!(key in step)) return -1;
  if (index < 0) return 0;
  return Math.min(count - 1, Math.max(0, index + step[key]));
}
export function range(ids: string[], anchor: string, id: string) {
  const a = Math.max(ids.indexOf(anchor), 0),
    b = ids.indexOf(id);
  return ids.slice(Math.min(a, b), Math.max(a, b) + 1);
}
