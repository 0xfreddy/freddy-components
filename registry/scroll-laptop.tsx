"use client"

import React, { useEffect, useRef, useState } from "react"
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react"
import {
  desktopDockProgress,
  desktopWindowProgress,
  windowSpacing,
} from "./scroll-laptop-reveal"

// Device styling adapted from Aceternity UI's MacBook Scroll.
// https://ui.aceternity.com/components/macbook-scroll

export type WindowLayer = {
  src: string
  alt: string
  left: number
  top: number
  width: number
  imageWidth: number
  imageHeight: number
}

export type LaptopSlide = {
  id: string
  src: string
  label: string
  dock?: { src: string; width: number }
  windows?: readonly WindowLayer[]
}

export type ScrollLaptopProps = {
  slides: readonly LaptopSlide[]
  heading?: React.ReactNode
  scrollHeightSvh?: number
  startAngle?: number
  /** Force the compact open-desktop presentation instead of the scroll timeline. */
  embedded?: boolean
  compact?: boolean
  compactAngle?: number
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  onProgress?: (progress: number) => void
  className?: string
}

/** Viewport scroller progress measured from the rendered sticky scene. */
function useSceneProgress(ref: React.RefObject<HTMLDivElement | null>) {
  const progress = useMotionValue(0)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => {
      const rect = element.getBoundingClientRect()
      progress.set(Math.max(0, Math.min(1, (0 - rect.top) / Math.max(1, rect.height - window.innerHeight))))
    }
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(update)
    observer.observe(element)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", update)
    update()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", update)
    }
  }, [ref, progress])
  return progress
}

const SCREEN_ASPECT = 833 / 1510

/**
 * A laptop opens as the page scrolls: the lid swings up into a desktop that
 * fills the viewport, the dock rises, and ordered window layers settle in.
 * Fully reversible; per-frame values stay outside React state.
 */
