import * as esbuild from "esbuild";
import { execFileSync } from "node:child_process";

esbuild.buildSync({
  entryPoints: ["src/entry-ssr.tsx"],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile: "dist/ssr.cjs",
  jsx: "automatic",
  loader: { ".css": "empty" },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "error",
});
console.log(execFileSync(process.execPath, ["dist/ssr.cjs"], { encoding: "utf8" }));
