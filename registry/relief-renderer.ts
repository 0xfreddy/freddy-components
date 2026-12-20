import * as THREE from "three"

export type ReliefRendererOptions = {
  desktop: readonly string[]
  mobile?: readonly string[]
  brushFraction: number
  restingDepth?: number
  decay: number
  readingLine: number
  useMobile: boolean
  onReady: () => void
  onError: (error: Error) => void
}

/**
 * Reference-style six-level relief shading, driven by a persistent
 * screen-space brush. Fails closed: the caller keeps its poster whenever
 * validation, texture loading, WebGL or the render loop goes wrong.
 */
export function createReliefRenderer(element: HTMLElement, options: ReliefRendererOptions) {
  const { desktop, mobile, useMobile } = options
  const levels = useMobile && mobile ? mobile : desktop
  if (levels.length !== 6 || levels.some((url) => !url)) {
    throw new Error("Relief needs exactly six aligned image URLs per layout")
  }
  const aspect = useMobile && mobile ? 2 / 3 : 1.6

  let disposed = false, ready = false, frame = 0, previous = 0, pointerActive = false
  let loaded = 0
  // Hold the poster if loading stalls instead of running on a partial set.
  const timeout = setTimeout(() => { if (!ready) fail(new Error("Relief textures timed out")) }, 12000)

  const fail = (error: Error) => {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
    options.onError(error)
    cleanup()
  }

  const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: false })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0"
  element.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const trail = document.createElement("canvas")
  const context = trail.getContext("2d")
  if (!context) throw new Error("Canvas 2D unavailable")
  const texture = new THREE.CanvasTexture(trail)
  const images: THREE.Texture[] = []
  const uniforms: Record<string, THREE.IUniform> = {
    restingDepth: { value: 0 }, trail: { value: texture }, span: { value: new THREE.Vector2(1, 1) },
  }
  for (let i = 0; i < 6; i++) uniforms[`level${i}`] = { value: null }
  const geometry = new THREE.PlaneGeometry(2, 2)
  const material = new THREE.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D trail,level0,level1,level2,level3,level4,level5;
      uniform vec2 span;
      uniform float restingDepth;
      void main(){
        // Full artwork width always maps to the element width; taller elements
        // mirror-tile vertically instead of magnifying the artwork.
        vec2 uv=(vUv-.5)*span+.5;
        float relief=mix(restingDepth,1.,texture2D(trail,vUv).r);
        vec3 color=texture2D(level0,uv).rgb;
        color=mix(color,texture2D(level1,uv).rgb,smoothstep(0.,.2,relief));
        color=mix(color,texture2D(level2,uv).rgb,smoothstep(.2,.4,relief));
        color=mix(color,texture2D(level3,uv).rgb,smoothstep(.4,.6,relief));
        color=mix(color,texture2D(level4,uv).rgb,smoothstep(.6,.8,relief));
        color=mix(color,texture2D(level5,uv).rgb,smoothstep(.8,1.,relief));
        vec3 wall=texture2D(level0,uv).rgb;
        color=wall+(color-wall)*1.1;
        // Fine grain breaks up smooth gradients without bleaching the edges.
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
        color+=grain*.002;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new THREE.Mesh(geometry, material))

  let visible = false
  let width = 1, height = 1
  const pointer = new THREE.Vector2(.25, .25), smooth = pointer.clone()
  const resize = () => {
    if (disposed) return
    const bounds = element.getBoundingClientRect()
    width = Math.max(1, bounds.width); height = Math.max(1, bounds.height)
    renderer.setPixelRatio(Math.min(devicePixelRatio, useMobile ? 1 : 1.5, 3200 / width, 4096 / height))
    renderer.setSize(width, height, false)
    const elementAspect = width / height
    uniforms.span.value.set(1, aspect / elementAspect)
    trail.width = 512
    trail.height = Math.min(1024, Math.max(128, Math.round(512 / elementAspect)))
    context.fillStyle = "black"; context.fillRect(0, 0, trail.width, trail.height)
    texture.needsUpdate = true
  }
  const stamp = (point: THREE.Vector2, intensity: number) => {
    const x = point.x * trail.width, y = point.y * trail.height
    const radius = Math.max(options.brushFraction, useMobile ? 110 / width : 0) * trail.width
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
    ;[1, .8, .5, .25, .1, 0].forEach((value, i) => gradient.addColorStop(i / 5, `rgba(255,255,255,${value * intensity})`))
    context.fillStyle = gradient
    context.shadowBlur = 20
    context.shadowColor = `rgba(255,255,255,${.5 * intensity})`
    context.beginPath(); context.arc(x, y, radius, 0, Math.PI * 2); context.fill()
    context.shadowBlur = 0
  }
  const move = (event: PointerEvent) => {
    if (useMobile) return

    const rect = element.getBoundingClientRect()
    const x = (event.clientX - rect.left) / Math.max(1, rect.width)
    const y = (event.clientY - rect.top) / Math.max(1, rect.height)
    const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1
    pointer.set(x, y)
    // Start exactly under the cursor when it enters, including at the top edge.
    if (inside && !pointerActive) smooth.copy(pointer)
    pointerActive = inside
  }
  // Touch layouts reveal the relief at the viewport's reading line as it scrolls.
  let lastLine = options.readingLine
  const scrollReveal = () => {
    if (!useMobile) return
    const rect = element.getBoundingClientRect()
    lastLine = options.readingLine
    const line = window.innerHeight * lastLine
    const y = (line - rect.top) / Math.max(1, rect.height)
    pointerActive = rect.bottom > 0 && rect.top < window.innerHeight
    pointer.set(.5 + Math.sin(y * Math.PI * 4) * .22, THREE.MathUtils.clamp(y, 0, 1))
    smooth.copy(pointer)
  }
  const leave = () => { if (!useMobile) pointerActive = false }
  const endTouch = (event: PointerEvent) => { if (event.pointerType !== "mouse") leave() }
  const tick = (now: number) => {
    const dt = previous ? Math.min((now - previous) / 1000, .05) : 1 / 60
    previous = now
    // Fade on the canvas instead of reading and rewriting half a million pixels per frame.
    context.fillStyle = `rgba(0,0,0,${1 - Math.pow(options.decay, dt * 60)})`
    context.fillRect(0, 0, trail.width, trail.height)
    if (useMobile && lastLine !== options.readingLine) scrollReveal()
    smooth.lerp(pointer, 1 - Math.exp(-dt * 18))
    if (pointerActive) stamp(smooth, 1)
    texture.needsUpdate = true
    uniforms.restingDepth.value = Math.max(0, Math.min(1, options.restingDepth ?? 0))
    renderer.render(scene, camera)
    frame = requestAnimationFrame(tick)
  }
  const sync = () => {
    cancelAnimationFrame(frame); previous = 0
    if (ready && visible && !document.hidden && !disposed) frame = requestAnimationFrame(tick)
  }
  const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  visibilityObserver.observe(element)
  const contextLost = (event: Event) => {
    event.preventDefault()
    fail(new Error("WebGL context lost"))
  }
  const observer = new ResizeObserver(resize)
  observer.observe(element)
  resize()
  // Capture before a foreground control can stop event propagation. The canvas
  // stays pointer-transparent so links, text selection and scrolling keep working.
  window.addEventListener("scroll", scrollReveal, { passive: true, capture: true })
  window.addEventListener("resize", scrollReveal, { passive: true })
  scrollReveal()
  window.addEventListener("pointermove", move, { passive: true, capture: true })
  window.addEventListener("pointerdown", move, { passive: true, capture: true })
  window.addEventListener("pointerup", endTouch, { passive: true, capture: true })
  window.addEventListener("pointercancel", leave, true)
  window.addEventListener("blur", leave)
  document.documentElement.addEventListener("pointerleave", leave)
  document.addEventListener("visibilitychange", sync)
  renderer.domElement.addEventListener("webglcontextlost", contextLost)

  const loader = new THREE.TextureLoader()
  for (let i = 0; i < 6; i++) {
    const image = loader.load(levels[i], () => {
      if (disposed) { image.dispose(); return }
      if (++loaded === 6) {
        ready = true
        clearTimeout(timeout)
        renderer.domElement.style.opacity = "1"
        options.onReady()
        sync()
      }
    }, undefined, () => { fail(new Error("A relief stage failed to load")) })
    image.colorSpace = THREE.SRGBColorSpace
    image.wrapT = THREE.MirroredRepeatWrapping
    image.generateMipmaps = false
    image.minFilter = THREE.LinearFilter
    images.push(image)
    uniforms[`level${i}`].value = image
  }

  function cleanup() {
    cancelAnimationFrame(frame)
    observer.disconnect()
    visibilityObserver.disconnect()
    window.removeEventListener("scroll", scrollReveal, true)
    window.removeEventListener("resize", scrollReveal)
    window.removeEventListener("pointermove", move, true)
    window.removeEventListener("pointerdown", move, true)
    window.removeEventListener("pointerup", endTouch, true)
    window.removeEventListener("pointercancel", leave, true)
    window.removeEventListener("blur", leave)
    document.documentElement.removeEventListener("pointerleave", leave)
    document.removeEventListener("visibilitychange", sync)
    renderer.domElement.removeEventListener("webglcontextlost", contextLost)
    images.forEach((image) => image.dispose())
    texture.dispose()
    material.dispose()
    geometry.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }

  return () => {
    disposed = true
    clearTimeout(timeout)
    cleanup()
  }
}
