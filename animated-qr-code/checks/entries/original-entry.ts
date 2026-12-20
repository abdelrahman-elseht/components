// Bundle entry for the original React component (size measurement only).
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { AnimatedQrCode } from "../../original/qr-code";

createRoot(document.body).render(
  createElement(AnimatedQrCode, { value: "https://beui.dev/components/motion/qr-code", shown: true }),
);
