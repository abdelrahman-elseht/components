// Bundle entry for the vanilla version (size measurement only).
import { mountAnimatedQrCode } from "../../final/animated-qr-code.js";

const canvas = document.createElement("canvas");
document.body.append(canvas);
mountAnimatedQrCode(canvas, { value: "https://beui.dev/components/motion/qr-code", shown: true });
