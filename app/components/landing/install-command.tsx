"use client"

import { useEffect, useState } from "react"

export function InstallCommand({ slug, className = "" }: { slug: string; className?: string }) {
  const [origin, setOrigin] = useState("https://YOUR-HOST")
  const [copied, setCopied] = useState(false)
  useEffect(() => setOrigin(window.location.origin), [])
  const command = `npx shadcn@4.23.1 add ${origin}/r/${slug}.json`
  return (
    <button
      type="button"
      className={`install-chip ${className}`}
      onClick={async () => {
        await navigator.clipboard.writeText(command)
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
      }}
      aria-label={copied ? "Install command copied" : `Copy install command: ${command}`}
    >
      <code>{command}</code>
      <span aria-hidden="true" className="shrink-0 font-medium text-[#8a8982]">{copied ? "copied ✓" : "copy"}</span>
    </button>
  )
}
