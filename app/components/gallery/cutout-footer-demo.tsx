"use client"

import { CutoutFooter } from "@/registry/cutout-footer"
import { Playground, propsToJsx, type PlaygroundState } from "./playground"

const initial: PlaygroundState = {
  wordmark: "Studio",
  paper: "#eef1ed",
  images: ["/samples/painting-dawn.webp", "/samples/painting-dusk.webp", "/samples/painting-night.webp"],
  marquee: "Open for commissions",
  pull: true,
  maxLift: 280,
  cooldownMs: 1400,
}

const fields = [
  { name: "wordmark", label: "wordmark", type: "string" as const },
  { name: "paper", label: "paper (CSS colour)", type: "string" as const },
  { name: "images", label: "images (URLs or uploads)", type: "imageList" as const },
  { name: "marquee", label: "marquee text", type: "string" as const },
  { name: "pull", label: "pull gesture", type: "boolean" as const },
  { name: "maxLift", label: "maxLift (px)", type: "number" as const, min: 80, max: 480, step: 10 },
  { name: "cooldownMs", label: "cooldownMs", type: "number" as const, min: 200, max: 4000, step: 100 },
]

export function CutoutFooterDemo() {
  return (
    <div className="grid min-w-0 gap-6">
      {/* The demo has its own scroll boundary: pull inside this box only. */}
      <div className="rounded-[24px] border border-[#424c4620] bg-white/75 p-6">
        <p className="mb-4 text-sm text-[#596158]">
          This example scrolls inside its own box, so the pull gesture engages at the bottom of the box — the page
          around it keeps scrolling normally.
        </p>
        <div data-inner-scroll className="h-[68vh] overflow-y-auto overscroll-contain rounded-2xl border border-[#424c4626] bg-white">
          <div className="p-8 sm:p-12">
            <h3 className="text-xl font-semibold tracking-tight">Scroll me to the bottom…</h3>
            <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-[#3d443f]">
              Keep going past the end. The sheet lifts, the artwork stays perfectly still, and the letters reveal the
              same image that sits behind the paper.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#3d443f]">
              On touch, drag past the bottom edge. Mouse users can also hover the letters to advance the artwork, or
              press Enter or Space on the wordmark. The reveal button above the links lifts the sheet explicitly —
              including under reduced motion.
            </p>
            <div className="mt-6 grid gap-3">
              {Array.from({ length: 12 }, (_, i) => (
                <p key={i} className="h-3 rounded bg-[#e7ece7]" style={{ width: `${58 + ((i * 37) % 40)}%` }} />
              ))}
            </div>
          </div>
          <CutoutFooter
            wordmark="Studio"
            paper="#eef1ed"
            images={initial.images as string[]}
            marquee="Open for commissions"
            links={<a href="/components/cutout-footer">More examples</a>}
          >
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Visit the studio</h2>
            <p className="mt-3 text-sm text-[#596158]">Commissions open monthly.</p>
          </CutoutFooter>
        </div>
      </div>
      <Playground
        fields={fields}
        initial={initial}
        order={["wordmark", "paper", "images", "marquee", "pull", "maxLift", "cooldownMs"]}
        installSlug="cutout-footer"
        renderPreview={(state) => (
          <div className="overflow-hidden rounded-xl border border-[#424c4626]">
            <CutoutFooter
              wordmark={String(state.wordmark)}
              paper={String(state.paper)}
              images={Array.isArray(state.images) ? (state.images as string[]) : []}
              marquee={String(state.marquee) || undefined}
              pull={false}
              maxLift={Number(state.maxLift)}
              cooldownMs={Number(state.cooldownMs)}
              links={<a href="#playground">Your links</a>}
            >
              <h2 className="text-2xl font-semibold tracking-tight">Visit the studio</h2>
            </CutoutFooter>
          </div>
        )}
        buildJsx={(state) => {
          const props = propsToJsx(state, ["wordmark", "paper", "images", "marquee", "pull", "maxLift", "cooldownMs"]).map((line) => `  ${line}`)
          return `<CutoutFooter\n${props.join("\n")}\n  links={<a href="/contact">Contact</a>}\n>\n  <h2>Visit the studio</h2>\n</CutoutFooter>`
        }}
        uploadNote="Uploads live only in this preview. Save the images into your project and replace the blob: values in the copied JSX with their paths, e.g. /your-assets/one.webp."
      />
    </div>
  )
}
