// components/ui/morphing-dialog.tsx
// Morphing Dialog from Blank by Craftwork
// Copyright (c) 2026 Craftwork. Craftwork License, use in your projects, no resale: https://craftwork.design/license#components
// Source: https://github.com/craftwork-design/blank-new (f6d6614), via craftwork.design

// Based on Motion Primitives (https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/components/core/morphing-dialog.tsx)
// Copyright (c) 2024 ibelick. Licensed under MIT. Modified for Blank.

"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type HTMLMotionProps,
  type Transition,
  type Variant,
} from "motion/react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { useControllableState } from "radix-ui/internal"

import { cn } from "@/lib/utils"

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * `prefers-reduced-motion`, read without a hydration mismatch: the server and
 * the first client render assume motion, then the real preference applies.
 */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  )
}

/*
 * A card that morphs into a dialog. The trigger and the content share
 * `layoutId`s, so motion animates one into the other; Radix supplies the
 * dialog itself — focus trap, Escape, outside click, scroll lock, focus return
 * and the title/description wiring for screen readers.
 */

const DEFAULT_TRANSITION: Transition = {
  type: "spring",
  bounce: 0.05,
  duration: 0.35,
}

type MorphingDialogContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  id: string
  reduceMotion: boolean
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

/**
 * Present inside `MorphingDialogContent`, where titles become dialog titles
 * and a description announces itself so the dialog can point at it.
 */
const MorphingDialogContentContext = React.createContext<{
  setHasDescription: (present: boolean) => void
} | null>(null)

type MorphingDialogProps = {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The morph's transition; every part inherits it. */
  transition?: Transition
}

function MorphingDialog({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  transition = DEFAULT_TRANSITION,
}: MorphingDialogProps) {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
    caller: "MorphingDialog",
  })
  const id = React.useId()
  const reduceMotion = usePrefersReducedMotion()

  const context = React.useMemo(
    () => ({ open, setOpen, id, reduceMotion }),
    [open, setOpen, id, reduceMotion]
  )

  return (
    <MorphingDialogContext.Provider value={context}>
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <MotionConfig
          transition={
            reduceMotion ? { duration: 0.15, ease: [0.23, 1, 0.32, 1] } : transition
          }
        >
          {children}
        </MotionConfig>
      </DialogPrimitive.Root>
    </MorphingDialogContext.Provider>
  )
}

/** A layout id shared by a trigger part and its content counterpart. */
function useLayoutId(part: string) {
  const { id, reduceMotion } = useMorphingDialog()
  return reduceMotion ? undefined : `morphing-dialog-${part}-${id}`
}

function MorphingDialogTrigger({
  className,
  style,
  children,
  ...props
}: HTMLMotionProps<"button">) {
  const { open } = useMorphingDialog()
  const layoutId = useLayoutId("surface")

  return (
    <DialogPrimitive.Trigger asChild>
      <motion.button
        type="button"
        layoutId={layoutId}
        data-slot="morphing-dialog-trigger"
        data-state={open ? "open" : "closed"}
        className={cn(
          "relative flex cursor-pointer flex-col overflow-hidden bg-card text-left text-card-foreground shadow-[inset_0_1px_0_var(--highlight)] ring-1 ring-foreground/8 outline-none focus-visible:ring-3 focus-visible:ring-focus-ring",
          className
        )}
        style={{ borderRadius: 16, ...style }}
        {...props}
      >
        {children}
      </motion.button>
    </DialogPrimitive.Trigger>
  )
}

/**
 * The portal, the backdrop and the centring frame. Its children render only
 * while the dialog is open, and leave with an exit animation.
 */
