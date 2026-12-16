"use client"

import { ModelPreview } from "@/registry/model-preview"
import { Playground, propsToJsx, type PlaygroundState } from "./playground"

const initial: PlaygroundState = {
  mode: "inline",
  intervalMs: 2200,
  degreesPerSecond: 60,
  orbit: "-15deg 75deg auto",
}

const fields = [
  {
    name: "mode",
    label: "mode",
    type: "select" as const,
    options: [
      { value: "inline", label: "inline (opens on hover, focus or tap)" },
      { value: "showcase", label: "showcase (card-sized, poster at rest)" },
    ],
  },
  { name: "intervalMs", label: "intervalMs", type: "number" as const, min: 800, max: 6000, step: 100 },
  { name: "degreesPerSecond", label: "degreesPerSecond", type: "number" as const, min: 0, max: 180, step: 5 },
  { name: "orbit", label: "orbit", type: "string" as const },
]

const models = [
  { id: "vase", src: "/models/study-vase.glb", label: "Study vase" },
  { id: "computer", src: "/models/desk-computer.glb", label: "Desk computer" },
]

export function ModelPreviewDemo() {
  return (
    <div className="grid min-w-0 gap-6">
      <div className="rounded-[24px] border border-[#424c4620] bg-white/75 p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-center gap-8">
          <p className="text-lg">
            The desk holds a <ModelPreview mode="inline" poster="/models/poster-vase.webp" models={models} /> next to the lamp.
          </p>
          <div className="relative h-64 w-72 overflow-hidden rounded-2xl border border-[#424c4626] bg-[#f2f5f1]">
            <ModelPreview mode="showcase" poster="/models/poster-computer.webp" models={models} className="h-full w-full" />
            <span className="absolute bottom-2 left-3 text-xs font-medium text-[#596158]">Showcase mode</span>
          </div>
        </div>
        <p className="mt-8 text-center text-sm text-[#596158]">
          Hover, focus or tap the inline word to open the popover. Both previews share one lazy viewer load and stop
          their timers when hidden.
        </p>
      </div>
      <Playground
        fields={fields}
        initial={initial}
        order={["mode", "intervalMs", "degreesPerSecond", "orbit"]}
        installSlug="model-preview"
        renderPreview={(state) => (
          <div className="grid place-items-center py-6">
            {state.mode === "inline" ? (
              <p className="text-lg">
                The desk holds a{" "}
                <ModelPreview
                  mode="inline"
                  poster="/models/poster-vase.webp"
                  intervalMs={Number(state.intervalMs)}
                  degreesPerSecond={Number(state.degreesPerSecond)}
                  orbit={String(state.orbit)}
                  models={models}
                />{" "}
                next to the lamp.
              </p>
            ) : (
              <div className="relative h-56 w-64 overflow-hidden rounded-2xl bg-[#f2f5f1]">
                <ModelPreview
                  mode="showcase"
                  poster="/models/poster-computer.webp"
                  intervalMs={Number(state.intervalMs)}
                  degreesPerSecond={Number(state.degreesPerSecond)}
                  orbit={String(state.orbit)}
                  models={models}
                  className="h-full w-full"
                />
              </div>
            )}
          </div>
        )}
        buildJsx={(state) => {
          const props = propsToJsx(state, ["mode", "intervalMs", "degreesPerSecond", "orbit"]).map((line) => `  ${line}`)
          return `<ModelPreview\n${props.join("\n")}\n  poster="/your-assets/device.webp"\n  models={[\n    { id: "classic", src: "/your-assets/classic.glb", label: "Classic desktop" },\n    { id: "modern", src: "/your-assets/modern.glb", label: "Modern desktop" },\n  ]}\n/>`
        }}
      />
    </div>
  )
}
