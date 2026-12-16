// Packs the gallery's demo media into a versioned, downloadable asset pack
// with a manifest of sizes, SHA-256 checksums and credits.
// Run: node scripts/make-pack.mjs
import { createHash } from "node:crypto"
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { execSync } from "node:child_process"

const VERSION = "1.0.0"
const ROOTS = ["public/samples", "public/previews", "public/relief", "public/models"]
mkdirSync("public/packs", { recursive: true })

const files = ROOTS.flatMap((root) =>
  readdirSync(root).map((name) => {
    const path = `${root}/${name}`
    const data = statSync(path).isFile() ? path : null
    return data
  }).filter(Boolean),
)

const manifest = {
  name: "dayframe-demo-media",
  version: VERSION,
  description: "Neutral, generated demo media for the Dayframe registry examples (paintings, wallpapers, dock, windows, relief bakes, models, posters, sample PDF).",
  credits:
    "All files are original, procedurally generated artwork created for this gallery (scripts/make-assets.mjs and scripts/make-models.mjs). The relief bake is an original arrangement; it is not the Dayframe flower render. Models are primitive-composition originals. No third-party material is included.",
  suggestedPaths: {
    "public/relief/*": "public/relief/ — served as /relief/<file>",
    "public/previews/*": "public/previews/ — served as /previews/<file>",
    "public/samples/*": "public/samples/ — served as /samples/<file>",
    "public/models/*": "public/models/ — served as /models/<file>",
  },
  files: files.map((path) => {
    const bytes = statSync(path)
    const content = execSync(`cat "${path}"`)
    return {
      path: path.replace("public/", ""),
      bytes: bytes.size,
      sha256: createHash("sha256").update(content).digest("hex"),
    }
  }),
}

writeFileSync("public/packs/manifest.json", JSON.stringify(manifest, null, 2))
execSync(`rm -f public/packs/dayframe-demo-media-${VERSION}.zip && ditto -c -k --sequesterRSrc --keepParent public/packs/manifest.json . 2>/dev/null; zip -q -j public/packs/dayframe-demo-media-${VERSION}.zip public/packs/manifest.json ${files.join(" ")} && echo packed`)
console.log(`public/packs/dayframe-demo-media-${VERSION}.zip with ${files.length} files + manifest.json`)
