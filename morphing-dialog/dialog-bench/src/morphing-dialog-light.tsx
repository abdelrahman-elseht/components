// Morphing Dialog, light build.
// Based on Morphing Dialog from Blank by Craftwork
// Copyright (c) 2026 Craftwork. Craftwork License, use in your projects, no resale: https://craftwork.design/license#components
// Source: https://github.com/craftwork-design/blank-new (f6d6614), via craftwork.design
// Based on Motion Primitives (https://github.com/ibelick/motion-primitives), MIT, Copyright (c) 2024 ibelick.
//
// What changed for size: no motion/react, no Radix, no tailwind-merge, no lucide.
// - The dialog is a native <dialog> (showModal): focus trap, Escape, inert page,
//   top layer and focus return come from the browser.
// - The morph is one FLIP per element with the Web Animations API (transform only,
//   plus border-radius on the surface). Only the open dialog has any of this.
// - Content is mounted only while open, so a closed card costs one button and
//   one empty <dialog> element.
// Class names are joined, not merged: a className that conflicts with a base
// class needs to win by CSS order or by a more specific selector.

"use client"

import * as React from "react"

const OPEN_MS = 380
const CLOSE_MS = 300
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)"

// Parts that share a box between the trigger and the dialog.
const MORPH_PARTS = ["title", "subtitle", "image"] as const

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

type MorphingDialogContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  requestClose: () => void
  id: string
  titleId: string
  descriptionId: string
  hasDescription: boolean
  setHasDescription: (value: boolean) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
  dialogRef: React.RefObject<HTMLDialogElement | null>
}

const MorphingDialogContext =
  React.createContext<MorphingDialogContextValue | null>(null)

function useMorphingDialog() {
  const context = React.useContext(MorphingDialogContext)
  if (!context) {
    throw new Error("MorphingDialog parts must be used within <MorphingDialog>")
  }
  return context
}

// True inside MorphingDialogContent, where the title gets the dialog's id.
const InContentContext = React.createContext(false)

export type MorphingDialogProps = {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

function MorphingDialog({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: MorphingDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : uncontrolledOpen

  const onChangeRef = React.useRef(onOpenChange)
  React.useLayoutEffect(() => {
    onChangeRef.current = onOpenChange
  })

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onChangeRef.current?.(next)
    },
    [isControlled]
  )

  const id = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const closingRef = React.useRef(false)
  const [hasDescription, setHasDescription] = React.useState(false)

  const requestClose = React.useCallback(() => {
    const dialog = dialogRef.current
    if (!open || closingRef.current) return
    if (!dialog) {
      setOpen(false)
      return
    }
    closingRef.current = true
    const animations = morphOut(dialog, triggerRef.current)
    const finish = () => {
      closingRef.current = false
      setOpen(false)
    }
    if (animations.length === 0) finish()
    else
      Promise.all(animations.map((a) => a.finished.catch(() => {}))).then(
        finish
      )
  }, [open, setOpen])

  const value = React.useMemo<MorphingDialogContextValue>(
    () => ({
      open,
      setOpen,
      requestClose,
      id,
      titleId: `${id}-title`,
      descriptionId: `${id}-description`,
      hasDescription,
      setHasDescription,
      triggerRef,
      dialogRef,
    }),
    [open, setOpen, requestClose, id, hasDescription]
  )

  return (
    <MorphingDialogContext.Provider value={value}>
      {children}
    </MorphingDialogContext.Provider>
  )
}

function MorphingDialogTrigger({
  className,
  style,
  onClick,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open, setOpen, triggerRef } = useMorphingDialog()

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      data-slot="morphing-dialog-trigger"
      data-state={open ? "open" : "closed"}
      className={cx(
        "relative flex cursor-pointer flex-col overflow-hidden bg-card text-left text-card-foreground shadow-[inset_0_1px_0_var(--highlight)] ring-1 ring-foreground/8 outline-none focus-visible:ring-3 focus-visible:ring-focus-ring",
        open && "invisible",
        className
      )}
      style={{ borderRadius: 16, ...style }}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) setOpen(true)
      }}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * The native dialog, the backdrop and the centring frame. Its children are
 * mounted only while the dialog is open.
 */
