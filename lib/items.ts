import type { ReactNode } from "react"

export type FieldType =
  | "string"
  | "text"
  | "number"
  | "boolean"
  | "select"
  | "image"
  | "imageList"
  | "stringList"

export type Field = {
  name: string
  label: string
  type: FieldType
  default?: string | number | boolean | string[]
  options?: { value: string; label: string }[]
  min?: number
  max?: number
  step?: number
  hint?: string
}

export type ItemDoc = {
  slug: string
  title: string
  tagline: string
  exports: string
  runtime?: string
  files: string[]
  dependencies: string[]
  devDependencies?: string[]
  props: { name: string; type: string; description: string }[]
  assets?: string
  keyboard: string
  credits?: ReactNode
}

export const items: ItemDoc[] = [
  {
    slug: "artwork-download",
    title: "Artwork Download",
    tagline: "A download link or button whose artwork fades in while the two labels slide across the pill.",
    exports: "ArtworkDownload",
    runtime: undefined,
    files: ["components/ui/artwork-download.tsx"],
    dependencies: [],
    props: [
      { name: "label", type: "string", description: "Primary accessible name; stays stable across hover states." },
      { name: "hoverLabel", type: "string", description: "Secondary text that slides in on hover and focus." },
      { name: "artwork", type: "string?", description: "Optional image URL revealed behind the pill." },
      { name: "icon", type: "ReactNode?", description: "Optional icon slot beside the label." },
      { name: "durationMs", type: "number = 500", description: "Slide and fade duration." },
      { name: "href / download / …", type: "anchor or button props", description: "Pass href for a link (add download for real downloads) or omit it for an action button." },
    ],
    assets: "Any image URL you own, or none — the pill works without artwork. Essential details such as file size should also exist outside the hover state.",
    keyboard: "Tab reaches the control; focus plays the same label swap as hover. Enter or Space activates it immediately, with one tap on touch. No nested controls.",
    credits: "Extracted from the Dayframe product navigation; visual identity stays with Dayframe. Use your own artwork and labels in production.",
  },
  {
    slug: "corner-chips",
    title: "Corner Chips",
    tagline: "Labels bend around the card from a vertical edge onto the top, following the curve as text paths.",
    exports: "CornerChips, ChipItem",
    runtime: undefined,
    files: ["components/ui/corner-chips.tsx", "components/ui/corner-chips.module.css"],
    dependencies: [],
    props: [
      { name: "items", type: "ChipItem[]", description: "Stable id, label, optional iconSrc, panel and optional picker per chip." },
      { name: "ariaLabel", type: "string", description: "Accessible name for the tablist." },
      { name: "side", type: '"left" | "right" = "left"', description: "Which edge the rail bends around; the right side mirrors the geometry." },
      { name: "radius", type: "number = 70", description: "Corner bend radius; straight-run insets recompute from it." },
      { name: "spacing", type: "number = 224", description: "Distance between chip anchors along the path." },
      { name: "durationMs", type: "number = 650", description: "Chip travel animation; interrupted motion resumes from the live phase." },
      { name: "wheel", type: "boolean = false", description: "Opt-in wheel cycling over a chip, throttled, never trapping page scroll." },
      { name: "accent", type: 'string = "#d8e4e0"', description: "Fill of the selected chip." },
      { name: "emboss", type: "boolean = true", description: "The raised chip surface: SVG emboss/pressed filters and static shadows. Set false for a flat rail." },
      { name: "value / defaultValue / onValueChange", type: "controlled selection", description: "Selected chip id." },
    ],
    assets: "None required. iconSrc takes a small image URL per chip. Panels are your React nodes.",
    keyboard: "Roving tab focus on the selected chip; arrow keys, Home and End move through the list. Panels are wired as tab/tabpanel pairs. Escape closes an open picker and restores focus. When the curve cannot fit, a conventional wrapping tab list takes over.",
    credits: "Extracted from the Dayframe feature card and art-style card. Geometry and easing preserved; picker content is yours.",
  },
  {
    slug: "cutout-footer",
    title: "Cutout Footer",
    tagline: "Lift a paper sheet with real letter holes over a stationary image at the end of a page.",
    exports: "CutoutFooter",
    runtime: "motion",
    files: ["components/ui/cutout-footer.tsx", "components/ui/cutout-footer.module.css"],
    dependencies: ["motion"],
    props: [
      { name: "wordmark", type: "string", description: "Word cut out of the paper; letter fitting adapts to its length." },
      { name: "images", type: "string[]", description: "Artwork revealed behind the sheet and through the letters." },
      { name: "children", type: "ReactNode?", description: "Call to action shown on the raised paper." },
      { name: "links", type: "ReactNode?", description: "Links below the moving area; reachable at all times, even without JS." },
      { name: "pull", type: "boolean = true", description: "Enable the scroll-past-the-bottom pull gesture." },
      { name: "maxLift", type: "number = 280", description: "Upper bound on travel, also limited by 40% viewport and 55% stage height." },
      { name: "cooldownMs", type: "number = 1400", description: "Cooldown between mouse-entry advances." },
      { name: "paper", type: 'string = "#eef1ed"', description: "Paper colour." },
      { name: "onImageChange", type: "(index) => void?", description: "Fires whenever the revealed image advances." },
    ],
    assets: "Any cover-sized image URLs you own. With no images the footer renders readable solid lettering.",
    keyboard: "The wordmark is a button: Enter or Space advances immediately. An explicit reveal button lifts and settles the sheet, including under reduced motion. Links stay below the moving area and remain usable throughout; unrelated page scroll is never consumed.",
    credits: "Extracted from the Dayframe site footer. Remove site-specific links and dialogs before publishing your own.",
  },
  {
    slug: "rolling-carousel",
    title: "Rolling Carousel",
    tagline: "Loop artwork or text in either direction.",
    exports: "RollingCarousel",
    runtime: "motion",
    files: ["components/ui/rolling-carousel.tsx"],
    dependencies: ["motion"],
    props: [
      { name: "children", type: "ReactNode", description: "Non-interactive content to repeat." },
      { name: "label", type: "string", description: "Accessible pause control label." },
      { name: "speed", type: "number = 50", description: "Pixels per second." },
      { name: "gap", type: "number = 40", description: "Space between copies in pixels." },
      { name: "reverse", type: "boolean = false", description: "Move right." },
      { name: "pauseOnHover", type: "boolean = true", description: "Pause under the pointer." },
    ],
    keyboard: "Enter or Space toggles pause. Reduced motion starts paused.",
  },
  {
    slug: "scroll-laptop",
    title: "Scroll Laptop",
    tagline: "A laptop opens as you scroll into a desktop with a dock and layered windows — and closes again in reverse.",
    exports: "ScrollLaptop, LaptopSlide, WindowLayer",
    runtime: "motion",
    files: ["components/ui/scroll-laptop.tsx", "components/ui/scroll-laptop-reveal.ts"],
    dependencies: ["motion"],
    props: [
      { name: "slides", type: "LaptopSlide[]", description: "First slide is the initial desktop. Each has id, src, label, optional dock and ordered windows." },
      { name: "heading", type: "ReactNode?", description: "Heading above the device; fades out by 20% progress." },
      { name: "scrollHeightSvh", type: "number = 460", description: "Sticky scene height." },
      { name: "startAngle", type: "number = -28", description: "Closed lid angle, held until 20% progress." },
      { name: "compact", type: "boolean?", description: "Force the compact open-desktop presentation instead of the scroll timeline." },
      { name: "value / defaultValue / onValueChange", type: "controlled selection", description: "Selected slide id." },
      { name: "onProgress", type: "(progress) => void?", description: "Clamped 0–1 scene progress." },
    ],
    assets: "Desktop wallpaper, an optional transparent dock PNG sized to the screen width, and transparent window screenshots with explicit intrinsic dimensions (left/top/width in percent of the screen). No third-party app logos are built in.",
    keyboard: "The desktop pagination is a labelled carousel: buttons select a desktop, arrows, Home and End page, and a live region announces the selection. The timeline itself is scroll-driven and reverses without timers. Under reduced motion, or where the base cannot fit, an open desktop with ordinary pagination is shown instead.",
    credits: "Device and keyboard styling trace to Aceternity UI's MacBook scroll component, adapted for Dayframe; preserve their notice when you redistribute. The reveal timing is original. Monitor preset layouts live in the gallery only, outside the installed item.",
  },
  {
    slug: "relief-surface",
    title: "Relief Surface",
    tagline: "Plaster flowers rise out of the page as the pointer — or your reading line on touch — moves across them.",
    exports: "ReliefSurface, ImageWord, SixLevels",
    runtime: "three (lazy) + @types/three for TypeScript",
    files: ["components/ui/relief-surface.tsx", "components/ui/relief-renderer.ts"],
    dependencies: ["three"],
    devDependencies: ["@types/three"],
    props: [
      { name: "desktop", type: "SixLevels", description: "Exactly six aligned image URLs, flush → full relief, landscape layout." },
      { name: "mobile", type: "SixLevels?", description: "Portrait layout; falls back to the desktop set and its aspect ratio." },
      { name: "poster / mobilePoster", type: "string?", description: "Static stand-in; frame 0 doubles as one unless overridden. Kept until every texture succeeds." },
      { name: "brushFraction", type: "number = 0.08", description: "Brush radius as a fraction of width." },
      { name: "decay", type: "number = 0.97", description: "Frame-independent trail decay." },
      { name: "readingLine", type: "number = 0.55", description: "Mobile reveal line, as a fraction of the viewport height." },
      { name: "breakpoint", type: "number = 760", description: "Width below which the mobile set is used." },
      { name: "children", type: "ReactNode", description: "Any content; the canvas is decorative and pointer-transparent." },
      { name: "onError", type: "(error) => void?", description: "Load, WebGL and timeout failures; the poster always stays." },
    ],
    assets: "Six aligned renders per layout, baked from your own models — see the baking workflow on this page. The gallery example ships with an original, neutral bake; do not reuse Dayframe's flower renders. Never fetch the source GLBs at runtime.",
    keyboard: "ImageWord is a real button with an accessible name: Enter or Space advance the image; the word stays readable with images disabled, on failure, and under forced colours. The relief background never blocks links, selection or scrolling.",
    credits: "Renderer and interaction extracted from the Dayframe artist roster. The gallery bake is generated from the included CC BY flower models by Laser Design and contributors — see the credit sidecar on this page — and is itself an original arrangement.",
  },
  {
    slug: "model-preview",
    title: "Model Preview",
    tagline: "An inline or card-sized rotating GLB sequence that opens on hover, focus or tap.",
    exports: "ModelPreview, PreviewModel",
    runtime: "@google/model-viewer (lazy, client-only)",
    files: ["components/ui/model-preview.tsx"],
    dependencies: ["@google/model-viewer"],
    props: [
      { name: "models", type: "{ id, src, label }[]", description: "Ordered GLBs with stable ids and labels." },
      { name: "poster", type: "string", description: "Shown at rest and whenever no model is ready." },
      { name: "mode", type: '"inline" | "showcase" = "inline"', description: "Inline opens a popover on hover/focus/tap; showcase holds the poster at rest inside a card." },
      { name: "intervalMs", type: "number = 2200", description: "Auto-cycle interval; cycles only to ready models." },
      { name: "degreesPerSecond", type: "number = 60", description: "Rotation speed while active." },
      { name: "orbit", type: 'string = "-15deg 75deg auto"', description: "model-viewer camera orbit." },
      { name: "value / defaultValue / onValueChange", type: "controlled selection", description: "Selected model id." },
    ],
    assets: "Your own GLB files with CORS and correct content type, plus a poster image. The gallery ships original neutral models. Manual previous/next and pause controls are built in; auto-cycling never runs under reduced motion.",
    keyboard: "Focus or tap opens an inline preview; Escape closes it. The controls are real buttons. Timers stop on blur, exit, offscreen, document hide and unmount.",
    credits: "Lifecycle extracted from the Dayframe Mac hover preview; the vendor script is replaced by a single guarded dynamic import of @google/model-viewer.",
  },
]