function MorphingDialogContainer({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const { open } = useMorphingDialog()

  return (
    <AnimatePresence initial={false}>
      {open && (
        <DialogPrimitive.Portal forceMount>
          <DialogPrimitive.Overlay asChild forceMount>
            <motion.div
              data-slot="morphing-dialog-overlay"
              className="fixed inset-0 z-50 bg-overlay supports-backdrop-filter:backdrop-blur-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          </DialogPrimitive.Overlay>
          <div
            data-slot="morphing-dialog-container"
            className={cn(
              "inset-0 p-4 pointer-events-none fixed z-50 flex items-center justify-center",
              className
            )}
          >
            {children}
          </div>
        </DialogPrimitive.Portal>
      )}
    </AnimatePresence>
  )
}

function MorphingDialogContent({
  className,
  style,
  children,
  ...props
}: HTMLMotionProps<"div">) {
  const layoutId = useLayoutId("surface")
  const { reduceMotion } = useMorphingDialog()
  const [hasDescription, setHasDescription] = React.useState(false)
  const contentContext = React.useMemo(() => ({ setHasDescription }), [])

  return (
    <MorphingDialogContentContext.Provider value={contentContext}>
      <DialogPrimitive.Content
        asChild
        forceMount
        // The description is optional; without one, Radix is told not to look.
        {...(hasDescription ? {} : { "aria-describedby": undefined })}
      >
        <motion.div
          layoutId={layoutId}
          data-slot="morphing-dialog-content"
          className={cn(
            "pointer-events-auto relative flex max-h-full flex-col overflow-hidden bg-card text-card-foreground shadow-2xl ring-1 ring-foreground/6 outline-none",
            className
          )}
          style={{ borderRadius: 24, ...style }}
          {...(reduceMotion
            ? {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
              }
            : {})}
          {...props}
        >
          {children}
        </motion.div>
      </DialogPrimitive.Content>
    </MorphingDialogContentContext.Provider>
  )
}

/**
 * Shared-layout text. In the trigger it is plain text; inside the content it
 * becomes the dialog's accessible title.
 */
function MorphingDialogTitle({
  className,
  children,
  ...props
}: HTMLMotionProps<"div">) {
  const inContent = React.useContext(MorphingDialogContentContext)
  const layoutId = useLayoutId("title")
  const element = (
    <motion.div
      layoutId={layoutId}
      layout="position"
      data-slot="morphing-dialog-title"
      className={cn("font-medium text-foreground", className)}
      {...props}
    >
      {children}
    </motion.div>
  )
  return inContent ? (
    <DialogPrimitive.Title asChild>{element}</DialogPrimitive.Title>
  ) : (
    element
  )
}

function MorphingDialogSubtitle({
  className,
  children,
  ...props
}: HTMLMotionProps<"div">) {
  const layoutId = useLayoutId("subtitle")
  return (
    <motion.div
      layoutId={layoutId}
      layout="position"
      data-slot="morphing-dialog-subtitle"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    >
      {children}
    </motion.div>
  )
}

type MorphingDialogImageProps = Omit<HTMLMotionProps<"img">, "alt"> & {
  src: string
  alt: string
}

function MorphingDialogImage({
  className,
  alt,
  ...props
}: MorphingDialogImageProps) {
  const layoutId = useLayoutId("image")
  return (
    <motion.img
      layoutId={layoutId}
      alt={alt}
      draggable={false}
      data-slot="morphing-dialog-image"
      className={cn("object-cover", className)}
      {...props}
    />
  )
}

type PresenceVariants = { initial: Variant; animate: Variant; exit: Variant }

const DESCRIPTION_VARIANTS: PresenceVariants = {
  initial: { opacity: 0, y: 12, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: 12, filter: "blur(4px)" },
}

const REDUCED_VARIANTS: PresenceVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

type MorphingDialogDescriptionProps = Omit<
  HTMLMotionProps<"div">,
  "variants" | "initial" | "animate" | "exit"
> & {
  /** Override the reveal. Each needs `initial`, `animate` and `exit`. */
  variants?: PresenceVariants
}

/**
 * Content that appears only in the dialog, after the surface has grown. It is
 * the dialog's accessible description.
 */
function MorphingDialogDescription({
  className,
  variants,
  transition,
  children,
  ...props
}: MorphingDialogDescriptionProps) {
  const { reduceMotion } = useMorphingDialog()
  const content = React.useContext(MorphingDialogContentContext)

  React.useLayoutEffect(() => {
    content?.setHasDescription(true)
    return () => content?.setHasDescription(false)
  }, [content])

  return (
    <DialogPrimitive.Description asChild>
      <motion.div
        data-slot="morphing-dialog-description"
        className={cn("text-sm text-muted-foreground", className)}
        variants={
          reduceMotion ? REDUCED_VARIANTS : (variants ?? DESCRIPTION_VARIANTS)
        }
        initial="initial"
        animate="animate"
        exit="exit"
        transition={
          transition ??
          (reduceMotion
            ? undefined
            : { duration: 0.3, ease: [0.23, 1, 0.32, 1], delay: 0.06 })
        }
        {...props}
      >
        {children}
      </motion.div>
    </DialogPrimitive.Description>
  )
}

function MorphingDialogClose({
  className,
  children,
  ...props
}: Omit<HTMLMotionProps<"button">, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <DialogPrimitive.Close asChild>
      <motion.button
        type="button"
        data-slot="morphing-dialog-close"
        className={cn(
          "absolute top-3 right-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-background/70 text-muted-foreground ring-1 ring-foreground/10 backdrop-blur-md transition-[color,scale] outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-focus-ring active:scale-[0.97]",
          className
        )}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1, transition: { delay: 0.1 } }}
        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.1 } }}
        {...props}
      >
        {children ?? <XIcon className="size-4" />}
        <span className="sr-only">Close</span>
      </motion.button>
    </DialogPrimitive.Close>
  )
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
export type { MorphingDialogProps }
