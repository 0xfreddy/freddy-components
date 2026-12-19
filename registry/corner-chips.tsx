"use client"
import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import s from "./corner-chips.module.css"

export type ChipItem = {
  id: string
  label: string
  iconSrc?: string
  panel: ReactNode
  picker?: ReactNode
}

export type CornerChipsProps = {
  items: readonly ChipItem[]
  ariaLabel: string
  side?: "left" | "right"
  radius?: number
  spacing?: number
  durationMs?: number
  wheel?: boolean
  accent?: string
  emboss?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  className?: string
}

type Size = { width: number; height: number }

const START = 24 // Distance from the card edge to the chip centre.
const END_PAD = 22 // Chip end clearance at the card bottom.

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * Labels travel up one vertical edge of a card, bend around the corner as text
 * paths, and settle on the top edge. The selected chip carries an optional
 * inline picker; every item owns its own panel.
 */
export function CornerChips({
  items,
  ariaLabel,
  side = "left",
  radius: radiusProp = 70,
  spacing: spacingProp = 224,
  durationMs = 650,
  wheel = false,
  accent = "#d8e4e0",
  emboss = true,
  value,
  defaultValue,
  onValueChange,
  className = "",
}: CornerChipsProps) {
  const mirror = side === "right"
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.id)
  const selectedId = value ?? internal
  const selectedIndex = Math.max(0, items.findIndex((item) => item.id === selectedId))
  const selected = items[selectedIndex]

  const rail = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState<Size>({ width: 680, height: 580 })
  useEffect(() => {
    const element = rail.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const id = useId()
  const svgId = id.replace(/[^a-zA-Z0-9_-]/g, "")

  // Geometry: the corner circle centre sits at (24+radius, 24+radius); the
  // straight runs are clipped by the chip-end clearance on both axes.
  const radius = radiusProp
  const arc = (Math.PI * radius) / 2
  const inset = START + radius + END_PAD
  const vertical = Math.max(0, size.height - inset)
  const visibleLength = vertical + arc + Math.max(0, size.width - inset)
  const length = items.length * spacingProp
  const corner = vertical + arc / 2
  const anchor = corner + (size.width >= 620 ? 2 : 1) * spacingProp
  const mobile = size.width < 600

  function point(distance: number): [number, number] {
    if (distance <= vertical) return [START, size.height - END_PAD - distance]
    if (distance <= vertical + arc) {
      const a = (distance - vertical) / radius
      return [START + radius - radius * Math.cos(a), START + radius - radius * Math.sin(a)]
    }
    return [START + radius + distance - vertical - arc, START]
  }

  // Animation always runs forward modulo the count and resumes from the live
  // fractional phase when interrupted mid-flight.
  const position = useRef(0)
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (!items.length) return
    const start = position.current
    let delta = selectedIndex - start
    while (delta < 0) delta += items.length
    delta %= items.length
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame = 0
    let begin = 0
    const tick = (time: number) => {
      if (!begin) begin = time
      const t = reduced || durationMs<=0 ? 1 : Math.min(1, (time - begin) / Math.max(0, durationMs))
      const next = start + delta * easeOutCubic(t)
      position.current = next
      setPhase(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [selectedIndex, items.length, durationMs])

  // Optional picker: one chip at a time, pinned inset on small cards.
  const [openId, setOpenId] = useState<string | null>(null)
  const pinned = useRef(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const keepOpen = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
  }
  const closeSoon = () => {
    if (pinned.current) return
    keepOpen()
    closeTimer.current = setTimeout(() => setOpenId(null), 140)
  }
  const show = (item: ChipItem) => {
    if (pinned.current) return
    keepOpen()
    setOpenId(item.picker ? item.id : null)
  }
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current) }, [])

  // Close on outside interaction and return focus to the chip.
  const chipRefs = useRef(new Map<string, SVGGElement | null>())
  useEffect(() => {
    if (!openId) return
    const close = (event: PointerEvent) => {
      const target = event.target as Element | null
      if (!target?.closest(`.${s.picker}`) && !target?.closest(`[data-chip="${openId}"]`)) {
        pinned.current = false
        setOpenId(null)
      }
    }
    document.addEventListener("pointerdown", close, true)
    return () => document.removeEventListener("pointerdown", close, true)
  }, [openId])

  const wheelTime = useRef(0)
  const clickLock = useRef(false)
  const clickUntil = useRef(0)
  const selectChip = (item: ChipItem, timeStamp: number) => {
    keepOpen()
    pinned.current = mobile && !!item.picker
    setOpenId(item.picker ? item.id : null)
    clickLock.current = true
    clickUntil.current = timeStamp + 900
    setInternal(item.id)
    onValueChange?.(item.id)
  }
  useEffect(() => {
    const node = rail.current
    if (!node || !wheel) return
    const handler = (event: WheelEvent) => {
      if (!(event.target as Element).closest('[role="tab"]')) return
      event.preventDefault()
      const now = performance.now()
      if (clickLock.current || now < clickUntil.current || now - wheelTime.current < 700) return
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (Math.abs(delta) < 3) return
      wheelTime.current = now
      setOpenId(null)
      const next = (selectedIndex + (delta > 0 ? 1 : items.length - 1)) % items.length
      setInternal(items[next].id)
      onValueChange?.(items[next].id)
    }
    node.addEventListener("wheel", handler, { passive: false })
    return () => node.removeEventListener("wheel", handler)
  }, [wheel, selectedIndex, items, onValueChange])

  // Arrow key paging on the tablist keeps one tab stop (roving tabindex).
  const onKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as Element
    if (!target.closest('[role="tab"]')) return
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    if (event.key in keys) {
      event.preventDefault()
      const next = (selectedIndex + keys[event.key] + items.length) % items.length
      setInternal(items[next].id)
      onValueChange?.(items[next].id)
      chipRefs.current.get(items[next].id)?.focus()
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault()
      const next = event.key === "Home" ? 0 : items.length - 1
      setInternal(items[next].id)
      onValueChange?.(items[next].id)
      chipRefs.current.get(items[next].id)?.focus()
    }
  }

  // The picker expands along a straight segment over 260 ms.
  const [expansion, setExpansion] = useState(0)
  const expansionRef = useRef(0)
  useEffect(() => {
    let frame = 0
    let start = 0
    const from = expansionRef.current
    const to = openId === null ? 0 : 1
    const tick = (time: number) => {
      if (!start) start = time
      const t = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : Math.min(1, (time - start) / 260)
      const next = from + (to - from) * easeOutCubic(t)
      expansionRef.current = next
      setExpansion(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [openId])

  // Measure the picker control so the panel can expand to fit it.
  const controlNatural = useRef(0)
  const controlBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = controlBox.current
    if (!node || !openId) return
    const observer = new ResizeObserver(([entry]) => { controlNatural.current = entry.contentRect.width })
    observer.observe(node)
    return () => observer.disconnect()
  }, [openId])

  if (!items.length) return null

  // A conventional wrapping tab list takes over when the curve cannot fit.
  const railUsable = size.width >= 240 && size.height >= 240
  if (!railUsable) {
    return (
      <div className={`${s.fallback} ${className}`} role="tablist" aria-label={ariaLabel}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === selectedId}
            tabIndex={item.id === selectedId ? 0 : -1}
            className={emboss ? s.fallbackChip : `${s.fallbackChip} ${s.flatChip}`}
            style={item.id === selectedId ? { background: accent } : undefined}
            onClick={() => { setInternal(item.id); onValueChange?.(item.id) }}
          >
            {item.label}
          </button>
        ))}
        <div role="tabpanel" aria-label={items[selectedIndex]?.label} className={s.fallbackPanel}>
          {selected?.panel}
        </div>
      </div>
    )
  }

  const openItem = openId ? items.find((item) => item.id === openId) : undefined
  const openCenter = openItem
    ? ((anchor - (selectedIndex - phase) * spacingProp) % length + length) % length
    : 0
  const [chipX, chipY] = point(Math.max(0, Math.min(visibleLength, openCenter)))
  const angle = openCenter <= vertical
    ? -90
    : openCenter >= vertical + arc
      ? 0
      : -90 + ((openCenter - vertical) / radius) * 180 / Math.PI
  const radians = (angle * Math.PI) / 180
  const originalPickerLeft = chipX - 98 * Math.cos(radians)
  const originalPickerTop = chipY - 98 * Math.sin(radians)
  // A chip resting on a straight run hosts the picker along its tangent; a chip
  // on the corner arc or a small card gets a pinned inset panel instead.
  const straightChip = openCenter + 98 <= vertical || openCenter - 98 >= vertical + arc
  const insetPanel = mobile || !straightChip
  const pickerWidth = mobile
    ? size.width - 12
    : Math.min(size.width - 12, 196 + Math.max(0, controlNatural.current) * expansion)
  const pickerLeft = insetPanel ? 6 : Math.max(6, Math.min(originalPickerLeft, size.width - pickerWidth - 6))
  const pickerTop = insetPanel ? 5 : Math.min(size.height - 6, Math.max(pickerWidth + 6, originalPickerTop))
  const pickerVisible = !!openItem && openCenter >= 0 && openCenter <= visibleLength

  const panelId = `${svgId}-panel`

  return (
    <div className={`${s.card} ${className}`} onKeyDown={onKeyDown} onPointerLeave={() => { clickLock.current = false }}>
      <svg
        ref={rail}
        className={`${s.rail} ${emboss ? "" : s.flat}`}
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="tablist"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={`${svgId}-surface`} gradientUnits="userSpaceOnUse" x1="0" y1="7" x2="0" y2={size.height}>
            <stop offset="0" stopColor="#f8faf9" />
            <stop offset="1" stopColor="#e5ebea" />
          </linearGradient>
          {emboss && (
            <>
              <filter id={`${svgId}-emboss`} filterUnits="userSpaceOnUse" x={-50} y={-50} width={size.width + 100} height={size.height + 100} colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="blur" />
                <feOffset in="blur" dy="2" result="down" />
                <feComposite in="SourceAlpha" in2="down" operator="out" result="top" />
                <feFlood floodColor="white" floodOpacity=".85" /><feComposite in2="top" operator="in" result="highlight" />
                <feOffset in="blur" dy="-2" result="up" /><feComposite in="SourceAlpha" in2="up" operator="out" result="bottom" />
                <feFlood floodColor="#35405a" floodOpacity=".3" /><feComposite in2="bottom" operator="in" result="shade" />
                <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="highlight" /><feMergeNode in="shade" /></feMerge>
              </filter>
              <filter id={`${svgId}-pressed`} filterUnits="userSpaceOnUse" x={-50} y={-50} width={size.width + 100} height={size.height + 100} colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="blur" />
                <feOffset in="blur" dx="1" dy="2" result="down" /><feComposite in="SourceAlpha" in2="down" operator="out" result="top" />
                <feFlood floodColor="#25392c" floodOpacity=".3" /><feComposite in2="top" operator="in" result="shade" />
                <feOffset in="blur" dx="-1" dy="-1" result="up" /><feComposite in="SourceAlpha" in2="up" operator="out" result="bottom" />
                <feFlood floodColor="white" /><feComposite in2="bottom" operator="in" result="highlight" />
                <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="shade" /><feMergeNode in="highlight" /></feMerge>
              </filter>
            </>
          )}
        </defs>
        {items.map((item, index) => {
          const baseCenter = ((anchor - (index - phase) * spacingProp) % length + length) % length
          const start = Math.max(0, baseCenter - 80)
          const end = Math.min(visibleLength, baseCenter + 80)
          const points = Array.from({ length: 41 }, (_, i) => point(start + (i * (end - start)) / 40))
          const draw = (values: [number, number][]) =>
            values.map((p, i) => `${i ? "L" : "M"} ${(mirror ? size.width - p[0] : p[0]).toFixed(3)} ${p[1].toFixed(3)}`).join(" ")
          const path = end > start ? draw(points) : ""
          const textPath = mirror ? draw([...points].reverse()) : path
          const iconDistance = baseCenter - 66
          const [iconX, iconY] = point(Math.max(0, Math.min(visibleLength, iconDistance)))
          const iconAngle = iconDistance <= vertical
            ? -90
            : iconDistance >= vertical + arc
              ? 0
              : -90 + ((iconDistance - vertical) / radius) * 180 / Math.PI
          const selectedChip = index === selectedIndex
          const pickerOpen = openId === item.id
          return (
            <g
              key={item.id}
              ref={(node) => { chipRefs.current.set(item.id, node) }}
              data-chip={item.id}
              style={{ opacity: pickerVisible && pickerOpen ? 0 : Math.min(1, Math.max(0, (end - start) / 100)) }}
              role="tab"
              aria-selected={selectedChip}
              aria-controls={panelId}
              id={`${svgId}-tab-${index}`}
              tabIndex={selectedChip ? 0 : -1}
              aria-label={item.label}
              aria-expanded={item.picker ? pickerOpen : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onPointerEnter={() => { if (!mobile) show(item) }}
              onPointerLeave={closeSoon}
              onFocus={() => { if (!mobile) show(item) }}
              onBlur={closeSoon}
              onClick={(event) => { show(item); selectChip(item, event.timeStamp) }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  selectChip(item, event.timeStamp)
                }
              }}
            >
              <path d={path} className={s.outline} />
              <path d={path} className={s.innerStroke} />
              <path
                id={`${svgId}-fill-${index}`}
                d={path}
                className={s.fill}
                style={{ filter: emboss ? `url(#${svgId}-${selectedChip ? "pressed" : "emboss"})` : undefined, stroke: selectedChip ? accent : `url(#${svgId}-surface)` }}
              />
              <path id={`${svgId}-text-${index}`} d={textPath} style={{ stroke: "none", pointerEvents: "none" }} />
              {item.iconSrc && end - start >= 150 && (
                <image
                  href={item.iconSrc}
                  x={-10}
                  y={-10}
                  width={20}
                  height={20}
                  transform={`translate(${iconX} ${iconY}) rotate(${iconAngle})`}
                  aria-hidden="true"
                  style={{ pointerEvents: "none" }}
                />
              )}
              <text dy="4" opacity={end - start >= 80 ? 1 : 0}>
                <textPath href={`#${svgId}-text-${index}`} startOffset={item.iconSrc ? "58%" : "50%"} textAnchor="middle">
                  {item.label}
                </textPath>
              </text>
            </g>
          )
        })}
      </svg>
      {pickerVisible && openItem?.picker && (
        <div
          key={openItem.id}
          className={s.picker}
          role="group"
          aria-label={`${openItem.label} controls`}
          data-mobile={mobile}
          style={{ left: pickerLeft, top: pickerTop, width: pickerWidth, transform: mobile ? "none" : `rotate(${straightChip ? angle : 0}deg) translateY(-50%)`, transformOrigin: "0 0" }}
          onPointerEnter={keepOpen}
          onPointerLeave={closeSoon}
          onFocusCapture={keepOpen}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) closeSoon()
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              pinned.current = false
              setOpenId(null)
              keepOpen()
              chipRefs.current.get(openItem.id)?.focus()
            }
          }}
        >
          <button
            type="button"
            onClick={(event) => selectChip(openItem, event.timeStamp)}
            className={s.pickerLabel}
          >
            {openItem.label}
          </button>
          <div ref={controlBox} className={s.pickerControl} style={{ flexBasis: Math.max(0, controlNatural.current) * expansion }}>
            {openItem.picker}
          </div>
        </div>
      )}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={selected ? `${svgId}-tab-${selectedIndex}` : undefined}
        tabIndex={0}
        className={mirror ? `${s.panel} ${s.panelRight}` : s.panel}
      >
        {selected?.panel}
      </div>
    </div>
  )
}
