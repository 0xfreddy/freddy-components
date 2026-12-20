// Checks that the running gallery serves the registry index, all item
// JSON URLs (including on direct navigation), and the demo media.
// Run with the server up: node scripts/check-server.mjs [base-url]
const base = process.argv[2] ?? "http://127.0.0.1:3100"
import { readFileSync } from "node:fs"
const slugs = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8")).items.map(item=>item.name)
let failures = 0
const expect = async (path, type, status = 200) => {
  const response = await fetch(base + path)
  const ok = response.status === status && (type ? (response.headers.get("content-type") ?? "").includes(type) : true)
  if (!ok) failures++
  console.log(ok ? "ok " : "FAIL", response.status, path)
  return response
}
await expect("/", "text/html")
await expect("/r/registry.json", "application/json")
for (const slug of slugs) {
  const response = await expect(`/r/${slug}.json`, "application/json")
  const item = await response.json()
  if (item.name !== slug) { failures++; console.log("FAIL name mismatch in", slug) }
}
await expect("/relief/desktop-0.webp", "image")
await expect("/models/study-vase.glb", "model/gltf-binary")
await expect("/samples/dayframe-guide.pdf", "application/pdf")
await expect("/components/artwork-download", "text/html")
await expect("/packs/dayframe-demo-media-1.0.0.zip", "application/zip")
console.log(failures ? `${failures} failures` : "server check passed")
process.exit(failures ? 1 : 0)
