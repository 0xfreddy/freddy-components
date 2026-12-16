import Link from "next/link"
import { ScrollLaptop } from "@/registry/scroll-laptop"
import { ResetButton } from "./reset-button"

export const metadata = {
  title: "Scroll Laptop · full scene",
  description: "The full scroll timeline for the ScrollLaptop component.",
}

export default function ScrollLaptopScene() {
  return (
    <main>
      <nav className="fixed top-4 left-4 z-50 flex gap-3">
        <Link href="/components/scroll-laptop" className="rounded-full border border-white/25 bg-black/60 px-4 py-2 text-sm text-white backdrop-blur hover:bg-black/80">
          ← Component
        </Link>
        <ResetButton />
      </nav>
      <ScrollLaptop
        heading={
          <span>
            A quieter desk.
            <small className="mt-4 block text-lg font-normal tracking-normal">Scroll to open it. Scroll back to close it.</small>
          </span>
        }
        scrollHeightSvh={460}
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
              { src: "/previews/palette.webp", alt: "Palette", left: 61, top: 36, width: 36, imageWidth: 466, imageHeight: 342 },
            ],
          },
          {
            id: "wide",
            label: "Wide workspace",
            src: "/previews/dawn.webp",
            dock: { src: "/previews/dock.webp", width: 44 },
            windows: [
              { src: "/previews/notes.webp", alt: "Notes", left: 4, top: 9, width: 44, imageWidth: 762, imageHeight: 510 },
              { src: "/previews/terminal.webp", alt: "Terminal", left: 50, top: 40, width: 46, imageWidth: 680, imageHeight: 463 },
            ],
          },
        ]}
      />
      <footer className="bg-black px-6 pb-24 text-center text-sm text-white/70">
        Workspace artwork is generated for this gallery. Use your own images, docks and windows.
      </footer>
    </main>
  )
}
