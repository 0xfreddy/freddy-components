"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

export type SixLevels = readonly [string, string, string, string, string, string]

export type ReliefSurfaceProps = {
  desktop: SixLevels
  mobile?: SixLevels
  poster?: string
  mobilePoster?: string
  brushFraction?: number
  restingDepth?: number
  decay?: number
  readingLine?: number
  breakpoint?: number
  children: ReactNode
  onError?: (error: Error) => void
  className?: string
}

/**
 * A decorative plaster-relief background behind arbitrary children. Pointer
 * movement (or, on small screens, a sweep along the reading line) blends six
 * aligned renders from nearly flush to full relief. Never blocks scrolling:
 * the canvas is pointer-transparent and the poster stays until every texture
 * is ready, so WebGL-loss, timeouts and reduced motion all fail to the poster.
 */
export function ReliefSurface({
  desktop,
  mobile,
  poster,
  mobilePoster,
  brushFraction = 0.08,
  restingDepth = 0,
  decay = 0.97,
  readingLine = 0.55,
  breakpoint = 760,
  children,
  onError,
  className = "",
}: ReliefSurfaceProps) {
  const root = useRef<HTMLDivElement>(null)
  const settings=useRef({brushFraction,decay,readingLine,restingDepth})
  settings.current={brushFraction,decay,readingLine,restingDepth}
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const mobileQuery = matchMedia(`(max-width: ${breakpoint}px)`)
    let dispose: (() => void) | undefined
    let generation = 0
    const setup = () => {
      const current = ++generation
      dispose?.()
      dispose = undefined
      if (reduced.matches) return
      // Literal relative import: the renderer is a sibling of the installed file.
      void import("./relief-renderer").then(({ createReliefRenderer }) => {
        if (current !== generation) return
        try {
          dispose = createReliefRenderer(element, {
            desktop, mobile,
            get brushFraction(){return settings.current.brushFraction},
            get restingDepth(){return settings.current.restingDepth},
            get decay(){return settings.current.decay},
            get readingLine(){return settings.current.readingLine},
            useMobile: mobileQuery.matches,
            onReady: () => setFailed(false),
            onError: (error) => {
              if (current !== generation) return
              setFailed(true)
              onError?.(error)
            },
          })
        } catch (error) {
          if (current === generation) {
            setFailed(true)
            onError?.(error instanceof Error ? error : new Error(String(error)))
          }
        }
      }).catch((error) => {
        if (current === generation) {
          setFailed(true)
          onError?.(error instanceof Error ? error : new Error(String(error)))
        }
      })
    }
    reduced.addEventListener("change", setup)
    mobileQuery.addEventListener("change", setup)
    // Lazy: no three.js code or textures until the section approaches the viewport.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setup()
        observer.disconnect()
      }
    }, { rootMargin: "200px" })
    observer.observe(element)
    return () => {
      generation++
      observer.disconnect()
      dispose?.()
      reduced.removeEventListener("change", setup)
      mobileQuery.removeEventListener("change", setup)
    }
  }, [desktop, mobile, breakpoint, onError])

  const activePoster = (typeof window !== "undefined" && window.matchMedia(`(max-width: ${breakpoint}px)`).matches && (mobilePoster ?? mobile?.[0])) || poster || desktop[0]
  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <div
        aria-hidden="true"
        ref={root}
        data-relief-stage
        data-failed={failed || undefined}
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: "#fdfcf9",
          backgroundImage: activePoster ? `url("${activePoster}")` : undefined,
          backgroundRepeat: "repeat-y",
          backgroundSize: "100% auto",
          backgroundPosition: "top",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}

export type ImageWordProps = {
  word: string
  images: readonly string[]
  onImageChange?: (index: number) => void
  className?: string
}

/**
 * A word in a headline whose letters hold clipped artwork. Hovering with a
 * mouse, activating, or pressing Enter or Space advances to the next image.
 * A solid base layer keeps the word readable when images fail or are absent.
 */
export function ImageWord({ word, images, onImageChange, className = "" }: ImageWordProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [near, setNear] = useState(false)
  const [failed, setFailed] = useState<readonly string[]>([])
  const [index, setIndex] = useState(0)
  const count = images.length

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true)
        observer.disconnect()
      }
    }, { rootMargin: "300px" })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!near) return
    setFailed([])
    images.forEach((src) => {
      const probe = new Image()
      probe.onerror = () => setFailed((current) => [...current, src])
      probe.src = src
    })
  }, [near, images])

  if (!word) return null
  const advance = () => {
    if (count < 2) return
    setIndex((current) => {
      const next = (current + 1) % count
      onImageChange?.(next)
      return next
    })
  }
  const live = images.filter((src) => !failed.includes(src))
  const baseSolid = live.length === 0
  return (
    <button
      ref={ref}
      type="button"
      className={`relative inline-block cursor-pointer align-baseline border-0 bg-none p-0 font-bold leading-[1.05] tracking-[-.04em] text-[1.4em] text-inherit ${className}`}
      aria-label={`${word} — show next image`}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") advance() }}
      onClick={advance}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          advance()
        }
      }}
    >
      <span aria-hidden="true" className={baseSolid ? undefined : "invisible"}>{word}</span>
      {near && live.map((src, i) => (
        <span
          key={src}
          aria-hidden="true"
          className="absolute inset-0 block bg-cover bg-[50%_55%] [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [background-clip:text] transition-opacity duration-700 motion-reduce:transition-none"
          style={{ backgroundImage: `url("${src}")`, opacity: live[i] === live[index % live.length] ? 1 : 0 }}
        >
          {word}
        </span>
      ))}
    </button>
  )
}
