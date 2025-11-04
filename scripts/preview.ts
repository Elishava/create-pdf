import { serve } from "https://deno.land/std@0.201.0/http/server.ts";
import { extname, join } from "https://deno.land/std@0.201.0/path/mod.ts";

const PORT = Number(Deno.env.get("PORT") ?? 8080);

const mime: Record<string,string> = {
  ".html":"text/html", ".js":"application/javascript", ".css":"text/css",
  ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png",
  ".jpg":"image/jpeg", ".woff":"font/woff", ".woff2":"font/woff2",
};

async function exists(p: string) { try { await Deno.stat(p); return true; } catch { return false; } }

console.log(`Preview: http://localhost:${PORT}  (static/ + dist/)`);
await serve(async (req) => {
  const url = new URL(req.url);
  let pathname = decodeURIComponent(url.pathname);

  if (pathname === "/") pathname = "/template.html";

  const rel = pathname.replace(/^\/+/, "");

  let filePath: string | null = null;
  if (rel.startsWith("dist/")) {
    filePath = join("dist", rel.slice(5));
  } else if (rel.startsWith("static/")) {
    filePath = join("static", rel.slice(7));
  } else {
    if (await exists(join("static", rel))) filePath = join("static", rel);
    else if (await exists(join("dist", rel))) filePath = join("dist", rel);
  }

  if (!filePath || !(await exists(filePath))) {
    console.warn("404:", rel);
    return new Response("Not found", { status: 404 });
  }

  const data = await Deno.readFile(filePath);
  const ext = extname(filePath);
  return new Response(data, { headers: { "content-type": mime[ext] ?? "application/octet-stream" }});
}, { port: PORT });
