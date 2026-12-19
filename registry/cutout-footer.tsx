"use client"

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react"
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring } from "motion/react"
import s from "./cutout-footer.module.css"

export type CutoutFooterProps = {
  wordmark: string
  images: readonly string[]
  children?: ReactNode
  links?: ReactNode
  marquee?: string
  pull?: boolean
  maxLift?: number
  cooldownMs?: number
  paper?: string
  onImageChange?: (index: number) => void
  className?: string
}

/** The nearest ancestor that actually scrolls, so overscroll checks match reality. */
function nearestScrollable(element: HTMLElement | null): HTMLElement | null {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    const style = getComputedStyle(node)
    if (/(auto|scroll|overlay)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) return node
  }
  return null
}

function atBottom(element: HTMLElement | null): boolean {
  const scroller = nearestScrollable(element) ?? document.scrollingElement
  if (!scroller) return false
  return scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
}

/**
 * A footer that lifts like a sheet of paper. The wordmark carries real
 * letter-shaped holes; the supplied images live beneath the entire footer so
 * the holes always reveal the same artwork that sits behind the raised sheet.
 */
export function CutoutFooter({
  wordmark,
  images,
  children,
  links,
  marquee,
  pull = true,
  maxLift = 280,
  cooldownMs = 1400,
  paper = "#eef1ed",
  onImageChange,
  className = "",
}: CutoutFooterProps) {
  const [imageIndex, setImageIndex] = useState(0)
  const [pulling, setPulling] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const lift = useSpring(0, { stiffness: 115, damping: 24 })
  const interacting = useRef(false)
  const lastHover = useRef(0)
  const count = Math.max(1, images.length)

  const advance = useCallback(() => {
    setImageIndex((index) => {
      const next = (index + 1) % count
      onImageChange?.(next)
      return next
    })
  }, [count, onImageChange])

  const advanceOnHover = useCallback(() => {
    if (interacting.current || performance.now() - lastHover.current < cooldownMs) return
    lastHover.current = performance.now()
    advance()
  }, [advance, cooldownMs])

  useEffect(() => {
    const element = root.current
    const stageElement = stage.current
    if (!element || !stageElement) return
    const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)")
    const mobile = matchMedia("(max-width: 760px), (pointer: coarse)")
    const blocked = () =>
      reducedQuery.matches || !!document.querySelector('dialog[open], [role="dialog"][data-state="open"]')
    let touchY = 0
    let target = 0
    let reset: ReturnType<typeof setTimeout> | undefined
    const limit = () =>
      Math.min(window.innerHeight * 0.4, stageElement.offsetHeight * 0.55, maxLift)
    const release = () => { target = 0; lift.set(0) }
    const unsubscribe = lift.on("change", (y) => {
      // Keep the same artwork throughout the entire spring return.
      if (target === 0 && Math.abs(y) < 0.1 && interacting.current) {
        interacting.current = false
        setPulling(false)
      }
    })
    const pullGesture = (delta: number) => {
      if (!pull || blocked() || !atBottom(element)) return
      if (delta <= 0) { release(); return }
      if (!interacting.current) {
        interacting.current = true
        setPulling(true)
        advance()
      }
      target = Math.max(-limit(), target - delta * (mobile.matches ? 1.25 : 0.45))
      if (reducedQuery.matches) lift.jump(target)
      else lift.set(target)
      clearTimeout(reset)
      reset = setTimeout(release, 1800)
    }
    // True when some scrollable element between the event target and the footer
    // itself can still consume vertical scroll (an inner list, a dialog body…).
    const innerScrollBlocked = (target: Element) => {
      let node: Element | null = target
      while (node && node !== element) {
        if (node instanceof HTMLElement) {
          const style = getComputedStyle(node)
          if (/(auto|scroll|overlay)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) return true
          if (node.closest('dialog, [role="dialog"][data-state="open"]')) return true
        }
        node = node.parentElement
      }
      return false
    }
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const target = event.target as Element
      if (target.closest('dialog, [role="dialog"][data-state="open"]')) return
      if (innerScrollBlocked(target)) return
      if (atBottom(element) && event.deltaY > 0 && !blocked()) {
        event.preventDefault()
        pullGesture(event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1))
      } else if (event.deltaY < 0) release()
    }
    const start = (event: TouchEvent) => { if (event.touches.length === 1) touchY = event.touches[0].clientY }
    const move = (event: TouchEvent) => {
      if (event.touches.length !== 1 || blocked()) return
      const y = event.touches[0].clientY
      // Let touch users scroll normally; only the overscroll past the bottom
      // of the page becomes a pull.
      if (atBottom(element) && touchY > y && event.cancelable) event.preventDefault()
      pullGesture(touchY - y)
      touchY = y
    }
    if (pull) {
      element.addEventListener("wheel", wheel, { passive: false })
      element.addEventListener("touchstart", start, { passive: true })
      element.addEventListener("touchmove", move, { passive: false })
    }
    return () => {
      unsubscribe()
      clearTimeout(reset)
      if (pull) {
        element.removeEventListener("wheel", wheel)
        element.removeEventListener("touchstart", start)
        element.removeEventListener("touchmove", move)
      }
    }
  }, [lift, pull, maxLift, advance, reduced])

  // The explicit reveal control keeps the sheet usable under reduced motion,
  // on touch, and for keyboard users.
  const toggleExpanded = () => {
    setExpanded((open) => {
      const next = !open
      if (next) {
        interacting.current = true
        setPulling(true)
        advance()
        const limit = Math.min(window.innerHeight * 0.4, stage.current?.offsetHeight ? stage.current.offsetHeight * 0.55 : maxLift, maxLift)
        if (reduced) lift.jump(-limit)
        else lift.set(-limit)
      } else {
        interacting.current = false
        setPulling(false)
        if (reduced) lift.jump(0)
        else lift.set(0)
      }
      return next
    })
  }

  const hasImages = images.length > 0
  const artwork = hasImages ? images[imageIndex % images.length] : undefined

  const sheet = (
    <div className={s.sheet}>
      <div className={s.paperTop} style={{ background: paper }}>
        <div className={s.paperContent}>{children}</div>
      </div>
      <CutoutWordmark
        wordmark={wordmark}
        artwork={artwork}
        paper={paper}
        solid={!hasImages}
        onAdvance={advanceOnHover}
        onActivate={advance}
      />
      <div className={s.paperTail} style={{ background: paper }} />
    </div>
  )

  return (
    <footer ref={root} className={`${s.footer} ${pulling ? s.isPulling : ""} ${className}`} style={{ background: paper }}>
      <div ref={stage} className={s.maskStage}>
        <div className={s.artwork} aria-hidden="true">
          {hasImages
            ? images.map((src, index) => (
                <div
                  key={src}
                  className={s.artImage}
                  style={{
                    backgroundImage: index === imageIndex % images.length ? `url(${src})` : undefined,
                    opacity: index === imageIndex % images.length ? 1 : 0,
                  }}
                />
              ))
            : <div className={s.artImage} style={{ background: paper }} />}
        </div>
        <motion.div className={s.maskSheet} style={{ y: lift }}>{sheet}</motion.div>
      </div>
      <div className={s.reveal}>
        <div className={s.revealControls}>
          <button type="button" className={s.revealButton} aria-expanded={expanded} onClick={toggleExpanded}>
            {expanded ? "Settle the sheet back down" : "Lift the sheet to see behind it"}
          </button>
        </div>
        {links && <nav className={s.links} aria-label="Footer links">{links}</nav>}
        {marquee && <FooterMarquee text={marquee} visible={pulling} />}
      </div>
    </footer>
  )
}