export function ScrollLaptop({
  slides,
  heading,
  scrollHeightSvh = 460,
  startAngle = -28,
  embedded = false,
  compact: compactProp,
  compactAngle = 0,
  value,
  defaultValue,
  onValueChange,
  onProgress,
  className = "",
}: ScrollLaptopProps) {
  const scene = useRef<HTMLDivElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion()
  const [compact, setCompact] = useState(!!compactProp)
  const [slideId, setSlideId] = useState(defaultValue ?? slides[0]?.id)
  const activeId = value ?? slideId
  const index = Math.max(0, slides.findIndex((slide) => slide.id === activeId))
  const active = slides[Math.min(index, slides.length - 1)]

  const changeSlide = (next: number) => {
    const target = slides[(next + slides.length) % slides.length]
    if (!target) return
    setSlideId(target.id)
    onValueChange?.(target.id)
  }

  useEffect(() => {
    const update = () => setCompact(!!compactProp || !!reduced || window.innerWidth < 640)
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [reduced, compactProp])

  const scrollProgress = useSceneProgress(scene)
  useMotionValueEvent(scrollProgress, "change", (latest) => onProgress?.(latest))

  // Fit the screen between the heading and the viewport edges.
  const [screenLayout, setScreenLayout] = useState({ scale: 2.45, y: -200 })
  useEffect(() => {
    const heading = headingRef.current
    const stage = sticky.current
    if (!heading || !stage) return
    const measure = () => {
      const outerScale = stage.getBoundingClientRect().height / stage.offsetHeight
      const scale = Math.min(
        window.innerWidth < 768 ? 1.55 : 2.45,
        (window.innerWidth - 48) / (512 * outerScale),
        (window.innerHeight - 96) / ((512 * SCREEN_ASPECT) * outerScale),
      )
      const lidTop = heading.offsetTop + heading.offsetHeight + parseFloat(getComputedStyle(heading).marginBottom || "0")
      const y = window.innerHeight / (2 * outerScale) - lidTop - (512 * SCREEN_ASPECT) * scale / 2
      setScreenLayout({ scale, y })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    observer.observe(heading)
    measure()
    return () => observer.disconnect()
  }, [compact])

  const screenOpenProgress = 2.7 / 4.6
  const baseOpacity = useTransform(scrollProgress, [0.2, 0.36], [1, 0])
  const scaleX = useTransform(scrollProgress, [0, screenOpenProgress], compact ? [1, screenLayout.scale] : [1.2, screenLayout.scale])
  const scaleY = useTransform(scrollProgress, [0, screenOpenProgress], compact ? [1, screenLayout.scale] : [0.6, screenLayout.scale])
  const translate = useTransform(scrollProgress, [0, screenOpenProgress, 1], compact ? [0, screenLayout.y, screenLayout.y] : [0, screenLayout.y, screenLayout.y])
  const rotate = useTransform(scrollProgress, [0.14, 0.2, screenOpenProgress], [startAngle, startAngle, 0])
  const textTransform = useTransform(scrollProgress, [0, 0.28], [0, 100])
  const textOpacity = useTransform(scrollProgress, [0, 0.2], [1, 0])
  const dockY = useTransform(() => `${(1 - desktopDockProgress(scrollProgress.get(), !!reduced)) * 20}%`)
  const spacing = windowSpacing(active?.windows?.length ?? 0)

  // Contained scenes keep the same reversible dock and window timeline.
  const zoom = useTransform(scrollProgress,[0,.6],[.64,1])
  const offset = useTransform(scrollProgress,[0,.6],["10%","0%"])
  if (embedded && !reduced) {
    const height = "clamp(440px, 68svh, 780px)"
    return <div className={className} aria-label="Scroll to explore desktops" role="region" tabIndex={0}
      style={{height,overflowY:"auto",background:"#090909",color:"white"}}
      onScroll={({currentTarget:el})=>scrollProgress.set(Math.max(0,Math.min(1,el.scrollTop / Math.max(1,el.scrollHeight-el.clientHeight))))}>
      <div style={{height:Math.max(150,scrollHeightSvh)+"%"}}>
        <div className="sticky top-0 flex items-center justify-center overflow-hidden" style={{height}}>
          <motion.div className="absolute inset-x-4 top-[7%] text-center" style={{opacity:textOpacity}}>
            <h2 className="text-3xl font-medium tracking-tight sm:text-5xl">{heading}</h2>
            <p className="mt-2 text-sm text-white/70">Scroll to open ↓</p>
          </motion.div>
          <motion.div style={{width:"min(99%, calc(("+height+" - 88px) * 1.81))",scale:zoom,y:offset}}>
            <Lid fitted slide={active} slides={slides} onSlide={changeSlide} scaleX={1} scaleY={1}
              screenY={0} rotateX={rotate} dockY={dockY} progress={scrollProgress} spacing={spacing}/>
            <motion.div aria-hidden style={{opacity:baseOpacity,width:"116%",marginLeft:"-8%",height:15,background:"linear-gradient(#fff,#9b9ca1 70%,#39393f)",borderRadius:"1px 1px 20px 20px"}}>
              <div style={{margin:"auto",width:"17%",height:6,borderRadius:"0 0 8px 8px",background:"#797a81"}}/>
            </motion.div>
          </motion.div>
          {slides.length>1 && <DesktopPagination activeIndex={index} labels={slides.map(slide=>slide.label)} onIndexChange={changeSlide} className="absolute bottom-3"/>}
        </div>
      </div>
    </div>
  }
  // Compact scenes skip the scroll timeline entirely: an open desktop with
  // ordinary pagination, no multi-screen dead space.
  if (compact) {
    return (
      <section className={className} style={{ backgroundColor: "#000", color: "#fff", padding: "48px 16px 72px" }}>
        {heading && <h2 className="mx-auto mb-10 max-w-3xl text-center text-2xl leading-tight font-semibold sm:text-4xl">{heading}</h2>}
        <div style={{ width:"86%", maxWidth:560, margin:"auto",perspective:900 }}>
          <Lid slide={active} slides={slides} onSlide={changeSlide} scaleX={1} scaleY={1} screenY={0}
            rotateX={compactAngle} dockY="0%" progress={undefined} spacing={spacing} staticReveal />
          <div aria-hidden style={{position:"relative",width:"115%",marginLeft:"-7.5%",height:13,background:"linear-gradient(#fafafa,#8b8c90 72%,#454649)",borderRadius:"2px 2px 18px 18px"}}>
            <div style={{width:"16%",margin:"auto",height:5,background:"#868689",borderRadius:"0 0 8px 8px"}}/>
          </div>
          {slides.length > 1 && <DesktopPagination activeIndex={index} labels={slides.map((slide) => slide.label)} onIndexChange={changeSlide} className="relative z-50 mx-auto mt-4 w-fit" />}
        </div>
      </section>
    )
  }

  return (
    <div ref={scene} className={`relative ${className}`} style={{ minHeight: `${Math.max(1, scrollHeightSvh / 100) * 100}svh` }}>
      <div ref={sticky} className="sticky top-0 flex h-svh origin-top flex-col items-center justify-start pt-10 [perspective:800px] md:pt-16">
        {heading && (
          <motion.h2
            ref={headingRef}
            style={{ translateY: textTransform, opacity: textOpacity }}
            className="mb-20 max-w-4xl text-center text-3xl leading-tight font-semibold text-balance text-white sm:text-5xl"
          >
            {heading}
          </motion.h2>
        )}
        <Lid
          slide={active}
          slides={slides}
          onSlide={changeSlide}
          scaleX={scaleX}
          scaleY={scaleY}
          screenY={translate}
          rotateX={rotate}
          dockY={dockY}
          progress={scrollProgress}
          spacing={spacing}
          hardwareOpacity={baseOpacity}
        />
        {slides.length > 1 && (
          <DesktopPagination
            activeIndex={index}
            labels={slides.map((slide) => slide.label)}
            onIndexChange={changeSlide}
          />
        )}
        <motion.div style={{ opacity: baseOpacity }} className="relative -z-10 h-[22rem] w-[32rem] overflow-hidden rounded-2xl bg-gray-200">
          <div className="relative h-10 w-full"><div className="absolute inset-x-0 mx-auto h-4 w-[80%] bg-[#050505]" /></div>
          <div className="relative flex">
            <div className="mx-auto h-full w-[10%] overflow-hidden"><SpeakerGrid /></div>
            <div className="mx-auto h-full w-[80%]"><Keypad /></div>
            <div className="mx-auto h-full w-[10%] overflow-hidden"><SpeakerGrid /></div>
          </div>
          <Trackpad />
          <div className="absolute inset-x-0 bottom-0 mx-auto h-2 w-20 rounded-tl-3xl rounded-tr-3xl bg-gradient-to-t from-[#272729] to-[#050505]" />
        </motion.div>
      </div>
    </div>
  )
}

function Lid({
  slide,
  slides,
  onSlide,
  scaleX,
  scaleY,
  screenY,
  rotateX,
  dockY,
  progress,
  spacing,
  hardwareOpacity,
  fitted,
  staticReveal,
}: {
  slide?: LaptopSlide
  slides: readonly LaptopSlide[]
  onSlide: (next: number) => void
  scaleX: MotionValue<number> | number
  scaleY: MotionValue<number> | number
  screenY: MotionValue<number> | number
  rotateX: MotionValue<number> | number
  dockY: MotionValue<string> | string
  progress?: MotionValue<number>
  spacing: number
  hardwareOpacity?: MotionValue<number>
  fitted?: boolean
  staticReveal?: boolean
}) {
  const framed=fitted || staticReveal
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const reduced = useReducedMotion()
  return (
    <div className="pointer-events-none relative [perspective:800px]" style={framed ? { perspective: 2200 } : undefined}>
      {!framed && <motion.div
        style={{
          opacity: hardwareOpacity,
          transform: "perspective(800px) rotateX(-25deg) translateZ(0px)",
          transformOrigin: "bottom",
          transformStyle: "preserve-3d",
        }}
        className="relative h-[12rem] w-[32rem] rounded-2xl bg-[#010101] p-2"
      >
        <div
          style={{ boxShadow: "0px 2px 0px 2px #171717 inset" }}
          className="absolute inset-0 flex items-center justify-center rounded-lg bg-[#010101]"
        >
          <span className="h-3 w-3 rounded-full border border-white/40" aria-hidden="true" />
        </div>
      </motion.div>}
      <motion.div
        style={{
          ...(framed ? {position:"relative" as const,width:"100%",border:"clamp(5px,1vw,10px) solid #202023",borderBottomWidth:14,boxSizing:"border-box" as const} : {}),
          scaleX,
          scaleY,
          translateY: screenY,
          rotateX,
          transformStyle: "preserve-3d",
          transformOrigin: framed ? "bottom" : "top",
        }}
        onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY } }}
        onTouchEnd={(event) => {
          const start = touchStart.current
          touchStart.current = null
          if (!start) return
          const dx = event.changedTouches[0].clientX - start.x
          const dy = event.changedTouches[0].clientY - start.y
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            const current = slides.findIndex((item) => item.id === slide?.id)
            onSlide(current + (dx < 0 ? 1 : -1))
          }
        }}
        className="pointer-events-auto absolute top-0 left-0 aspect-[1510/833] w-[32rem] touch-pan-y rounded-2xl bg-[#010101]"
      >
        {slide && slides.map((item) => (
          <motion.div
            key={item.id}
            className="absolute inset-0 overflow-hidden rounded-2xl"
            initial={false}
            animate={{ opacity: item.id === slide.id ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.75, ease: "easeInOut" }}
            aria-hidden={item.id !== slide.id || undefined}
          >
            <img
              src={item.src}
              alt={item.id === slide.id ? item.label : ""}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
            {item.windows?.map((layer, order) => (
              <DesktopAppWindow key={layer.src} layer={layer} order={order} progress={progress} spacing={spacing} active={item.id === slide.id} staticReveal={staticReveal} />
            ))}
            {item.dock && (
              <motion.div className="pointer-events-none absolute inset-0" style={{ y: item.id === slide.id ? dockY : "20%" }}>
                <div className="absolute bottom-[1.4%] left-1/2" style={{ width: `${item.dock.width}%`, transform: "translateX(-50%)" }}>
                  <img
                    src={item.dock.src}
                    alt=""
                    width={Math.round(1510 * item.dock.width / 100)}
                    height={74}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full"
                  />
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

function DesktopAppWindow({
  layer,
  order,
  progress,
  spacing,
  active,
  staticReveal,
}: {
  layer: WindowLayer
  order: number
  progress?: MotionValue<number>
  spacing: number
  active: boolean
  staticReveal?: boolean
}) {
  const reduced = useReducedMotion()
  // Inactive desktops reset so revisiting any option replays its window stack.
  const selectionReveal = useMotionValue(active ? 1 : 0)
  useEffect(() => {
    if (!active) {
      selectionReveal.set(0)
      return
    }
    if (staticReveal) {
      selectionReveal.set(1)
      return
    }
    const animation = animate(selectionReveal, 1, {
      duration: reduced ? 0 : 0.45,
      delay: reduced ? 0 : 0.2 + order * 0.18,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => animation.stop()
  }, [active, order, reduced, selectionReveal, staticReveal])
  const reveal = useTransform(() => Math.min(
    staticReveal || !progress ? 1 : desktopWindowProgress(progress.get(), order, !!reduced, spacing),
    reduced ? 1 : selectionReveal.get(),
  ))
  const y = useTransform(reveal, [0, 1], ["16%", "0%"])
  const scale = useTransform(reveal, [0, 1], [0.92, 1])
  return (
    <motion.div
      data-desktop-window={layer.alt}
      className="pointer-events-none absolute origin-bottom"
      style={{ left: `${layer.left}%`, top: `${layer.top}%`, width: `${layer.width}%`, opacity: reveal, y, scale }}
    >
      <img
        src={layer.src}
        alt={layer.alt}
        width={layer.imageWidth}
        height={layer.imageHeight}
        loading="lazy"
        decoding="async"
        className="h-auto w-full"
      />
    </motion.div>
  )
}

const CELL_SIZE = 20

function DesktopPagination({
  activeIndex,
  labels,
  onIndexChange,
  ariaLabel = "Desktop previews",
  className = "absolute bottom-5 md:bottom-7",
}: {
  activeIndex: number
  labels: string[]
  onIndexChange: (index: number) => void
  ariaLabel?: string
  className?: string
}) {
  const index = Math.min(Math.max(activeIndex, 0), Math.max(0, labels.length - 1))
  const row = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ id: number; x: number; dragged: boolean } | null>(null)
  const suppressClick = useRef(false)
  const [dragging, setDragging] = useState(false)
  if (!labels.length) return null
  return (
    <motion.div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={`z-50 touch-none select-none rounded-full border border-white/20 bg-black/60 px-1.5 py-0.5 text-white backdrop-blur-xl ${className}`}
      animate={{ scale: dragging ? 1.2 : 1 }}
      transition={{ duration: 0.15 }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        suppressClick.current = false
        pointer.current = { id: event.pointerId, x: event.clientX, dragged: false }
      }}
      onPointerMove={(event) => {
        const start = pointer.current
        if (!start || start.id !== event.pointerId) return
        if (!start.dragged && Math.abs(event.clientX - start.x) < 3) return
        start.dragged = true
        suppressClick.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        setDragging(true)
        const bounds = row.current?.getBoundingClientRect()
        if (!bounds || !bounds.width) return
        const next = Math.min(labels.length - 1, Math.max(0,
          Math.floor((event.clientX - bounds.left) / (bounds.width / labels.length))))
        if (next !== index) onIndexChange(next)
      }}
      onPointerUp={() => { pointer.current = null; setDragging(false) }}
      onPointerCancel={() => { pointer.current = null; suppressClick.current = false; setDragging(false) }}
      onLostPointerCapture={() => { pointer.current = null; setDragging(false) }}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail !== 0) {
          event.preventDefault()
          event.stopPropagation()
          suppressClick.current = false
        }
      }}
      onKeyDown={(event) => {
        let next: number
        if (event.key === "ArrowLeft") next = (index - 1 + labels.length) % labels.length
        else if (event.key === "ArrowRight") next = (index + 1) % labels.length
        else if (event.key === "Home") next = 0
        else if (event.key === "End") next = labels.length - 1
        else return
        event.preventDefault()
        onIndexChange(next)
        row.current?.querySelectorAll("button")[next]?.focus()
      }}
    >
      <div ref={row} className="relative flex">
        <span aria-hidden="true" className="pointer-events-none absolute top-1 left-0 h-4 rounded-full bg-white/20 transition-all" style={{ width: CELL_SIZE * (1 + index), opacity: index >= 0 ? 1 : 0 }} />
        {labels.map((label, dotIndex) => (
          <button
            key={dotIndex}
            type="button"
            aria-label={`Show ${label}`}
            aria-pressed={index === dotIndex}
            onClick={() => onIndexChange(dotIndex)}
            className="relative flex h-6 w-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full transition-colors ${index === dotIndex ? "bg-white" : "bg-[#5d6268]"}`} />
          </button>
        ))}
      </div>
      <span className="sr-only" aria-live="polite">{labels[index]}, {index + 1} of {labels.length}</span>
    </motion.div>
  )
}

export const Trackpad = () => (
  <div
    className="mx-auto my-1 h-32 w-[40%] rounded-xl"
    style={{ boxShadow: "0px 0px 1px 1px #00000020 inset" }}
  />
)

// A plain-text keyboard keeps the item free of icon-library dependencies;
// swap the labels for icons from your own stack if you prefer.
export const Keypad = () => {
  const row = (keys: string[][]) => (
    <div className="mb-[2px] flex w-full shrink-0 gap-[2px]">
      {keys.map((key, index) => <KBtn key={index} labels={key} />)}
    </div>
  )
  return (
    <div className="mx-1 h-full [transform:translateZ(0)] rounded-md bg-[#050505] p-1 [will-change:transform]">
      {row([["esc"], ["F1"], ["F2"], ["F3"], ["F4"], ["F5"], ["F6"], ["F7"], ["F8"], ["F9"], ["F10"], ["F11"], ["F12"], [""]])}
      {row([["~", "`"], ["!", "1"], ["@", "2"], ["#", "3"], ["$", "4"], ["%", "5"], ["^", "6"], ["&", "7"], ["*", "8"], ["(", "9"], [")", "0"], ["—", "_"], ["+", "="], ["delete"]])}
      {row([["tab"], ["Q"], ["W"], ["E"], ["R"], ["T"], ["Y"], ["U"], ["I"], ["O"], ["P"], ["{", "["], ["}", "]"], ["|", "\\"]])}
      {row([["caps lock"], ["A"], ["S"], ["D"], ["F"], ["G"], ["H"], ["J"], ["K"], ["L"], [":", ";"], ['"', "'"], ["return"]])}
      {row([["shift"], ["Z"], ["X"], ["C"], ["V"], ["B"], ["N"], ["M"], ["<", ","], [">", "."], ["?", "/"], ["shift"]])}
      {row([["fn"], ["control"], ["option"], ["⌘ command"], [""], ["⌘ command"], ["option"]])}
    </div>
  )
}

export const KBtn = ({ labels, className = "" }: { labels: string[]; className?: string }) => (
  <div className={`[transform:translateZ(0)] rounded-[4px] p-[0.5px] [will-change:transform] bg-white/[0.2] shadow-xl shadow-white ${className}`}>
    <div
      className="flex h-6 w-6 items-center justify-center rounded-[3.5px] bg-[#0A090D]"
      style={{ boxShadow: "0px -0.5px 2px 0 #0D0D0F inset, -0.5px 0px 2px 0 #0D0D0F inset" }}
    >
      <div className="flex w-full flex-col items-center justify-center text-[5px] text-white">
        {labels.map((label, index) => <span key={index} className="block">{label}</span>)}
      </div>
    </div>
  </div>
)

export const SpeakerGrid = () => (
  <div
    className="mt-2 flex h-40 gap-[2px] px-[0.5px]"
    style={{
      backgroundImage: "radial-gradient(circle, #08080A 0.5px, transparent 0.5px)",
      backgroundSize: "3px 3px",
    }}
  />
)
