'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import './JellyRadio.css';

const DEFAULT_ITEMS = ['Off', 'Low', 'Medium', 'High', 'Max'];
const SIZES = { sm: [28, 12, 12], md: [36, 13, 16], lg: [44, 14, 20] };
const KEYS = ['x', 'sx', 'sy'];

// ---- tiny spring engine (no dependency). Runs on rAF only while chips move. ----
const live = new Set();
let raf = 0;
let last = 0;
const reduceMQ = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

const setSpring = (ch, to, k, m, bounce, delay) => {
  ch.to = to;
  ch.k = k;
  ch.m = m;
  ch.c = 2 * Math.sqrt(k * m) * (1 - bounce);
  ch.delay = delay;
};
const jump = (ch, to) => {
  ch.v = ch.to = to;
  ch.vel = 0;
  ch.delay = 0;
};

function tick(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  for (const chip of live) {
    let moving = false;
    for (const key of KEYS) {
      const ch = chip.ch[key];
      if (ch.delay > 0) {
        ch.delay -= dt;
        moving = true;
        continue;
      }
      if (ch.vel === 0 && Math.abs(ch.v - ch.to) < 1e-4) {
        ch.v = ch.to;
        continue;
      }
      const n = Math.max(1, Math.ceil(dt * 120)); // 120 Hz substeps: half the work, still stable
      const h = dt / n;
      for (let s = 0; s < n; s++) {
        ch.vel += ((-ch.k * (ch.v - ch.to) - ch.c * ch.vel) / ch.m) * h;
        ch.v += ch.vel * h;
      }
      if (Math.abs(ch.v - ch.to) < 1e-3 && Math.abs(ch.vel) < 1e-2) {
        ch.v = ch.to;
        ch.vel = 0;
      } else moving = true;
    }
    chip.paint();
    if (!moving) live.delete(chip);
  }
  raf = live.size ? requestAnimationFrame(tick) : 0;
}

const kick = chip => {
  live.add(chip);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
};

const newChip = (i, elRef) => ({
  ch: {
    x: { v: 0, vel: 0, to: 0, k: 1, m: 1, c: 0, delay: 0 },
    sx: { v: 1, vel: 0, to: 1, k: 1, m: 1, c: 0, delay: 0 },
    sy: { v: 1, vel: 0, to: 1, k: 1, m: 1, c: 0, delay: 0 }
  },
  paint() {
    const el = elRef.current[i];
    if (el) el.style.transform = `translateX(${this.ch.x.v}px) scale(${this.ch.sx.v}, ${this.ch.sy.v})`;
  }
});