function CutoutWordmark({
  wordmark,
  artwork,
  paper,
  solid,
  onAdvance,
  onActivate,
}: {
  wordmark: string
  artwork?: string
  paper: string
  solid?: boolean
  onAdvance: () => void
  onActivate: () => void
}) {
  const maskId = `cutout-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  // Letter fitting: keep natural glyph proportions, compress at most modestly,
  // and shrink the type instead of crushing it for long names.
  const chars = Math.max(1, wordmark.length)
  const natural = chars * 165
  const fontSize = natural > 1320 ? 300 * Math.max(0.6, Math.sqrt(1320 / natural)) : 300
  const lettering = {
    fontWeight: 600,
    x: 700,
    y: 258,
    textAnchor: "middle" as const,
    textLength: Math.min(1320, natural * (fontSize / 300)),
    lengthAdjust: "spacingAndGlyphs" as const,
    fontSize,
  }
  return (
    <svg
      className={s.cutout}
      viewBox="0 0 1400 337"
      role="button"
      tabIndex={0}
      aria-label={`${wordmark} — show next image`}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") onAdvance() }}
      onClick={onActivate}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onActivate()
        }
      }}
    >
      <defs>
        <clipPath id={`${maskId}-art`}><text {...lettering}>{wordmark}</text></clipPath>
        <filter id={`${maskId}-depth`} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="3" stdDeviation="1.5" floodColor="#213b2d" floodOpacity=".38" />
        </filter>
        {!solid && (
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="337" maskContentUnits="userSpaceOnUse" style={{ maskType: "luminance" }}>
            <rect width="1400" height="337" fill="white" />
            <text {...lettering} fill="black">{wordmark}</text>
          </mask>
        )}
      </defs>
      <rect width="1400" height="337" fill={paper} mask={solid ? undefined : `url(#${maskId})`} />
      {artwork && (
        <image className={s.mobileArt} href={artwork} width="1400" height="337" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${maskId}-art)`} aria-hidden="true" />
      )}
      <text {...lettering} fill="none" stroke="#ffffffdc" strokeWidth="2.2" transform="translate(0 2)" aria-hidden="true">{wordmark}</text>
      <text {...lettering} fill="none" stroke="#33493e80" strokeWidth="1.6" transform="translate(0 -1)" filter={`url(#${maskId}-depth)`} aria-hidden="true">{wordmark}</text>
    </svg>
  )
}

// Elapsed-time marquee: measured repeated content and a seamless wrap,
// pausable, and silent when the sheet is settled or hidden.
function FooterMarquee({ text, visible }: { text: string; visible: boolean }) {
  const x = useMotionValue(0)
  const item = useRef<HTMLSpanElement>(null)
  const width = useRef(0)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!item.current) return
    const ro = new ResizeObserver(([entry]) => { width.current = entry.contentRect.width + 40 })
    ro.observe(item.current)
    return () => ro.disconnect()
  }, [])
  useAnimationFrame((_, delta) => {
    if (visible && !paused && !reduced && width.current) x.set((x.get() - 50 * delta / 1000) % width.current)
  })
  return (
    <motion.div className={s.marquee} style={{ visibility: visible ? "visible" : "hidden", pointerEvents: visible ? "auto" : "none" }} aria-hidden={!visible}>
      <button tabIndex={visible ? 0 : -1} aria-label="Pause or resume footer marquee" onClick={() => setPaused(!paused)} className={s.marqueeButton}>
        <motion.div className={s.marqueeTrack} style={{ x }}>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} ref={i === 0 ? item : undefined} aria-hidden={i > 0 || undefined}>{text}</span>
          ))}
        </motion.div>
      </button>
    </motion.div>
  )
}
