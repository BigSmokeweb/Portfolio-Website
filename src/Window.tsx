import { useLaunchMotion } from './window-motion';
import { useItemMenu } from './DesktopMenu';
import { useLayoutEffect, useRef, useState } from 'react';
import { Minus, Square, Copy, X } from 'lucide-react';
import { appNames, useOS, type WindowState } from './store';
import { fitWindow, resizeWindow, resizeEdge, snapTarget } from './window-layout';
import { useWide } from './DesktopIcons';
import { coordinates } from './desktop-grid';
import Icon from './Icon';

const getViewport = () => ({ width: innerWidth, height: innerHeight });

export default function AppWindow({ win, children }: { win: WindowState; children: React.ReactNode }) {
  const wide = useWide();
  const menu = useItemMenu();
  const [snap, setSnap] = useState<ReturnType<typeof snapTarget>>(null);
  const focus = useOS((s) => s.focus),
    close = useOS((s) => s.close),
    minimize = useOS((s) => s.minimize),
    maximize = useOS((s) => s.maximize),
    patch = useOS((s) => s.patch);
  const active = useOS((s) => s.active === win.id);
  const el = useRef<HTMLElement>(null);
  useLaunchMotion(el, win, wide);
  const drag = useRef<{
    type: string;
    scale: number;
    x: number;
    y: number;
    start: ReturnType<typeof fitWindow>;
  } | null>(null);
  // Fit at render time so rotating back restores the user's window arrangement.
  const [viewport, setViewport] = useState(getViewport);
  const bounds = fitWindow(win, viewport);
  const mobile = innerWidth < 760;
  useLayoutEffect(() => {
    const desktop = el.current!.parentElement!;
    const update = () => setViewport({ width: desktop.clientWidth, height: desktop.clientHeight });
    const observer = new ResizeObserver(update);
    observer.observe(desktop);
    update();
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (
      wide &&
      active &&
      (win.id === 'pc' || win.id === 'explorer' || win.id === 'bin') &&
      !win.minimized
    ) {
      const node = el.current!;
      if (!node.contains(document.activeElement)) node.focus({ preventScroll: true });
    }
  }, [active, wide, win.minimized, win.id]);
  const start = (e: React.PointerEvent, type: string) => {
    if (e.button !== 0 || win.maximized || mobile) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const desktop = el.current!.parentElement!;
    drag.current = {
      type,
      scale: desktop.getBoundingClientRect().width / desktop.offsetWidth,
      x: e.clientX,
      y: e.clientY,
      start: bounds,
    };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x) / d.scale,
      dy = (e.clientY - d.y) / d.scale;
    if (wide && d.type === 'move') {
      const p = coordinates(e.clientX, e.clientY, el.current!.parentElement!);
      setSnap(snapTarget(p.x, p.y, viewport));
    }
    patch(
      win.id,
      d.type === 'move'
        ? fitWindow({ ...d.start, x: d.start.x + dx, y: d.start.y + dy }, viewport)
        : wide
          ? resizeEdge(d.start, d.type, dx, dy, viewport)
          : resizeWindow(d.start, dx, dy, viewport),
    );
  };
  const finish = (e: React.PointerEvent) => {
    const moving = drag.current?.type === 'move';
    drag.current = null;
    setSnap(null);
    if (wide && moving && snap && e.type === 'pointerup') {
      if (snap === 'maximize') maximize(win.id);
      else patch(win.id, snap);
    }
  };
  return (
    <>
      {wide && snap && (
        <div
          className="snap-guide"
          style={
            snap === 'maximize'
              ? { inset: '0 0 78px' }
              : { left: snap.x, top: snap.y, width: snap.width, height: snap.height }
          }
        />
      )}
      <section
        ref={el}
        tabIndex={wide ? -1 : undefined}
        role="region"
        aria-label={`${appNames[win.id]} window`}
        className={`app-window ${active ? 'is-active' : ''} ${win.maximized ? 'is-maximized' : ''} ${win.minimized ? 'is-minimized' : ''} app-${win.id}`}
        onPointerDown={() => focus(win.id)}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && wide && e.key.startsWith('Arrow')) {
            const first = el.current?.querySelector<HTMLButtonElement>('.folder-item,.doc-file');
            if (first) {
              e.preventDefault();
              first.focus({ preventScroll: true });
            }
          }
        }}
        style={{
          left: bounds.x,
          top: bounds.y,
          width: bounds.width,
          height: bounds.height,
          zIndex: win.z,
        }}
      >
        <header
          className="window-titlebar"
          onContextMenu={(e) =>
            menu?.(e, {
              name: appNames[win.id],
              kind: 'Window',
              location: 'Desktop',
              label: win.maximized ? 'Restore' : 'Maximize',
              open: () => maximize(win.id),
              actions: { Minimize: () => minimize(win.id), Close: () => close(win.id) },
              hideProperties: true,
            })
          }
          onPointerDown={(e) => start(e, 'move')}
          onPointerMove={move}
          onPointerUp={finish}
          onPointerCancel={finish}
          onDoubleClick={(e) => {
            if (!mobile && !(e.target as HTMLElement).closest('button')) maximize(win.id);
          }}
        >
          {win.id === 'pc' || win.id === 'explorer' ? (
            <div className="explorer-tabs-host" />
          ) : (
            <div className="window-tab">
              <Icon name={win.id} size={20} />
              <span>{appNames[win.id]}</span>
              <button
                className="window-tab-close"
                onClick={() => close(win.id)}
                aria-label={`Close ${appNames[win.id]} tab`}
              >
                <X size={13} />
              </button>
            </div>
          )}
          <div className="window-controls">
            <button onClick={() => minimize(win.id)} aria-label={`Minimize ${appNames[win.id]}`}>
              <Minus size={15} />
            </button>
            <button
              onClick={() => maximize(win.id)}
              aria-label={`${win.maximized ? 'Restore' : 'Maximize'} ${appNames[win.id]}`}
            >
              {win.maximized ? <Copy size={12} /> : <Square size={12} />}
            </button>
            <button
              className="window-close"
              onClick={() => close(win.id)}
              aria-label={`Close ${appNames[win.id]}`}
            >
              <X size={17} />
            </button>
          </div>
        </header>
        <div className="window-body">{children}</div>
        {wide &&
          !win.maximized &&
          ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'].map((edge) => (
            <div
              key={edge}
              className={'edge edge-' + edge}
              style={{ cursor: edge + '-resize' }}
              onPointerDown={(e) => start(e, edge)}
              onPointerMove={move}
              onPointerUp={finish}
              onPointerCancel={finish}
            />
          ))}
        {!wide && !win.maximized && (
          <div
            role="separator"
            aria-label={`Resize ${appNames[win.id]}`}
            className="resize-handle"
            onPointerDown={(e) => start(e, 'resize')}
            onPointerMove={move}
            onPointerUp={finish}
            onPointerCancel={finish}
          />
        )}
      </section>
    </>
  );
}
