import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { appNames, useOS, type AppId } from './store';
import { coordinates } from './desktop-grid';
import Icon from './Icon';

export function startKeys(e: React.KeyboardEvent<HTMLElement>) {
  const root = e.currentTarget,
    target = e.target as HTMLElement;
  const search = root.querySelector('input')!;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
  if (e.key === 'Escape') {
    root.parentElement?.querySelector<HTMLElement>('.taskbar-start')?.focus({ preventScroll: true });
    return;
  }
  if (target === search) {
    if (e.key === 'Enter') {
      root.querySelector<HTMLButtonElement>('.search-results button,.pinned-grid button')?.click();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  }
  if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const i = buttons.indexOf(target as HTMLButtonElement);
  let next: HTMLElement | undefined;
  if (e.key === 'Home') next = search;
  else if (e.key === 'End') next = buttons.at(-1);
  else if (i === -1) next = e.key === 'ArrowUp' ? buttons.at(-1) : buttons[0];
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
    next = buttons[i + (e.key === 'ArrowRight' ? 1 : -1)];
  else {
    const dir = e.key === 'ArrowUp' ? -1 : 1,
      r = target.getBoundingClientRect();
    const score = (b: HTMLElement) => {
      const p = b.getBoundingClientRect();
      return Math.abs(p.top - r.top) * 100 + Math.abs(p.left + p.width / 2 - r.left - r.width / 2);
    };
    next = buttons
      .filter((b) => (b.getBoundingClientRect().top - r.top) * dir > 4)
      .sort((a, b) => score(a) - score(b))[0];
  }
  (next ?? search).focus({ preventScroll: true });
  const current = (next ?? search).getBoundingClientRect(),
    outer = root.getBoundingClientRect();
  const scrollable = next?.closest<HTMLElement>('.search-results') ?? root;
  const bounds = scrollable.getBoundingClientRect();
  scrollable.scrollTop +=
    ((Math.max(0, current.bottom - bounds.bottom) + Math.min(0, current.top - bounds.top)) *
      root.offsetHeight) /
    outer.height;
}

// Snapshot the existing DOM so previews never mount a second app or steal focus.
function snapshot(source: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.classList.remove('is-minimized', 'is-maximized', 'app-window');
  copy.classList.add('window-copy');
  // Preserve local SVG paint servers even when the original window is hidden.
  const prefix = 'copy-' + Math.random().toString(36).slice(2);
  copy.querySelectorAll('[id]').forEach((n) => {
    const id = n.id;
    n.id = prefix + id;
    copy.querySelectorAll('[fill],[stroke]').forEach((child) => {
      for (const attr of ['fill', 'stroke'])
        if (child.getAttribute(attr) === 'url(#' + id + ')')
          child.setAttribute(attr, 'url(#' + n.id + ')');
    });
  });
  copy.querySelectorAll('[autofocus]').forEach((n) => n.removeAttribute('autofocus'));
  return copy;
}
function Thumbnail({ id }: { id: AppId }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const frame = ref.current!,
      source = frame.closest('.desktop')?.querySelector<HTMLElement>('.app-window.app-' + id);
    if (!source) return;
    const copy = snapshot(source);
    const w = source.offsetWidth || parseFloat(source.style.width),
      h = source.offsetHeight || parseFloat(source.style.height);
    Object.assign(copy.style, {
      width: w + 'px',
      height: h + 'px',
      left: '50%',
      top: '50%',
      transform:
        'translate(-50%,-50%) scale(' + Math.min(frame.clientWidth / w, frame.clientHeight / h) + ')',
    });
    frame.replaceChildren(copy);
    const originals = source.querySelectorAll('*');
    copy.querySelectorAll('*').forEach((node, i) => {
      if (originals[i]?.scrollTop) node.scrollTop = originals[i].scrollTop;
    });
    return () => frame.replaceChildren();
  }, [id]);
  return <div className="thumb-frame" ref={ref} />;
}

