// Run each suite in its own process. Tests can close their browser or exit
// early without affecting cleanup of the shared static server.
// The argument is a folder under tests/ ("sandbox") or one suite ("sandbox/forms").
const only = process.argv[2];
const suites = [...new Bun.Glob("tests/{docs,gallery,home,sandbox}/*.ts").scanSync(".")]
  .filter(file => !only || file.startsWith(`tests/${only}/`) || file === `tests/${only}.ts`)
  .sort();
if (!suites.length) throw new Error(`No test suites found for ${only}`);

function serveBuild() {
  const paths = new Set(new Bun.Glob("**/*").scanSync("dist"));
  if (!paths.has("index.html")) throw new Error("Run bun run build before testing");
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname.slice(1);
      const file = path.endsWith("/") || !path ? path + "index.html" : path;
      if (paths.has(file)) return new Response(Bun.file("dist/" + file));
      if (paths.has(path + "/index.html")) return Response.redirect(request.url + "/");
      return new Response("Not found", { status: 404 });
    },
  });
}

const server = process.env.SANDBOX_BASE ? null : serveBuild();
try {
  for (const file of suites) {
    console.log(`Running ${file}`);
    const suite = Bun.spawn([process.execPath, file], {
      env: { ...process.env, SANDBOX_BASE: process.env.SANDBOX_BASE || server.url.origin },
      stdout: "inherit",
      stderr: "inherit",
    });
    if (await suite.exited) throw new Error(`Failed suite ${file}`);
  }
  console.log(`Passed ${suites.length} suites`);
} finally {
  server?.stop(true);
}
