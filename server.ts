// deno run --allow-net --allow-read=./dist server.ts
import { serve } from "https://deno.land/std@0.201.0/http/server.ts";
import { extname, join } from "https://deno.land/std@0.201.0/path/mod.ts";

const PORT = Number(Deno.env.get("PORT") ?? 8080);
const mime: Record<string,string> = {
  ".html":"text/html", ".js":"application/javascript", ".css":"text/css",
  ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png",
  ".jpg":"image/jpeg", ".woff":"font/woff", ".woff2":"font/woff2",
};

async function exists(p: string) { try { await Deno.stat(p); return true; } catch { return false; } }

console.log(`Serving dist/ on http://localhost:${PORT}`);
await serve(async (req) => {
  try {
    const url = new URL(req.url);
    const pathname = decodeURIComponent(url.pathname);
    let filePath = join("dist", pathname === "/" ? "/mypdf.js" : pathname); // по умолчанию отдаём бандл
    if (!(await exists(filePath))) return new Response("Not found", { status: 404 });

    const data = await Deno.readFile(filePath);
    const ext = extname(filePath);
    return new Response(data, { headers: { "content-type": mime[ext] ?? "application/octet-stream" }});
  } catch {
    return new Response("Not found", { status: 404 });
  }
}, { port: PORT });
