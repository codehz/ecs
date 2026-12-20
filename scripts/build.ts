import { $ } from "bun";

const startTime = Date.now();

console.log("🧹 Cleaning dist directory...");
await $`rm -rf dist`;

console.log("🔨 Building...");
const result = await Bun.build({
  entrypoints: ["src/index.ts", "src/testing/index.ts"],
  root: "src",
  outdir: "dist",
  target: "node",
  splitting: true,
  naming: {
    entry: "[dir]/[name].mjs",
    chunk: "[name]-[hash].[ext]",
  },
  sourcemap: "linked",
  dts: true,
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

console.log(`✅ Build successful in ${Date.now() - startTime}ms!`);
