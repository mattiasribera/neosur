import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// NeoSur livery: the model uses a 2x2 color palette texture.
// Quadrants: top-left fuselage, top-right details, bottom-left tail/engines, bottom-right windows/dark parts.
function createLiveryTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const paint = (color, x, y) => {
    g.fillStyle = color
    g.fillRect(x, y, 32, 32)
  }
  paint('#f4f6f9', 0, 0)
  paint('#a9b1bb', 32, 0)
  paint('#0fb3a3', 0, 32)
  paint('#141b26', 32, 32)
  const tex = new THREE.CanvasTexture(c)
  tex.flipY = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  return tex
}

function createGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.2, 'rgba(255,255,255,.8)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

// Soft procedural cloud puff for sprites.
function createCloudTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  for (let i = 0; i < 16; i++) {
    const x = 60 + Math.random() * 136
    const y = 95 + Math.random() * 70
    const r = 36 + Math.random() * 58
    const grad = g.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, 'rgba(255,255,255,.5)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// Finds a vertex on the model's extreme (wing tips, tail top) for the navigation lights.
function extremeVertex(mesh, compare) {
  const pos = mesh.geometry.attributes.position
  const v = new THREE.Vector3()
  let best = null
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    if (!best || compare(v, best)) best = v.clone()
  }
  return best
}

const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3)

/**
 * Creates the WebGL scene. `state` is a plain object animated by GSAP
 * (camera, look target, plane transform, ground and cloud opacity);
 * every frame the scene simply reads it.
 */
