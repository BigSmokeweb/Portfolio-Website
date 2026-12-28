import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDownAZ,
  Check,
  ChevronRight,
  FolderOpen,
  Info,
  LayoutGrid,
  LockKeyhole,
  RefreshCw,
  Settings,
  Pencil,
  Trash2,
  Download,
  Square,
  Minus,
  X,
  FilePlus,
  ArrowRight,
} from 'lucide-react';
import { coordinates, type Point } from './desktop-grid';
import { useOS } from './store';

export type Item = {
  name: string;
  kind: string;
  location: string;
  description?: string;
  open: () => void;
  label?: string;
  actions?: Record<string, () => void>;
  hideProperties?: boolean;
};
type Popup = Point & { item?: Item };
export const MenuContext = createContext<((e: React.MouseEvent, item?: Item) => void) | null>(null);
export function useMenus() {
  const [menu, set] = useState<Popup | null>(null);
  function show(e: React.MouseEvent, item?: Item) {
    const host = (e.currentTarget as HTMLElement).closest<HTMLElement>('.desktop')!;
    e.preventDefault();
    e.stopPropagation();
    const origin = (e.target as Element).getBoundingClientRect();
    const point =
      e.clientX || e.clientY
        ? coordinates(e.clientX, e.clientY, host)
        : coordinates(origin.left, origin.bottom, host);
    set({ ...point, item });
  }
  return { menu, show, close: () => set(null) };
}
export const useItemMenu = () => useContext(MenuContext);
export type Arrange = 'Name' | 'Item type' | 'Default order' | 'Refresh';
export function DesktopMenu({
  menu,
  close,
  arrange,
  size,
  resize,
  lock,
}: {
  menu: Popup;
  close: () => void;
  arrange: (action: Arrange) => void;
  size: number;
  resize: (n: number) => void;
  lock: () => void;
}) {
  const { item } = menu;
  const [page, setPage] = useState('root');
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!,
      host = el.parentElement!;
    function position() {
      el.style.left = Math.max(2, Math.min(menu.x, host.clientWidth - el.offsetWidth - 6)) + 'px';
      el.style.top = Math.max(2, Math.min(menu.y, host.clientHeight - el.offsetHeight - 6)) + 'px';
    }
    const observer = new ResizeObserver(position);
    observer.observe(host);
    position();
    el.querySelector('button')?.focus({ preventScroll: true });
    function dismiss(e: PointerEvent) {
      if (!el.contains(e.target as Node)) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('keydown', escape);
    return () => {
      observer.disconnect();
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('keydown', escape);
    };
  }, [page, menu]);
  const run = (fn: () => void) => () => {
    close();
    fn();
  };
  const symbols: Record<string, typeof Pencil> = {
    Rename: Pencil,
    Delete: Trash2,
    Download,
    Maximize: Square,
    Minimize: Minus,
    Close: X,
    'New text document': FilePlus,
  };
  const open = useOS((s) => s.open);
  if (page === 'Properties' && item)
    return (
      <div
        ref={ref}
        role="dialog"
        aria-label={item.name + ' Properties'}
        className="os-panel item-properties"
      >
        <strong>{item.name} Properties</strong>
        <hr />
        <p>
          Type <b>{item.kind}</b>
        </p>
        <p>
          Location <b>{item.location}</b>
        </p>
        {item.description && <p>{item.description}</p>}
        <button className="primary-button" onClick={close}>
          OK
        </button>
      </div>
    );
  return (
    <div
      ref={ref}
      className="desktop-context os-panel win-menu"
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        const buttons = Array.from(e.currentTarget.querySelectorAll('button'));
        const i = buttons.indexOf(e.target as HTMLButtonElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          buttons[(i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus({
            preventScroll: true,
          });
        }
        if (e.key === 'ArrowLeft' && page !== 'root') setPage('root');
      }}
    >
      {page !== 'root' ? (
        <>
          <button onClick={() => setPage('root')}>‹　{page}</button>
          <hr />
          {page === 'View'
            ? [54, 43, 32].map((n, i) => (
                <button key={n} onClick={run(() => resize(n))}>
                  {['Large', 'Medium', 'Small'][i]} icons {size === n && <Check size={15} />}
                </button>
              ))
            : (['Name', 'Item type', 'Default order'] as const).map((a) => (
                <button key={a} onClick={run(() => arrange(a))}>
                  {a}
                </button>
              ))}
        </>
      ) : item ? (
        <>
          <button onClick={run(item.open)}>
            <FolderOpen size={16} />
            {item.label ?? 'Open'}
          </button>
          {Object.entries(item.actions ?? {}).map(([label, fn]) => {
            const Glyph = symbols[label] ?? ArrowRight;
            return (
              <button key={label} onClick={run(fn)}>
                <Glyph size={16} />
                {label}
              </button>
            );
          })}
          {!item.hideProperties && (
            <button onClick={() => setPage('Properties')}>
              <Info size={16} />
              Properties
            </button>
          )}
        </>
      ) : (
        <>
          <button onClick={() => setPage('View')}>
            <LayoutGrid size={16} />
            View
            <ChevronRight size={14} />
          </button>
          <button onClick={() => setPage('Sort by')}>
            <ArrowDownAZ size={16} />
            Sort by
            <ChevronRight size={14} />
          </button>
          <button onClick={run(() => arrange('Refresh'))}>
            <RefreshCw size={16} />
            Refresh
          </button>
          <hr />
          <button onClick={run(() => open('explorer', 'home'))}>
            <FolderOpen size={16} />
            Open portfolio
          </button>
          <button onClick={run(() => open('settings'))}>
            <Settings size={16} />
            Personalize
          </button>
          <button onClick={run(lock)}>
            <LockKeyhole size={16} />
            Lock screen
          </button>
        </>
      )}
    </div>
  );
}
