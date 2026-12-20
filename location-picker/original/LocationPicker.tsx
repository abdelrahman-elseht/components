"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Crosshair, Footprints, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PickupLocation {
  address: string;
  x: number;
  y: number;
}

export interface LocationPickerProps {
  onConfirm?: (pickup: PickupLocation) => void;
  className?: string;
}

const STREETS = [
  "Grand Ave",
  "Mercer Ave",
  "Hudson Ave",
  "Orchard Ave",
  "Bowery",
  "1st St",
  "2nd St",
  "3rd St",
];

function resolvePickup(x: number, y: number): { address: string; walkMinutes: number } {
  const streetIndex =
    Math.abs(Math.round(x / 48) + Math.round(y / 48)) % STREETS.length;
  const houseNumber = Math.max(100, Math.min(999, Math.round(394 - x * 0.4 + y * 0.25)));
  const distanceUnits = Math.hypot(x, y);
  const walkMinutes = Math.max(1, Math.min(12, Math.round(2 + distanceUnits / 55)));

  return {
    address: `${houseNumber} ${STREETS[streetIndex]}`,
    walkMinutes,
  };
}

export default function LocationPicker({
  onConfirm,
  className,
}: LocationPickerProps) {
  const constraintsRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });

  const { address, walkMinutes } = resolvePickup(offset.x, offset.y);

  const handleConfirm = () => {
    onConfirm?.({
      address,
      x: Math.round(offset.x),
      y: Math.round(offset.y),
    });
  };

  return (
    <div
      className={cn(
        "w-full max-w-sm overflow-hidden rounded-2xl border bg-background text-foreground shadow-sm",
        className
      )}
    >
      <div
        ref={constraintsRef}
        className="relative h-44 w-full overflow-hidden bg-muted/60 select-none"
      >
        <motion.div
          drag
          dragConstraints={constraintsRef}
          dragElastic={0.12}
          dragTransition={{ power: 0.25, timeConstant: 180 }}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={(_, info) => {
            setIsDragging(false);
            setOffset((prev) => ({
              x: Math.max(-90, Math.min(90, prev.x + info.offset.x)),
              y: Math.max(-60, Math.min(60, prev.y + info.offset.y)),
            }));
          }}
          className="absolute -inset-24 cursor-grab active:cursor-grabbing"
          style={{
            backgroundImage:
              "linear-gradient(to right, hsl(var(--border) / 0.7) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border) / 0.7) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        >
          <div className="pointer-events-none absolute inset-0 grid grid-cols-4 grid-rows-4 gap-3 p-24 opacity-60">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="rounded-md bg-background/80" />
            ))}
          </div>
        </motion.div>

        {/* Fixed center pickup pin */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            animate={{
              y: isDragging ? -10 : 0,
              scale: isDragging ? 1.06 : 1,
            }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background shadow-md"
          >
            <MapPin className="h-4 w-4" />
          </motion.div>
          <motion.div
            animate={{
              scale: isDragging ? 0.7 : 1,
              opacity: isDragging ? 0.25 : 0.45,
            }}
            className="mt-1 h-1.5 w-5 rounded-full bg-foreground/50 blur-[1px]"
          />
        </div>

        <button
          type="button"
          onClick={() => setOffset({ x: 0, y: 0 })}
          aria-label="Reset pickup pin"
          className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full border bg-background/95 text-foreground shadow-xs transition hover:bg-accent"
        >
          <Crosshair className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3 p-4">
        <div>
          <p className="text-sm font-semibold leading-tight">{address}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Footprints className="h-3.5 w-3.5" />
            <span>{walkMinutes} min walk</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="w-full rounded-xl bg-foreground px-4 py-2.5 text-sm font-medium text-background transition hover:opacity-90"
        >
          Confirm pickup
        </button>
      </div>
    </div>
  );
}
