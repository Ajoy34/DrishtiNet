/**
 * Post-build fix for the static export on GitHub Pages.
 *
 * `next build` (output: "export") writes per-segment prefetch payloads in nested folders,
 *   bn/__next.$d$lang/__PAGE__.txt
 * but the client router requests them under a flat, dot-joined name,
 *   bn/__next.$d$lang.__PAGE__.txt
 * A Next.js server maps one to the other; a static host cannot, so client-side navigation
 * rendered an empty page. This copies every nested payload to its flat name.
 * Remove once Next.js writes the flat names itself (check after upgrading).
 */
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const outDir = process.argv[2] ?? "out";
if (!existsSync(outDir)) {
  console.error(`flatten-segments: "${outDir}" not found. Run next build first.`);
  process.exit(1);
}

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

let copied = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (!statSync(path).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of filesUnder(path)) {
        const flat = join(dir, `${name}.${relative(path, file).split(sep).join(".")}`);
        if (!existsSync(flat)) {
          copyFileSync(file, flat);
          copied++;
        }
      }
    } else {
      walk(path);
    }
  }
}

walk(outDir);
console.log(`flatten-segments: wrote ${copied} flat prefetch file(s) in ${outDir}/`);
