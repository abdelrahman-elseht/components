import { createRoot } from "react-dom/client";
import type { ComponentType } from "react";
import type { FaqProps } from "./faq-original";
import { Faq as Original } from "./faq-original";
import { Faq as Optimized } from "./faq-optimized";

// Same page for both builds. The build script swaps which Faq is used.
const Faq = (__FAQ__ as unknown) as ComponentType<FaqProps>;

const items = [
  { id: "a", question: "What is it?", answer: "A FAQ made of chat bubbles." },
  { id: "b", question: "How much does it cost?", answer: "Nothing. It is open source." },
  { id: "c", question: "Does it work on mobile?", answer: "Yes, it runs on any phone." },
  { id: "d", question: "Can I change the colour?", answer: "Yes, pass the accent prop." },
  { id: "e", question: "Is it accessible?", answer: "Yes, with keyboard and ARIA." },
];

createRoot(document.getElementById("root")!).render(<Faq items={items} />);

void Original;
void Optimized;
