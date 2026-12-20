import * as esbuild from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

mkdirSync("dist", { recursive: true });
for (const name of ["original", "motion-memo", "optimized"]) {
  const result = await esbuild.build({
    entryPoints: [`src/entry-${name}.tsx`],
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2022",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    write: false,
    outdir: "dist",
    entryNames: name,
    loader: { ".css": "css" },
  });
  for (const file of result.outputFiles) {
    writeFileSync(file.path, file.contents);
    const ext = file.path.endsWith(".css") ? "css" : "js";
    console.log(`${name}.${ext}: ${file.contents.length} bytes min, ${gzipSync(file.contents).length} bytes gzip`);
  }
}
