"use client";

import * as React from "react";
import { Delete02Icon, HashtagIcon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@wunderui/react";
import { Hugeicon } from "@/components/motion/hugeicon";
import { useAutoplay } from "@/components/motion/use-autoplay";
import { readDuration, readToken, prefersReducedMotion } from "@/components/motion/motion-tokens";
import type { MotionAnimationProps } from "@/lib/motion/registry";

type Message = {
  id: string;
  name: string;
  initials: string;
  src: string;
  time: string;
  text: string;
};

const MESSAGES: Message[] = [
  { id: "nora", name: "Nora Lindgren", initials: "NL", src: "/avatars/05.png", time: "10:42", text: "Can we ship the toast today?" },
  { id: "daniel", name: "Daniel Okafor", initials: "DO", src: "/avatars/04.png", time: "10:44", text: "Exit feels a beat too long." },
  { id: "priya", name: "Priya Raman", initials: "PR", src: "/avatars/14.png", time: "10:47", text: "I'll take the motion pass." },
];

const PARTICLE_COUNT = 20;
const UNDO_WINDOW_MS = 4000; // interaction threshold, not a motion token

function particleX(i: number) {
  return ((i * 37) % 97) / 97;
}

function particleY(i: number) {
  return ((i * 71) % 53) / 53;
}

export default function VaporizeDelete({ mode, playing }: MotionAnimationProps) {
  const auto = mode === "auto";
  const step = useAutoplay([1300, 1200, 1500, 1200], { playing: auto ? playing : false });

  // every message can be deleted, in any order; undo brings back the last one deleted
  const [deleted, setDeleted] = React.useState<string[]>([]);
  const [toastVisible, setToastVisible] = React.useState(false);
  // a new deletion restarts the undo window, also while the toast is still up
  const [deletions, setDeletions] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");

  const currentDeleted = auto ? (step === 1 ? ["daniel"] : []) : deleted;
  const currentToast = auto ? step === 1 : toastVisible;
  // the header counts what is on screen
  const count = MESSAGES.length - currentDeleted.length;

  const listRef = React.useRef<HTMLDivElement>(null);
  const particleLayerRef = React.useRef<HTMLDivElement>(null);
  const bubbleMap = React.useRef(new Map<string, HTMLDivElement>());
  const undoTimer = React.useRef<number | null>(null);
  const bursts = React.useRef(new Set<Animation>());

  const setBubbleRef = (id: string) => (el: HTMLDivElement | null) => {
    if (el) bubbleMap.current.set(id, el);
    else bubbleMap.current.delete(id);
  };

  // Vaporize burst: one-off WAAPI particles over a deleted bubble. Each burst removes only its own particles, so
  // two deletions in quick succession both play out.
  const burst = React.useCallback((id: string) => {
    const layer = particleLayerRef.current;
    const list = listRef.current;
    if (!layer || !list || prefersReducedMotion()) return;

    const bubble = bubbleMap.current.get(id);
    if (!bubble) return;

    const br = bubble.getBoundingClientRect();
    const lr = list.getBoundingClientRect();
    const left0 = br.left - lr.left;
    const top0 = br.top - lr.top;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const el = document.createElement("div");
      el.className = "absolute size-1 rounded-full bg-text-tertiary";
      el.style.left = `${left0 + particleX(i) * br.width}px`;
      el.style.top = `${top0 + particleY(i) * br.height}px`;
      layer.appendChild(el);

      const dx = (particleX(i) - 0.5) * 16;
      const dy = -(12 + (i % 21));

      const anim = el.animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 0.9 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 },
        ],
        {
          duration: readDuration(el, "--duration-deliberate", 450),
          delay: i * 15,
          easing: readToken(el, "--ease-exit", "ease-in"),
          fill: "forwards",
        },
      );
      bursts.current.add(anim);
      const done = () => {
        bursts.current.delete(anim);
        el.remove();
      };
      anim.onfinish = done;
      anim.oncancel = done;
    }
  }, []);

  React.useEffect(() => {
    const running = bursts.current;
    return () => running.forEach((a) => a.cancel());
  }, []);

  // the auto loop deletes Daniel's message once per round
  React.useEffect(() => {
    if (auto && step === 1) burst("daniel");
  }, [auto, step, burst]);

  const handleDelete = (id: string) => {
    if (auto || deleted.includes(id)) return;
    burst(id);
    setDeleted((d) => [...d, id]);
    setDeletions((n) => n + 1);
    setToastVisible(true);
    setAnnouncement(`Message deleted, ${count - 1} ${count - 1 === 1 ? "message" : "messages"} left`);
  };

  const handleUndo = () => {
    if (auto || !toastVisible || deleted.length === 0) return;
    setDeleted((d) => d.slice(0, -1));
    setToastVisible(false);
    setAnnouncement("Message restored");
  };

  // Undo window: hide the toast 4 s after the last deletion unless restored.
  React.useEffect(() => {
    if (auto || !toastVisible) return;
    undoTimer.current = window.setTimeout(() => setToastVisible(false), UNDO_WINDOW_MS);
    return () => {
      if (undoTimer.current) window.clearTimeout(undoTimer.current);
    };
  }, [auto, toastVisible, deletions]);

  return (
    <div
      className="relative flex h-[372px] w-[min(380px,var(--motion-w,380px))] items-start justify-center pt-4"
      inert={auto ? true : undefined}
    >
      <div className="w-[min(300px,var(--motion-w,300px))] rounded-xl border border-border bg-card p-4 shadow-xs">
        <div className="flex h-5 items-center gap-2">
          <Hugeicon icon={HashtagIcon} className="size-4 text-text-secondary" />
          <p className="text-sm font-semibold text-foreground">Design review</p>
          <p className="ml-auto text-xs tabular-nums text-text-tertiary">
            {count} {count === 1 ? "message" : "messages"}
          </p>
        </div>

        <div ref={listRef} className="relative mt-3 flex flex-col">
          {MESSAGES.map((msg) => {
            const isDeleted = currentDeleted.includes(msg.id);
            return (
              <div
                key={msg.id}
                className={cn(
                  "grid motion-safe:transition-[grid-template-rows] duration-slow ease-move",
                  // the gap waits one beat, so the particles drift off before the next message moves into their place
                  isDeleted ? "grid-rows-[0fr] motion-safe:delay-(--duration-base)" : "grid-rows-[1fr]",
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  {/* a 24 px face beside the name line; the bubble hangs under the name, its corner flat towards the face */}
                  <div
                    className={cn(
                      "flex gap-2 pt-2 pr-2 transition-opacity",
                      isDeleted ? "opacity-0 duration-fast ease-exit" : "opacity-100 duration-base ease-entrance",
                    )}
                  >
                    <Avatar size="sm">
                      <AvatarImage src={msg.src} alt="" />
                      <AvatarFallback>{msg.initials}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex h-6 items-center gap-1.5 text-xs">
                        <span className="font-medium text-foreground">{msg.name}</span>
                        <span className="tabular-nums text-text-tertiary">{msg.time}</span>
                      </div>
                      <div
                        ref={setBubbleRef(msg.id)}
                        className={cn(
                          "group relative mt-1 w-fit max-w-[220px] rounded-xl rounded-tl-sm bg-bg-subtle px-3 py-2 text-sm text-foreground",
                          "motion-safe:transition-[opacity,filter,scale]",
                          isDeleted
                            ? "opacity-0 motion-safe:blur-[4px] motion-safe:scale-[0.96] motion-safe:duration-fast motion-safe:ease-exit"
                            : "opacity-100 motion-safe:blur-none motion-safe:scale-100 motion-safe:duration-base motion-safe:ease-entrance",
                        )}
                      >
                        {msg.text}
                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          aria-label={`Delete message from ${msg.name}`}
                          className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border border-border-control bg-card text-text-secondary opacity-0 shadow-xs transition-opacity duration-fast ease-entrance outline-none hover:bg-bg-subtle hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 focus-visible:focus-ring-on [@media(hover:none)]:opacity-100"
                        >
                          <Hugeicon icon={Delete02Icon} className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div ref={particleLayerRef} className="pointer-events-none absolute inset-0 z-10" />
        </div>

        {/* all deleted: one quiet line once the last gap has closed; the toast still offers the undo */}
        {count === 0 && (
          <p className="pt-3 text-center text-xs text-text-tertiary transition-opacity duration-base ease-entrance starting:opacity-0 motion-safe:delay-(--duration-slow)">
            No messages in this channel
          </p>
        )}
      </div>

      <div
        inert={currentToast ? undefined : true}
        className={cn(
          "absolute inset-x-0 bottom-4 flex justify-center motion-safe:transition-[opacity,translate]",
          currentToast
            ? "opacity-100 translate-y-0 motion-safe:duration-base motion-safe:ease-entrance"
            : "pointer-events-none opacity-0 translate-y-4 motion-safe:duration-fast motion-safe:ease-exit",
        )}
      >
        {/* toast: radius 12, the red tint names the deletion, the 28 px action sits 8 px inside (radius 4) */}
        <div className="flex h-11 items-center gap-3 rounded-lg border border-border bg-card pr-2 pl-3 shadow-lg">
          <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-tint-red text-tint-text-red">
            <Hugeicon icon={Delete02Icon} className="size-3" />
          </span>
          <span className="text-sm font-medium text-foreground">Message deleted</span>
          <button
            type="button"
            onClick={handleUndo}
            className="ml-3 h-7 rounded-sm px-2 text-sm font-medium text-foreground outline-none hover:bg-bg-subtle focus-visible:focus-ring-on"
          >
            Undo
          </button>
        </div>
      </div>

      {!auto && (
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      )}
    </div>
  );
}