function MorphingDialogContainer({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const {
    open,
    requestClose,
    dialogRef,
    triggerRef,
    titleId,
    descriptionId,
    hasDescription,
  } = useMorphingDialog()
  const pressedOnBackdrop = React.useRef(false)

  // Runs after the children are mounted and before paint, so the morph starts
  // from the trigger's box on the first painted frame.
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!open) {
      if (dialog.open) dialog.close()
      return
    }
    if (!dialog.open) dialog.showModal()
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    const animations = morphIn(dialog, triggerRef.current)
    return () => {
      document.documentElement.style.overflow = previousOverflow
      for (const animation of animations) animation.cancel()
    }
  }, [open, dialogRef, triggerRef])

  return (
    <dialog
      ref={dialogRef}
      data-slot="morphing-dialog"
      aria-labelledby={titleId}
      aria-describedby={hasDescription ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      onPointerDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === event.currentTarget) {
          requestClose()
        }
        pressedOnBackdrop.current = false
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none border-0 bg-transparent p-0"
    >
      {open && (
        <>
          <div
            data-morph-overlay=""
            className="pointer-events-none fixed inset-0 bg-overlay supports-backdrop-filter:backdrop-blur-xs"
          />
          <div
            data-slot="morphing-dialog-container"
            className={cx(
              "pointer-events-none fixed inset-0 flex items-center justify-center p-4",
              className
            )}
          >
            {children}
          </div>
        </>
      )}
    </dialog>
  )
}

function MorphingDialogContent({
  className,
  style,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <InContentContext.Provider value={true}>
      <div
        data-slot="morphing-dialog-content"
        data-morph-surface=""
        className={cx(
          "pointer-events-auto relative flex max-h-full flex-col overflow-hidden bg-card text-card-foreground shadow-2xl ring-1 ring-foreground/6 outline-none",
          className
        )}
        style={{ borderRadius: 24, transformOrigin: "0 0", ...style }}
        {...props}
      >
        {children}
      </div>
    </InContentContext.Provider>
  )
}

function MorphingDialogTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { titleId } = useMorphingDialog()
  const inContent = React.useContext(InContentContext)
  return (
    <div
      id={inContent ? titleId : undefined}
      data-slot="morphing-dialog-title"
      data-morph="title"
      className={cx("font-medium text-foreground", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function MorphingDialogSubtitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="morphing-dialog-subtitle"
      data-morph="subtitle"
      className={cx("text-sm text-muted-foreground", className)}
      {...props}
    >
      {children}
    </div>
  )
}

type MorphingDialogImageProps = Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  "alt" | "src"
> & {
  src: string
  alt: string
}

function MorphingDialogImage({
  className,
  alt,
  ...props
}: MorphingDialogImageProps) {
  return (
    <img
      alt={alt}
      draggable={false}
      data-slot="morphing-dialog-image"
      data-morph="image"
      className={cx("object-cover", className)}
      {...props}
    />
  )
}

export type MorphingDialogDescriptionProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Blur while the description appears (default true). false: fade and slide only. */
  blur?: boolean
}

/**
 * Content that appears only in the dialog. It is the dialog's accessible
 * description, and it fades and slides in after the surface has grown.
 */
