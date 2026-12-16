import Link from "next/link"
import { items } from "@/lib/items"

export default function IndexPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <header className="mb-14 max-w-3xl">
        <p className="mb-3 text-sm font-medium tracking-wide text-[#596158] uppercase">Dayframe · component registry</p>
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
          Interactions from the Dayframe homepage, ready to install.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#3d443f]">
          Try an interaction, change it, copy the resulting JSX and install just that
          component into your own React project. Every install is one command; you own
          the copied files.
        </p>
      </header>
      <section aria-label="Components" className="grid gap-5 sm:grid-cols-2">
        {items.map((item) => (
          <article key={item.slug} className="rounded-[28px] border border-[#424c4620] bg-white/70 p-7 shadow-[0_2px_10px_#2430250d]">
            <h2 className="text-xl font-semibold tracking-tight">
              <Link href={`/components/${item.slug}`} className="underline-offset-4 hover:underline">
                {item.title}
              </Link>
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#3d443f]">{item.tagline}</p>
            <p className="mt-4 text-xs text-[#6b756e]">
              <code className="rounded bg-[#e7ece7] px-1.5 py-0.5">{item.exports}</code>
              {item.runtime ? <span className="ml-2">needs: {item.runtime}</span> : <span className="ml-2">no extra runtime</span>}
            </p>
          </article>
        ))}
      </section>
      <footer className="mt-16 border-t border-[#424c4620] pt-8 text-sm text-[#596158]">
        <p>
          Install any item from a clean project with{" "}
          <code className="rounded bg-[#e7ece7] px-1.5 py-0.5">npx shadcn@4.23.1 add &lt;registry-url&gt;</code>. Each
          component page shows its exact command.
        </p>
        <p className="mt-3">
          Demo media is also a single download:{" "}
          <a className="underline underline-offset-4" href="/packs/dayframe-demo-media-1.0.0.zip">
            dayframe-demo-media-1.0.0.zip
          </a>{" "}
          — sizes, SHA-256 checksums and credits in the{" "}
          <a className="underline underline-offset-4" href="/packs/manifest.json">manifest</a>. Everything in it is
          original, generated artwork.
        </p>
      </footer>
    </main>
  )
}
