import * as esbuild from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });
await esbuild.build({
  entryPoints: [process.argv[2] ?? "src/demo.tsx"],
  bundle: true,
  format: "iife",
  target: "es2022",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "dist/demo-light.js",
  minify: true,
  logLevel: "error",
});

const css = readFileSync("dist/demo.css", "utf8");
const js = readFileSync("dist/demo-light.js", "utf8").replace(/<\/script/gi, "<\\/script");
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Morphing dialog (optimised)</title>
  <style>${css}</style>
</head>
<body>
  <div id="root"></div>
  <script>${js}</script>
</body>
</html>
`;
writeFileSync(process.argv[3] ?? "dialog-demo.html", html);
console.log("dialog-demo.html bytes:", html.length);
