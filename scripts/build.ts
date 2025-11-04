await Deno.mkdir("dist", { recursive: true });

const cmd = new Deno.Command(Deno.execPath(), {
  args: ["bundle", "src/wrapper.ts"],
  stdin: "null",
  stdout: "piped",
  stderr: "inherit",
});

const { code, stdout } = await cmd.output();
if (code !== 0) {
  console.error("deno bundle failed with code", code);
  Deno.exit(code);
}

const esm = new TextDecoder().decode(stdout);

await Deno.writeTextFile("dist/mypdf.esm.js", esm);

const iife = `(function(){\n${esm}\n})();\n`;
await Deno.writeTextFile("dist/mypdf.js", iife);

console.log("Built dist/mypdf.js");
