// Writes self-contained test pages (CSS and JS inlined), for previews that do not load external files.
import { readFileSync, writeFileSync } from "node:fs";

const tw = readFileSync("dist/tw.css", "utf8");
const pages = [
  { name: "original", css: [], js: "dist/original.js" },
  { name: "optimized", css: ["dist/optimized.css"], js: "dist/optimized.js" },
];
for (const p of pages) {
  const css = [tw, ...p.css.map((f) => readFileSync(f, "utf8"))].join("\n");
  const js = readFileSync(p.js, "utf8").replace(/<\/script/gi, "<\\/script");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>FAQ bench inline: ${p.name}</title>
  <style>${css}</style>
  <style>body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: #fff; }</style>
</head>
<body>
  <div id="root"></div>
  <script>${js}</script>
</body>
</html>
`;
  writeFileSync(`inline-${p.name}.html`, html);
  console.log(`inline-${p.name}.html: ${html.length} bytes`);
}
