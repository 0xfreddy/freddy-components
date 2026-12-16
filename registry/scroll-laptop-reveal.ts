// The Dock settles before any app windows appear. Reversing the scroll
// reverses the same sequence, without timers or persistent reveal state.
// Spacing compresses automatically so every window completes by 100%.
function settle(progress: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)))
  return t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2
}

export function desktopDockProgress(progress: number, reduced = false) {
  return reduced ? 1 : settle(progress, 0.18, 0.3)
}

export function windowSpacing(orderCount: number) {
  if (orderCount <= 1) return 0.065
  return Math.min(0.065, 0.57 / (orderCount - 1))
}

export function desktopWindowProgress(progress: number, order: number, reduced = false, spacing = 0.065) {
  const start = 0.33 + order * spacing
  return reduced ? 1 : settle(progress, start, start + 0.1)
}
