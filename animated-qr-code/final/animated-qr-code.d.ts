// Types for animated-qr-code.js.

export type QrCodeVariant = "swarm" | "ripple" | "scan" | "smoke";

export interface QrCodeOrigin {
  /** Horizontal position as a fraction of the canvas width, 0 is the left edge. */
  x: number;
  /** Vertical position as a fraction of the canvas height, 0 is the top edge. */
  y: number;
}

export interface AnimatedQrCodeOptions {
  /** Text or URL the code encodes. Default: "" (encodes a space). */
  value?: string;
  /** Whether the code is drawn. Turning it on builds the code; turning it off plays the build backwards. Default: false */
  shown?: boolean;
  /** Build style. Default: "swarm" */
  variant?: QrCodeVariant;
  /** Side of the square canvas, in CSS px, quiet zone included. Default: 296 */
  size?: number;
  /** Where swarm pieces fly from and where the ripple ring starts. Scan and smoke ignore it. Default: bottom centre (swarm), centre (ripple). */
  origin?: QrCodeOrigin;
  /** Dot colour, any CSS colour. Default: "#0a0a0a" */
  ink?: string;
  /** Background colour, any CSS colour. Drawn by the canvas's CSS background. Default: "#ffffff" */
  paper?: string;
  /** Called when a build or teardown finishes, with the `shown` value it ended on. */
  onSettled?: (shown: boolean) => void;
  /** Overrides the English strings. `label` may use `{value}`. */
  labels?: { label?: string };
  /** Classes added to the canvas. */
  className?: string;
}

export interface AnimatedQrCode {
  /** Changes any options. A changed `shown` plays the build or teardown from the current clock. */
  update(patch: AnimatedQrCodeOptions): void;
  /** Draws the code at one clock time, 0 to 1100 ms, and stops any running animation. */
  paintAt(clock: number): void;
  /** Stops the animation and removes the reduced-motion listener. */
  destroy(): void;
}

/** Mounts the animated QR code on a canvas. */
export function mountAnimatedQrCode(canvas: HTMLCanvasElement, options?: AnimatedQrCodeOptions): AnimatedQrCode;
