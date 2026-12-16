"use client"

import { CornerChips } from "@/registry/corner-chips"
import { Playground, propsToJsx, type PlaygroundState } from "./playground"

const seasons = ["Spring", "Summer", "Autumn", "Winter"]

const initial: PlaygroundState = {
  labels: seasons,
  side: "left",
  radius: 70,
  spacing: 224,
  durationMs: 650,
  accent: "#d8e4e0",
  emboss: true,
  picker: false,
  ariaLabel: "Season",
}

const fields = [
  { name: "labels", label: "items (labels)", type: "stringList" as const, hint: "Comma-separated; ids derive from the labels." },
  {
    name: "side",
    label: "side",
    type: "select" as const,
    options: [
      { value: "left", label: "left" },
      { value: "right", label: "right" },
    ],
  },
  { name: "radius", label: "radius", type: "number" as const, min: 30, max: 140, step: 2 },
  { name: "spacing", label: "spacing", type: "number" as const, min: 120, max: 320, step: 4 },
  { name: "durationMs", label: "durationMs", type: "number" as const, min: 0, max: 1600, step: 10 },
  { name: "accent", label: "accent", type: "string" as const, hint: "Any CSS colour." },
  { name: "emboss", label: "embossed surface", type: "boolean" as const },
  { name: "picker", label: "picker on first chip", type: "boolean" as const },
  { name: "ariaLabel", label: "ariaLabel", type: "string" as const },
]

export function CornerChipsDemo() {
  return (
    <div className="grid min-w-0 gap-6">
      <div className="rounded-[24px] border border-[#424c4620] bg-white/75 p-6">
        <div className="mx-auto max-w-2xl">
          <CornerChips
            ariaLabel="Season"
            side="right"
            accent="#d8e4e0"
            className="min-h-[520px] bg-[#eef1ed] shadow-[inset_0_0_0_1px_#ffffffb0]"
            items={seasons.map((label) => ({
              id: label.toLowerCase(),
              label,
              panel: (
                <div className="p-8 sm:p-10">
                  <h3 className="text-2xl font-semibold tracking-tight">{label}</h3>
                  <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#3d443f]">
                    The labels travel along the curve as real text paths, clipping at the ends, and the selected panel
                    sits clear of the rail.
                  </p>
                </div>
              ),
            }))}
          />
        </div>
      </div>
      <Playground
        fields={fields}
        initial={initial}
        order={["ariaLabel", "side", "accent", "radius", "spacing", "durationMs", "emboss", "picker"]}
        installSlug="corner-chips"
        renderPreview={(state) => {
          const labels = Array.isArray(state.labels) ? (state.labels as string[]) : seasons
          return (
            <div className="min-h-[420px]">
              <CornerChips
                ariaLabel={String(state.ariaLabel)}
                side={state.side === "right" ? "right" : "left"}
                accent={String(state.accent)}
                radius={Number(state.radius)}
                spacing={Number(state.spacing)}
                durationMs={Number(state.durationMs)}
                wheel={false}
                emboss={Boolean(state.emboss)}
                className="min-h-[440px] bg-[#eef1ed] shadow-[inset_0_0_0_1px_#ffffffb0]"
                items={labels.map((label, index) => ({
                  id: label.toLowerCase().replace(/\s+/g, "-") || `chip-${index}`,
                  label,
                  picker:
                    state.picker && index === 0 ? (
                      <div className="flex gap-1.5">
                        {["#d8e4e0", "#e8d8c4", "#c9d8e4", "#e4c9d8"].map((color) => (
                          <span key={color} className="size-4 rounded-full border border-black/10" style={{ background: color }} />
                        ))}
                      </div>
                    ) : undefined,
                  panel: (
                    <div className="p-8">
                      <h3 className="text-2xl font-semibold tracking-tight">{label}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-[#3d443f]">Panel content is your own React node.</p>
                    </div>
                  ),
                }))}
              />
            </div>
          )
        }}
        buildJsx={(state) => {
          const labels = Array.isArray(state.labels) ? (state.labels as string[]) : seasons
          const props = propsToJsx(state, ["ariaLabel", "side", "accent", "radius", "spacing", "durationMs", "emboss"]).map((line) => `  ${line}`)
          // emboss defaults to true, so the false state must be written out.
          if (!state.emboss) props.push("  emboss={false}")
          const items = labels
            .map((label) => `    { id: ${JSON.stringify(label.toLowerCase().replace(/\s+/g, "-"))}, label: ${JSON.stringify(label)}, panel: <h3>${label}</h3> }`)
            .join(",\n")
          return `<CornerChips\n${props.join("\n")}\n  items={[\n${items},\n  ]}\n/>`
        }}
      />
    </div>
  )
}
