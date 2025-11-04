const deno = Deno.execPath();

async function build() {
  const p = new Deno.Command(deno, {
    args: ["run", "-A", "scripts/build.ts"],
    stdin: "null",
    stdout: "inherit",
    stderr: "inherit",
  });
  const { code } = await p.output();
  if (code !== 0) console.error("Build failed with code", code);
}

async function startPreview() {
  const p = new Deno.Command(deno, {
    args: ["run", "-A", "scripts/preview.ts"],
    stdin: "null",
    stdout: "inherit",
    stderr: "inherit",
  }).spawn();
  return p;
}

await build();
const preview = await startPreview();

let rebuilding = false;
let pending = false;

const watcher = Deno.watchFs(["src"]);
console.log("Watching src/...");

for await (const ev of watcher) {
  if (!ev.paths.some((p) => p.endsWith(".ts") || p.endsWith(".tsx"))) continue;
  if (rebuilding) { pending = true; continue; }
  rebuilding = true;
  console.log("Change detected → rebuild...");
  await build();
  rebuilding = false;
  if (pending) { pending = false; console.log("Processing pending change..."); }
}

preview.kill("SIGTERM");
