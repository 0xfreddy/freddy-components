<div align="center">

<a href="https://made-another.one/components"><img src="assets/components.svg" width="96" alt="Freddy Components" /></a>

**built by [0xfreddy](https://x.com/freddy_0x)**

# Freddy Components

**Interactive React components for images, type and motion.**

[![MIT](https://img.shields.io/badge/License-MIT-191819.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-191819.svg)](https://react.dev/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-191819.svg)](https://tailwindcss.com/)
[![shadcn](https://img.shields.io/badge/shadcn-registry-191819.svg)](https://made-another.one/r/registry.json)

[**made-another.one/components**](https://made-another.one/components) · [Browse the gallery](https://made-another.one/components/gallery) · [Installation](https://made-another.one/components/getting-started)

</div>

[![Text Mosaic playground showing a painting appearing in a passage as you scroll](assets/playground.png)](https://made-another.one/components/text-mosaic)

Try [Text Mosaic](https://made-another.one/components/text-mosaic). Scroll through the passage to paint it with *The Starry Night*, then change the artwork or the reveal speed. **Copy TSX** gives you the example with your settings. **Copy install** gives you the command to add the component to your project.

## Get started

In a React 19 project with TypeScript and Tailwind CSS 4, [set up shadcn](https://made-another.one/components/getting-started) once. Then install just the component you want.

```sh
npx shadcn@4.23.1 add https://made-another.one/r/artwork-download.json
```

Put a painting at `public/painting.webp` and use it for the hover effect and the download.

```tsx
import { ArtworkDownload } from "@/components/ui/artwork-download"

export default function Print() {
  return (
    <ArtworkDownload
      label="Download painting"
      hoverLabel="Save image"
      artwork="/painting.webp"
      href="/painting.webp"
      download
    />
  )
}
```

The CLI copies the source and any companion files into your project. Adjust the import if you use a different UI alias. Each demo links to its example assets under **Usage**.

## Components

| Live example | Try it | Source |
| --- | --- | --- |
| [Text Mosaic](https://made-another.one/components/text-mosaic) | Reveal a painting through text as you scroll. | [TSX](registry/text-mosaic.tsx) |
| [Relief Surface](https://made-another.one/components/relief-surface) | Move the pointer to raise flowers from a plaster surface. | [TSX](registry/relief-surface.tsx) |
| [Artwork Download](https://made-another.one/components/artwork-download) | Hover or focus a button to uncover the artwork. | [TSX](registry/artwork-download.tsx) |
| [Corner Chips](https://made-another.one/components/corner-chips) | Select a tab and watch the labels bend around the corner. | [TSX](registry/corner-chips.tsx) |
| [Model Preview](https://made-another.one/components/model-preview) | Rotate a 3D model in a card or inside a sentence. | [TSX](registry/model-preview.tsx) |
| [Scroll Laptop](https://made-another.one/components/scroll-laptop) | Scroll to open a laptop and reveal its desktop. | [TSX](registry/scroll-laptop.tsx) |
| [Cutout Footer](https://made-another.one/components/cutout-footer) | Lift the wordmark to see the painting underneath. | [TSX](registry/cutout-footer.tsx) |

<details>
<summary>All seven install commands</summary>

```sh
npx shadcn@4.23.1 add https://made-another.one/r/text-mosaic.json
npx shadcn@4.23.1 add https://made-another.one/r/relief-surface.json
npx shadcn@4.23.1 add https://made-another.one/r/artwork-download.json
npx shadcn@4.23.1 add https://made-another.one/r/corner-chips.json
npx shadcn@4.23.1 add https://made-another.one/r/model-preview.json
npx shadcn@4.23.1 add https://made-another.one/r/scroll-laptop.json
npx shadcn@4.23.1 add https://made-another.one/r/cutout-footer.json
```

</details>

## Work on the registry

Use Node.js 24 and npm. Edit the [component sources](registry/) and [registry index](registry.json), then rebuild the packages in [public/r](public/r/).

```sh
npm ci
npm run build
npm run lint
npm test
npm run dev
```

The build verifies that each package contains the exact source files declared in the index. The local Next.js gallery uses sample media. The [live playground](https://made-another.one/components) lives in the [portfolio repository](https://github.com/0xfreddy/freddy-made-another-one/tree/main/src/components/dayframe).

## License and credits

Original code is available under the [MIT License](LICENSE). Keep the copyright and permission notice when redistributing it.

Scroll Laptop adapts device styling from [Aceternity UI](https://ui.aceternity.com/components/macbook-scroll). Third-party code and demo media retain their own terms. See the [credits](docs/rights-inventory.md) and [flower render attribution](https://made-another.one/flowers/credits.txt).
