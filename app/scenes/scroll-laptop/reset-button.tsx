"use client"

export function ResetButton() {
  return (
    <button
      type="button"
      onClick={() => {
        const scene = document.querySelector("[data-scene]")
        scene?.scrollIntoView({ behavior: "auto", block: "start" })
        window.scrollTo({ top: 0, behavior: "auto" })
      }}
      className="rounded-full border border-white/25 bg-black/60 px-4 py-2 text-sm text-white backdrop-blur hover:bg-black/80"
    >
      Reset to start
    </button>
  )
}
