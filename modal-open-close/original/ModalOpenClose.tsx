"use client";

import * as React from "react";
import { AvatarLabel, Button, IconButton, Input, Segment } from "@wunderui/react";
import { Cancel01Icon, MailSend01Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { Hugeicon } from "@/components/motion/hugeicon";
import { useAutoplay } from "@/components/motion/use-autoplay";
import type { MotionAnimationProps } from "@/lib/motion/registry";

/** The two members so far, with what they may do. */
const MEMBERS = [
  { name: "Nora Lindgren", email: "nora.lindgren@wunderui.com", src: "/avatars/05.png", role: "Owner" },
  { name: "Priya Raman", email: "priya.raman@wunderui.com", src: "/avatars/14.png", role: "Editor" },
];

const ROLES = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

export default function ModalOpenClose({ mode, playing }: MotionAnimationProps) {
  const auto = mode === "auto";
  const step = useAutoplay([1100, 1700, 900, 1500, 900], {
    playing: auto ? playing : false,
  });

  const [isOpen, setIsOpen] = React.useState(false);
  const [isSent, setIsSent] = React.useState(false);
  const [role, setRole] = React.useState("editor");

  const open = auto ? step === 1 : isOpen;
  const sent = auto ? step === 2 || step === 3 : isSent;

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const prevOpen = React.useRef(open);

  React.useEffect(() => {
    if (auto) return;
    if (open && !prevOpen.current) {
      inputRef.current?.focus();
    } else if (!open && prevOpen.current) {
      triggerRef.current?.focus();
    }
    prevOpen.current = open;
  }, [auto, open]);

  React.useEffect(() => {
    if (auto || !open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [auto, open]);

  const openDialog = () => {
    if (auto) return;
    setIsSent(false);
    setIsOpen(true);
  };

  const closeDialog = () => {
    if (auto) return;
    setIsOpen(false);
  };

  const sendInvite = () => {
    if (auto) return;
    setIsSent(true);
    setIsOpen(false);
  };

  const subSwap = (shown: boolean) =>
    cn(
      "[grid-area:1/1] motion-safe:transition-[opacity,filter,translate]",
      shown
        ? "translate-y-0 opacity-100 blur-none duration-base ease-entrance motion-safe:delay-(--duration-instant)"
        : "translate-y-1 opacity-0 blur-[2px] duration-fast ease-exit",
    );

  return (
    <div
      className="relative flex h-[340px] w-[min(420px,var(--motion-w,420px))] items-center justify-center overflow-hidden rounded-xl"
      inert={auto ? true : undefined}
    >
      {/* the page behind the dialog: the team, two of its members and the one action */}
      <div className="w-[min(300px,var(--motion-w,300px))] rounded-xl border border-border bg-card p-4 shadow-xs">
        <p className="text-sm font-semibold text-foreground">Team</p>
        <p className="mt-1 grid text-xs tabular-nums text-text-secondary">
          <span aria-hidden={sent} className={subSwap(!sent)}>
            2 members
          </span>
          <span aria-hidden={!sent} className={subSwap(sent)}>
            2 members · 1 invite pending
          </span>
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {MEMBERS.map((member) => (
            <li key={member.name}>
              <AvatarLabel
                name={member.name}
                subtext={member.email}
                src={member.src}
                trailing={<span className="shrink-0 text-xs text-text-tertiary">{member.role}</span>}
              />
            </li>
          ))}
        </ul>
        <Button ref={triggerRef} size="sm" variant="dark" className="mt-4 w-full" onClick={openDialog}>
          <Hugeicon icon={UserAdd01Icon} />
          Invite teammates
        </Button>
      </div>

      <div
        aria-hidden="true"
        onClick={closeDialog}
        className={cn(
          "absolute inset-0",
          !open && "pointer-events-none",
        )}
      />

      {/* placed on whole pixels (the dialog is 320 × 288 in the 420 × 340 stage), never by a translate that could land on
          half pixels; the holder lets clicks through to the click area behind it */}
      <div className="pointer-events-none absolute left-[50px] top-[26px] w-[min(320px,var(--motion-w,320px))] @max-[640px]/motion:left-0">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-invite-title"
          inert={!open ? true : undefined}
          className={cn(
            "relative rounded-xl bg-popover p-4 shadow-xl ring-1 ring-foreground/10 [--surface:var(--popover)]",
            "motion-safe:transition-[opacity,scale,translate]",
            open
              ? "pointer-events-auto translate-y-0 opacity-100 scale-100 duration-slow ease-entrance"
              : "translate-y-(--travel-md) opacity-0 scale-[0.96] duration-fast ease-exit pointer-events-none",
          )}
        >
          <IconButton
            variant="plain"
            size="sm"
            aria-label="Close"
            onClick={closeDialog}
            className="absolute right-2 top-2 border-transparent shadow-none"
          >
            <Hugeicon icon={Cancel01Icon} />
          </IconButton>

          <h2 id="modal-invite-title" className="pr-8 text-base font-semibold text-foreground">
            Invite to WunderUI
          </h2>
          <p className="mt-2 text-sm text-text-secondary">They get access to all projects.</p>

          <Input
            id="invite-email"
            ref={inputRef}
            type="email"
            label="Email"
            wrapperClassName="mt-4"
            spellCheck={false}
            defaultValue="daniel.okafor@wunderui.com"
          />

          <p className="mt-5 text-sm font-medium text-foreground">
            Role
          </p>
          <Segment
            aria-label="Role"
            size="sm"
            shape="rounded"
            className="mt-2"
            value={role}
            onValueChange={(value) => !auto && setRole(value)}
            options={ROLES}
          />

          {/* the buttons are as far from the right edge as from the bottom (16 px) */}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="plain" size="sm" onClick={closeDialog}>
              Cancel
            </Button>
            <Button variant="dark" size="sm" onClick={sendInvite}>
              <Hugeicon icon={MailSend01Icon} />
              Send invite
            </Button>
          </div>
        </div>
      </div>

      {!auto && (
        <p aria-live="polite" className="sr-only">
          {sent ? "Invite sent to daniel.okafor@wunderui.com" : ""}
        </p>
      )}
    </div>
  );
}
