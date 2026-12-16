// Browser validation pass over the gallery (system Chrome via puppeteer-core).
// Usage: node scripts/browser-check.mjs
import puppeteer from "puppeteer-core"

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3100"
const OUT = "captures"
import { mkdirSync } from "node:fs"
mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })
const errors = []
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()) })
page.on("pageerror", (e) => errors.push("pageerror: " + e.message))
page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })

const shot = (name, opts = {}) => page.screenshot({ path: `${OUT}/${name}.png`, ...opts })

// 1 · Artwork download hover
await page.goto(`${BASE}/components/artwork-download`, { waitUntil: "networkidle2" })
await shot("01-button-rest")
const link = await page.$('[data-field="label"] ~ * a[href="/samples/dayframe-guide.pdf"]') ?? await page.$('a[href="/samples/dayframe-guide.pdf"]')
if (!link) throw new Error("demo link not found")
const box = await link.boundingBox()
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
await new Promise((r) => setTimeout(r, 700))
await shot("01-button-hover")
const focusName = await link.evaluate((el) => { el.focus(); return document.activeElement.tagName })
console.log("button focus:", focusName)
const head = await page.evaluate(async () => {
  const response = await fetch("/samples/dayframe-guide.pdf")
  return { status: response.status, type: response.headers.get("content-type"), bytes: (await response.arrayBuffer()).byteLength }
})
console.log("sample pdf:", head)

// 2 · Corner chips selection + keyboard
await page.goto(`${BASE}/components/corner-chips`, { waitUntil: "networkidle2" })
await new Promise((r) => setTimeout(r, 400))
await shot("02-chips-rest")
const tabs = await page.$$('[role="tab"]')
console.log("tabs:", tabs.length)
// SVG chip groups have generous bounding boxes; click a point that actually hits the chip.
const chipPoint = (index) => page.evaluate((i) => {
  const g = document.querySelectorAll('[role="tab"]')[i]
  const box = g.getBoundingClientRect()
  for (let t = 0.1; t <= 0.9; t += 0.05) {
    for (const [fx, fy] of [[t, 0.5], [0.5, t], [t, t], [t, 1 - t]]) {
      const x = box.x + box.width * fx, y = box.y + box.height * fy
      const hit = document.elementFromPoint(x, y)
      if (hit && (hit === g || g.contains(hit))) return { x, y }
    }
  }
  return null
}, index)
const point = await chipPoint(2)
if (!point) throw new Error("no clickable point found on chip 2")
await page.mouse.click(point.x, point.y)
await new Promise((r) => setTimeout(r, 900))
const selected = await page.evaluate(() => {
  const tab = document.querySelector('[role="tab"][aria-selected="true"]')
  const panel = document.querySelector('[role="tabpanel"]')
  return { label: tab?.textContent, panelHeading: panel?.querySelector("h3")?.textContent }
})
console.log("selected after click:", selected)
await shot("02-chips-autumn")
await page.keyboard.press("Tab")
await page.keyboard.press("ArrowLeft")
await new Promise((r) => setTimeout(r, 900))
await shot("02-chips-keyboard")

// 3 · Cutout footer pull + reveal button
await page.goto(`${BASE}/components/cutout-footer`, { waitUntil: "networkidle2" })
const scroller = await page.$("[data-inner-scroll]")
await page.evaluate((el) => { el.scrollTop = el.scrollHeight }, scroller)
await new Promise((r) => setTimeout(r, 300))
const before = await page.evaluate(() => document.querySelector(".footer-cutout-sheet, [class*='maskSheet']")?.getBoundingClientRect().top)
// wheel inside the scroller over the footer
const footerBox = await (await page.$("footer")).boundingBox()
await page.mouse.move(footerBox.x + footerBox.width / 2, footerBox.y + 200)
await page.mouse.wheel({ deltaY: 300 })
await new Promise((r) => setTimeout(r, 500))
const after = await page.evaluate(() => document.querySelector("[class*='maskSheet']")?.getBoundingClientRect().top)
console.log("sheet lift:", before, "→", after, after < before ? "LIFTED" : "no lift")
await shot("03-footer-lifted")
const revealButton = await page.$$("button")
let revealHandle = null
for (const handle of revealHandle ? [] : revealHandle = await page.$$("button")) {
  const text = await handle.evaluate((el) => el.textContent)
  if (text.includes("Lift the sheet")) { revealHandle = handle; break }
}
await revealHandle.click()
await new Promise((r) => setTimeout(r, 800))
const expanded = await revealHandle.evaluate((el) => el.getAttribute("aria-expanded"))
console.log("reveal button expanded:", expanded)
await page.evaluate((el) => { el.click() }, revealHandle) // settle back
await new Promise((r) => setTimeout(r, 700))

// 4 · Laptop scene timeline
await page.goto(`${BASE}/scenes/scroll-laptop`, { waitUntil: "networkidle2" })
await shot("04-laptop-0")
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.35))
await new Promise((r) => setTimeout(r, 600))
await shot("04-laptop-mid")
const progressMid = await page.evaluate(() => window.scrollY / (document.body.scrollHeight - innerHeight))
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
await new Promise((r) => setTimeout(r, 600))
await shot("04-laptop-end")
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.35))
await new Promise((r) => setTimeout(r, 600))
await shot("04-laptop-reverse")
console.log("laptop mid progress ~", progressMid.toFixed(2))

// 5 · Relief surface
await page.goto(`${BASE}/components/relief-surface`, { waitUntil: "networkidle2" })
await page.evaluate(() => window.scrollBy(0, 900))
await new Promise((r) => setTimeout(r, 1500))
const reliefCanvas = await page.$("[data-relief-stage] ~ canvas")
console.log("relief canvas mounted:", !!reliefCanvas)
await page.mouse.move(700, 450)
for (let i = 0; i < 8; i++) { await page.mouse.move(500 + i * 30, 380 + i * 12); await new Promise((r) => setTimeout(r, 60)) }
await new Promise((r) => setTimeout(r, 500))
await shot("05-relief")

// 6 · Model preview
await page.goto(`${BASE}/components/model-preview`, { waitUntil: "networkidle2" })
const inline = await page.$('[aria-label*="3D preview"]')
await inline.hover()
await new Promise((r) => setTimeout(r, 1200))
const viewer = await page.$('model-viewer')
console.log("model-viewer mounted:", !!viewer)
await shot("06-model-preview")

console.log("console errors:", JSON.stringify(errors, null, 1))
await browser.close()
