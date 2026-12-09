import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/*
 * The site's motion rules, in one place:
 *  - entrances 200–250ms, exits shorter (150ms): nobody wants to watch something leave;
 *  - popovers start at scale 0.95, never 0;
 *  - list rows 50ms apart;
 *  - ease in-out for moves, never linear; no bounce on everyday controls.
 * The matching curves and keyframes live in tailwind.config.js (ease-out, ease-in-out, animate-pop-in …).
 */
export const EXIT_MS = 150;
export const STAGGER_MS = 50;

const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
const EASE_OUT = 'cubic-bezier(0.25, 1, 0.5, 1)';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Inline delay for the nth row of a staggered list. */
export const stagger = (i, base = 0) => ({ animationDelay: `${base + i * STAGGER_MS}ms` });

/*
 * Keeps something mounted long enough to play its exit.
 * Returns { mounted, leaving }: render while `mounted`, add the exit animation while `leaving`.
 */
export const usePresence = (open, exitMs = EXIT_MS) => {
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const mountedRef = useRef(open);

  useEffect(() => {
    if (open) {
      mountedRef.current = true;
      setMounted(true);
      setLeaving(false);
      return undefined;
    }
    if (!mountedRef.current) return undefined;
    if (prefersReducedMotion()) {
      mountedRef.current = false;
      setMounted(false);
      return undefined;
    }
    setLeaving(true);
    const t = setTimeout(() => {
      mountedRef.current = false;
      setMounted(false);
      setLeaving(false);
    }, exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs]);

  return { mounted, leaving };
};

/*
 * One highlight that slides to the selected option of a segmented control.
 * Put `containerRef` on the (positioned) control. The selected option is found by
 * data-seg="<activeKey>", or, when no key is given, by aria-pressed="true".
 * The leading edge moves first and the trailing edge catches up, so the highlight stretches
 * while it travels and settles at its new size; vertical and horizontal moves use different
 * curves, so a diagonal move (in a wrapping grid) travels in an arc rather than a straight line.
 * Until it has measured, `ready` is false: render the selected option's own fill then, so the
 * control reads correctly without script and before hydration.
 */
const SIDES = ['left', 'top', 'right', 'bottom'];

export const useSlidingIndicator = (activeKey) => {
  const containerRef = useRef(null);
  const prevRef = useRef(null);
  const [style, setStyle] = useState(null);

  const measure = useCallback(
    (animate) => {
      const box = containerRef.current;
      if (!box) return;
      const el =
        activeKey === undefined
          ? box.querySelector('[aria-pressed="true"]')
          : box.querySelector(`[data-seg="${activeKey}"]`);
      if (!el) return;
      const next = {
        left: el.offsetLeft,
        top: el.offsetTop,
        right: box.clientWidth - el.offsetLeft - el.offsetWidth,
        bottom: box.clientHeight - el.offsetTop - el.offsetHeight,
      };
      const prev = prevRef.current;
      if (prev && prev.el === el && SIDES.every((k) => prev.rect[k] === next[k])) return;

      let transition = 'none';
      if (animate && prev && prev.el !== el && !prefersReducedMotion()) {
        const lead = 180;
        const trail = 300;
        const goingRight = next.left > prev.rect.left;
        const goingDown = next.top > prev.rect.top;
        const ms = {
          left: goingRight ? trail : lead,
          right: goingRight ? lead : trail,
          top: goingDown ? trail : lead,
          bottom: goingDown ? lead : trail,
        };
        transition = SIDES.map(
          (k) => `${k} ${ms[k]}ms ${k === 'left' || k === 'right' ? EASE_IN_OUT : EASE_OUT}`
        ).join(', ');
      }
      prevRef.current = { el, rect: next };
      setStyle({ ...next, transition });
    },
    [activeKey]
  );

  // After every render: a no-op unless the selection or its box changed.
  useLayoutEffect(() => {
    measure(true);
  });

  useEffect(() => {
    const box = containerRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => measure(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [measure]);

  return {
    containerRef,
    ready: style !== null,
    indicatorStyle: style ? { position: 'absolute', ...style } : { position: 'absolute', opacity: 0 },
  };
};

/*
 * A short, felt pause before a finish: call finish(fn) and `finishing` is true for
 * CONFIRM_MS, so the screen can mark the moment (the score settles, the rest dims),
 * then fn runs. Without motion it runs at once.
 */
export const CONFIRM_MS = 400;

export const useFinishBeat = () => {
  const [finishing, setFinishing] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const finish = useCallback((fn) => {
    if (timer.current) return;
    if (prefersReducedMotion()) {
      fn();
      return;
    }
    setFinishing(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setFinishing(false);
      fn();
    }, CONFIRM_MS);
  }, []);
  return { finishing, finish };
};

/*
 * Opens an element with a circular wipe that starts at another element (the answer that was
 * tapped), so the eye follows one thing growing rather than a new thing appearing.
 * Returns a ref for the element that opens. getFrom returns the source element, or null to
 * start from the top left corner.
 */
export const useRevealFrom = (getFrom) => {
  const ref = useRef(null);
  const getFromRef = useRef(getFrom);
  getFromRef.current = getFrom;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !el.animate || prefersReducedMotion()) return;
    const box = el.getBoundingClientRect();
    const from = getFromRef.current?.();
    let x = 24;
    let y = 0;
    if (from) {
      const r = from.getBoundingClientRect();
      x = r.left + r.width / 2 - box.left;
      y = r.top + r.height / 2 - box.top;
    }
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(Math.abs(y), box.height - y)) + 8;
    el.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.6 },
        { clipPath: `circle(${reach}px at ${x}px ${y}px)`, opacity: 1 },
      ],
      { duration: 380, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
    );
  }, []);
  return ref;
};