export default function JellyRadio({
  items = DEFAULT_ITEMS,
  value,
  defaultValue,
  onChange,
  chipColor = '#27272a',
  activeColor = '#f5f5f5',
  textColor = '#f5f5f5',
  activeTextColor = '#18181b',
  size = 'md',
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
  disabled = false,
  ariaLabel = 'Options',
  className = ''
}) {
  const list = items.map(it => (typeof it === 'string' ? { value: it, label: it } : it));
  const [inner, setInner] = useState(() => defaultValue ?? list[0]?.value);
  const current = value ?? inner;
  const at = Math.max(
    0,
    list.findIndex(it => it.value === current)
  );

  const groupRef = useRef(null);
  const chipRefs = useRef([]);
  const chips = useRef([]);
  const widths = useRef([]);
  const rtl = useRef(false);
  const applied = useRef(at);
  const itemsKey = list.map(it => it.value).join('|');
  const [h, font, px] = SIZES[size] ?? SIZES.md;

  const chipAt = i => {
    if (!chips.current[i]) chips.current[i] = newChip(i, chipRefs);
    return chips.current[i];
  };

  const apply = (sel, instant) => {
    if (!groupRef.current) return;
    const reduce = !!reduceMQ?.matches;
    const push = ((widths.current[sel] ?? 0) * swell) / 2 + barge;
    for (let i = 0; i < list.length; i++) {
      const chip = chipAt(i);
      const far = Math.abs(i - sel);
      const on = i === sel;
      const dir = Math.sign(i - sel) * (rtl.current ? -1 : 1);
      const x = dir * push;
      const s = on ? 1 + swell : 1 - shrink;
      const { x: X, sx: SX, sy: SY } = chip.ch;
      if (instant || reduce) {
        jump(X, x);
        jump(SX, s);
        jump(SY, s);
        chip.paint();
        continue;
      }
      const k = stiffness * (1 - 0.12 * Math.min(far, 3));
      const j = jelly;
      const inFlight = KEYS.some(key => chip.ch[key].vel !== 0 || Math.abs(chip.ch[key].v - chip.ch[key].to) > 1e-3);
      const delay = inFlight ? 0 : (far * stagger) / 1000;
      setSpring(X, x, k, 0.9, bounce, delay);
      setSpring(SX, s, k * (1 + 0.24 * j), 0.9 - 0.1 * j, Math.min(0.85, bounce + 0.3 * j), delay);
      setSpring(SY, s, k * (1 - 0.14 * j), 0.9 + 0.05 * j, bounce, delay + 0.05 * j);
      kick(chip);
    }
  };

  const measure = () => {
    const group = groupRef.current;
    if (!group) return;
    widths.current = chipRefs.current.map(el => el?.offsetWidth ?? 0);
    rtl.current = getComputedStyle(group).direction === 'rtl'; // read once per resize, not per click
    const chipH = chipRefs.current[0]?.offsetHeight ?? 0;
    const maxW = Math.max(0, ...widths.current);
    group.style.setProperty('--jr-pad-x', `${Math.ceil((maxW * swell * 1.3) / 2 + barge) + 2}px`);
    group.style.setProperty('--jr-pad-y', `${Math.ceil((chipH * swell) / 2) + 2}px`);
  };

  useLayoutEffect(() => {
    const settle = () => {
      measure();
      apply(applied.current, true);
    };
    settle();
    const observer = new ResizeObserver(settle);
    if (groupRef.current) observer.observe(groupRef.current);
    document.fonts?.ready.then(settle);
    return () => {
      observer.disconnect();
      chips.current.forEach(chip => chip && live.delete(chip));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, size, gap, swell, barge, shrink]);

  useEffect(() => {
    if (applied.current === at) return;
    applied.current = at;
    apply(at, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  const commit = (i, instant) => {
    if (disabled || i === at || !list[i] || list[i].disabled) return;
    applied.current = i;
    apply(i, instant);
    if (value === undefined) setInner(list[i].value);
    onChange?.(list[i].value, i);
  };

  const stepFrom = (i, dir) => {
    const n = list.length;
    let j = i;
    for (let tries = 0; tries < n; tries++) {
      j = (j + dir + n) % n;
      if (!list[j].disabled) return j;
    }
    return i;
  };

  const onKeyDown = (e, i) => {
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = stepFrom(i, 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = stepFrom(i, -1);
    else if (e.key === 'Home') next = stepFrom(-1, 1);
    else if (e.key === 'End') next = stepFrom(list.length, -1);
    else if (e.key === ' ' || e.key === 'Enter') next = i;
    if (next === null) return;
    e.preventDefault();
    commit(next, true);
    chipRefs.current[next]?.focus();
  };

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabel}
      data-disabled={disabled ? '' : undefined}
      className={`jelly-radio${className ? ` ${className}` : ''}`}
      style={{
        '--jr-chip': chipColor,
        '--jr-active': activeColor,
        '--jr-text': textColor,
        '--jr-active-text': activeTextColor,
        '--jr-gap': `${gap}px`,
        '--jr-radius': `${radius}px`,
        '--jr-h': `${h}px`,
        '--jr-font': `${font}px`,
        '--jr-px': `${px}px`
      }}
    >
      {list.map((it, i) => (
        <button
          key={it.value}
          ref={el => {
            chipRefs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={i === at}
          tabIndex={i === at ? 0 : -1}
          disabled={disabled || !!it.disabled}
          className="jelly-radio__chip"
          data-on={i === at ? 'true' : 'false'}
          onClick={e => commit(i, e.detail === 0)}
          onKeyDown={e => onKeyDown(e, i)}
        >
          <span className="jelly-radio__skin">
            {it.icon ? <span className="jelly-radio__icon">{it.icon}</span> : null}
            <span className="jelly-radio__label">{it.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
