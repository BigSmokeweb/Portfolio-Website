import { useLayoutEffect } from 'react';
import { coordinates, type Point } from './desktop-grid';
import { useOS, type WindowState } from './store';

const origins = new WeakMap<HTMLElement, Point & { at: number }>();
export function rememberLaunch(event: React.MouseEvent<HTMLElement>) {
  const target = (event.target as Element).closest('button,a');
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const point = coordinates(rect.left + rect.width / 2, rect.top + rect.height / 2, event.currentTarget);
  origins.set(event.currentTarget, { ...point, at: performance.now() });
}
export function useLaunchMotion(
  el: React.RefObject<HTMLElement | null>,
  win: WindowState,
  wide: boolean,
) {
  useLayoutEffect(() => {
    const node = el.current,
      host = node?.parentElement;
    if (
      !wide ||
      !node ||
      !host ||
      win.minimized ||
      useOS.getState().reducedMotion ||
      host.closest('[inert]')
    )
      return;
    const source = origins.get(host);
    const task = host
      .querySelector<HTMLElement>('[data-task="' + win.id + '"]')
      ?.getBoundingClientRect();
    const from =
      source && performance.now() - source.at < 350
        ? source
        : task
          ? coordinates(task.left + task.width / 2, task.top + task.height / 2, host)
          : { x: host.clientWidth / 2, y: host.clientHeight };
    const dx = from.x - node.offsetLeft - node.offsetWidth / 2;
    const dy = from.y - node.offsetTop - node.offsetHeight / 2;
    const animation = node.animate(
      [
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.12)', opacity: 0 },
        {
          transform: 'translate(' + dx * 0.15 + 'px,' + dy * 0.15 + 'px) scale(.84)',
          opacity: 0.96,
          offset: 0.55,
        },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 215, easing: 'cubic-bezier(.22,.7,.25,1)' },
    );
    const finish = () => animation.cancel();
    node.addEventListener('pointerdown', finish, { once: true });
    return () => {
      node.removeEventListener('pointerdown', finish);
      finish();
    };
  }, [wide, el, win.id, win.minimized]);
}
