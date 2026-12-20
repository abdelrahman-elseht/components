import * as esbuild from "esbuild";
import { gzipSync } from "node:zlib";

for (const name of ["base", "motion-m", "motion-full"]) {
  const r = await esbuild.build({
    entryPoints: [`src/entry-${name}.tsx`],
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2020",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    write: false,
  });
  const c = r.outputFiles[0].contents;
  console.log(name, c.length, "min", gzipSync(c).length, "gzip");
}
