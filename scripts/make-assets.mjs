// Generates the gallery's neutral demo assets: paintings, wallpapers, dock,
// window screenshots, relief bakes and the sample PDF + artwork.
// Everything here is original, procedurally generated artwork — no third-party
// material. Run: node scripts/make-assets.mjs
import { createCanvas } from "@napi-rs/canvas"
import { mkdirSync, writeFileSync } from "node:fs"
import { createRandom } from "./lib-random.mjs"

const out = (dir) => (mkdirSync(dir, { recursive: true }), dir)
out("public/samples"); out("public/previews"); out("public/relief")

function saveWebp(canvas, path, quality = 0.82) {
  const buffer = canvas.encode("webp", quality)
  return Promise.resolve(buffer).then((data) => {
    writeFileSync(path, data)
    console.log("wrote", path, Math.round(data.length / 1024), "KB")
  })
}

function grain(ctx, width, height, amount = 6) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * amount
    data[i] += n; data[i + 1] += n; data[i + 2] += n
  }
  ctx.putImageData(image, 0, 0)
}

function painting(file, width, height, palette, seed) {
  const random = createRandom(seed)
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext("2d")
  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, palette[0]); bg.addColorStop(1, palette[1])
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height)
  ctx.filter = `blur(${Math.round(width / 26)}px)`
  for (let i = 0; i < 9; i++) {
    ctx.globalAlpha = 0.16 + random() * 0.22
    ctx.fillStyle = palette[2 + Math.floor(random() * (palette.length - 2))]
    const cx = random() * width, cy = random() * height
    ctx.beginPath()
    ctx.ellipse(cx, cy, width * (0.08 + random() * 0.2), height * (0.08 + random() * 0.22), random() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.filter = "none"; ctx.globalAlpha = 1
  grain(ctx, width, height, 7)
  return saveWebp(canvas, `public/samples/${file}`)
}

function wallpaper(file, sky, ground, accent, seed) {
  const width = 1510, height = 833
  const random = createRandom(seed)
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext("2d")
  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, sky[0]); bg.addColorStop(0.65, sky[1]); bg.addColorStop(1, sky[2])
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = accent
  ctx.beginPath(); ctx.arc(width * 0.72, height * 0.3, 64, 0, Math.PI * 2); ctx.fill()
  const ridge = (yBase, color, amplitude) => {
    ctx.fillStyle = color
    ctx.beginPath(); ctx.moveTo(0, height)
    for (let x = 0; x <= width; x += 40) {
      const y = yBase + Math.sin(x / 210 + random() * 0.6) * amplitude - random() * amplitude * 0.4
      ctx.lineTo(x, y)
    }
    ctx.lineTo(width, height); ctx.closePath(); ctx.fill()
  }
  ridge(height * 0.62, ground[0], 46)
  ridge(height * 0.74, ground[1], 34)
  ridge(height * 0.88, ground[2], 22)
  grain(ctx, width, height, 5)
  return saveWebp(canvas, `public/previews/${file}`)
}

function dock() {
  const width = 664, height = 74
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = "rgba(28,30,34,0.55)"
  ctx.beginPath(); ctx.roundRect(1, 6, width - 2, height - 12, 18); ctx.fill()
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.roundRect(1, 6, width - 2, height - 12, 18); ctx.stroke()
  const colors = ["#d97b6c", "#e8b64c", "#7fae7a", "#6d9dc5", "#a08bc0", "#d886b0", "#8d9399", "#e0e3e6"]
  colors.forEach((color, i) => {
    const x = 22 + i * 78
    ctx.fillStyle = color
    ctx.beginPath(); ctx.roundRect(x, 16, 42, 42, 10); ctx.fill()
    ctx.fillStyle = "rgba(255,255,255,0.22)"
    ctx.beginPath(); ctx.roundRect(x, 16, 42, 16, 10); ctx.fill()
  })
  return saveWebp(canvas, "public/previews/dock.webp")
}

