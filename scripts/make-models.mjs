// Generates the gallery's original, neutral GLB demo models and posters.
// Run: node scripts/make-models.mjs
import { createCanvas } from "@napi-rs/canvas"
import { mkdirSync, writeFileSync } from "node:fs"
import * as THREE from "three"
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js"

// Minimal FileReader polyfill for GLTFExporter under Node.
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer
        this.onloadend?.({ target: this })
        this.onload?.({ target: this })
      }, (error) => this.onerror?.(error))
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = `data:application/octet-stream;base64,${Buffer.from(buffer).toString("base64")}`
        this.onloadend?.({ target: this })
        this.onload?.({ target: this })
      }, (error) => this.onerror?.(error))
    }
  }
}

mkdirSync("public/models", { recursive: true })

function exportGltf(object, path) {
  const exporter = new GLTFExporter()
  return exporter.parseAsync(object, { binary: true }).then((result) => {
    writeFileSync(path, Buffer.from(result))
    console.log("wrote", path, Math.round(result.length / 1024), "KB")
  })
}

async function vase() {
  const profile = []
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    // A soft amphora silhouette.
    const r = 0.55 + 0.5 * Math.sin(t * Math.PI) - 0.28 * Math.pow(t - 0.72, 2)
    profile.push(new THREE.Vector2(Math.max(0.05, r), t * 1.5))
  }
  const geometry = new THREE.LatheGeometry(profile, 48)
  geometry.computeVertexNormals()
  const material = new THREE.MeshStandardMaterial({ color: 0xb8a488, roughness: 0.85, metalness: 0 })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = "StudyVase"
  const group = new THREE.Group()
  group.add(mesh)
  group.name = "StudyVase"
  await exportGltf(group, "public/models/study-vase.glb")
}

async function computer() {
  const group = new THREE.Group()
  const beige = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.8, metalness: 0 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x2e3438, roughness: 0.5, metalness: 0.1 })
  const screen = new THREE.MeshStandardMaterial({ color: 0x9fb8a8, roughness: 0.25, metalness: 0 })
  // Monitor shell
  const shell = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 1.2), beige)
  shell.position.set(0, 1.05, 0)
  // Screen inset
  const inset = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.98, 0.06), screen)
  inset.position.set(0, 1.1, 0.61)
  // Chin
  const chin = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.18, 0.06), beige)
  chin.position.set(0, 0.5, 0.61)
  // Base wedge
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 1.35), beige)
  base.position.set(0, 0.18, 0)
  // Keyboard
  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.65), beige)
  keyboard.position.set(0, 0.05, 1.05)
  // Keys hint
  const keys = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.02, 0.45), dark)
  keys.position.set(0, 0.1, 1.05)
  group.add(shell, inset, chin, base, keyboard, keys)
  group.traverse((object) => { object.name = object.name || "DeskComputer" })
  group.name = "DeskComputer"
  await exportGltf(group, "public/models/desk-computer.glb")
}

function poster(file, draw) {
  const width = 640, height = 640
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = "#f2f4f1"; ctx.fillRect(0, 0, width, height)
  draw(ctx, width, height)
  return canvas.encode("webp", 0.9).then((data) => {
    writeFileSync(`public/models/${file}`, data)
    console.log("wrote public/models/" + file)
  })
}

await vase()
await computer()
await Promise.all([
  poster("poster-vase.webp", (ctx, width, height) => {
    ctx.fillStyle = "#b8a488"
    ctx.beginPath()
    ctx.moveTo(width * 0.5 - 70, height * 0.24)
    ctx.bezierCurveTo(width * 0.5 - 190, height * 0.5, width * 0.5 + 190, height * 0.5, width * 0.5 + 70, height * 0.24)
    ctx.bezierCurveTo(width * 0.5 + 52, height * 0.72, width * 0.5 - 52, height * 0.72, width * 0.5 - 70, height * 0.24)
    ctx.fill()
    ctx.fillStyle = "#93826b"
    ctx.fillRect(width * 0.5 - 46, height * 0.74, 92, 14)
  }),
  poster("poster-computer.webp", (ctx, width, height) => {
    ctx.fillStyle = "#d9d2c2"
    ctx.beginPath(); ctx.roundRect(width * 0.28, height * 0.2, width * 0.44, height * 0.42, 18); ctx.fill()
    ctx.fillStyle = "#9fb8a8"
    ctx.beginPath(); ctx.roundRect(width * 0.32, height * 0.24, width * 0.36, height * 0.3, 10); ctx.fill()
    ctx.fillStyle = "#d9d2c2"
    ctx.beginPath(); ctx.roundRect(width * 0.24, height * 0.66, width * 0.52, 16, 8); ctx.fill()
    ctx.fillStyle = "#8f887a"
    ctx.beginPath(); ctx.roundRect(width * 0.3, height * 0.7, width * 0.4, 26, 6); ctx.fill()
  }),
])
