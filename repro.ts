import { rm } from "node:fs/promises"

const outdir = new URL("./tmp-out/", import.meta.url)
const cwd = new URL(".", import.meta.url).pathname

await rm(outdir, { force: true, recursive: true })

const sanitize = (value: string) => value.replaceAll(cwd, "")

const runBuild = async (entrypoint: string, name: string) => {
  const proc = Bun.spawn(
    ["bun", "build", entrypoint, "--bundle", "--target=bun", `--outdir=tmp-out/${name}`],
    {
      cwd,
      stderr: "pipe",
      stdout: "pipe",
    },
  )

  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ])

  return {
    exitCode,
    output: sanitize(`${stdout}${stderr}`.trim()),
    success: exitCode === 0,
  }
}

const narrow = await runBuild("narrow-source.genie.ts", "narrow")
const wide = await runBuild("wide-source.genie.ts", "wide")

console.log(`narrow import success: ${narrow.success}`)
console.log(`wide barrel success: ${wide.success}`)

if (!narrow.success) {
  console.error("The bootstrap-safe narrow import should be resolvable.")
  console.error(narrow.output)
  process.exit(1)
}

if (wide.success) {
  console.error("The wide barrel unexpectedly resolved.")
  process.exit(1)
}

console.log("\nWide barrel diagnostic:")
console.log(wide.output)
console.log("\nThe wide barrel fails because the generator import closure includes runtime-only code.")
console.log("A strict Genie bootstrap preflight should reject this with an importer chain before generation.")
