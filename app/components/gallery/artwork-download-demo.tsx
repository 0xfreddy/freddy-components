"use client"

import { ArtworkDownload } from "@/registry/artwork-download"
import { Playground, propsToJsx, type PlaygroundState } from "./playground"

const initial: PlaygroundState = {
  label: "Download guide",
  hoverLabel: "PDF · 2 MB",
  artwork: "/samples/sky.webp",
  durationMs: 420,
  kind: "link",
}

const fields = [
  { name: "label", label: "label", type: "string" as const },
  { name: "hoverLabel", label: "hoverLabel", type: "string" as const },
  { name: "artwork", label: "artwork (URL or upload)", type: "image" as const },
  { name: "durationMs", label: "durationMs", type: "number" as const, min: 0, max: 2000, step: 20 },
  {
    name: "kind",
    label: "renders as",
    type: "select" as const,
    options: [
      { value: "link", label: "link (href + download)" },
      { value: "button", label: "button (action)" },
    ],
  },
]

export function ArtworkDownloadDemo() {
  return (
    <div className="grid min-w-0 gap-6">
      <div className="rounded-[24px] border border-[#424c4620] bg-white/75 p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <ArtworkDownload
            href="/samples/dayframe-guide.pdf"
            download
            label="Download guide"
            hoverLabel="PDF · 2 MB"
            artwork="/samples/sky.webp"
          />
          <ArtworkDownload
            label="Add to favourites"
            hoverLabel="Saved locally"
            artwork="/samples/sea.webp"
            durationMs={500}
            onClick={() => {}}
          />
        </div>
        <p className="mt-8 text-center text-sm text-[#596158]">
          A real link (left) and an action button (right). The first downloads an actual sample file.
        </p>
      </div>
      <Playground
        fields={fields}
        initial={initial}
        order={["label", "hoverLabel", "artwork", "durationMs"]}
        installSlug="artwork-download"
        renderPreview={(state) => {
          const common = {
            label: String(state.label),
            hoverLabel: String(state.hoverLabel),
            artwork: String(state.artwork || "") || undefined,
            durationMs: Number(state.durationMs),
          }
          return state.kind === "link" ? (
            <ArtworkDownload {...common} href="/samples/dayframe-guide.pdf" download />
          ) : (
            <ArtworkDownload {...common} />
          )
        }}
        buildJsx={(state) => {
          const order = ["label", "hoverLabel", "artwork", "durationMs"]
          const props = propsToJsx(state, order)
          const isLink = state.kind === "link"
          const kind = isLink ? ['href="/samples/dayframe-guide.pdf"', "download"] : []
          const name = "ArtworkDownload"
          return `<${name}\n  ${[...props, ...kind].join("\n  ")}\n/>`
        }}
        uploadNote="Uploads live only in this preview. Save the image into your project and replace the blob: value in the copied JSX with its path, e.g. /your-assets/artwork.webp."
      />
    </div>
  )
}
