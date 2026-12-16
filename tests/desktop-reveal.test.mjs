import assert from "node:assert/strict"
import test from "node:test"
import { desktopDockProgress, desktopWindowProgress, windowSpacing } from "../registry/scroll-laptop-reveal.ts"

test("desktop starts without a Dock or app windows, then settles the Dock first", () => {
  assert.equal(desktopDockProgress(0), 0)
  assert.equal(desktopDockProgress(0.3), 1)
  for (let order = 0; order < 3; order++) {
    assert.equal(desktopWindowProgress(0.3, order), 0)
    assert.equal(desktopWindowProgress(0.6, order), 1)
  }
})

test("app windows reveal in order and reverse deterministically with scrolling", () => {
  assert.ok(desktopWindowProgress(0.4, 0) > 0)
  assert.ok(desktopWindowProgress(0.4, 0) > desktopWindowProgress(0.4, 1))
  assert.equal(desktopWindowProgress(0.4, 2), 0)
  for (const progress of [1, 0.6, 0.4, 0.3, 0, -1]) {
    assert.ok(desktopDockProgress(progress) >= 0 && desktopDockProgress(progress) <= 1)
    assert.ok(desktopWindowProgress(progress, 2) >= 0 && desktopWindowProgress(progress, 2) <= 1)
  }
})

test("reduced motion shows every layer immediately", () => {
  assert.equal(desktopDockProgress(0, true), 1)
  assert.equal(desktopWindowProgress(0, 2, true), 1)
})

test("large layer counts compress so every window completes by 100%", () => {
  for (const count of [2, 4, 8, 12]) {
    const spacing = windowSpacing(count)
    const last = count - 1
    const end = 0.33 + last * spacing + 0.1
    assert.ok(end <= 1, `count ${count} ends at ${end}`)
    for (let order = 0; order < count; order++) {
      assert.ok(desktopWindowProgress(1, order, false, spacing) === 1)
      assert.ok(desktopWindowProgress(0.33 + order * spacing, order, false, spacing) === 0)
    }
  }
})
