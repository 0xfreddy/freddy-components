"use client"

import { useEffect, useRef, useState } from "react"

export type PreviewModel = {
  id: string
  src: string
  orientation?: string
  label: string
}

export type ModelPreviewProps = {
  models: readonly PreviewModel[]
  poster: string
  mode?: "inline" | "showcase"
  intervalMs?: number
  degreesPerSecond?: number
  orbit?: string
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  className?: string
}

let loadAttempt: Promise<void> | undefined

// One client-only import of the viewer package; the custom element registration
// is guarded so several previews share a single load. One retry, then the poster.
function loadViewer(): Promise<void> {
  if (typeof customElements !== "undefined" && customElements.get("model-viewer")) return Promise.resolve()
  return (loadAttempt ??= import("@google/model-viewer")
    .then(() => customElements.whenDefined("model-viewer"))
    .catch((error) => {
      loadAttempt = undefined
      throw error
    }).then(() => undefined))
}

/**
 * Inline or card-sized rotating GLB previews. Keeps the last successful frame
 * until the next model is ready, bounds the active viewer pool to two, and
 * stops every timer on blur, exit, offscreen, document hide and unmount.
 * Auto-rotation and auto-cycling never run under reduced motion.
 */
export function ModelPreview({
  models,
  poster,
  mode = "inline",
  intervalMs = 2200,
  degreesPerSecond = 60,
  orbit = "-15deg 75deg auto",
  value,
  defaultValue,
  onValueChange,
  className = "",
}: ModelPreviewProps) {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(true)
  const [viewerReady, setViewerReady] = useState(false)
  const [frameReady, setFrameReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [paused, setPaused] = useState(false)
  const [internal, setInternal] = useState(defaultValue ?? models[0]?.id)
  const selectedId = value ?? internal
  const selectedIndex = Math.max(0, models.findIndex((model) => model.id === selectedId))
  const host = useRef<HTMLSpanElement>(null)
  const root = useRef<HTMLSpanElement>(null)
  const reduced = useRef(false)
  const showcase = mode === "showcase"
  const active = (open || showcase) && visible && !failed
  // "Engaged" = hovered/focused. A showcase still preloads at rest, but only
  // rotates and cycles while engaged.
  const engaged = showcase ? open && visible : active
  const activeRef = useRef(active)
  const engagedRef = useRef(engaged)
  activeRef.current = active
  engagedRef.current = engaged

  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])

  useEffect(() => {
    const node = root.current
    if (!node) return
    let intersecting = false
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      setVisible(intersecting && !document.hidden)
    })
    observer.observe(node)
    const onVisibility = () => setVisible(intersecting && !document.hidden)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  // Load the viewer package once the preview becomes active.
  useEffect(() => {
    if (!active) return
    let cancelled = false
    setFailed(false)
    loadViewer().then(() => {
      if (!cancelled) setViewerReady(true)
    }).catch(() => {
      if (!cancelled) setFailed(true)
    })
    return () => { cancelled = true }
  }, [active])

  // Viewer pool: the selected model plus at most one preloaded neighbour.
  useEffect(() => {
    const node = host.current
    if (!node || !active || !viewerReady) return
    let cancelled = false
    const syncFrames = () => {
      if (cancelled) return
      const viewers = Array.from(node.querySelectorAll("model-viewer"))
      const selected = node.querySelector(`model-viewer[data-model-id="${models[selectedIndex]?.id}"]`)
      viewers.forEach((viewer) => {
        const ready = (viewer as HTMLElement).dataset.ready === "true"
        viewer.style.opacity = viewer === selected && ready ? "1" : "0"
        viewer.style.pointerEvents = viewer === selected && ready && showcase ? "auto" : "none"
        viewer.setAttribute("aria-hidden",String(viewer!==selected))
        viewer.toggleAttribute("inert",viewer!==selected)
      })
      const selectedReady = !!selected && (selected as HTMLElement).dataset.ready === "true"
      node.dataset.ready = selectedReady ? "true" : "false"
      setFrameReady(selectedReady)
    }
    const wanted = new Set<string>()
    if (models[selectedIndex]) wanted.add(models[selectedIndex].id)
    if (models.length > 1) {
      const nextIndex = (selectedIndex + 1) % models.length
      if (models[nextIndex]) wanted.add(models[nextIndex].id)
    }
    node.querySelectorAll("model-viewer").forEach((viewer) => {
      const id = viewer.getAttribute("data-model-id")
      if (id && !wanted.has(id)) viewer.remove()
    })
    wanted.forEach((id) => {
      if (!node.querySelector(`model-viewer[data-model-id="${id}"]`) && !cancelled) {
        const model = models.find((item) => item.id === id)
        if (!model) return
        const viewer = document.createElement("model-viewer")
        viewer.setAttribute("data-model-id", model.id)
        if(model.orientation) viewer.setAttribute("orientation",model.orientation)
        viewer.setAttribute("src", model.src)
        viewer.setAttribute("reveal", "auto")
        viewer.setAttribute("alt", model.label)

        viewer.setAttribute("auto-rotate-delay", "0")
        viewer.setAttribute("rotation-per-second", `${degreesPerSecond}deg`)
        viewer.setAttribute("interaction-prompt", "none")
        viewer.setAttribute("camera-orbit", orbit)
        viewer.setAttribute("loading", "eager")
        viewer.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0;background:transparent;--poster-color:transparent;--progress-bar-color:transparent;--progress-mask:transparent;"
        viewer.setAttribute("shadow-intensity","0.8")
        viewer.setAttribute("exposure","0.67")
        viewer.setAttribute("field-of-view","27deg")
        viewer.setAttribute("disable-zoom","")
        viewer.setAttribute("touch-action","pan-y")
        if (showcase) viewer.setAttribute("camera-controls","")
        node.appendChild(viewer)
      }
    })
    const listeners=new AbortController()
    node.querySelectorAll("model-viewer").forEach(viewer=>{
        viewer.setAttribute("camera-orbit",orbit)
        viewer.setAttribute("rotation-per-second",degreesPerSecond+"deg")
        viewer.addEventListener("load", () => {
          ;(viewer as HTMLElement).dataset.ready = "true"
          syncFrames()
        },{signal:listeners.signal})
        viewer.addEventListener("error",syncFrames,{signal:listeners.signal})
    })
    // Retry the selected model once if it stalls while a neighbour loaded.
    const retryTimer = setTimeout(() => {
      const selected = node.querySelector(`model-viewer[data-model-id="${models[selectedIndex]?.id}"]`)
      if (selected && (selected as HTMLElement).dataset.ready !== "true") {
        const src = selected.getAttribute("src")
        if (src) selected.setAttribute("src", src)
      }
    }, 6000)
    syncFrames()
    const timer = setInterval(() => {
      if (paused || reduced.current) return
      if (showcase && !engagedRef.current) return
      if (models.length < 2) return
      const nextIndex = (selectedIndex + 1) % models.length
      const next = node.querySelector(`model-viewer[data-model-id="${models[nextIndex].id}"]`)
      if (next && (next as HTMLElement).dataset.ready === "true") {
        setInternal(models[nextIndex].id)
        onValueChange?.(models[nextIndex].id)
      }
    }, Math.max(400, intervalMs))
    return () => { cancelled = true; listeners.abort(); clearInterval(timer); clearTimeout(retryTimer) }
  }, [active, viewerReady, selectedIndex, models, showcase, paused, intervalMs, degreesPerSecond, orbit, onValueChange])

  // Free the GPU pool and drop back to the poster whenever the preview rests.
  useEffect(() => {
    if (active) return
    host.current?.replaceChildren()
    setViewerReady(false)
    setFrameReady(false)
  }, [active])

  // Auto-rotate only while engaged and awake.
  useEffect(() => {
    const node = host.current
    if (!node) return
    node.querySelectorAll("model-viewer").forEach((viewer) => {
      if (engaged && !paused && !reduced.current && viewer.getAttribute("data-model-id") === models[selectedIndex]?.id) viewer.setAttribute("auto-rotate", "")
      else viewer.removeAttribute("auto-rotate")
    })
  }, [engaged, selectedIndex, viewerReady, paused, models])

  // Escape closes an inline preview.
  useEffect(() => {
    if (!open || showcase) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, showcase])

  const manual = (direction: number) => {
    if (models.length < 2) return
    const next = (selectedIndex + direction + models.length) % models.length
    setInternal(models[next].id)
    onValueChange?.(models[next].id)
  }

  const controls = (
    <span className="pointer-events-auto absolute right-1 bottom-1 z-10 flex gap-1" data-preview-controls="">
      <button type="button" aria-label="Previous model" onClick={() => manual(-1)} className="inline-flex size-7 items-center justify-center rounded-full border border-black/10 bg-white/85 text-sm shadow">‹</button>
      <button type="button" aria-label={paused ? "Resume rotation" : "Pause rotation"} aria-pressed={paused} onClick={() => setPaused(!paused)} className="inline-flex size-7 items-center justify-center rounded-full border border-black/10 bg-white/85 text-xs shadow">{paused ? "▶" : "❚❚"}</button>
      <button type="button" aria-label="Next model" onClick={() => manual(1)} className="inline-flex size-7 items-center justify-center rounded-full border border-black/10 bg-white/85 text-sm shadow">›</button>
    </span>
  )

  const posterVisible = !active || !frameReady

  if (showcase) {
    return (
      <span
        ref={root}
        className={`relative block isolate ${className}`}
        aria-label={models.map((model) => model.label).join(", ") || "3D model preview"}
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={(event) => {if(event.pointerType==="mouse" && !event.currentTarget.matches(":focus-within")) setOpen(false)}}
        onFocus={() => setOpen(true)}
        onBlur={(e) => {if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
        tabIndex={0}
      >
        <img
          className="absolute inset-0 size-full object-contain"
          src={poster}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ visibility: posterVisible ? "visible" : "hidden" }}
        />
        <span className="absolute inset-0 block" ref={host} />
        {models.length > 1 && active && controls}
      </span>
    )
  }

  return (
    <span
      ref={root}
      className={`relative inline-block ${className}`}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={(event) => {if(event.pointerType==="mouse" && !event.currentTarget.matches(":focus-within")) setOpen(false)}}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
      onClick={() => setOpen(true)}
      tabIndex={0}
      aria-expanded={open}
      aria-label={models[selectedIndex]?.label ? `${models[selectedIndex].label} — 3D preview` : "3D preview"}
    >
      {models[selectedIndex]?.label}
      <span
        className="pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 z-[60] block h-40 w-56 -translate-x-1/2 drop-shadow-[0_16px_16px_#0003]"
        style={{ visibility: open ? "visible" : "hidden" }}
        aria-hidden={!open}
      >
        <img
          className="absolute inset-0 size-full object-contain"
          src={poster}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ visibility: posterVisible ? "visible" : "hidden" }}
        />
        <span className="absolute inset-0 block" ref={host} />
        {models.length > 1 && open && controls}
      </span>
    </span>
  )
}
