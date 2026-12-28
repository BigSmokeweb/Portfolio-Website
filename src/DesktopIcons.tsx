import { phoneLayout } from './layout';
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useItemMenu, type Arrange } from './DesktopMenu';
import { openNote } from './Documents';
import Icon from './Icon';
import { save, type AppId } from './store';
import { coordinates, neighbor, moveIcons, place, type Point, type Slots } from './desktop-grid';
import './windows-desktop.css';

const media = matchMedia('(pointer:coarse)');
function subscribe(fn: () => void) {
  media.addEventListener('change', fn);
  window.addEventListener('resize', fn);
  return () => {
    media.removeEventListener('change', fn);
    window.removeEventListener('resize', fn);
  };
}
export function useWide() {
  return useSyncExternalStore(subscribe, () => !phoneLayout(innerWidth, innerHeight, media.matches));
}
type Shortcut = { id: AppId | 'github' | 'linkedin' | 'projects'; name: string };
const key = 'os.iconGrid';
function restored(): Slots {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') ?? {};
  } catch {
    return {};
  }
}
type Drag = { origin: Point; id?: string; group: string[]; moved: boolean };
export function DesktopIcons({
  items,
  launch,
  size,
  action,
}: {
  size: number;
  action: { type: Arrange } | null;
  items: Shortcut[];
  launch: (id: Shortcut['id']) => void;
}) {
  const menu = useItemMenu();
  const ref = useRef<HTMLDivElement>(null);
  const [field, setSize] = useState({ w: innerWidth, h: innerHeight - 96 });
  const [saved, setSaved] = useState(restored);
  const [selected, select] = useState<string[]>([]);
  const [delta, setDelta] = useState<Point | null>(null);
  const gesture = useRef<Drag | null>(null),
    suppress = useRef(false);
  useLayoutEffect(() => {
    const host = ref.current!;
    const measure = () => setSize({ w: host.clientWidth, h: host.clientHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    measure();
    return () => observer.disconnect();
  }, []);
  const w = size === 54 ? 108 : 96,
    h = Math.max(size + 31, Math.min(size + 52, Math.floor(field.h / items.length)));
  const cols = Math.max(1, Math.floor(field.w / w)),
    rows = Math.max(1, Math.floor(field.h / h));
  const layout = place(
    items.map((i) => i.id),
    saved,
    cols,
    rows,
  );
  const kind = (id: string) =>
    ['github', 'linkedin'].includes(id)
      ? 'Web shortcut'
      : ['pc', 'bin', 'projects'].includes(id)
        ? 'System folder'
        : 'Application';
  useLayoutEffect(() => {
    if (!action) return;
    select([]);
    if (action.type === 'Refresh') {
      setSaved(restored());
      if (!ref.current?.closest('.reduce-motion'))
        ref.current?.animate([{ opacity: 0.35 }, { opacity: 1 }], 180);
      return;
    }
    const ordered = [...items];
    if (action.type !== 'Default order')
      ordered.sort(
        (a, b) =>
          (action.type === 'Item type' ? kind(a.id).localeCompare(kind(b.id)) : 0) ||
          a.name.localeCompare(b.name),
      );
    const next = place(
      ordered.map((i) => i.id),
      {},
      cols,
      rows,
    );
    setSaved(next);
    save(key, next);
  }, [action]);
  const start = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const icon = (e.target as Element).closest<HTMLButtonElement>('[data-shortcut]');
    const id = icon?.dataset.shortcut;
    suppress.current = false;
    const group = id ? (selected.includes(id) ? selected : [id]) : e.ctrlKey ? selected : [];
    gesture.current = {
      origin: coordinates(e.clientX, e.clientY, e.currentTarget),
      group,
      id,
      moved: false,
    };
    (icon ?? e.currentTarget).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || !e.buttons) return;
    const p = coordinates(e.clientX, e.clientY, e.currentTarget);
    const x = p.x - g.origin.x,
      y = p.y - g.origin.y;
    if (!g.moved && Math.hypot(x, y) < 5) return;
    g.moved = true;
    setDelta({ x, y });
    if (g.id) select(g.group);
    else
      select([
        ...new Set([
          ...g.group,
          ...Object.keys(layout).filter((id) => {
            const a = layout[id].x * w,
              b = layout[id].y * h;
            return (
              a < Math.max(g.origin.x, p.x) &&
              a + w > Math.min(g.origin.x, p.x) &&
              b < Math.max(g.origin.y, p.y) &&
              b + h > Math.min(g.origin.y, p.y)
            );
          }),
        ]),
      ]);
  };
  const finish = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (g?.moved && g.id && e.type === 'pointerup') {
      const p = coordinates(e.clientX, e.clientY, e.currentTarget);
      const next = moveIcons(
        layout,
        g.group,
        Math.round((p.x - g.origin.x) / w),
        Math.round((p.y - g.origin.y) / h),
        cols,
        rows,
      );
      setSaved(next);
      save(key, next);
    }
    suppress.current = !!g?.moved;
    gesture.current = null;
    setDelta(null);
  };
  const g = gesture.current;
  return (
    <div
      ref={ref}
      className="desktop-shortcuts icon-field"
      aria-label="Desktop shortcuts"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') select([]);
        if (!e.key.startsWith('Arrow')) return;
        e.preventDefault();
        const next = neighbor(layout, (e.target as HTMLElement).dataset.shortcut ?? '', e.key);
        select([next]);
        ref.current
          ?.querySelector<HTMLButtonElement>('[data-shortcut="' + next + '"]')
          ?.focus({ preventScroll: true });
      }}
      onContextMenuCapture={() => {
        gesture.current = null;
        setDelta(null);
      }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={(e) => {
        if (gesture.current) finish(e);
      }}
      onClickCapture={(e) => {
        if (suppress.current && e.detail) {
          e.stopPropagation();
          suppress.current = false;
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) select([]);
      }}
    >
      {items.map(({ id, name }) => {
        const dragging = g?.id && delta && selected.includes(id);
        return (
          <button
            key={id}
            data-shortcut={id}
            aria-pressed={selected.includes(id)}
            title={'Open ' + name}
            className={'desktop-shortcut ' + (selected.includes(id) ? 'selected' : '')}
            style={{
              left: layout[id].x * w,
              top: layout[id].y * h,
              height: h - 4,
              transform: dragging ? 'translate(' + delta.x + 'px,' + delta.y + 'px)' : undefined,
              zIndex: dragging ? 2 : 1,
            }}
            onContextMenu={(e) => {
              select([id]);
              menu?.(e, {
                name,
                kind: kind(id),
                location: 'Desktop',
                open: () => launch(id),
                actions: id === 'notes' ? { 'New text document': () => openNote() } : undefined,
              });
            }}
            onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey) {
                select(selected.includes(id) ? selected.filter((i) => i !== id) : [...selected, id]);
                return;
              }
              select([id]);
              launch(id);
            }}
          >
            <Icon name={id === 'projects' ? 'code' : id} folder={id === 'projects'} size={size} />
            <span>{name}</span>
          </button>
        );
      })}
      {delta && g && !g.id && (
        <div
          className="selection-box"
          style={{
            left: g.origin.x + Math.min(0, delta.x),
            top: g.origin.y + Math.min(0, delta.y),
            width: Math.abs(delta.x),
            height: Math.abs(delta.y),
          }}
        />
      )}
    </div>
  );
}
