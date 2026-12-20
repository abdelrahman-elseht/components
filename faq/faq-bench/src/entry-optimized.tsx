import { createRoot } from "react-dom/client";
import { Faq } from "./faq-optimized";
import { items } from "./items";

createRoot(document.getElementById("root")!).render(<Faq items={items} />);
