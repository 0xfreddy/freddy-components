"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "motion/react"

export type RollingCarouselProps = {
  children: ReactNode
  label: string
  speed?: number
  gap?: number
  reverse?: boolean
  pauseOnHover?: boolean
  className?: string
}

/** Repeat non-interactive artwork or text. Enter or Space toggles pause. */
export function RollingCarousel({
  children, label, speed = 50, gap = 40, reverse = false, pauseOnHover = true, className = "",
}: RollingCarouselProps) {
  const root = useRef<HTMLButtonElement>(null)
  const item = useRef<HTMLSpanElement>(null)
  const width = useRef(0)
  const x = useMotionValue(0)
  const [copies, setCopies] = useState(2)
  const [paused, setPaused] = useState<boolean | null>(null)
  const [hover, setHover] = useState(false)
  const reduced = useReducedMotion()
  const stopped = paused ?? !!reduced

  useEffect(() => {
    const container = root.current, sample = item.current
    if (!container || !sample) return
    const observer = new ResizeObserver(() => {
      const w = sample.getBoundingClientRect().width
      width.current = w
      if (!w || !sample.firstElementChild?.getBoundingClientRect().width) return
      x.set(x.get() % w)
      setCopies(Math.ceil(container.clientWidth / w) + 1)
    })
    observer.observe(container)
    observer.observe(sample)
    return () => observer.disconnect()
  }, [x])

  useAnimationFrame((_, delta) => {
    const w = width.current
    if (!w || stopped || (hover && pauseOnHover)) return
    const next = x.get() + (reverse ? 1 : -1) * speed * delta / 1000
    x.set(((next % w) - w) % w)
  })

  return (
    <button type="button" ref={root} aria-label={label} aria-pressed={stopped}
      className={`block w-full min-w-0 cursor-pointer overflow-hidden text-left ${className}`}
      onPointerEnter={e => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      onClick={() => setPaused(!stopped)}>
      <motion.span aria-hidden="true" className="flex w-max" style={{ x }}>
        {Array.from({ length: copies }, (_, i) => (
          <span key={i} ref={i === 0 ? item : undefined} className="flex shrink-0 items-center whitespace-nowrap"
            style={{ paddingRight: Math.max(0, gap) }}><span className="flex items-center">{children}</span></span>
        ))}
      </motion.span>
    </button>
  )
}
