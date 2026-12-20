"use client";

import * as React from "react";
import { AvatarLabel, Badge, Button, Input } from "@wunderui/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { Hugeicon } from "@/components/motion/hugeicon";
import { useAutoplay } from "@/components/motion/use-autoplay";
import type { MotionAnimationProps } from "@/lib/motion/registry";

const STEPS = ["Workspace", "Team", "Plan"] as const;
const TEAM = [
  { name: "Nora Lindgren", email: "nora@wunderui.com", src: "/avatars/05.png", role: "Admin" },
  { name: "Daniel Okafor", email: "daniel@wunderui.com", src: "/avatars/04.png", role: "Editor" },
  { name: "Priya Raman", email: "priya@wunderui.com", src: "/avatars/14.png", role: "Editor" },
] as const;
const PLANS = [
  { id: "core", name: "Core", note: "Components and tokens", price: "$199" },
  { id: "pro", name: "Pro", note: "Blocks and templates", price: "$299" },
] as const;

type PlanId = (typeof PLANS)[number]["id"];

const AUTO_PANEL = [0, 1, 2, 3, 0];

const slug = (name: string) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "workspace";

export default function WizardExpandable({ mode, playing }: MotionAnimationProps) {
  const auto = mode === "auto";
  const step = useAutoplay([1400, 1600, 1600, 1800, 900], {
    playing: auto ? playing : false,
  });

  const [active, setActive] = React.useState(0);
  const [name, setName] = React.useState("WunderUI");
  const [plan, setPlan] = React.useState<PlanId>("pro");

  const current = auto ? AUTO_PANEL[step] : active;
  const isDone = current === 3;
  const workspace = name.trim() || "Workspace";
  const planName = PLANS.find((p) => p.id === plan)?.name ?? "Pro";

  const handleContinue = () => {
    if (auto || isDone) return;
    setActive((prev) => (prev < 2 ? prev + 1 : 3));
  };
  const handleBack = () => {
    if (auto || isDone) return;
    setActive((prev) => Math.max(0, prev - 1));
  };

  const slide = (i: number) =>
    cn(
      "motion-safe:transition-[opacity,filter,translate]",
      i === current
        ? "translate-x-0 opacity-100 blur-none duration-base ease-entrance motion-safe:delay-(--duration-fast)"
        : i < current
          ? "-translate-x-4 opacity-0 blur-[2px] duration-fast ease-exit"
          : "translate-x-4 opacity-0 blur-[2px] duration-fast ease-exit",
    );

  const panelClass = (i: number) =>
    cn(
      "grid motion-safe:transition-[grid-template-rows] duration-slow ease-move",
      current === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
    );

  // a closing panel is clipped only from above and below (2 px outside its content, so a focus ring is never cut off);
  // sideways the content may slide into the card padding without being cut
  const clip = "-my-0.5 min-h-0 overflow-y-clip py-0.5";

  const heading = (title: string, note: string) => (
    <>
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-xs text-text-secondary">{note}</p>
    </>
  );

  return (
    <div
      className="relative flex h-[360px] w-[min(380px,var(--motion-w,380px))] items-center justify-center"
      inert={auto ? true : undefined}
    >
      <div className="w-[min(320px,var(--motion-w,320px))] rounded-xl border border-border bg-card p-4 shadow-xs">
        {/* the trail is black (white in dark): a filled circle with a check for a finished step, a ring for the current one */}
        <div className="flex items-center">
          {STEPS.map((_, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <div className="relative mx-2 h-0.5 flex-1 rounded-full bg-border-control">
                  <div
                    className="absolute inset-0 origin-left rounded-full bg-foreground motion-safe:transition-transform duration-slow ease-entrance"
                    style={{ transform: `scaleX(${i <= current ? 1 : 0})` }}
                  />
                </div>
              )}
              <div
                className={cn(
                  "grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors ease-entrance duration-base",
                  i < current || isDone
                    ? "bg-foreground text-background"
                    : i === current
                      ? "border-2 border-foreground bg-card text-foreground"
                      : "border border-border-control text-text-tertiary",
                )}
              >
                {i < current || isDone ? (
                  <Hugeicon icon={Tick02Icon} className="size-3.5" />
                ) : (
                  <span className="optical-center">{i + 1}</span>
                )}
              </div>
            </React.Fragment>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-3 text-xs">
          {STEPS.map((label, i) => (
            <span
              key={label}
              className={cn(
                i === 1 ? "text-center" : i === 2 ? "text-right" : "text-left",
                "transition-colors ease-entrance duration-base",
                i === current ? "font-medium text-foreground" : "text-text-tertiary",
              )}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="mt-4">
          <div className={panelClass(0)} inert={current !== 0}>
            <div className={clip}>
              <div className={slide(0)}>
                <Input
                  label="Workspace name"
                  helper={`wunderui.com/${slug(name)}`}
                  value={name}
                  maxLength={24}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={panelClass(1)} inert={current !== 1}>
            <div className={clip}>
              <div className={slide(1)}>
                {heading("Invite your team", "3 people get an invite by email.")}
                <div className="mt-3 flex flex-col gap-2">
                  {TEAM.map((member) => (
                    <AvatarLabel
                      key={member.email}
                      name={member.name}
                      subtext={member.email}
                      src={member.src}
                      trailing={
                        <Badge color="grey" badgeStyle="light" shape="pill">
                          {member.role}
                        </Badge>
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className={panelClass(2)} inert={current !== 2}>
            <div className={clip}>
              <div className={slide(2)}>
                {heading("Choose a plan", "Billed once a year.")}
                <div className="mt-3 flex flex-col gap-2">
                  {PLANS.map((p) => {
                    const selected = plan === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setPlan(p.id)}
                        className={cn(
                          "flex h-14 w-full cursor-pointer items-center gap-3 rounded-lg border px-3 text-left outline-none focus-visible:focus-ring-on transition-colors ease-entrance duration-fast",
                          // the chosen plan: grey surface and a black rim; the other one takes the same grey on hover
                          selected ? "border-foreground bg-bg-subtle" : "border-border-control bg-card hover:bg-bg-subtle",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "grid size-4 shrink-0 place-items-center rounded-full border bg-card",
                            selected ? "border-foreground" : "border-border-control",
                          )}
                        >
                          <span
                            className={cn(
                              "size-2 rounded-full bg-foreground motion-safe:transition-[opacity,scale]",
                              selected ? "scale-100 opacity-100 duration-fast ease-entrance" : "scale-[0.6] opacity-0 duration-instant ease-exit",
                            )}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-foreground">{p.name}</span>
                          <span className="block truncate text-xs text-text-secondary">{p.note}</span>
                        </span>
                        <span className="flex shrink-0 items-baseline gap-1">
                          <span className="text-sm font-semibold tabular-nums text-foreground">{p.price}</span>
                          <span className="text-xs text-text-tertiary">/ year</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className={panelClass(3)} inert={current !== 3}>
            <div className={clip}>
              <div className={slide(3)}>
                {/* a two-line result row: a white check on a 36 px green circle, what was set up, and a way back */}
                <div className="flex items-center gap-3">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-success text-success-foreground">
                    <Hugeicon icon={Tick02Icon} className="size-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{workspace} is ready</p>
                    <p className="truncate text-xs text-text-secondary">3 invites sent · {planName} plan</p>
                  </div>
                  {!auto && (
                    <Button variant="plain" size="sm" onClick={() => setActive(0)}>
                      Start over
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "grid motion-safe:transition-[grid-template-rows] duration-slow ease-move",
            isDone ? "grid-rows-[0fr]" : "grid-rows-[1fr]",
          )}
          inert={isDone}
        >
          <div className={clip}>
            <div className="flex justify-between pt-4">
              <Button
                variant="plain"
                size="sm"
                onClick={handleBack}
                className={cn(current === 0 && "opacity-0")}
                inert={current === 0}
              >
                Back
              </Button>
              <Button variant="dark" size="sm" onClick={handleContinue}>
                <span className="relative inline-grid">
                  <span
                    className={cn(
                      "[grid-area:1/1] motion-safe:transition-[opacity,filter,translate]",
                      current === 2
                        ? "opacity-0 blur-[2px] translate-y-0.5 duration-fast ease-exit"
                        : "opacity-100 blur-none translate-y-0 duration-base ease-entrance",
                    )}
                  >
                    Continue
                  </span>
                  <span
                    className={cn(
                      "[grid-area:1/1] motion-safe:transition-[opacity,filter,translate]",
                      current === 2
                        ? "opacity-100 blur-none translate-y-0 duration-base ease-entrance motion-safe:delay-(--duration-fast)"
                        : "opacity-0 blur-[2px] translate-y-0.5 duration-fast ease-exit",
                    )}
                  >
                    Create workspace
                  </span>
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {!auto && (
        <p aria-live="polite" className="sr-only">
          {isDone ? `${workspace} workspace created` : `Step ${current + 1} of 3, ${STEPS[current]}`}
        </p>
      )}
    </div>
  );
}
