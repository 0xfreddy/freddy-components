import Link from "next/link"
import { CutoutFooter } from "@/registry/cutout-footer"

export const metadata = {
  title: "Cutout Footer · long-page demo",
  description: "The CutoutFooter embedded halfway down a long page, with its own scroll boundary.",
}

export default function CutoutFooterScene() {
  return (
    <main>
      <nav className="p-4 text-sm">
        <Link href="/components/cutout-footer" className="underline-offset-4 hover:underline">← Component</Link>
      </nav>
      <section className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight">A long page</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#3d443f]">
          This footer sits at the natural end of a page, not inside a nested scroller. Scroll normally; only past the
          very bottom does the pull gesture take over, and reversing the wheel settles the sheet back down.
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-[#3d443f]">
          The page behind this text stays scrollable the whole time — the footer never consumes scroll that belongs to
          the document, zoom gestures are ignored, and dialogs opened anywhere stop the pull entirely.
        </p>
        <div className="mt-8 grid gap-3">
          {Array.from({ length: 24 }, (_, i) => (
            <p key={i} className="h-3 rounded bg-[#dde4de]" style={{ width: `${52 + ((i * 43) % 46)}%` }} />
          ))}
        </div>
      </section>
      <CutoutFooter
        wordmark="Dayframe"
        images={[
          "/samples/painting-dawn.webp",
          "/samples/painting-dusk.webp",
          "/samples/painting-night.webp",
          "/samples/painting-sea.webp",
        ]}
        marquee="Made for quiet desks"
        links={
          <>
            <a href="/components/cutout-footer">Back to the component</a>
            <a href="/">All components</a>
          </>
        }
      >
        <h2 className="text-2xl font-semibold tracking-tight sm:text-4xl">Make room for art.</h2>
        <p className="mt-4 text-sm text-[#596158]">Pull past the bottom, hover the letters, or use the reveal button.</p>
      </CutoutFooter>
      <footer className="bg-[#eef1ed] px-6 py-10 text-center text-sm text-[#596158]">
        Artwork in this demo is generated for the gallery; replace it with your own images.
      </footer>
    </main>
  )
}
