"use client"

import { ScrollLaptop } from "@/registry/scroll-laptop"
import { Playground, propsToJsx, type PlaygroundState } from "./playground"

const initial: PlaygroundState = {
  heading: "A quieter desk",
  scrollHeightSvh: 460,
  startAngle: -28,
  slide: "work",
}

const fields = [
  { name: "heading", label: "heading", type: "string" as const },
  { name: "scrollHeightSvh", label: "scrollHeightSvh", type: "number" as const, min: 200, max: 700, step: 20 },
  { name: "startAngle", label: "startAngle (deg)", type: "number" as const, min: -60, max: 0, step: 1 },
]

export function ScrollLaptopDemo() {
  return (
    <div className="grid min-w-0 gap-6">
      <div className="rounded-[24px] border border-[#424c4620] bg-white/75 p-6">
        <p className="mb-4 text-sm text-[#596158]">
          The timeline needs room to scroll, so the full scene lives on{" "}
          <a className="underline underline-offset-4" href="/scenes/scroll-laptop">a dedicated page</a>. Below is the
          compact form the component shows under reduced motion or on small viewports: an open desktop with ordinary
          pagination.
        </p>
        <ScrollLaptop
          heading={initial.heading as string}
          compact
          slides={[
            {
              id: "work",
              label: "Writing workspace",
              src: "/previews/desk.webp",
              dock: { src: "/previews/dock.webp", width: 44 },
              windows: [
                { src: "/previews/notes.webp", alt: "Notes", left: 6, top: 10, width: 54, imageWidth: 762, imageHeight: 510 },
                { src: "/previews/palette.webp", alt: "Palette", left: 62, top: 14, width: 34, imageWidth: 466, imageHeight: 342 },
              ],
            },
            {
              id: "focus",
              label: "Focused workspace",
              src: "/previews/dusk.webp",
              dock: { src: "/previews/dock.webp", width: 34 },
              windows: [
                { src: "/previews/terminal.webp", alt: "Terminal", left: 8, top: 12, width: 50, imageWidth: 680, imageHeight: 463 },
              ],
            },
          ]}
        />
      </div>
      <Playground
        fields={fields}
        initial={initial}
        order={["heading", "scrollHeightSvh", "startAngle"]}
        installSlug="scroll-laptop"
        renderPreview={(state) => (
          <div className="rounded-xl bg-black p-4 text-white">
            <ScrollLaptop
              heading={String(state.heading)}
              scrollHeightSvh={Number(state.scrollHeightSvh)}
              startAngle={Number(state.startAngle)}
              compact
              slides={[{ id: "work", label: "Writing workspace", src: "/previews/desk.webp" }]}
            />
          </div>
        )}
        buildJsx={(state) => {
          const props = propsToJsx(state, ["heading", "scrollHeightSvh", "startAngle"]).map((line) => `  ${line}`)
          return `<ScrollLaptop\n${props.join("\n")}\n  slides={[\n    {\n      id: "work",\n      label: "Writing workspace",\n      src: "/your-assets/desk.webp",\n      dock: { src: "/your-assets/dock.webp", width: 44 },\n      windows: [\n        { src: "/your-assets/notes.webp", alt: "Notes", left: 8, top: 12, width: 54, imageWidth: 800, imageHeight: 600 },\n      ],\n    },\n  ]}\n/>`
        }}
      />
    </div>
  )
}
