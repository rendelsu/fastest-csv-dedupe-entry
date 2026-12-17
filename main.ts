import { mkdirSync, writeFileSync } from "node:fs";

const program = `// main.mjs — dedupe CSV rows in one pass.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

for (const file of readdirSync("/input").filter(f => f.endsWith(".in"))) {
  const text = readFileSync("/input/" + file, "utf8");
  const seen = new Set();
  const out = [];
  let start = 0, nl, header = true;
  // indexOf scan: no array of every line, one Set probe per row
  while ((nl = text.indexOf("\\n", start)) !== -1) {
    const row = text.slice(start, nl);
    if (header) { out.push(row); header = false; }
    else { const n = seen.size; seen.add(row); if (seen.size !== n) out.push(row); }
    start = nl + 1;
  }
  if (start < text.length) { // last row, no trailing newline
    const row = text.slice(start);
    const n = seen.size; seen.add(row);
    if (header || seen.size !== n) out.push(row);
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + file.slice(0, -3) + ".out", out.length ? out.join("\\n") + "\\n" : "");
}
`;

process.umask(0o022);
mkdirSync("/output", { recursive: true, mode: 0o755 });
writeFileSync("/output/entry.txt", program, "utf8");
