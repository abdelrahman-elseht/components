"use client";

import * as React from "react";
import { Badge, BadgeCounter, Button, IconButton } from "@wunderui/react";
import { DashboardSquare01Icon, Motion01Icon, PenTool03Icon, ShoppingBag01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { cn } from "cn";
import { LogoMark } from "@/components/blocks/shared/brand";
import { Hugeicon } from "@/components/motion/hugeicon";
import { useAutoplay } from "@/components/motion/use-autoplay";
import { readDuration, readToken, prefersReducedMotion } from "@/components/motion/motion-tokens";
import type { MotionAnimationProps } from "@/lib/motion/registry";

const ADDED_MS = 1400;
const MAX_GHOSTS = 3;
const GHOST_SIZE = 48;

type Product = { title: string; line: string; price: string; icon: IconSvgElement; tint: string };

// three products in a row; each picture is a tint surface with its icon in the tint text of the same hue
const PRODUCTS: Product[] = [
  { title: "Motion kit", line: "Animated React components", price: "$299", icon: Motion01Icon, tint: "bg-tint-pink text-tint-text-pink" },
  { title: "Figma library", line: "One file with variables", price: "$199", icon: PenTool03Icon, tint: "bg-tint-purple text-tint-text-purple" },
  { title: "Dashboards", line: "12 screens, light and dark", price: "$149", icon: DashboardSquare01Icon, tint: "bg-tint-blue text-tint-text-blue" },
];

// auto loop: the first card adds on step 1, the third on step 3
const AUTO_CARD: ReadonlyArray<number | null> = [null, 0, null, 2, null];

/** The flying copy: the product's icon on its own tint, so the eye can follow it from the picture into the cart. */
function ProductTile({ product }: { product: Product }) {
  return (
    <div className={cn("grid size-12 place-items-center rounded-lg shadow-lg", product.tint)}>
      <Hugeicon icon={product.icon} className="size-6" />
    </div>
  );
}

type GhostProps = {
  product: Product;
  rootRef: React.RefObject<HTMLDivElement | null>;
  thumbRef: React.RefObject<HTMLDivElement | null>;
  cartRef: React.RefObject<HTMLButtonElement | null>;
  onDone: () => void;
};

function Ghost({ product, rootRef, thumbRef, cartRef, onDone }: GhostProps) {
  const outerRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const anims = React.useRef<Animation[]>([]);
  const [gone, setGone] = React.useState(false);
  const onDoneRef = React.useRef(onDone);

  React.useEffect(() => {
    onDoneRef.current = onDone;
  });

  // measured once when the flying copy mounts; the refs belong to the parent and never change
  React.useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    const root = rootRef.current;
    const thumb = thumbRef.current;
    const cart = cartRef.current;
    if (!outer || !inner || !root || !thumb || !cart) return;

    // the stage zoom: rendered width over the root's own width (680 on desktop, the stage width on a phone)
    const zoom = root.getBoundingClientRect().width / (root.offsetWidth || 1);
    const r = root.getBoundingClientRect();
    const t = thumb.getBoundingClientRect();
    const c = cart.getBoundingClientRect();

    const startX = (t.left - r.left) / zoom + t.width / zoom / 2 - GHOST_SIZE / 2;
    const startY = (t.top - r.top) / zoom + t.height / zoom / 2 - GHOST_SIZE / 2;
    const endX = (c.left - r.left) / zoom + c.width / zoom / 2 - GHOST_SIZE / 2;
    const endY = (c.top - r.top) / zoom + c.height / zoom / 2 - GHOST_SIZE / 2;
    const dx = endX - startX;
    const dy = endY - startY;

    outer.style.left = `${startX}px`;
    outer.style.top = `${startY}px`;

    const finish = () => {
      anims.current.forEach((a) => a.cancel());
      setGone(true);
      onDoneRef.current();
    };

    if (prefersReducedMotion()) {
      const timer = window.setTimeout(finish, 0);
      return () => window.clearTimeout(timer);
    }

    const dur = readDuration(outer, "--duration-deliberate", 450);
    const moveEase = readToken(outer, "--ease-move", "ease");
    const enterEase = readToken(outer, "--ease-entrance", "ease-out");

    const outerAnim = outer.animate(
      [{ transform: "translate(0px, 0px)" }, { transform: `translate(${dx}px, 0px)` }],
      { duration: dur, easing: moveEase },
    );

    const innerAnim = inner.animate(
      [
        { transform: "translateY(0px) scale(1)", opacity: 1 },
        { transform: "translateY(-60px) scale(0.7)", opacity: 0.8, offset: 0.4 },
        { transform: `translateY(${dy}px) scale(0.4)`, opacity: 0.2 },
      ],
      { duration: dur, easing: enterEase },
    );

    anims.current = [outerAnim, innerAnim];
    outerAnim.onfinish = finish;
  }, [rootRef, thumbRef, cartRef]);

  React.useEffect(() => () => {
    anims.current.forEach((a) => a.cancel());
  }, []);

  if (gone) return null;

  return (
    <div
      ref={outerRef}
      aria-hidden
      className="pointer-events-none absolute z-30 grid size-12 place-items-center"
    >
      <div ref={innerRef}>
        <ProductTile product={product} />
      </div>
    </div>
  );
}

