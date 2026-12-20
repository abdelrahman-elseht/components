/** Origin of the swarm, as fractions of the canvas size (0 to 1). Default: { x: 0.5, y: 1 }, the bottom centre. */
export interface GoldQrSwarmOrigin {
  x: number;
  y: number;
}

/** A linear gradient over the whole code. `angle` is in radians, as in the studio (PI / 4). Stops are [offset, colour]. */
export interface GoldQrSwarmGradient {
  angle: number;
  stops: [number, string][];
}

export interface GoldQrSwarmOptions {
  /** The text the code encodes. */
  value?: string;
  /** Whether the code is shown. A change plays the build or the teardown. */
  shown?: boolean;
  /** Width and height of the canvas, in CSS px. Default 296. */
  size?: number;
  /** Logo width as a share of the canvas. Default 0.22, as in the studio. */
  logoSize?: number;
  /** Draw the N logo in the middle. Default true. */
  showLogo?: boolean;
  /** Swarm origin. Default { x: 0.5, y: 1 }. */
  origin?: GoldQrSwarmOrigin;
  /** Gradient for the dots and eyes. Default: the studio's gold. */
  gradient?: GoldQrSwarmGradient;
  /** Background colour, set as the canvas CSS background. Default #ffffff. */
  paper?: string;
  /** Extra class names on the canvas. */
  className?: string;
  /** Accessible label; `{value}` is replaced by the value. Default "QR code for {value}". */
  labels?: { label?: string };
  /** Called once when a build or a teardown ends, with the new shown state. */
  onSettled?: (shown: boolean) => void;
}

export interface GoldQrSwarm {
  /** Changes any option. */
  update(patch: GoldQrSwarmOptions): void;
  /** Draws one frame at a clock time (0 to 1100 ms) and stops any running animation. */
  paintAt(clock: number): void;
  /** Stops the animation and the motion listener. */
  destroy(): void;
}

export declare function mountGoldQrSwarm(canvas: HTMLCanvasElement, options?: GoldQrSwarmOptions): GoldQrSwarm;
