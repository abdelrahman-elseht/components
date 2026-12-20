import { renderToString } from "react-dom/server";
import { Faq } from "./faq-optimized";
import { items } from "./items";

// Server render: the first paint must have every answer closed.
const html = renderToString(<Faq items={items} />);
const expanded = [...html.matchAll(/aria-expanded="(\w+)"/g)].map((m) => m[1]);
const openTracks = (html.match(/data-open/g) || []).length;
console.log(JSON.stringify({ expanded, openTracks, bytes: html.length }));
