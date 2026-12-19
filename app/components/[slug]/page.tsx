import { notFound } from "next/navigation"
import Link from "next/link"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { items } from "@/lib/items"
import { ArtworkDownloadDemo } from "../gallery/artwork-download-demo"
import { CornerChipsDemo } from "../gallery/corner-chips-demo"
import { CutoutFooterDemo } from "../gallery/cutout-footer-demo"
import { RollingCarouselDemo } from "../gallery/rolling-carousel-demo"
import { ScrollLaptopDemo } from "../gallery/scroll-laptop-demo"
import { ReliefSurfaceDemo } from "../gallery/relief-surface-demo"
import { ModelPreviewDemo } from "../gallery/model-preview-demo"
import { CodePanel } from "../gallery/code-panel"

const demos: Record<string, () => React.JSX.Element> = {
  "artwork-download": ArtworkDownloadDemo,
  "corner-chips": CornerChipsDemo,
  "cutout-footer": CutoutFooterDemo,
  "rolling-carousel": RollingCarouselDemo,
  "scroll-laptop": ScrollLaptopDemo,
  "relief-surface": ReliefSurfaceDemo,
  "model-preview": ModelPreviewDemo,
}

function sourceFiles(slug: string) {
  const root = process.cwd()
  const manifest = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"))
  const item = manifest.items.find((entry: { name: string }) => entry.name === slug)
  return (item?.files ?? []).map((file: { path: string }) => ({
    name: file.path.split("/").pop() ?? file.path,
    code: readFileSync(join(root, file.path), "utf8"),
  }))
}

export function generateStaticParams() {
  return items.map((item) => ({ slug: item.slug }))
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const item = items.find((entry) => entry.slug === slug)
  if (!item) notFound()
  const Demo = demos[slug]
  const files = sourceFiles(slug)
  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <nav aria-label="Back" className="mb-8 text-sm">
        <Link href="/" className="underline-offset-4 hover:underline">← All components</Link>
      </nav>
      <header className="mb-10 max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{item.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-[#3d443f]">{item.tagline}</p>
        <p className="mt-4 text-sm text-[#596158]">
          <code className="rounded bg-[#e7ece7] px-1.5 py-0.5">{item.exports}</code>
          {item.runtime && <span className="ml-2">runtime: {item.runtime}</span>}
        </p>
      </header>

      <section aria-label="Demonstration" className="grid gap-10">{Demo && <div className="min-w-0"><Demo /></div>}</section>

      <section aria-label="Source" className="mt-12 flex flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Source</h2>
        <CodePanel files={files} />
      </section>

      <section aria-label="Reference" className="mt-12 flex flex-col gap-8">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Props</h2>
          <div className="mt-4 overflow-x-auto rounded-[24px] border border-[#424c4620] bg-white/75">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#424c4620] text-xs text-[#596158] uppercase">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {item.props.map((prop) => (
                  <tr key={prop.name} className="border-b border-[#424c462015] last:border-0">
                    <td className="px-5 py-3 font-medium whitespace-nowrap"><code>{prop.name}</code></td>
                    <td className="px-5 py-3 text-[#3d443f] whitespace-nowrap">{prop.type}</td>
                    <td className="px-5 py-3 leading-relaxed text-[#3d443f]">{prop.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {item.assets && (
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Assets</h2>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#3d443f]">{item.assets}</p>
          </div>
        )}
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Keyboard &amp; interaction</h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#3d443f]">{item.keyboard}</p>
        </div>
        {item.credits && (
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Credits</h2>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#3d443f]">{item.credits}</p>
          </div>
        )}
      </section>
    </main>
  )
}
