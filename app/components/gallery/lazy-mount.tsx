"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

/** Shows a static stand-in until the real demo approaches the viewport. */
export function LazyMount({
  fallback,
  children,
  rootMargin = "400px",
  minHeight = 320,
}: {
  fallback?: ReactNode
  children: ReactNode
  rootMargin?: string
  minHeight?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setMounted(true)
        observer.disconnect()
      }
    }, { rootMargin })
    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin])
  return (
    <div ref={ref} style={{ minHeight }}>
      {mounted ? children : fallback ?? (
        <div className="grid h-full place-items-center rounded-xl bg-[#e5ebea] text-sm text-[#596158]" style={{ minHeight }}>
          Example loads as it approaches the viewport…
        </div>
      )}
    </div>
  )
}
