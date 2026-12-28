import { useEffect } from "react";

// Dispatch the same contextmenu path as a mouse. Never turn the release into an open.
export function useLongPress(
  host: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const root = host.current;
    if (!enabled || !root) return;
    let timer = 0,
      pressed = false,
      synthetic = false;
    let origin: PointerEvent | null = null;
    function stop() {
      clearTimeout(timer);
      origin = null;
    }
    function down(e: PointerEvent) {
      stop();
      pressed = false;
      if (
        !e.isPrimary ||
        e.pointerType !== "touch" ||
        !(e.target instanceof HTMLElement || e.target instanceof SVGElement)
      )
        return;
      const target = e.target;
      if (
        target.closest(
          "input,textarea,select,.edge,.os-panel:not(.launcher-panel)",
        )
      )
        return;
      origin = e;
      timer = window.setTimeout(() => {
        if (!target.isConnected) return;
        synthetic = true;
        pressed = !target.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: e.clientX,
            clientY: e.clientY,
            button: 2,
          }),
        );
        synthetic = false;
      }, 500);
    }
    function move(e: PointerEvent) {
      if (
        origin &&
        Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) > 7
      )
        stop();
    }
    function context(e: MouseEvent) {
      if (synthetic) return;
      if (pressed) {
        e.preventDefault();
        e.stopPropagation();
      } else if (origin) {
        pressed = true;
        stop();
      }
    }
    function click(e: MouseEvent) {
      if (pressed && e.detail) {
        pressed = false;
        e.preventDefault();
        e.stopPropagation();
      }
    }
    root.addEventListener("pointerdown", down, true);
    root.addEventListener("pointermove", move, true);
    root.addEventListener("pointerup", stop, true);
    root.addEventListener("pointercancel", stop, true);
    root.addEventListener("contextmenu", context, true);
    root.addEventListener("click", click, true);
    return () => {
      stop();
      root.removeEventListener("pointerdown", down, true);
      root.removeEventListener("pointermove", move, true);
      root.removeEventListener("pointerup", stop, true);
      root.removeEventListener("pointercancel", stop, true);
      root.removeEventListener("contextmenu", context, true);
      root.removeEventListener("click", click, true);
    };
  }, [host, enabled]);
}
