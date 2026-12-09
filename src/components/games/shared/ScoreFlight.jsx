import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { prefersReducedMotion } from '../../UI/motion';

/* How long points take to travel into the score. The score counts up as they land. */
export const FLIGHT_MS = 650;

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/*
 * A number that counts to its new value instead of jumping.
 * `from` starts it somewhere else on first show (a results screen counting up from 0);
 * `delayUp` waits before counting up (until the points flying in have landed).
 */
export const AnimatedNumber = ({ value, from, delayUp = 0, duration = 450 }) => {
  const [shown, setShown] = useState(from ?? value);
  const shownRef = useRef(from ?? value);

  useEffect(() => {
    const start = shownRef.current;
    if (start === value) return undefined;
    if (prefersReducedMotion() || typeof value !== 'number' || typeof start !== 'number') {
      shownRef.current = value;
      setShown(value);
      return undefined;
    }
    let raf;
    let t0;
    const step = (now) => {
      if (t0 === undefined) t0 = now;
      const p = Math.min(1, (now - t0) / duration);
      const v = Math.round(start + (value - start) * easeOut(p));
      shownRef.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    const timer = setTimeout(() => {
      raf = requestAnimationFrame(step);
    }, value > start ? delayUp : 0);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [value, delayUp, duration]);

  return <>{shown}</>;
};

/* A results headline such as "140 points" or "5 solved": the leading number counts up from 0. */
export const CountUpText = ({ text, duration = 900 }) => {
  const match = typeof text === 'string' ? text.match(/^(\d+)(.*)$/s) : null;
  if (!match) return <>{text}</>;
  return (
    <>
      <AnimatedNumber value={Number(match[1])} from={0} duration={duration} />
      {match[2]}
    </>
  );
};

/* One "+N" travelling in an arc from where the answer was given to the score it adds to. */
const Flight = ({ amount, origin, target, colour, onDone }) => {
  const ref = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !target || !el.animate) {
      doneRef.current();
      return undefined;
    }
    const r = target.getBoundingClientRect();
    const to = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const from = origin;
    // A curve, not a straight line: the control point sits well above both ends, so it is tossed.
    const lift = Math.max(90, Math.abs(to.x - from.x) * 0.25);
    const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
    const N = 14;
    const frames = [];
    for (let i = 0; i <= N; i++) {
      const t = easeInOut(i / N);
      const u = 1 - t;
      const x = u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x;
      const y = u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y;
      const s = t < 0.3 ? 0.9 + (t / 0.3) * 0.25 : 1.15 - ((t - 0.3) / 0.7) * 0.55;
      const o = t > 0.85 ? (1 - t) / 0.15 : 1;
      frames.push({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s})`, opacity: o });
    }
    const anim = el.animate(frames, { duration: FLIGHT_MS, easing: 'linear', fill: 'forwards' });
    anim.onfinish = () => {
      // The score takes the hit: a short swell as the points land.
      if (target.animate) {
        target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], {
          duration: 320,
          easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
        });
      }
      doneRef.current();
    };
    return () => anim.cancel();
  }, [origin, target]);

  return createPortal(
    <span
      ref={ref}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className={`pointer-events-none fixed left-0 top-0 z-50 rounded-full px-3.5 py-1 text-lg font-bold text-white tabular-nums ${colour}`}
    >
      +{amount}
    </span>,
    document.body
  );
};

/*
 * Watches scores and sends points flying into whichever one went up.
 * values: { key: number }. register(key) gives the ref for that score's element.
 * The flight starts where the player last tapped or clicked, else at the focused control,
 * else in the middle of the screen.
 */
export const useScoreFlights = (values, colours = {}) => {
  const targets = useRef({});
  const prev = useRef(values);
  const lastPointer = useRef(null);
  const [flights, setFlights] = useState([]);

  useEffect(() => {
    const onDown = (e) => {
      lastPointer.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    };
    window.addEventListener('pointerdown', onDown, true);
    return () => window.removeEventListener('pointerdown', onDown, true);
  }, []);

  const signature = JSON.stringify(values);
  useEffect(() => {
    const before = prev.current;
    prev.current = values;
    if (prefersReducedMotion()) return;
    const added = Object.keys(values)
      .map((k) => ({ key: k, amount: (values[k] ?? 0) - (before[k] ?? values[k] ?? 0) }))
      .filter((a) => a.amount > 0 && targets.current[a.key]);
    if (!added.length) return;

    let origin;
    const p = lastPointer.current;
    const active = document.activeElement;
    if (p && Date.now() - p.t < 2000) {
      origin = { x: p.x, y: p.y };
    } else if (active && active !== document.body && active.getBoundingClientRect) {
      const r = active.getBoundingClientRect();
      origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    } else {
      origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    }
    setFlights((f) => [
      ...f,
      ...added.map((a) => ({ id: `${Date.now()}-${a.key}-${Math.random()}`, ...a, origin })),
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  const register = (key) => (el) => {
    if (el) targets.current[key] = el;
    else delete targets.current[key];
  };

  const layer = flights.map((f) => (
    <Flight
      key={f.id}
      amount={f.amount}
      origin={f.origin}
      target={targets.current[f.key]}
      colour={colours[f.key] || 'bg-emerald-500'}
      onDone={() => setFlights((list) => list.filter((x) => x.id !== f.id))}
    />
  ));

  return { register, layer };
};
