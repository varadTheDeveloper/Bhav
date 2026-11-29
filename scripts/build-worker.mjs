// Bundles everything in public/ into a single Worker (dist/) so it can be
// deployed with an API token alone (no separate static-asset upload step).
import { readdirSync, statSync, mkdirSync, rmSync, copyFileSync, writeFileSync } from "node:fs";
import { join, relative, extname } from "node:path";

const SRC = "public";
const OUT = "dist";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "files"), { recursive: true });

const entries = [];
walk(SRC).forEach((file, i) => {
  const ext = extname(file).toLowerCase();
  if (!TYPES[ext]) return; // skips _headers etc.
  const route = "/" + relative(SRC, file).split("\\").join("/");
  const modName = `f${i}.bin`;
  copyFileSync(file, join(OUT, "files", modName));
  entries.push({ route, modName, type: TYPES[ext], id: `f${i}` });
});

const imports = entries.map((e) => `import ${e.id} from "./files/${e.modName}";`).join("\n");
const table = entries
  .map((e) => `  ${JSON.stringify(e.route)}: [${e.id}, ${JSON.stringify(e.type)}],`)
  .join("\n");

writeFileSync(
  join(OUT, "index.js"),
  `${imports}

const FILES = {
${table}
};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith("/")) path += "index.html";
    const hit = FILES[path] || FILES[path + ".html"];
    if (!hit) return new Response("Not found", { status: 404 });
    const [buf, type] = hit;
    const bytes = new Uint8Array(buf);
    const headers = {
      "Content-Type": type,
      "Accept-Ranges": "bytes",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": path.startsWith("/assets/")
        ? "public, max-age=2592000"
        : "public, max-age=300",
    };
    const range = request.headers.get("Range");
    const m = range && /bytes=(\\d*)-(\\d*)/.exec(range);
    if (m) {
      const size = bytes.length;
      let start = m[1] === "" ? size - Number(m[2]) : Number(m[1]);
      let end = m[1] !== "" && m[2] !== "" ? Number(m[2]) : size - 1;
      if (start < 0) start = 0;
      if (end >= size) end = size - 1;
      if (start > end) {
        return new Response(null, { status: 416, headers: { "Content-Range": \`bytes */\${size}\` } });
      }
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: { ...headers, "Content-Range": \`bytes \${start}-\${end}/\${size}\` },
      });
    }
    return new Response(request.method === "HEAD" ? null : bytes, { headers });
  },
};
`
);
console.log(`Bundled ${entries.length} files into ${OUT}/`);