function MorphingDialogDescription({
  className,
  blur = true,
  children,
  ...props
}: MorphingDialogDescriptionProps) {
  const { descriptionId, setHasDescription } = useMorphingDialog()

  React.useLayoutEffect(() => {
    setHasDescription(true)
    return () => setHasDescription(false)
  }, [setHasDescription])

  return (
    <div
      id={descriptionId}
      data-slot="morphing-dialog-description"
      data-morph-body=""
      data-blur={blur ? "" : undefined}
      className={cx("text-sm text-muted-foreground", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

function MorphingDialogClose({
  className,
  children,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { requestClose } = useMorphingDialog()
  return (
    <button
      type="button"
      data-slot="morphing-dialog-close"
      data-morph-close=""
      className={cx(
        "absolute top-3 right-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-background/70 text-muted-foreground ring-1 ring-foreground/10 backdrop-blur-md transition-[color,scale] outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-focus-ring active:scale-[0.97]",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) requestClose()
      }}
      {...props}
    >
      {children ?? <CloseIcon />}
      <span className="sr-only">Close</span>
    </button>
  )
}

// ---------------------------------------------------------------------------
// Morph. Pairs are [element in the dialog, its box in the trigger].

function morphPairs(
  dialog: HTMLElement,
  trigger: HTMLElement
): Array<[HTMLElement, HTMLElement]> {
  const pairs: Array<[HTMLElement, HTMLElement]> = []
  const surface = dialog.querySelector<HTMLElement>("[data-morph-surface]")
  if (surface) pairs.push([surface, trigger])
  for (const part of MORPH_PARTS) {
    const to = dialog.querySelector<HTMLElement>(`[data-morph="${part}"]`)
    const from = trigger.querySelector<HTMLElement>(`[data-morph="${part}"]`)
    if (to && from) pairs.push([to, from])
  }
  return pairs
}

// The transform that maps `el`'s layout box onto `from` (transform-origin 0 0).
// Call it for every element before any of them is animated: an animated surface
// would move the boxes of the parts inside it.
function transformFrom(el: HTMLElement, from: HTMLElement): string | null {
  const to = el.getBoundingClientRect()
  const box = from.getBoundingClientRect()
  if (!to.width || !to.height || !box.width || !box.height) return null
  const dx = box.left - to.left
  const dy = box.top - to.top
  return `translate(${dx}px, ${dy}px) scale(${box.width / to.width}, ${box.height / to.height})`
}

function morphIn(dialog: HTMLElement, trigger: HTMLElement | null): Animation[] {
  if (prefersReducedMotion()) return []
  const animations: Animation[] = []

  const overlay = dialog.querySelector<HTMLElement>("[data-morph-overlay]")
  if (overlay) {
    animations.push(
      overlay.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: OPEN_MS,
        easing: EASE,
      })
    )
  }

  if (trigger) {
    const pairs = morphPairs(dialog, trigger)
    const transforms = pairs.map(([el, from]) => transformFrom(el, from))
    pairs.forEach(([el], i) => {
      const transform = transforms[i]
      if (!transform) return
      el.style.transformOrigin = "0 0"
      const surface = el.hasAttribute("data-morph-surface")
      animations.push(
        el.animate(
          surface
            ? [
                { transform, borderRadius: "16px" },
                { transform: "none", borderRadius: "24px" },
              ]
            : [{ transform }, { transform: "none" }],
          { duration: OPEN_MS, easing: EASE }
        )
      )
    })
  }

  dialog.querySelectorAll<HTMLElement>("[data-morph-body]").forEach((el) => {
    const blur = el.hasAttribute("data-blur")
    animations.push(
      el.animate(
        blur
          ? [
              { opacity: 0, transform: "translateY(12px)", filter: "blur(4px)" },
              { opacity: 1, transform: "none", filter: "blur(0px)" },
            ]
          : [
              { opacity: 0, transform: "translateY(12px)" },
              { opacity: 1, transform: "none" },
            ],
        { duration: 300, delay: 60, easing: EASE, fill: "backwards" }
      )
    )
  })

  dialog.querySelectorAll<HTMLElement>("[data-morph-close]").forEach((el) => {
    animations.push(
      el.animate(
        [
          { opacity: 0, transform: "scale(0.8)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 300, delay: 100, easing: EASE, fill: "backwards" }
      )
    )
  })

  return animations
}

function morphOut(dialog: HTMLElement, trigger: HTMLElement | null): Animation[] {
  if (prefersReducedMotion()) return []

  // An opening animation would skew the measurements, so stop it first.
  for (const animation of dialog.getAnimations({ subtree: true })) {
    animation.cancel()
  }

  const animations: Animation[] = []

  const overlay = dialog.querySelector<HTMLElement>("[data-morph-overlay]")
  if (overlay) {
    animations.push(
      overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: CLOSE_MS,
        easing: EASE,
      })
    )
  }

  dialog
    .querySelectorAll<HTMLElement>("[data-morph-body], [data-morph-close]")
    .forEach((el) => {
      animations.push(
        el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 120,
          easing: EASE,
        })
      )
    })

  if (trigger) {
    const pairs = morphPairs(dialog, trigger)
    const transforms = pairs.map(([el, from]) => transformFrom(el, from))
    pairs.forEach(([el], i) => {
      const transform = transforms[i]
      if (!transform) return
      const surface = el.hasAttribute("data-morph-surface")
      // fill: forwards holds the box on the trigger until the dialog unmounts,
      // so nothing flashes back to the layout position in between.
      animations.push(
        el.animate(
          surface
            ? [
                { transform: "none", borderRadius: "24px" },
                { transform, borderRadius: "16px" },
              ]
            : [{ transform: "none" }, { transform }],
          { duration: CLOSE_MS, easing: EASE, fill: "forwards" }
        )
      )
    })
  }

  return animations
}

export {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogImage,
  MorphingDialogSubtitle,
  MorphingDialogTitle,
  MorphingDialogTrigger,
  useMorphingDialog,
}
