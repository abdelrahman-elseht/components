"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage, AvatarLabel, Badge, Button, IconButton } from "@wunderui/react";
import { ArrowDown01Icon, ArrowUp01Icon, Cancel01Icon, Download04Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { Hugeicon } from "@/components/motion/hugeicon";
import { useAutoplay } from "@/components/motion/use-autoplay";
import type { MotionAnimationProps } from "@/lib/motion/registry";

type Plan = "Starter" | "Pro" | "Team";
type Status = { label: string; color: "green" | "yellow" | "red" };

// seats × the plan's price per seat (Starter $12, Pro $29, Team $40) = the MRR of the row
const CUSTOMERS: {
  name: string;
  src: string;
  city: string;
  since: string;
  plan: Plan;
  seats: number;
  mrr: string;
  status: Status;
  owner: { name: string; src: string };
  invoice: string;
}[] = [
  { name: "Lena Hoffmann", src: "/avatars/07.png", city: "Berlin", since: "Mar 2025", plan: "Team", seats: 12, mrr: "$480", status: { label: "Active", color: "green" }, owner: { name: "Nora Lindgren", src: "/avatars/05.png" }, invoice: "Dec 1" },
  { name: "Marcus Webb", src: "/avatars/03.png", city: "Toronto", since: "Jul 2025", plan: "Pro", seats: 3, mrr: "$87", status: { label: "Active", color: "green" }, owner: { name: "Daniel Okafor", src: "/avatars/04.png" }, invoice: "Dec 4" },
  { name: "Aiko Tanaka", src: "/avatars/09.png", city: "Osaka", since: "Jan 2025", plan: "Team", seats: 24, mrr: "$960", status: { label: "Active", color: "green" }, owner: { name: "Priya Raman", src: "/avatars/14.png" }, invoice: "Dec 1" },
  { name: "Samuel Osei", src: "/avatars/11.png", city: "Accra", since: "Nov 2026", plan: "Starter", seats: 1, mrr: "$12", status: { label: "Trial", color: "yellow" }, owner: { name: "Felix Brandt", src: "/avatars/10.png" }, invoice: "Dec 12" },
  { name: "Clara Medina", src: "/avatars/16.png", city: "Valencia", since: "May 2025", plan: "Pro", seats: 5, mrr: "$145", status: { label: "Past due", color: "red" }, owner: { name: "Tomás Ferreira", src: "/avatars/13.png" }, invoice: "Nov 28" },
];
const LAST = CUSTOMERS.length - 1;

/**
 * `index` is the customer the sheet holds (kept while it slides out). `via`: "fresh" opened from closed (the content
 * rises in), "switch" changed customer while open (the content cross-slides), "keys" from the keyboard.
 */
type Sheet = { open: boolean; index: number; via: "fresh" | "switch" };

/** The loop: the table, Aiko's row pressed, her sheet, Clara's row pressed, the sheet swaps to her, it closes. */
const AUTO: (Sheet & { hot?: number })[] = [
  { open: false, index: 2, via: "fresh" },
  { open: false, index: 2, via: "fresh", hot: 2 },
  { open: true, index: 2, via: "fresh" },
  { open: true, index: 2, via: "fresh", hot: 4 },
  { open: true, index: 4, via: "switch" },
  { open: false, index: 4, via: "switch" },
];

const FIELD = "flex h-8 items-center justify-between gap-3";

export default function SideSheet({ mode, playing }: MotionAnimationProps) {
  /*
   * Motion spec
   * name       Side sheet
   * role       A customer's details in a sheet from the right, in the look of the library Sheet; another row swaps
   *            the content in place instead of closing and opening again.
   * properties Panel: translate. Page: translate (it steps back). Content groups: opacity,
   *            translate. Swapped content: opacity, translate, a 2 px blur on the way.
   * amplitude  The panel travels its own width (264 px) and 16 px more for its shadow; the page steps back
   *            --travel-md; four content groups rise --travel-md, one --duration-stagger apart, after a fast beat;
   *            a swap moves the content --travel-lg, up or down in the direction of the new row.
   * duration   Panel deliberate in, slow out; page deliberate in, slow out; groups base;
   *            swap fast out, then base in.
   * easing     entrance to open and arrive, exit to close and leave.
   * exit       One step shorter: the panel leaves on slow; the content goes with the panel
   *            and is reset once it is out.
   * reduced    No travel: the sheet and its content appear and swap in place. The page behind is not dimmed.
   * fallback   Close button, Esc and a click beside the sheet close it; up and down buttons swap without a pointer.
   */
  const auto = mode === "auto";
  const step = useAutoplay([1200, 320, 1800, 320, 1700, 1300], { playing: auto ? playing : false });

  const [sheet, setSheet] = React.useState<Sheet>({ open: false, index: 2, via: "fresh" });
  const [said, setSaid] = React.useState("");
  const uid = React.useId();
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const rowRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const current = auto ? AUTO[step] : sheet;
  const hot = auto ? AUTO[step].hot : undefined;
  const { open, index } = current;
  const swaps = current.via === "switch";

  const show = (next: number) => {
    if (auto) return;
    const to = Math.max(0, Math.min(LAST, next));
    setSheet((old) => ({ open: true, index: to, via: old.open ? "switch" : "fresh" }));
    setSaid(`${CUSTOMERS[to].name}, ${to + 1} of ${CUSTOMERS.length}`);
    if (!sheet.open) requestAnimationFrame(() => sheetRef.current?.focus({ preventScroll: true }));
  };

  const close = () => {
    if (auto || !sheet.open) return;
    setSheet((old) => ({ ...old, open: false }));
    setSaid("Details closed");
    // focus returns to the row the sheet belongs to
    rowRefs.current[sheet.index]?.focus({ preventScroll: true });
  };

  const onSheetKeyDown = (event: React.KeyboardEvent) => {
    if (auto) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && event.target === event.currentTarget) {
      event.preventDefault();
      show(index + (event.key === "ArrowDown" ? 1 : -1));
    }
  };

  // a click on the page beside the sheet closes it; a click on another row swaps the customer
  const onPageClick = (event: React.MouseEvent) => {
    if (auto || !sheet.open || (event.target as HTMLElement).closest("[data-row]")) return;
    close();
  };

  /** A group of the sheet's content: it rises in, one stagger step after the one before, when the sheet opens. */
  const rise = (order: number) => ({
    className: cn(
      "motion-safe:transition-[opacity,translate]",
      open
        ? "translate-y-0 opacity-100 motion-safe:duration-base motion-safe:ease-entrance"
        : // reset once the panel is out of sight, ready to rise again
          "opacity-0 motion-safe:translate-y-(--travel-md) motion-safe:delay-(--duration-slow) motion-safe:duration-instant motion-safe:ease-exit",
    ),
    style: open && !swaps ? { transitionDelay: `calc(var(--duration-fast) + var(--duration-stagger) * ${order})` } : undefined,
  });

  return (
    <div className="relative h-[360px] w-[min(480px,var(--motion-w,480px))]" inert={auto ? true : undefined}>
      <div className="absolute inset-0 overflow-hidden rounded-xl border border-border bg-card">
        {/* the page: it steps back while the sheet is open */}
        <div
          onClick={onPageClick}
          className={cn(
            "absolute inset-0 p-4 motion-safe:transition-[translate]",
            open
              ? "motion-safe:-translate-x-(--travel-md) motion-safe:duration-deliberate motion-safe:ease-entrance"
              : "translate-x-0 motion-safe:duration-slow motion-safe:ease-exit",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Customers</h2>
              <p className="mt-1 text-xs text-text-secondary">5 accounts · $1,684 MRR</p>
            </div>
            <Button variant="plain" size="sm">
              <Hugeicon icon={Download04Icon} />
              Export
            </Button>
          </div>
          <table className="mt-4 w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-lg border border-border text-left">
            <colgroup>
              <col />
              {/* phone layout: customer and MRR only; plan and status are in the sheet */}
              <col className="w-[72px] @max-[640px]/motion:hidden" />
              <col className="w-[96px] @max-[640px]/motion:hidden" />
              <col className="w-[72px]" />
            </colgroup>
            <thead className="bg-bg-page text-xs text-text-secondary">
              <tr>
                <th scope="col" className="h-8 border-b border-border px-3 font-medium">
                  Customer
                </th>
                <th scope="col" className="h-8 border-b border-border px-3 font-medium @max-[640px]/motion:hidden">
                  Plan
                </th>
                <th scope="col" className="h-8 border-b border-border px-3 font-medium @max-[640px]/motion:hidden">
                  Status
                </th>
                <th scope="col" className="h-8 border-b border-border px-3 text-right font-medium">
                  MRR
                </th>
              </tr>
            </thead>
            <tbody>
              {CUSTOMERS.map((customer, i) => {
                const selected = open && index === i;
                return (
                  <tr
                    key={customer.name}
                    data-row
                    data-hot={hot === i ? "" : undefined}
                    onClick={() => show(i)}
                    className={cn(
                      "cursor-pointer text-sm transition-colors duration-fast ease-entrance hover:bg-bg-subtle data-[hot]:bg-bg-subtle",
                      selected && "bg-bg-subtle",
                    )}
                  >
                    <td className={cn("h-11 px-3", i < LAST && "border-b border-border")}>
                      <button
                        ref={(el) => {
                          rowRefs.current[i] = el;
                        }}
                        type="button"
                        aria-expanded={selected}
                        aria-controls={`${uid}-sheet`}
                        onClick={(event) => {
                          event.stopPropagation();
                          show(i);
                        }}
                        className="-mx-1 flex max-w-full items-center gap-2 rounded-md px-1 py-0.5 text-left outline-none focus-visible:focus-ring-on"
                      >
                        <Avatar size="sm">
                          <AvatarImage src={customer.src} alt="" />
                          <AvatarFallback>{customer.name.slice(0, 1)}</AvatarFallback>
                        </Avatar>
                        <span className="truncate font-medium text-foreground">{customer.name}</span>
                      </button>
                    </td>
                    <td className={cn("h-11 px-3 text-text-secondary @max-[640px]/motion:hidden", i < LAST && "border-b border-border")}>{customer.plan}</td>
                    <td className={cn("h-11 px-3 @max-[640px]/motion:hidden", i < LAST && "border-b border-border")}>
                      <Badge color={customer.status.color} badgeStyle="light" shape="pill" dot>
                        {customer.status.label}
                      </Badge>
                    </td>
                    <td className={cn("h-11 px-3 text-right tabular-nums text-foreground", i < LAST && "border-b border-border")}>{customer.mrr}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* the sheet, in the look of the library Sheet: popover surface, hairline, extra-large shadow, 16 px padding */}
        <div
          ref={sheetRef}
          id={`${uid}-sheet`}
          role="dialog"
          aria-label={`${CUSTOMERS[index].name}, customer`}
          tabIndex={-1}
          inert={!open}
          onKeyDown={onSheetKeyDown}
          className={cn(
            "absolute inset-y-0 right-0 flex w-[264px] flex-col border-l border-border bg-popover p-4 shadow-xl outline-none [--surface:var(--popover)] motion-safe:transition-[translate]",
            open
              ? "translate-x-0 motion-safe:duration-deliberate motion-safe:ease-entrance"
              : "translate-x-[calc(100%+16px)] motion-safe:duration-slow motion-safe:ease-exit",
          )}
        >
          <div {...rise(0)}>
            <div className="flex items-center gap-1">
              <IconButton variant="ghost" size="sm" aria-label="Previous customer" disabled={index === 0} onClick={() => show(index - 1)}>
                <Hugeicon icon={ArrowUp01Icon} />
              </IconButton>
              <IconButton variant="ghost" size="sm" aria-label="Next customer" disabled={index === LAST} onClick={() => show(index + 1)}>
                <Hugeicon icon={ArrowDown01Icon} />
              </IconButton>
              <span className="ml-1 text-xs tabular-nums text-text-tertiary">
                {index + 1} of {CUSTOMERS.length}
              </span>
              <IconButton variant="ghost" size="sm" aria-label="Close" className="ml-auto" onClick={close}>
                <Hugeicon icon={Cancel01Icon} />
              </IconButton>
            </div>
          </div>

          {/* one layer per customer in the same cell: a swap lets the old one leave and the new one come in */}
          <div className="mt-4 grid min-h-0 flex-1">
            {CUSTOMERS.map((customer, i) => {
              const active = i === index;
              return (
                <div
                  key={customer.name}
                  aria-hidden={!active}
                  inert={!active}
                  className={cn(
                    "flex min-h-0 flex-col [grid-area:1/1]",
                    active
                      ? cn("translate-y-0 opacity-100 blur-none", swaps && "transition-[opacity,translate,filter] delay-(--duration-fast) duration-base ease-entrance")
                      : cn(
                          "opacity-0 motion-safe:blur-[2px]",
                          i < index ? "motion-safe:-translate-y-(--travel-lg)" : "motion-safe:translate-y-(--travel-lg)",
                          swaps && "transition-[opacity,translate,filter] duration-fast ease-exit",
                        ),
                  )}
                >
                  <div {...rise(1)}>
                    <div className="flex items-center gap-3">
                      <AvatarLabel name={customer.name} subtext={`${customer.city} · since ${customer.since}`} src={customer.src} size="lg" className="min-w-0 flex-1" />
                    </div>
                  </div>
                  <dl {...rise(2)} className={cn("mt-4 divide-y divide-border border-y border-border text-sm", rise(2).className)}>
                    <div className={FIELD}>
                      <dt className="text-text-secondary">Status</dt>
                      <dd>
                        <Badge color={customer.status.color} badgeStyle="light" shape="pill" dot>
                          {customer.status.label}
                        </Badge>
                      </dd>
                    </div>
                    <div className={FIELD}>
                      <dt className="text-text-secondary">Plan</dt>
                      <dd className="text-foreground">
                        {customer.plan} · {customer.seats} {customer.seats === 1 ? "seat" : "seats"}
                      </dd>
                    </div>
                    <div className={FIELD}>
                      <dt className="text-text-secondary">MRR</dt>
                      <dd className="tabular-nums text-foreground">{customer.mrr}</dd>
                    </div>
                    <div className={FIELD}>
                      <dt className="text-text-secondary">Next invoice</dt>
                      <dd className="tabular-nums text-foreground">{customer.invoice}</dd>
                    </div>
                    <div className={FIELD}>
                      <dt className="text-text-secondary">Owner</dt>
                      <dd className="flex min-w-0 items-center gap-2 text-foreground">
                        <Avatar size="sm">
                          <AvatarImage src={customer.owner.src} alt="" />
                          <AvatarFallback>{customer.owner.name.slice(0, 1)}</AvatarFallback>
                        </Avatar>
                        <span className="truncate">{customer.owner.name}</span>
                      </dd>
                    </div>
                  </dl>
                  <div {...rise(3)} className={cn("mt-auto flex gap-2 pt-4", rise(3).className)}>
                    <Button variant="plain" size="sm" className="flex-1">
                      Message
                    </Button>
                    <Button variant="dark" size="sm" className="flex-1">
                      Open account
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {!auto && (
        <p aria-live="polite" className="sr-only">
          {said}
        </p>
      )}
    </div>
  );
}