function windowShot(file, width, height, title, seed) {
  const random = createRandom(seed)
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = "#f5f4f0"; ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = "#e7e5df"; ctx.fillRect(0, 0, width, 34)
  const dots = ["#e0655f", "#e0a93f", "#6fbf73"]
  dots.forEach((color, i) => {
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(18 + i * 18, 17, 5.5, 0, Math.PI * 2); ctx.fill()
  })
  ctx.fillStyle = "#5c6360"; ctx.font = "12px sans-serif"
  ctx.fillText(title, 76, 21)
  const pad = 18
  for (let y = 58; y < height - 20; y += 26) {
    const w = (width - pad * 2) * (0.5 + random() * 0.45)
    ctx.fillStyle = random() > 0.82 ? "#b9c8bd" : "#dcdcd6"
    ctx.beginPath(); ctx.roundRect(pad, y, w, 12, 6); ctx.fill()
  }
  ctx.fillStyle = "#c9d6cd"
  ctx.beginPath(); ctx.roundRect(width - pad - 120, height - 20 - 12, 120, 12, 6); ctx.fill()
  grain(ctx, width, height, 3)
  return saveWebp(canvas, `public/previews/${file}`)
}

// Procedural plaster-relief bake: the same arrangement rendered at six depth
// steps, matching the desktop (8:5) and portrait (2:3) layouts the runtime expects.
function flower(ctx, x, y, size, rotation, depth) {
  const t = depth / 5
  const shadow = 3 + 16 * t
  const alpha = 0.06 + 0.3 * t
  const light = 255 - Math.round(26 * t)
  const mid = 238 - Math.round(30 * t)
  const dark = 216 - Math.round(38 * t)
  ctx.save()
  ctx.translate(x, y); ctx.rotate(rotation)
  // Contact shadow, drifting with depth.
  ctx.save()
  ctx.filter = `blur(${6 + 10 * t}px)`
  ctx.globalAlpha = alpha
  ctx.fillStyle = "#5d5142"
  ctx.beginPath(); ctx.ellipse(shadow * 0.7, shadow, size * 1.06, size * 0.94, 0, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
  // Petals.
  const petals = 9
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2
    ctx.save(); ctx.rotate(angle)
    const gradient = ctx.createLinearGradient(0, -size, 0, 0)
    gradient.addColorStop(0, `rgb(${light},${light - 4},${light - 10})`)
    gradient.addColorStop(0.6, `rgb(${mid},${mid - 6},${mid - 14})`)
    gradient.addColorStop(1, `rgb(${dark},${dark - 8},${dark - 18})`)
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-size * 0.34, -size * 0.5, -size * 0.3, -size * 0.98, 0, -size)
    ctx.bezierCurveTo(size * 0.3, -size * 0.98, size * 0.34, -size * 0.5, 0, 0)
    ctx.fill()
    // A raking edge highlight that grows with relief.
    if (t > 0.05) {
      ctx.globalAlpha = 0.16 + 0.5 * t
      ctx.strokeStyle = "rgba(255,255,255,0.9)"
      ctx.lineWidth = 1 + 2.4 * t
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(-size * 0.34, -size * 0.5, -size * 0.3, -size * 0.98, 0, -size)
      ctx.stroke()
    }
    ctx.restore()
  }
  // Centre disc.
  const centre = ctx.createRadialGradient(-size * 0.05, -size * 0.05, size * 0.04, 0, 0, size * 0.3)
  centre.addColorStop(0, `rgb(${light},${light},${light - 4})`)
  centre.addColorStop(1, `rgb(${dark},${dark - 6},${dark - 16})`)
  ctx.fillStyle = centre
  ctx.beginPath(); ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2); ctx.fill()
  if (t > 0.05) {
    ctx.globalAlpha = 0.5 * t
    ctx.strokeStyle = "rgba(93,81,66,0.8)"
    ctx.lineWidth = 1.4
    for (let r = 0.08; r <= 0.26; r += 0.06) {
      ctx.beginPath(); ctx.arc(0, 0, size * r, 0, Math.PI * 2); ctx.stroke()
    }
  }
  ctx.restore()
}

