"use client"

import { ImageWord, ReliefSurface } from "@/registry/relief-surface"
import { Playground, propsToJsx, type PlaygroundState } from "./playground"
import { LazyMount } from "./lazy-mount"

const levels = (set: string) => {
  const url = (n: number) => `/relief/${set}-${n}.webp`
  return [url(0), url(1), url(2), url(3), url(4), url(5)] as const
}

const initial: PlaygroundState = {
  brushFraction: 0.08,
  decay: 0.97,
  readingLine: 0.55,
  word: "art",
  images: "/samples/painting-dawn.webp, /samples/painting-dusk.webp",
}

const fields = [
  { name: "brushFraction", label: "brushFraction", type: "number" as const, min: 0.03, max: 0.3, step: 0.01 },
  { name: "decay", label: "decay", type: "number" as const, min: 0.9, max: 0.999, step: 0.001 },
  { name: "readingLine", label: "readingLine (mobile)", type: "number" as const, min: 0.2, max: 0.9, step: 0.05 },
  { name: "word", label: "ImageWord word", type: "string" as const },
  { name: "images", label: "ImageWord images (URLs or uploads)", type: "imageList" as const },
]

export function ReliefSurfaceDemo() {
  return (
    <div className="grid min-w-0 gap-6">
      <LazyMount minHeight={480}>
        <div className="overflow-hidden rounded-[24px] border border-[#424c4620]">
          <ReliefSurface desktop={levels("desktop")} mobile={levels("mobile")} poster="/relief/desktop-0.webp" mobilePoster="/relief/mobile-0.webp">
            <div className="relative z-10 px-6 py-14 sm:px-12 sm:py-20">
              <h2 className="max-w-3xl text-3xl leading-[1.08] font-bold tracking-tight sm:text-5xl">
                A world of <ImageWord word="art" images={["/samples/painting-dawn.webp", "/samples/painting-dusk.webp", "/samples/painting-night.webp"]} /> to explore.
              </h2>
              <div className="mt-12 max-w-3xl divide-y divide-black/10 border-y border-black/10">
                {["Composition", "Light", "Colour", "Texture"].map((topic) => (
                  <article key={topic} className="flex items-baseline justify-between gap-6 py-4">
                    <h3 className="text-lg font-semibold">{topic}</h3>
                    <span className="text-sm text-[#3d443f]">Move your pointer over the plaster</span>
                  </article>
                ))}
              </div>
              <p className="mt-10 max-w-xl text-sm leading-relaxed text-[#3d443f]">
                The relief is decorative and pointer-transparent: links, text selection and scrolling keep working over
                the canvas. On touch, the sweep follows the reading line as you scroll.
              </p>
            </div>
          </ReliefSurface>
        </div>
      </LazyMount>
      <Playground
        fields={fields}
        initial={initial}
        order={["brushFraction", "decay", "readingLine", "word", "images"]}
        installSlug="relief-surface"
        renderPreview={(state) => (
          <LazyMount minHeight={280}>
            <div className="overflow-hidden rounded-xl border border-[#424c4626]">
              <ReliefSurface desktop={levels("desktop")} poster="/relief/desktop-0.webp" brushFraction={Number(state.brushFraction)} decay={Number(state.decay)}>
                <div className="px-6 py-12">
                  <h3 className="text-2xl font-bold tracking-tight sm:text-4xl">
                    A world of <ImageWord word={String(state.word) || "art"} images={Array.isArray(state.images) ? (state.images as string[]) : []} /> to explore.
                  </h3>
                </div>
              </ReliefSurface>
            </div>
          </LazyMount>
        )}
        buildJsx={(state) => {
          const props = propsToJsx(state, ["brushFraction", "decay", "readingLine"]).map((line) => `  ${line}`)
          const word = String(state.word) || "art"
          const images = Array.isArray(state.images) ? (state.images as string[]) : []
          return `<ReliefSurface\n${props.join("\n")}\n  desktop={levels("desktop")}\n>\n  <h2>A world of <ImageWord word=${JSON.stringify(word)} images={${JSON.stringify(images.length ? images : ["/your-assets/one.webp", "/your-assets/two.webp"])}} /> to explore.</h2>\n</ReliefSurface>`
        }}
        uploadNote="Uploads live only in this preview. Save the images into your project and replace the blob: values in the copied JSX with their paths."
      />
      <div className="rounded-[24px] border border-[#424c4620] bg-white/75 p-6 text-sm leading-relaxed text-[#3d443f]">
        <h3 className="mb-2 text-base font-semibold tracking-tight text-[#171412]">Making your own bake</h3>
        <p>
          The six textures come from a render bake, not from runtime 3D: orient your blooms toward an orthographic
          camera, replace materials with matte ivory, light with a broad raking light, then render six depth steps from
          nearly flush to full relief — landscape 8:5 (1600×1000) and portrait 2:3 (800×1200), opaque sRGB WebP. The
          registry ships a repeatable recipe:
        </p>
        <ul className="mt-3 grid gap-1.5 pl-5 list-disc">
          <li><code className="rounded bg-[#e7ece7] px-1 py-0.5">scripts/bake-relief-blender.py</code> — a Blender scene implementing the recipe; export frames 0–5 per layout.</li>
          <li><code className="rounded bg-[#e7ece7] px-1 py-0.5">scripts/bake-relief.mjs</code> — the generator behind this page's neutral example (no Blender required).</li>
          <li>Verify registration across levels, shadow progression and clean seams on tall sections before shipping.</li>
        </ul>
      </div>
    </div>
  )
}
