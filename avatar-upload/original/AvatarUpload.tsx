"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage, Button } from "@wunderui/react";
import { Camera01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { Hugeicon } from "@/components/motion/hugeicon";
import { useAutoplay } from "@/components/motion/use-autoplay";
import type { MotionAnimationProps } from "@/lib/motion/registry";

type Status = "empty" | "uploading" | "done";
/** `photoRun` and `ringRun` name the photo layer and the ring of one upload, so a new upload starts with fresh ones. */
type View = { status: Status; photo: string; progress: number; photoRun: number; ringRun: number };

// the ready-made avatars under the control; the first one is the photo the card starts with
const AVATARS = ["/avatars/05.png", "/avatars/08.png", "/avatars/02.png", "/avatars/16.png"];
const ACCEPT = "image/png,image/jpeg,image/webp";

// The loop starts on the finished photo: remove it, upload another one, remove it, upload the first again.
const FRAMES: { view: View; ms: number }[] = [
  { view: { status: "done", photo: AVATARS[0], progress: 100, photoRun: 2, ringRun: 2 }, ms: 1900 },
  { view: { status: "empty", photo: AVATARS[0], progress: 100, photoRun: 2, ringRun: 1 }, ms: 1300 },
  { view: { status: "uploading", photo: AVATARS[1], progress: 18, photoRun: 1, ringRun: 1 }, ms: 420 },
  { view: { status: "uploading", photo: AVATARS[1], progress: 52, photoRun: 1, ringRun: 1 }, ms: 420 },
  { view: { status: "uploading", photo: AVATARS[1], progress: 84, photoRun: 1, ringRun: 1 }, ms: 420 },
  { view: { status: "uploading", photo: AVATARS[1], progress: 100, photoRun: 1, ringRun: 1 }, ms: 480 },
  { view: { status: "done", photo: AVATARS[1], progress: 100, photoRun: 1, ringRun: 1 }, ms: 2000 },
  { view: { status: "empty", photo: AVATARS[1], progress: 100, photoRun: 1, ringRun: 2 }, ms: 1300 },
  { view: { status: "uploading", photo: AVATARS[0], progress: 22, photoRun: 2, ringRun: 2 }, ms: 420 },
  { view: { status: "uploading", photo: AVATARS[0], progress: 58, photoRun: 2, ringRun: 2 }, ms: 420 },
  { view: { status: "uploading", photo: AVATARS[0], progress: 88, photoRun: 2, ringRun: 2 }, ms: 420 },
  { view: { status: "uploading", photo: AVATARS[0], progress: 100, photoRun: 2, ringRun: 2 }, ms: 480 },
];
const SCHEDULE = FRAMES.map((frame) => frame.ms);

export default function AvatarUpload({ mode, playing }: MotionAnimationProps) {
  /*
   * Motion spec
   * name      Avatar upload
   * role      Shows a chosen photo at once, how far its upload is, and that it is saved.
   * parts     photo · initials · progress ring · check badge · status line
   * property  photo: opacity and scale · initials: opacity · ring: stroke-dashoffset (it starts and ends at the
   *           top right, where the badge sits) · badge: opacity and scale, the check draws (stroke-dashoffset)
   * amplitude photo arrives from --scale-hover (1.05) and waits at 70 % opacity; badge from 0.6; photo leaves to 0.5
   * duration  photo in slow · ring slow per step, closing slow · badge slow after a base delay · check base
   * easing    photo and ring entrance · ring closing exit (it runs into the badge) · badge overshoot · check entrance
   * exit      Remove: photo base with the exit curve, badge fast, initials back in base
   * reduced   no ring sweep, no scale: photo, badge and text switch at once
   * fallback  without @starting-style a new photo appears without its fade
   */
  const auto = mode === "auto";
  const step = useAutoplay(SCHEDULE, { playing: auto ? playing : false });

  const [state, setState] = React.useState<View>(FRAMES[0].view);
  const [dragOver, setDragOver] = React.useState(false);
  const [live, setLive] = React.useState("");
  const timer = React.useRef<number | null>(null);
  const objectUrl = React.useRef<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const view = auto ? FRAMES[step].view : state;
  const { status, photo, progress } = view;
  const uploading = status === "uploading";
  const done = status === "done";

  // the photo on the first frame is simply there; every later one fades in (state adjusted while rendering)
  const [moved, setMoved] = React.useState(false);
  if (auto && !moved && step > 0) setMoved(true);
  const arrives = auto ? moved : view.photoRun !== FRAMES[0].view.photoRun;

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    [],
  );

  const stop = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };

  /** Shows the photo and plays its upload: a few uneven steps, then the saved state. */
  const start = (next: string) => {
    if (auto) return;
    stop();
    if (objectUrl.current && objectUrl.current !== next) {
      URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
    }
    setState((prev) => ({ status: "uploading", photo: next, progress: 0, photoRun: prev.photoRun + 1, ringRun: prev.ringRun + 1 }));
    setLive("Uploading photo");
    const advance = (from: number) => {
      timer.current = window.setTimeout(() => {
        const to = Math.min(100, from + 16 + Math.round(Math.random() * 14));
        setState((prev) => ({ ...prev, progress: to }));
        if (to < 100) {
          advance(to);
          return;
        }
        timer.current = window.setTimeout(() => {
          timer.current = null;
          setState((prev) => ({ ...prev, status: "done" }));
          setLive("Photo uploaded");
        }, 460);
      }, 260);
    };
    advance(0);
  };

  const startFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    start(url);
    objectUrl.current = url;
  };

  const remove = () => {
    if (auto) return;
    stop();
    // a fresh ring, so the closed one does not sweep back
    setState((prev) => ({ ...prev, status: "empty", ringRun: prev.ringRun + 1 }));
    setLive("Photo removed");
  };

  // The ring is one dash as long as the circle. Its offset runs from just before the start (nothing shows) over 0 (the
  // full circle) to just past the end (nothing shows again); the 5 units of slack keep the round cap out of sight.
  const ringOffset = done ? -105 : uploading && progress > 0 ? 100 - progress : 105;

  const line = (shown: boolean) =>
    cn(
      "[grid-area:1/1] motion-safe:transition-[opacity,filter]",
      shown
        ? "opacity-100 blur-none motion-safe:delay-(--duration-instant) motion-safe:duration-base motion-safe:ease-entrance"
        : "opacity-0 blur-[2px] motion-safe:duration-fast motion-safe:ease-exit",
    );

  return (
    <div className="relative flex h-[320px] w-[min(400px,var(--motion-w,400px))] items-center justify-center" inert={auto ? true : undefined}>
      <div className="w-[min(360px,var(--motion-w,360px))] rounded-xl border border-border bg-card p-4 shadow-xs">
        <p className="text-sm font-semibold text-foreground">Profile photo</p>
        <p className="mt-1 text-xs text-text-secondary">PNG or JPG, up to 5 MB. Drop a file on the photo.</p>

        <div className="mt-4 flex items-center gap-4">
          <div className="relative size-[72px] shrink-0">
            <button
              type="button"
              aria-label={status === "empty" ? "Upload a profile photo" : "Change profile photo"}
              onClick={() => !auto && inputRef.current?.click()}
              onDragOver={(event) => {
                if (auto) return;
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(event) => {
                if (auto) return;
                event.preventDefault();
                setDragOver(false);
                startFile(event.dataTransfer.files[0]);
              }}
              className="group/photo relative block size-full overflow-hidden rounded-full bg-muted outline-none focus-visible:focus-ring-on motion-safe:transition-[scale] motion-safe:duration-fast motion-safe:ease-entrance motion-safe:active:scale-[0.97]"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 grid place-items-center text-xl font-semibold text-text-secondary motion-safe:transition-opacity",
                  status === "empty"
                    ? "opacity-100 motion-safe:delay-(--duration-fast) motion-safe:duration-base motion-safe:ease-entrance"
                    : "opacity-0 motion-safe:duration-fast motion-safe:ease-exit",
                )}
              >
                <span className="optical-center">NL</span>
              </span>
              {/* the photo of this upload: it arrives a little large and dimmed, and shrinks away when it is removed */}
              <span
                key={view.photoRun}
                aria-hidden
                style={{ backgroundImage: `url("${photo}")` }}
                className={cn(
                  "absolute inset-0 bg-cover bg-center motion-safe:transition-[opacity,scale]",
                  status === "empty"
                    ? "scale-50 opacity-0 motion-safe:duration-base motion-safe:ease-exit"
                    : cn(
                        "scale-100 motion-safe:duration-slow motion-safe:ease-entrance",
                        uploading ? "opacity-70" : "opacity-100",
                        arrives && "motion-safe:starting:scale-(--scale-hover) motion-safe:starting:opacity-0",
                      ),
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 grid place-items-center bg-neutral-black/45 text-neutral-white opacity-0 motion-safe:transition-opacity motion-safe:duration-fast motion-safe:ease-entrance group-hover/photo:opacity-100",
                  dragOver && "opacity-100",
                )}
              >
                <Hugeicon icon={Camera01Icon} className="size-5" />
              </span>
              {/* hairline, so a light photo keeps its edge */}
              <span aria-hidden className="absolute inset-0 rounded-full border border-neutral-black/10 dark:border-neutral-white/10" />
            </button>

            {/* 3 px outside the photo; turned so that the ring starts and ends at the top right */}
            <svg viewBox="0 0 84 84" aria-hidden className="pointer-events-none absolute -inset-1.5 size-[84px] -rotate-45" fill="none">
              <circle
                cx="42"
                cy="42"
                r="40.25"
                strokeWidth="2.5"
                className={cn(
                  "stroke-border-control motion-safe:transition-opacity",
                  uploading ? "opacity-100 motion-safe:duration-base motion-safe:ease-entrance" : "opacity-0 motion-safe:duration-fast motion-safe:ease-exit",
                )}
              />
              <circle
                key={view.ringRun}
                cx="42"
                cy="42"
                r="40.25"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100 120"
                style={{ strokeDashoffset: ringOffset }}
                className={cn(
                  "stroke-primary motion-safe:transition-[stroke-dashoffset] motion-safe:duration-slow",
                  done ? "motion-safe:ease-exit" : "motion-safe:ease-entrance",
                )}
              />
            </svg>

            {/* saved: a green check on the corner of the circle, where the ring closed */}
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute right-[calc(14.645%-10px)] top-[calc(14.645%-10px)] z-10 grid size-5 place-items-center rounded-full bg-success text-success-foreground ring-2 ring-card motion-safe:transition-[opacity,scale]",
                done
                  ? "scale-100 opacity-100 motion-safe:delay-(--duration-base) motion-safe:duration-slow motion-safe:ease-overshoot"
                  : "scale-[0.6] opacity-0 motion-safe:duration-fast motion-safe:ease-exit",
              )}
            >
              <svg viewBox="0 0 24 24" fill="none" className="size-3 overflow-visible">
                <path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  stroke="currentColor"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={done ? 0 : 1}
                  className={cn(
                    "motion-safe:transition-[stroke-dashoffset]",
                    done
                      ? "motion-safe:duration-base motion-safe:ease-entrance motion-safe:[transition-delay:calc(var(--duration-base)+var(--duration-fast))]"
                      : "motion-safe:duration-fast motion-safe:ease-exit",
                  )}
                />
              </svg>
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">Nora Lindgren</p>
            <div className="grid text-xs text-text-secondary">
              <p className={line(status === "empty")}>No photo yet</p>
              <p className={line(uploading)}>
                Uploading <span className="tabular-nums">{progress}%</span>
              </p>
              <p className={line(done)}>Photo saved</p>
            </div>
            {/* phone: Remove wraps under Upload photo instead of running past the card */}
            <div className="mt-3 flex items-center gap-2 @max-[640px]/motion:flex-wrap">
              <Button variant="dark" size="sm" onClick={() => !auto && inputRef.current?.click()}>
                <Hugeicon icon={Upload04Icon} className="size-4" />
                Upload photo
              </Button>
              <Button variant="plain" size="sm" disabled={status === "empty"} onClick={remove}>
                Remove
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
          <p className="text-xs text-text-secondary">Or pick an avatar</p>
          <div className="flex items-center gap-2">
            {AVATARS.map((src, i) => (
              <Avatar key={src} size="xs" interactive aria-label={`Use avatar ${i + 1}`} onClick={() => start(src)}>
                <AvatarImage src={src} alt="" />
                <AvatarFallback>{i + 1}</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          tabIndex={-1}
          aria-hidden
          className="sr-only"
          onChange={(event) => {
            startFile(event.target.files?.[0]);
            // the same file can be chosen again
            event.target.value = "";
          }}
        />
      </div>

      {!auto && (
        <p aria-live="polite" className="sr-only">
          {live}
        </p>
      )}
    </div>
  );
}