export function createPlaneScene(canvas, state, { interactive = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 600)

  // Reflections: neutral studio first, then a real sky HDRI (Poly Haven, CC0)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.9
  new HDRLoader().load('/models/sky_1k.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping
    scene.environment = pmrem.fromEquirectangular(hdr).texture
    hdr.dispose()
  })

  const sun = new THREE.DirectionalLight(0xfff4e6, 2.4)
  sun.position.set(-12, 30, 14)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 })
  sun.shadow.radius = 8
  sun.shadow.bias = -0.0005
  const rim = new THREE.DirectionalLight(0xbfe6ff, 1.2)
  rim.position.set(14, 6, -18)
  scene.add(sun, rim, new THREE.HemisphereLight(0xe3eeff, 0x8a8f99, 0.5))

  // Floor that only shows the plane's soft shadow (the "hangar" look)
  const groundMat = new THREE.ShadowMaterial({ opacity: 0.22 })
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // Plane: outer group is moved by GSAP, inner holds the normalized model
  const plane = new THREE.Group()
  scene.add(plane)

  // Navigation lights (red = port/left, green = starboard/right, white strobes)
  const glowTex = createGlowTexture()
  const navLights = []
  const addLight = (color, position, kind) => {
    const mat = new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })
    const s = new THREE.Sprite(mat)
    s.position.copy(position)
    s.scale.setScalar(kind === 'strobe' ? 0.9 : 0.55)
    s.userData.kind = kind
    plane.add(s)
    navLights.push(s)
  }

  let startTime = null
  const ready = new GLTFLoader().loadAsync('/models/plane.glb').then((gltf) => {
    const model = gltf.scene
    const livery = createLiveryTexture()
    let mesh = null
    model.traverse((o) => {
      if (!o.isMesh) return
      mesh = o
      // Smooth the fuselage but keep wing and tail edges crisp
      o.geometry = toCreasedNormals(o.geometry, THREE.MathUtils.degToRad(38))
      o.castShadow = true
      o.material = new THREE.MeshPhysicalMaterial({
        map: livery,
        roughness: 0.26,
        metalness: 0.12,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      })
    })
    // Normalize: 10 units long, centered, wheels on the floor
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const scale = 10 / size.z
    model.scale.setScalar(scale)
    const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale)
    model.position.set(-center.x, -box.min.y * scale, -center.z)
    plane.add(model)
    plane.updateMatrixWorld(true)

    // Vertex → plane-local coordinates (independent of the plane's current pose).
    // The nose points to +Z, so the left (port) wing is +X.
    const toWorld = (v) => plane.worldToLocal(v.applyMatrix4(mesh.matrixWorld))
    const left = toWorld(extremeVertex(mesh, (a, b) => a.x > b.x))
    const right = toWorld(extremeVertex(mesh, (a, b) => a.x < b.x))
    const tail = toWorld(extremeVertex(mesh, (a, b) => a.y > b.y))
    addLight(0xff3b3b, left, 'nav')
    addLight(0x37ff8b, right, 'nav')
    addLight(0xffffff, left.clone().add(new THREE.Vector3(0, 0, -0.15)), 'strobe')
    addLight(0xffffff, right.clone().add(new THREE.Vector3(0, 0, -0.15)), 'strobe')
    addLight(0xff5050, tail.clone().add(new THREE.Vector3(0, 0.05, 0)), 'beacon')
    startTime = performance.now()
  })

  // Cloud tunnel
  const cloudTex = createCloudTexture()
  const clouds = new THREE.Group()
  scene.add(clouds)
  for (let i = 0; i < 80; i++) {
    const mat = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0 })
    const s = new THREE.Sprite(mat)
    const size = 14 + Math.random() * 28
    s.scale.set(size, size * 0.6, 1)
    s.position.set((Math.random() - 0.5) * 130, -16 + Math.random() * 36, -200 + Math.random() * 230)
    s.userData.flicker = Math.random()
    clouds.add(s)
  }

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Portrait screens need a wider lens so the plane fits
    camera.fov = camera.aspect < 1 ? 58 : 35
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  // Mouse parallax: the camera drifts slightly towards the pointer
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  if (interactive) window.addEventListener('pointermove', onPointer, { passive: true })

  const clock = new THREE.Clock()
  const lookAt = new THREE.Vector3()
  const offset = new THREE.Vector3()
  const right = new THREE.Vector3()
  const up = new THREE.Vector3()
  let frame = 0
  let running = true

  const render = () => {
    if (!running) return
    frame = requestAnimationFrame(render)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime

    // Intro: the camera dollies in from further away once the model is loaded
    const intro = startTime ? easeOutCubic(Math.min((performance.now() - startTime) / 2600, 1)) : 0
    canvas.style.opacity = String(Math.min(intro * 2, 1))

    lookAt.set(state.lx, state.ly, state.lz)
    camera.position.set(state.cx, state.cy, state.cz)
    if (camera.aspect < 1) {
      // Portrait: the desktop side offsets (that leave room for the text)
      // would push the plane off screen, so aim at the plane instead and
      // look slightly above it so it sits below the text.
      lookAt.lerp(plane.position, 0.75)
      lookAt.y += 0.12 * camera.position.distanceTo(lookAt)
    }
    offset.subVectors(camera.position, lookAt).multiplyScalar(1 + (1 - intro) * 0.9)
    camera.position.copy(lookAt).add(offset)
    camera.lookAt(lookAt)

    // Pointer parallax in camera space
    pointer.sx += (pointer.x - pointer.sx) * 0.05
    pointer.sy += (pointer.y - pointer.sy) * 0.05
    camera.updateMatrixWorld()
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)
    const amount = offset.length() * 0.035
    camera.position.addScaledVector(right, pointer.sx * amount).addScaledVector(up, -pointer.sy * amount * 0.6)
    camera.lookAt(lookAt)

    plane.position.set(state.px, state.py + Math.sin(t * 1.4) * 0.12 * state.bob, state.pz)
    plane.rotation.set(state.rx, state.ry + (1 - intro) * -0.5, state.rz + Math.sin(t * 0.9) * 0.03 * state.bob)

    // Blinking lights: strobes flash twice per second cycle, beacon pulses
    const cycle = t % 1.3
    for (const l of navLights) {
      if (l.userData.kind === 'strobe') l.material.opacity = cycle < 0.06 || (cycle > 0.16 && cycle < 0.22) ? 1 : 0
      else if (l.userData.kind === 'beacon') l.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 5))
      else l.material.opacity = 0.9
    }

    groundMat.opacity = 0.22 * state.ground
    ground.visible = state.ground > 0.01

    clouds.visible = state.clouds > 0.01
    if (clouds.visible) {
      for (const s of clouds.children) {
        s.position.z += dt * (8 + 55 * state.speed)
        if (s.position.z > 40) s.position.z -= 240
        // Fade clouds in and out near the ends of the tunnel so they never pop
        const edge = Math.min(1, (s.position.z + 200) / 40, (40 - s.position.z) / 25)
        s.material.opacity = state.clouds * Math.max(0, edge)
      }
    }

    renderer.render(scene, camera)
  }
  render()

  return {
    ready,
    setRunning(value) {
      if (value === running) return
      running = value
      if (running) {
        clock.getDelta()
        render()
      } else {
        cancelAnimationFrame(frame)
      }
    },
    dispose() {
      running = false
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      renderer.dispose()
      pmrem.dispose()
    },
  }
}