function plasterBase(ctx, width, height, warm) {
  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, warm ? "#f3ece1" : "#f1e9dd")
  bg.addColorStop(1, warm ? "#e2d7c6" : "#e6dccb")
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height)
  ctx.globalAlpha = 0.5
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.5)" : "rgba(160,140,115,0.18)"
    ctx.fillRect(0, (height / 5) * i, width, 2)
  }
  ctx.globalAlpha = 1
}

function bake(set, width, height, arrangement) {
  for (let depth = 0; depth <= 5; depth++) {
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext("2d")
    plasterBase(ctx, width, height, true)
    arrangement(ctx, depth)
    grain(ctx, width, height, 5)
    void saveWebp(canvas, `public/relief/${set}-${depth}.webp`, 0.8)
  }
}

const desktopArrangement = (ctx, depth) => {
  flower(ctx, 1180, 260, 240, 0.3, depth)
  flower(ctx, 360, 700, 300, -0.5, depth)
  flower(ctx, 860, 560, 170, 1.2, depth)
  flower(ctx, 90, 160, 150, 2.1, depth)
}
const mobileArrangement = (ctx, depth) => {
  flower(ctx, 400, 300, 230, 0.2, depth)
  flower(ctx, 210, 860, 190, -0.7, depth)
  flower(ctx, 620, 1080, 210, 1.1, depth)
}

const paintingJobs = [
  painting("painting-dawn.webp", 1600, 1000, ["#f0e3cf", "#d8b98e", "#e8a76f", "#c97f57", "#8f5f4a"], 11),
  painting("painting-dusk.webp", 1600, 1000, ["#d9c9b2", "#8c86a8", "#c98a7a", "#6c6d92", "#3f4a6b"], 23),
  painting("painting-night.webp", 1600, 1000, ["#22282e", "#3d4a54", "#5b6f7a", "#2e3b46", "#8fa3ab"], 37),
  painting("painting-sea.webp", 1600, 1000, ["#cfe0e2", "#7fa9b4", "#527d8d", "#a8c6c9", "#37505e"], 41),
  painting("sky.webp", 640, 400, ["#bcd7e8", "#e8f1f6", "#f2d98c", "#d88f5c", "#8fb0c9"], 53),
  painting("sea.webp", 640, 400, ["#a9c4c9", "#d8e6e6", "#5d8896", "#c9b79a", "#40626e"], 59),
]

const wallpaperJobs = [
  wallpaper("desk.webp", ["#a5c4d6", "#cfe0ea", "#e8f0f2"], ["#5f7d6a", "#41584c", "#2c3d34"], "#f2e2b8", 7),
  wallpaper("dusk.webp", ["#51486a", "#8a6d88", "#c99a89"], ["#4a4553", "#332f3c", "#221f28"], "#e8c9a0", 17),
  wallpaper("dawn.webp", ["#e8c9a8", "#f2e2c9", "#f8f0e2"], ["#7a9484", "#5d7263", "#3f4f45"], "#f2f2e8", 27),
]

const windowJobs = [
  windowShot("notes.webp", 762, 510, "Notes", 3),
  windowShot("palette.webp", 466, 342, "Palette", 9),
  windowShot("terminal.webp", 680, 463, "Terminal", 13),
]

await Promise.all([...paintingJobs, ...wallpaperJobs, dock(), ...windowJobs])
bake("desktop", 1600, 1000, desktopArrangement)
bake("mobile", 800, 1200, mobileArrangement)

// A harmless sample file for the download demo.
const pdf = Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 128>>stream
BT /F1 20 Tf 72 720 Td (Sample guide) Tj 0 -32 Td /F1 12 Tf (This harmless file exists so the download is real.) Tj ET
endstream
endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`)
writeFileSync("public/samples/dayframe-guide.pdf", pdf)
console.log("wrote public/samples/dayframe-guide.pdf")
