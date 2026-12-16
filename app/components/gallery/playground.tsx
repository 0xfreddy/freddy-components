"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import type { Field } from "@/lib/items"

export type PlaygroundState = Record<string, string | number | boolean | string[]>

function escapeLiteral(value: string) {
  return JSON.stringify(value)
}

/** Render a prop object as JSX source text, escaping user values as literals. */
export function propsToJsx(state: PlaygroundState, order: string[]) {
  const parts: string[] = []
  for (const name of order) {
    const value = state[name]
    if (value === undefined || value === "" || value === null) continue
    if (typeof value === "boolean") {
      if (value) parts.push(name)
    } else if (typeof value === "number") {
      parts.push(`${name}={${value}}`)
    } else if (Array.isArray(value)) {
      if (value.length) parts.push(`${name}={${JSON.stringify(value)}}`)
    } else {
      parts.push(`${name}=${escapeLiteral(value)}`)
    }
  }
  return parts
}

export function Playground({
  fields,
  initial,
  order,
  renderPreview,
  buildJsx,
  installSlug,
  uploadNote,
}: {
  fields: Field[]
  initial: PlaygroundState
  order: string[]
  renderPreview: (state: PlaygroundState) => ReactNode
  buildJsx: (state: PlaygroundState) => string
  installSlug: string
  uploadNote?: string
}) {
  const [state, setState] = useState<PlaygroundState>(initial)
  const [origin, setOrigin] = useState("https://YOUR-HOST")
  useEffect(() => setOrigin(window.location.origin), [])
  const [copied, setCopied] = useState<"install" | "jsx" | null>(null)
  const objectUrls = useRef<string[]>([])
  useEffect(() => () => objectUrls.current.forEach((url) => URL.revokeObjectURL(url)), [])

  const jsx = useMemo(() => {
    // Ephemeral upload URLs never reach the copied JSX: they become visible
    // suggested file paths plus the save-assets note below.
    const suggested: PlaygroundState = {}
    for (const field of fields) {
      const value = state[field.name]
      if (typeof value === "string" && value.startsWith("blob:")) {
        suggested[field.name] = `/your-assets/${field.name}.webp`
      } else if (Array.isArray(value)) {
        suggested[field.name] = value.map((item, index) =>
          item.startsWith("blob:") ? `/your-assets/${field.name}-${index + 1}.webp` : item,
        )
      } else {
        suggested[field.name] = value
      }
    }
    return buildJsx(suggested)
  }, [state, fields, buildJsx])
  const install = () =>
    `npx shadcn@4.23.1 add ${origin}/r/${installSlug}.json`

  const copy = async (kind: "install" | "jsx") => {
    const text = kind === "install" ? install() : jsx
    try {
      await navigator.clipboard.writeText(text)
      setCopied(kind)
      setTimeout(() => setCopied(null), 1600)
    } catch {
      setCopied(null)
    }
  }

  const set = (name: string, value: string | number | boolean | string[]) =>
    setState((current) => ({ ...current, [name]: value }))

  const reset = () => setState(initial)

  const onUpload = (name: string, multiple: boolean, files: FileList | null) => {
    if (!files?.length) return
    const urls: string[] = []
    for (const file of Array.from(files)) {
      const url = URL.createObjectURL(file)
      objectUrls.current.push(url)
      urls.push(url)
    }
    set(name, multiple ? urls : urls[0])
  }

  const uploaded = (name: string) => String(state[name] ?? "").startsWith("blob:")

  return (
    <div className="min-w-0 rounded-[24px] border border-[#424c4620] bg-white/75 p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold tracking-wide text-[#596158] uppercase">Playground</h3>
            <button type="button" onClick={reset} className="rounded-full border border-[#424c4630] bg-[#f4f7f3] px-3 py-1.5 text-xs font-medium hover:bg-[#e9efea]">
              Reset
            </button>
          </div>
          <div className="mt-4 grid gap-3">
            {fields.map((field) => (
              <label key={field.name} className="grid gap-1 text-sm" data-field={field.name}>
                <span className="font-medium">{field.label}</span>
                {field.type === "string" && (
                  <input
                    type="text"
                    value={String(state[field.name] ?? "")}
                    onChange={(event) => set(field.name, event.target.value)}
                    className="rounded-lg border border-[#424c4630] bg-white px-3 py-1.5"
                  />
                )}
                {field.type === "text" && (
                  <textarea
                    value={String(state[field.name] ?? "")}
                    onChange={(event) => set(field.name, event.target.value)}
                    rows={3}
                    className="rounded-lg border border-[#424c4630] bg-white px-3 py-1.5"
                  />
                )}
                {field.type === "number" && (
                  <input
                    type="number"
                    min={field.min}
                    max={field.max}
                    step={field.step ?? 1}
                    value={Number(state[field.name] ?? 0)}
                    onChange={(event) => set(field.name, Number(event.target.value))}
                    className="rounded-lg border border-[#424c4630] bg-white px-3 py-1.5"
                  />
                )}
                {field.type === "boolean" && (
                  <input
                    type="checkbox"
                    checked={Boolean(state[field.name])}
                    onChange={(event) => set(field.name, event.target.checked)}
                    className="size-4 justify-self-start"
                  />
                )}
                {field.type === "select" && (
                  <select
                    value={String(state[field.name] ?? "")}
                    onChange={(event) => set(field.name, event.target.value)}
                    className="rounded-lg border border-[#424c4630] bg-white px-3 py-1.5"
                  >
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                )}
                {field.type === "image" && (
                  <span className="grid gap-1">
                    <input
                      type="text"
                      value={String(state[field.name] ?? "")}
                      onChange={(event) => set(field.name, event.target.value)}
                      placeholder="/path/to/image.webp"
                      className="rounded-lg border border-[#424c4630] bg-white px-3 py-1.5"
                    />
                    <input type="file" accept="image/*" onChange={(event) => onUpload(field.name, false, event.target.files)} className="text-xs" />
                  </span>
                )}
                {field.type === "imageList" && (
                  <span className="grid gap-1">
                    <input
                      type="text"
                      value={Array.isArray(state[field.name]) ? (state[field.name] as string[]).join(", ") : ""}
                      onChange={(event) => set(field.name, event.target.value.split(",").map((value) => value.trim()).filter(Boolean))}
                      placeholder="/one.webp, /two.webp"
                      className="rounded-lg border border-[#424c4630] bg-white px-3 py-1.5"
                    />
                    <input type="file" accept="image/*" multiple onChange={(event) => onUpload(field.name, true, event.target.files)} className="text-xs" />
                  </span>
                )}
                {field.type === "stringList" && (
                  <input
                    type="text"
                    value={Array.isArray(state[field.name]) ? (state[field.name] as string[]).join(", ") : ""}
                    onChange={(event) => set(field.name, event.target.value.split(",").map((value) => value.trim()).filter(Boolean))}
                    className="rounded-lg border border-[#424c4630] bg-white px-3 py-1.5"
                  />
                )}
                {field.hint && <span className="text-xs text-[#6b756e]">{field.hint}</span>}
              </label>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-[#596158] uppercase">Preview</h3>
            <div className="mt-3 rounded-xl border border-[#424c4626] bg-[#f7f9f6] p-4 overflow-hidden">{renderPreview(state)}</div>
            {Object.keys(state).some((name) => uploaded(name)) && (
              <p className="mt-2 text-xs leading-relaxed text-[#8a5a12]">
                {uploadNote ?? "Uploads live only in this preview. Save the files into your project and replace the blob: values in the copied JSX with their paths (shown as /your-assets/…)."}
              </p>
            )}
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold tracking-wide text-[#596158] uppercase">JSX</h3>
              <div className="flex gap-2">
                <button type="button" onClick={() => copy("install")} className="rounded-full border border-[#424c4630] bg-[#f4f7f3] px-3 py-1.5 text-xs font-medium hover:bg-[#e9efea]">
                  {copied === "install" ? "Copied ✓" : "Copy install"}
                </button>
                <button type="button" onClick={() => copy("jsx")} className="rounded-full border border-[#424c4630] bg-[#f4f7f3] px-3 py-1.5 text-xs font-medium hover:bg-[#e9efea]">
                  {copied === "jsx" ? "Copied ✓" : "Copy JSX"}
                </button>
              </div>
            </div>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#101615] p-4 text-[12.5px] leading-relaxed text-[#e8eeea]">
              <code>{jsx}</code>
            </pre>
            <p className="mt-2 text-xs text-[#6b756e]">
              Install from your project root: <code className="rounded bg-[#e7ece7] px-1 py-0.5 break-all">{install()}</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