export default function AddToBasket({ mode, playing }: MotionAnimationProps) {
  const auto = mode === "auto";
  const step = useAutoplay([1200, 1500, 900, 1500, 900], { playing: auto ? playing : false });

  const [count, setCount] = React.useState(1);
  const [confirmed, setConfirmed] = React.useState<number | null>(null);

  const autoCount = step === 0 ? 1 : step === 1 || step === 2 ? 2 : 3;
  const currentCount = auto ? autoCount : count;
  const autoCard = AUTO_CARD[step] ?? null;
  const addedCard = auto ? autoCard : confirmed;
  const [ghosts, setGhosts] = React.useState<{ id: number; card: number }[]>([]);
  const [announcement, setAnnouncement] = React.useState("");

  const idRef = React.useRef(0);
  const timerRef = React.useRef<number | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const thumb0 = React.useRef<HTMLDivElement>(null);
  const thumb1 = React.useRef<HTMLDivElement>(null);
  const thumb2 = React.useRef<HTMLDivElement>(null);
  const thumbRefs = [thumb0, thumb1, thumb2];
  const cartRef = React.useRef<HTMLButtonElement>(null);
  const badgeRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const popBadge = React.useCallback(() => {
    const el = badgeRef.current;
    if (!el || prefersReducedMotion()) return;
    el.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
      {
        duration: readDuration(el, "--duration-slow", 350),
        easing: readToken(el, "--ease-overshoot", "cubic-bezier(0.34, 1.56, 0.64, 1)"),
      },
    );
  }, []);

  const handleAdd = (card: number) => {
    if (auto || ghosts.length >= MAX_GHOSTS) return;
    const nextCount = count + ghosts.length + 1;
    setGhosts((prev) => [...prev, { id: idRef.current++, card }]);
    setConfirmed(card);
    setAnnouncement(`${PRODUCTS[card].title} added to cart, ${nextCount} items`);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setConfirmed(null), ADDED_MS);
  };

  const handleGhostDone = (id: number) => {
    setGhosts((prev) => prev.filter((g) => g.id !== id));
    setCount((c) => c + 1);
    popBadge();
  };

  const handleAutoGhostDone = () => {
    popBadge();
  };

  const swap = (shown: boolean) =>
    cn(
      "[grid-area:1/1] inline-flex items-center justify-center gap-2 motion-safe:transition-[opacity,filter,translate]",
      shown
        ? "translate-y-0 opacity-100 blur-none duration-base ease-entrance motion-safe:delay-(--duration-instant)"
        : "translate-y-1 opacity-0 blur-[2px] duration-fast ease-exit",
    );

  return (
    <div ref={rootRef} className="relative h-[340px] w-[min(680px,var(--motion-w,680px))] @max-[640px]/motion:h-[384px]" inert={auto ? true : undefined}>
      <header className="absolute inset-x-6 top-5 flex h-10 items-center justify-between @max-[640px]/motion:left-0 @max-[640px]/motion:right-2 @max-[640px]/motion:top-0">
        <span className="flex items-center gap-2">
          <LogoMark shape="square" className="size-6" />
          <span className="text-sm font-semibold text-foreground">Store</span>
        </span>
        {/* the count sits on the button's top right corner, as on the notification bell */}
        <span className="relative flex">
          <IconButton
            ref={cartRef}
            variant="plain"
            size="lg"
            aria-label={`Cart, ${currentCount} ${currentCount === 1 ? "item" : "items"}`}
          >
            <Hugeicon icon={ShoppingBag01Icon} />
          </IconButton>
          <span ref={badgeRef} aria-hidden className="pointer-events-none absolute left-[28px] top-[-8px] flex">
            <BadgeCounter tone="brand" count={currentCount} className="text-[11px] tabular-nums" />
          </span>
        </span>
      </header>

      {/* three cards of 200 in a row, 16 apart; card radius 16 with 16 padding, so the picture takes the 4 px minimum.
          Phone: the cards stack as rows (picture left, title and button right) */}
      <div className="absolute inset-x-6 top-[80px] grid grid-cols-3 gap-4 @max-[640px]/motion:inset-x-0 @max-[640px]/motion:top-14 @max-[640px]/motion:grid-cols-1 @max-[640px]/motion:gap-3">
        {PRODUCTS.map((product, i) => {
          const added = addedCard === i;
          return (
            <div key={product.title} className="rounded-xl border border-border bg-card p-4 shadow-xs @max-[640px]/motion:grid @max-[640px]/motion:grid-cols-[64px_1fr] @max-[640px]/motion:gap-x-3">
              <div className={cn("relative grid h-[104px] place-items-center rounded-sm @max-[640px]/motion:row-span-2 @max-[640px]/motion:h-auto", product.tint)}>
                <Badge color="green" badgeStyle="light" shape="pill" dot className="absolute left-2 top-2 @max-[640px]/motion:hidden">
                  In stock
                </Badge>
                <div ref={thumbRefs[i]}>
                  <Hugeicon icon={product.icon} className="size-8" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3 @max-[640px]/motion:mt-0">
                <p className="truncate text-sm font-semibold text-foreground">{product.title}</p>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{product.price}</span>
              </div>
              <p className="mt-1 truncate text-xs text-text-secondary @max-[640px]/motion:hidden">{product.line}</p>
              <Button size="sm" variant="dark" className="mt-4 w-full @max-[640px]/motion:col-start-2 @max-[640px]/motion:mt-3" onClick={() => handleAdd(i)} aria-label={added ? `${product.title} added` : `Add ${product.title} to cart`}>
                <span className="grid">
                  <span className={swap(!added)}>
                    <Hugeicon icon={ShoppingBag01Icon} className="size-4" />
                    Add to cart
                  </span>
                  <span className={swap(added)}>
                    <Hugeicon icon={Tick02Icon} className="size-4" />
                    Added
                  </span>
                </span>
              </Button>
            </div>
          );
        })}
      </div>

      {ghosts.map((g) => (
        <Ghost
          key={g.id}
          product={PRODUCTS[g.card]}
          rootRef={rootRef}
          thumbRef={thumbRefs[g.card]}
          cartRef={cartRef}
          onDone={() => handleGhostDone(g.id)}
        />
      ))}

      {auto && autoCard !== null && (
        <Ghost key={step} product={PRODUCTS[autoCard]} rootRef={rootRef} thumbRef={thumbRefs[autoCard]} cartRef={cartRef} onDone={handleAutoGhostDone} />
      )}

      {!auto && (
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      )}
    </div>
  );
}
