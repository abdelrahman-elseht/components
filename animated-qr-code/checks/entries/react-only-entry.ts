// Bundle entry with React and ReactDOM only: the baseline the original component adds to.
import { createElement } from "react";
import { createRoot } from "react-dom/client";

createRoot(document.body).render(createElement("div"));