export function useTaskbarTools(wide: boolean) {
  const [popup, set] = useState<{ id: AppId | 'desktop'; x: number; menu: boolean } | null>(null);
  const timer = useRef<number>(0);
  const cancel = () => clearTimeout(timer.current);
  const close = () => {
    cancel();
    set(null);
  };
  const leave = () => {
    cancel();
    if (!popup?.menu) timer.current = window.setTimeout(close, 210);
  };
  function show(button: HTMLElement, id: AppId | 'desktop', menu: boolean, pointerX?: number) {
    cancel();
    const desktop = button.closest<HTMLElement>('.desktop')!,
      r = button.getBoundingClientRect();
    const { x } = coordinates(pointerX || r.left + r.width / 2, r.top, desktop);
    const data = { id, x: Math.max(132, Math.min(desktop.clientWidth - 132, x)), menu };
    if (menu) set(data);
    else if (!popup?.menu) timer.current = window.setTimeout(() => set(data), 340);
  }
  useEffect(() => {
    if (!wide) {
      close();
      return;
    }
    const dismiss = (e: PointerEvent) => {
      if (!(e.target as Element).closest('.task-popup')) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('pointerdown', dismiss, true);
    window.addEventListener('keydown', escape);
    return () => {
      cancel();
      window.removeEventListener('pointerdown', dismiss, true);
      window.removeEventListener('keydown', escape);
    };
  }, [wide]);
  const win = useOS((s) => s.windows.find((w) => w.id === popup?.id));
  const action = (fn: (id: AppId) => void) => () => {
    if (popup && popup.id !== 'desktop') fn(popup.id);
    close();
  };
  const os = useOS.getState();
  const content = (showAll: () => void) =>
    wide &&
    popup &&
    (win || popup.menu) && (
      <div
        className={'task-popup os-panel ' + (popup.menu ? 'desktop-context' : 'task-preview')}
        style={{ left: popup.x }}
        onPointerEnter={cancel}
        onPointerLeave={leave}
        onContextMenu={(e) => e.preventDefault()}
      >
        {popup.id === 'desktop' ? (
          <>
            {os.windows.length > 0 && (
              <button
                onClick={() => {
                  close();
                  showAll();
                }}
              >
                {os.windows.length && os.windows.every((w) => w.minimized)
                  ? 'Restore windows'
                  : 'Show desktop'}
              </button>
            )}
            <button
              onClick={() => {
                close();
                os.open('settings');
              }}
            >
              Settings
            </button>
          </>
        ) : popup.menu ? (
          <>
            <button onClick={action((id) => os.open(id))}>
              <Icon name={popup.id} size={19} />
              {win?.minimized ? 'Restore' : win ? 'Switch to' : 'Open'} {appNames[popup.id]}
            </button>
            {(popup.id === 'explorer' || popup.id === 'pc') && (
              <>
                <button onClick={action((id) => os.open(id, 'projects'))}>Projects</button>
                <button onClick={action((id) => os.open(id, 'contact'))}>Contact</button>
              </>
            )}
            {win && !win.minimized && <button onClick={action(os.minimize)}>Minimize</button>}
            {win && <button onClick={action(os.close)}>Close window</button>}
          </>
        ) : (
          <>
            <div>
              <Icon name={popup.id} size={18} />
              {appNames[popup.id]}
              <button aria-label="Close previewed window" onClick={action(os.close)}>
                <X size={15} />
              </button>
            </div>
            <button
              className="thumb-action"
              aria-label={'Switch to ' + appNames[popup.id]}
              onClick={action(os.focus)}
            >
              <Thumbnail id={popup.id} />
            </button>
          </>
        )}
      </div>
    );
  return { show, leave, content };
}

export function useWindowTransitions(host: React.RefObject<HTMLElement | null>, wide: boolean) {
  useLayoutEffect(() => {
    if (!wide) return;
    return useOS.subscribe((state, before) => {
      const root = host.current;
      if (!root || state.reducedMotion || root.closest('[inert]')) return;
      for (const w of before.windows) {
        const current = state.windows.find((n) => n.id === w.id);
        if (w.minimized || (current && !current.minimized)) continue;
        const source = root.querySelector<HTMLElement>('.app-window.app-' + w.id);
        if (!source) continue;
        const copy = snapshot(source);
        copy.classList.add('window-exit');
        Object.assign(copy.style, {
          left: source.offsetLeft + 'px',
          top: source.offsetTop + 'px',
          width: source.offsetWidth + 'px',
          height: source.offsetHeight + 'px',
        });
        root.appendChild(copy);
        const task = root
          .querySelector<HTMLElement>('[data-task="' + w.id + '"]')
          ?.getBoundingClientRect();
        const dest = task
          ? coordinates(task.left + task.width / 2, task.top, root).x
          : root.clientWidth / 2;
        const dx = dest - source.offsetLeft - source.offsetWidth / 2;
        const dy =
          (task ? coordinates(task.left, task.top + task.height / 2, root).y : root.clientHeight - 26) -
          source.offsetTop -
          source.offsetHeight / 2;
        const transform = current
          ? 'translate(' + dx + 'px,' + dy + 'px) scale(.13)'
          : 'translateY(8px) scale(.95)';
        const animation = copy.animate(
          [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform },
          ],
          { duration: current ? 210 : 145, easing: 'ease-in', fill: 'forwards' },
        );
        animation.onfinish = animation.oncancel = () => copy.remove();
      }
    });
  }, [wide, host]);
}
