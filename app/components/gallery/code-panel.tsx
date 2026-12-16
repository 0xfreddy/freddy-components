"use client"

import { useState } from "react"

export function CodePanel({ files }: { files: { name: string; code: string }[] }) {
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const current = files[active]
  return (
    <div className="rounded-[24px] border border-[#424c4620] bg-white/75 p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {files.map((file, index) => (
          <button
            key={file.name}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={index === active}
            className={`rounded-full px-3 py-1 text-xs font-medium ${index === active ? "bg-[#101615] text-white" : "border border-[#424c4630] bg-[#f4f7f3] hover:bg-[#e9efea]"}`}
          >
            {file.name}
          </button>
        ))}
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(current.code)
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          }}
          className="ml-auto rounded-full border border-[#424c4630] bg-[#f4f7f3] px-3 py-1.5 text-xs font-medium hover:bg-[#e9efea]"
        >
          {copied ? "Copied ✓" : "Copy file"}
        </button>
      </div>
      <pre className="mt-4 max-h-[460px] overflow-auto rounded-xl bg-[#101615] p-4 text-[12.5px] leading-relaxed text-[#e8eeea]">
        <code>{current.code}</code>
      </pre>
      <p className="mt-3 text-xs leading-relaxed text-[#6b756e]">
        Manual flow: create <code className="rounded bg-[#e7ece7] px-1 py-0.5">{current.name}</code> in your project,
        paste this file, then install the item (or copy the other files above) so relative imports resolve. The install
        command also copies every dependency into your package.json.
      </p>
    </div>
  )
}
