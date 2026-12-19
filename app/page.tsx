import Link from "next/link"
import { items } from "@/lib/items"
import { InstallCommand } from "./components/landing/install-command"
import { LazyMount } from "./components/gallery/lazy-mount"
import { WordmarkFooter } from "./components/landing/wordmark-footer"
import { SocialPreviewDock } from "./components/landing/social-preview-dock"
import { ArtworkDownloadDemo } from "./components/gallery/artwork-download-demo"
import { CornerChipsDemo } from "./components/gallery/corner-chips-demo"
import { CutoutFooterDemo } from "./components/gallery/cutout-footer-demo"
import { RollingCarouselDemo } from "./components/gallery/rolling-carousel-demo"
import { ScrollLaptopDemo } from "./components/gallery/scroll-laptop-demo"
import { ReliefSurfaceDemo } from "./components/gallery/relief-surface-demo"
import { ModelPreviewDemo } from "./components/gallery/model-preview-demo"

const demos: Record<string, () => React.JSX.Element> = {
  "artwork-download": ArtworkDownloadDemo,
  "corner-chips": CornerChipsDemo,
  "cutout-footer": CutoutFooterDemo,
  "rolling-carousel": RollingCarouselDemo,
  "scroll-laptop": ScrollLaptopDemo,
  "relief-surface": ReliefSurfaceDemo,
  "model-preview": ModelPreviewDemo,
}

export default function Landing() {
  return (
    <div className="landing">
      <main>
        <header className="mx-auto max-w-5xl px-5 pt-14 sm:px-8 sm:pt-20">
          <nav className="mb-16 flex items-center justify-between gap-4" aria-label="Site">
            <p className="text-[15px] font-medium tracking-tight">
              freddy <span className="text-[#8a8982]">components</span>
            </p>
            <div className="flex items-center gap-2">
              <a
                className="install-chip !normal-case"
                href="https://github.com/0xfreddy/freddy-components"
              >
                <span className="font-medium">GitHub</span>
              </a>
              <Link className="install-chip" href="#components">
                <span className="font-medium">Browse ↓</span>
              </Link>
            </div>
          </nav>
          <h1 className="max-w-3xl text-[clamp(38px,6vw,66px)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Interactions from the Dayframe homepage, ready to install.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#5c5b55]">
            Try one, change the props right here, copy the JSX, and install just that
            component into your own React project. One command each — you own the files.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <InstallCommand slug="artwork-download" />
            <p className="text-[13px] text-[#8a8982]">React 19 · Tailwind 4 · shadcn registry</p>
          </div>
        </header>

        <section id="components" aria-label="Components" className="mx-auto max-w-5xl px-5 pt-16 sm:px-8">
          {items.map((item, index) => {
            const Demo = demos[item.slug]
            return (
              <article key={item.slug} id={item.slug} className="mb-14 scroll-mt-8 rounded-[20px] border border-[#e5e3dd] bg-[#fdfcfa] p-5 sm:p-8">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <div className="max-w-xl">
                    <p className="text-[12px] font-medium tracking-[0.08em] text-[#8a8982] uppercase">
                      {String(index + 1).padStart(2, "0")} · {item.exports}
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                      <Link href={`/components/${item.slug}`} className="underline-offset-4 hover:underline">
                        {item.title}
                      </Link>
                    </h2>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#5c5b55]">{item.tagline}</p>
                  </div>
                  <div className="grid gap-2 justify-items-start">
                    <InstallCommand slug={item.slug} />
                    <Link href={`/components/${item.slug}`} className="text-[13px] underline underline-offset-4 hover:no-underline">
                      Full playground &amp; docs →
                    </Link>
                  </div>
                </div>
                <LazyMount minHeight={420}>
                  <div className="min-w-0">{Demo ? <Demo /> : null}</div>
                </LazyMount>
              </article>
            )
          })}
        </section>
      </main>
      <footer aria-label="About">
        <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-[#e5e3dd] bg-[#fdfcfa] p-6 sm:p-8">
            <div>
              <p className="text-lg font-semibold tracking-tight">freddy made another one</p>
              <p className="mt-1 max-w-sm text-sm text-[#8a8982]">
                Components extracted from the Dayframe website. Media in the demos is original generated artwork.
              </p>
            </div>
            <SocialPreviewDock
              className="max-w-full"
              profile={{
                username: "0xfreddy",
                xHandle: "freddymakes",
                name: "Freddy",
                avatar: "https://avatars.githubusercontent.com/u/191005285?v=4",
                bio: "freddy made another one",
                links: {
                  github: "https://github.com/0xfreddy",
                  x: "https://x.com/freddymakes",
                  telegram: "https://t.me/testedinprod",
                },
              }}
              bannerColors={{
                linkedin: ["#e0f2fe", "#7dd3fc", "#3b82f6", "#1d4ed8"],
                x: ["#fde68a", "#fbbf24", "#fb923c", "#fb7185"],
              }}
            />
          </div>
        </div>
        <WordmarkFooter brandName="freddy components" />
      </footer>
    </div>
  )
}
