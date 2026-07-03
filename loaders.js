/* Supreme Configurator — Loading Screen Lab
 * 10 nonwoven/automotive-themed loading animations. Each loader gets a progress
 * value 0..1 (here simulated; in the real configurator it would be driven by the
 * 3D asset loader) and visualises it. Vanilla JS + Canvas 2D. */

// ---------- helpers ----------
const C = {
  blue: '#0067b1',
  blueStrong: '#006abc',
  cyan: '#00aeef',
  ink: '#0b0b0b',
  grey: '#757575',
  line: '#e1e1e1',
  orange: '#e88b00',
  steel: '#9aa6ad',
}
const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function caption(ctx, W, text) {
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = C.blueStrong
  ctx.font = '700 13px Manrope, sans-serif'
  ctx.fillText(text.toUpperCase(), W / 2, 62)
  ctx.restore()
}
function bigNumber(ctx, x, y, main, cap, color, size) {
  ctx.save()
  ctx.textAlign = 'center'
  ctx.fillStyle = color || C.ink
  ctx.font = `700 ${size || 66}px Manrope, sans-serif`
  ctx.fillText(main, x, y)
  ctx.fillStyle = C.grey
  ctx.font = '600 14px Manrope, sans-serif'
  ctx.fillText(cap.toUpperCase(), x, y + 28)
  ctx.restore()
}

// ---------- 1. Needle-punch weave-in ----------
function weaveInit(st) {
  const r = mulberry32(9137)
  st.fibers = []
  for (let i = 0; i < 1100; i++)
    st.fibers.push({ rx: r(), ry: r(), a: (r() - 0.5) * Math.PI, len: 6 + r() * 12, sh: r() })
}
function drawWeave(ctx, e, st) {
  const { ep, W, H } = e
  const bw = Math.min(W * 0.6, 760),
    bh = Math.min(H * 0.6, 520)
  const bx = (W - bw) / 2,
    by = (H - bh) / 2
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(bx, by, bw, bh, 20)
  ctx.fillStyle = '#fafbfc'
  ctx.fill()
  ctx.lineWidth = 1
  ctx.strokeStyle = C.line
  ctx.stroke()
  ctx.clip()
  ctx.globalAlpha = 0.14 * ep
  ctx.fillStyle = C.blue
  ctx.fillRect(bx, by, bw, bh)
  ctx.globalAlpha = 1
  const n = st.fibers.length,
    cnt = Math.floor(ep * n)
  for (let i = 0; i < cnt; i++) {
    const f = st.fibers[i]
    const x = bx + f.rx * bw,
      y = by + f.ry * bh
    const fresh = i > cnt - 40
    ctx.strokeStyle = fresh ? C.cyan : f.sh < 0.1 ? C.blue : `rgba(96,108,120,${0.45 + f.sh * 0.45})`
    ctx.lineWidth = fresh ? 2 : f.sh < 0.1 ? 1.6 : 1
    ctx.beginPath()
    ctx.moveTo(x - Math.cos(f.a) * f.len, y - Math.sin(f.a) * f.len)
    ctx.lineTo(x + Math.cos(f.a) * f.len, y + Math.sin(f.a) * f.len)
    ctx.stroke()
  }
  ctx.restore()
  caption(ctx, W, 'Needle-punching the nonwoven mat')
  ctx.save()
  ctx.textAlign = 'center'
  ctx.fillStyle = C.grey
  ctx.font = '600 14px Manrope, sans-serif'
  ctx.fillText('Randomly-oriented fibres, just like the real material', W / 2, by + bh + 34)
  ctx.restore()
}

// ---------- 2. NVH quieting waveform ----------
function drawWave(ctx, e) {
  const { ep, t, W, H } = e
  const cy = H * 0.56
  const amp = lerp(H * 0.26, H * 0.008, ep)
  const grad = ctx.createLinearGradient(0, 0, W, 0)
  grad.addColorStop(0, C.cyan)
  grad.addColorStop(1, C.blue)
  ctx.strokeStyle = grad
  ctx.lineWidth = 2.6
  ctx.lineJoin = 'round'
  ctx.beginPath()
  for (let x = 0; x <= W; x += 2) {
    const u = x / W
    const noise =
      Math.sin(u * 42 + t * 6) * 0.5 + Math.sin(u * 15 - t * 3.3) * 0.3 + Math.sin(u * 97 + t * 9) * 0.2
    const y = cy + noise * amp * (0.7 + 0.3 * Math.sin(u * 6 + t))
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.stroke()
  const db = Math.round(lerp(78, 38, ep))
  bigNumber(ctx, W / 2, H * 0.3, db + ' dB', 'cabin noise', C.ink, 72)
  caption(ctx, W, 'Applying acoustic damping')
}

// ---------- 3. Layer-by-layer material stack ----------
const LAYERS = [
  { n: 'Body panel · steel', c: '#8f9aa2' },
  { n: 'Structural adhesive', c: '#c7d0d6' },
  { n: 'Acoustic felt · nonwoven', c: C.blue },
  { n: 'Decoupling foam', c: '#aeb9c0' },
  { n: 'Barrier layer', c: '#5c6b75' },
  { n: 'Headliner textile', c: C.cyan },
]
function drawStack(ctx, e) {
  const { ep, W, H } = e
  const pw = Math.min(W * 0.42, 460)
  const px = W / 2 - pw / 2 - 60
  const N = LAYERS.length
  const bh = Math.min(46, H * 0.07)
  const gap = 10
  const totalH = N * (bh + gap)
  const bottom = H / 2 + totalH / 2
  const revealed = ep * N
  for (let i = 0; i < N; i++) {
    const amt = clamp(revealed - i, 0, 1)
    if (amt <= 0) continue
    const yTop = bottom - (i + 1) * (bh + gap)
    const off = (1 - ease(amt)) * (i % 2 ? 120 : -120)
    ctx.save()
    ctx.globalAlpha = amt
    ctx.beginPath()
    ctx.roundRect(px + off, yTop, pw, bh, 8)
    ctx.fillStyle = LAYERS[i].c
    ctx.fill()
    if (amt > 0.55) {
      ctx.globalAlpha = (amt - 0.55) / 0.45
      ctx.fillStyle = C.ink
      ctx.font = '600 15px Manrope, sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(LAYERS[i].n, px + pw + 24, yTop + bh / 2)
    }
    ctx.restore()
  }
  caption(ctx, W, 'Building the material stack')
}

// ---------- 4. Infinite fiber micro-zoom ----------
function fiberTex(ctx, seed, s) {
  const r = mulberry32(seed)
  ctx.lineWidth = 1.8 / s
  for (let i = 0; i < 60; i++) {
    const x1 = (r() - 0.5) * 680,
      y1 = (r() - 0.5) * 680
    const x2 = x1 + (r() - 0.5) * 240,
      y2 = y1 + (r() - 0.5) * 240
    const cx = (x1 + x2) / 2 + (r() - 0.5) * 180,
      cy = (y1 + y2) / 2 + (r() - 0.5) * 180
    ctx.strokeStyle = i % 6 === 0 ? C.blue : `rgba(120,132,142,${0.25 + r() * 0.45})`
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.quadraticCurveTo(cx, cy, x2, y2)
    ctx.stroke()
  }
}
function drawZoom(ctx, e) {
  const { ep, t, W, H } = e
  const cx = W / 2,
    cy = H / 2
  for (let k = 0; k < 4; k++) {
    const z = (ep * 2 + t * 0.12 + k) % 4
    const s = Math.pow(2, z - 1)
    const alpha = clamp(Math.min(z * 0.8, (4 - z) * 0.8), 0, 1) * 0.85
    if (alpha <= 0.01) continue
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(cx, cy)
    ctx.scale(s, s)
    fiberTex(ctx, 100 + k, s)
    ctx.restore()
  }
  const mag = Math.round(lerp(1, 2500, ep))
  bigNumber(ctx, cx, H * 0.9, mag.toLocaleString() + '×', 'magnification', C.ink, 40)
  caption(ctx, W, 'Zooming into the fibre structure')
}

// ---------- 5. Circular-economy loop ----------
const NODES = ['PET bottle', 'Flake', 'Filament', 'Nonwoven roll', 'Car trim']
function drawLoop(ctx, e) {
  const { ep, W, H } = e
  const cx = W / 2,
    cy = H * 0.52
  const R = Math.min(W, H) * 0.26
  ctx.lineWidth = 10
  ctx.strokeStyle = '#eef1f3'
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = C.blueStrong
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + ep * Math.PI * 2)
  ctx.stroke()
  ctx.lineCap = 'butt'
  for (let i = 0; i < NODES.length; i++) {
    const ang = -Math.PI / 2 + (i / NODES.length) * Math.PI * 2
    const x = cx + Math.cos(ang) * R,
      y = cy + Math.sin(ang) * R
    const active = ep * NODES.length >= i + 0.001
    ctx.beginPath()
    ctx.arc(x, y, active ? 13 : 9, 0, Math.PI * 2)
    ctx.fillStyle = active ? C.blue : '#fff'
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = active ? C.blue : C.line
    ctx.stroke()
    ctx.fillStyle = active ? C.ink : C.grey
    ctx.font = '600 13px Manrope, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const lx = cx + Math.cos(ang) * (R + 34),
      ly = cy + Math.sin(ang) * (R + 34)
    ctx.fillText(NODES[i], lx, ly)
  }
  bigNumber(ctx, cx, cy + 6, Math.round(ep * 100) + '%', 'recycled to part', C.ink, 44)
  caption(ctx, W, 'Bottle to car part · circular economy')
}

// ---------- 6. Thermal-bond cure sweep ----------
function panelPath(ctx, x, y, w, h) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 26)
}
function drawCure(ctx, e) {
  const { ep, W, H } = e
  const w = Math.min(W * 0.5, 560),
    h = Math.min(H * 0.46, 380)
  const x = (W - w) / 2,
    y = (H - h) / 2
  ctx.save()
  panelPath(ctx, x, y, w, h)
  ctx.clip()
  ctx.fillStyle = '#eceff1'
  ctx.fillRect(x, y, w, h)
  const xf = x + ep * w
  const g = ctx.createLinearGradient(x, 0, xf, 0)
  g.addColorStop(0, '#5f6f79')
  g.addColorStop(1, '#7d8c95')
  ctx.fillStyle = g
  ctx.fillRect(x, y, ep * w, h)
  const hot = ctx.createLinearGradient(xf - 40, 0, xf + 16, 0)
  hot.addColorStop(0, 'rgba(232,139,0,0)')
  hot.addColorStop(0.7, 'rgba(232,139,0,0.85)')
  hot.addColorStop(1, 'rgba(255,209,102,0.95)')
  ctx.fillStyle = hot
  ctx.fillRect(xf - 40, y, 56, h)
  ctx.restore()
  panelPath(ctx, x, y, w, h)
  ctx.lineWidth = 1.5
  ctx.strokeStyle = C.line
  ctx.stroke()
  const temp = Math.round(lerp(24, 190, Math.sin(ep * Math.PI)))
  bigNumber(ctx, W / 2, y - 40, '≈ ' + temp + '°C', 'thermal bonding', C.orange, 40)
  caption(ctx, W, 'Curing the bonded nonwoven')
}

// ---------- 7. Interactive material swatch ----------
function swatchInit(st) {
  st.rotX = -0.4
  st.rotY = 0.5
}
function rot3(px, py, pz, rx, ry) {
  let y = py * Math.cos(rx) - pz * Math.sin(rx)
  let z = py * Math.sin(rx) + pz * Math.cos(rx)
  let x = px * Math.cos(ry) + z * Math.sin(ry)
  z = -px * Math.sin(ry) + z * Math.cos(ry)
  return [x, y, z]
}
function drawSwatch(ctx, e, st) {
  const { ep, t, W, H, ptr } = e
  if (ptr.down) {
    st.rotY += ptr.dx * 0.01
    st.rotX = clamp(st.rotX - ptr.dy * 0.01, -1.2, 1.2)
    ptr.dx = ptr.dy = 0
  } else {
    st.rotY += 0.004
    st.rotX = lerp(st.rotX, -0.35 + Math.sin(t * 0.4) * 0.25, 0.02)
  }
  const cx = W / 2,
    cy = H / 2,
    S = Math.min(W, H) * 0.3,
    f = 900
  const corners = [
    [-S, -S],
    [S, -S],
    [S, S],
    [-S, S],
  ].map(([lx, ly]) => {
    const [x, y, z] = rot3(lx, ly, 0, st.rotX, st.rotY)
    const sc = f / (f + z)
    return [cx + x * sc, cy + y * sc]
  })
  const q = (u, v) => {
    const top = [lerp(corners[0][0], corners[1][0], u), lerp(corners[0][1], corners[1][1], u)]
    const bot = [lerp(corners[3][0], corners[2][0], u), lerp(corners[3][1], corners[2][1], u)]
    return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v)]
  }
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(...corners[0])
  for (let i = 1; i < 4; i++) ctx.lineTo(...corners[i])
  ctx.closePath()
  ctx.fillStyle = '#0f1622'
  ctx.fill()
  ctx.clip()
  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(120,150,180,0.5)'
  const STEP = 0.04
  for (let u = 0; u <= 1.001; u += STEP) {
    ctx.beginPath()
    ctx.moveTo(...q(u, 0))
    ctx.lineTo(...q(u, 1))
    ctx.stroke()
  }
  for (let v = 0; v <= 1.001; v += STEP) {
    ctx.beginPath()
    ctx.moveTo(...q(0, v))
    ctx.lineTo(...q(1, v))
    ctx.stroke()
  }
  ctx.restore()
  // stitch seam along perimeter, revealed by progress
  const perim = [
    [q(0, 0), q(1, 0)],
    [q(1, 0), q(1, 1)],
    [q(1, 1), q(0, 1)],
    [q(0, 1), q(0, 0)],
  ]
  const revEdges = ep * 4
  ctx.strokeStyle = C.cyan
  ctx.lineWidth = 2.5
  ctx.setLineDash([7, 6])
  for (let i = 0; i < 4; i++) {
    const a = clamp(revEdges - i, 0, 1)
    if (a <= 0) break
    const [p0, p1] = perim[i]
    ctx.beginPath()
    ctx.moveTo(...p0)
    ctx.lineTo(lerp(p0[0], p1[0], a), lerp(p0[1], p1[1], a))
    ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.textAlign = 'center'
  ctx.fillStyle = C.grey
  ctx.font = '600 14px Manrope, sans-serif'
  ctx.fillText('Drag to rotate the swatch · stitching ' + Math.round(ep * 100) + '%', cx, H * 0.9)
  caption(ctx, W, 'Inspect the nonwoven swatch')
}

// ---------- 8. Assembly-line conveyor ----------
const STATIONS = ['Fibre-lay', 'Bond', 'Die-cut', 'QC', 'Ship']
function drawConveyor(ctx, e) {
  const { ep, t, W, H } = e
  const y = H * 0.58
  const x0 = W * 0.12,
    x1 = W * 0.88,
    tw = x1 - x0
  ctx.strokeStyle = '#dfe4e8'
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()
  ctx.strokeStyle = C.steel
  ctx.lineWidth = 8
  ctx.setLineDash([14, 14])
  ctx.lineDashOffset = -((t * 90) % 28)
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()
  ctx.setLineDash([])
  for (let i = 0; i < STATIONS.length; i++) {
    const sx = x0 + (i / (STATIONS.length - 1)) * tw
    const reached = ep >= i / (STATIONS.length - 1) - 0.001
    ctx.beginPath()
    ctx.arc(sx, y, reached ? 9 : 6, 0, Math.PI * 2)
    ctx.fillStyle = reached ? C.blue : '#fff'
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = reached ? C.blue : C.line
    ctx.stroke()
    ctx.fillStyle = reached ? C.ink : C.grey
    ctx.font = '600 13px Manrope, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(STATIONS[i], sx, y + 34)
  }
  const px = x0 + ep * tw
  ctx.save()
  ctx.translate(px, y - 34)
  ctx.beginPath()
  ctx.roundRect(-24, -18, 48, 34, 7)
  ctx.fillStyle = C.blueStrong
  ctx.fill()
  ctx.restore()
  bigNumber(ctx, W / 2, H * 0.32, Math.round(ep * 100) + '%', 'through the line', C.ink, 52)
  caption(ctx, W, 'On the production line')
}

// ---------- 9. Blueprint -> material reveal ----------
function carBody(ctx, x, y, w, h) {
  const P = (a, b) => [x + a * w, y + b * h]
  ctx.beginPath()
  ctx.moveTo(...P(0.04, 0.74))
  ctx.lineTo(...P(0.04, 0.6))
  ctx.quadraticCurveTo(...P(0.08, 0.5), ...P(0.2, 0.47))
  ctx.lineTo(...P(0.31, 0.3))
  ctx.quadraticCurveTo(...P(0.34, 0.26), ...P(0.42, 0.26))
  ctx.lineTo(...P(0.66, 0.26))
  ctx.quadraticCurveTo(...P(0.72, 0.26), ...P(0.76, 0.34))
  ctx.lineTo(...P(0.82, 0.44))
  ctx.quadraticCurveTo(...P(0.95, 0.47), ...P(0.96, 0.58))
  ctx.lineTo(...P(0.96, 0.74))
  ctx.closePath()
}
function drawBlueprint(ctx, e) {
  const { ep, W, H } = e
  // blueprint grid
  ctx.strokeStyle = 'rgba(0,103,177,0.07)'
  ctx.lineWidth = 1
  for (let gx = 0; gx < W; gx += 34) {
    ctx.beginPath()
    ctx.moveTo(gx, 0)
    ctx.lineTo(gx, H)
    ctx.stroke()
  }
  for (let gy = 0; gy < H; gy += 34) {
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.lineTo(W, gy)
    ctx.stroke()
  }
  const w = Math.min(W * 0.6, 760),
    h = Math.min(H * 0.6, 460)
  const x = (W - w) / 2,
    y = (H - h) / 2
  // material fill from bottom, clipped to body
  ctx.save()
  carBody(ctx, x, y, w, h)
  ctx.clip()
  const bodyTop = y + h * 0.26,
    bodyBot = y + h * 0.74
  const fillTop = lerp(bodyBot, bodyTop, ep)
  const g = ctx.createLinearGradient(0, bodyTop, 0, bodyBot)
  g.addColorStop(0, C.cyan)
  g.addColorStop(1, C.blue)
  ctx.fillStyle = g
  ctx.fillRect(x, fillTop, w, bodyBot - fillTop)
  ctx.restore()
  // wireframe
  ctx.lineWidth = 2
  ctx.strokeStyle = C.blueStrong
  carBody(ctx, x, y, w, h)
  ctx.stroke()
  const P = (a, b) => [x + a * w, y + b * h]
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(...P(0.33, 0.45))
  ctx.lineTo(...P(0.8, 0.45))
  ctx.moveTo(...P(0.5, 0.28))
  ctx.lineTo(...P(0.5, 0.45))
  ctx.moveTo(...P(0.64, 0.28))
  ctx.lineTo(...P(0.64, 0.45))
  ctx.stroke()
  for (const wx of [0.28, 0.76]) {
    ctx.beginPath()
    ctx.arc(...P(wx, 0.75), w * 0.075, 0, Math.PI * 2)
    ctx.stroke()
  }
  caption(ctx, W, 'Rendering the model')
  bigNumber(ctx, W / 2, y + h + 16, Math.round(ep * 100) + '%', 'materialising', C.ink, 34)
}

// ---------- 10. By-the-numbers fact meter ----------
const FACTS = [
  { v: 5.4, dec: 1, unit: ' kg', cap: 'weight saved per vehicle' },
  { v: 1120, dec: 0, unit: '', cap: 'bottles recycled per vehicle' },
  { v: 40, dec: 0, unit: ' dB', cap: 'cabin noise reduced' },
  { v: 94, dec: 0, unit: '%', cap: 'recyclable content' },
]
function fmt(f, p) {
  const val = f.v * ease(p)
  return val.toLocaleString(undefined, { minimumFractionDigits: f.dec, maximumFractionDigits: f.dec }) + f.unit
}
function drawFacts(ctx, e) {
  const { ep, t, W, H } = e
  const idx = Math.floor(t / 2.2) % FACTS.length
  const f = FACTS[idx]
  bigNumber(ctx, W / 2, H * 0.46, fmt(f, ep), f.cap, C.blue, Math.min(96, W * 0.09))
  const n = FACTS.length
  const cw = Math.min(180, (W * 0.8) / n)
  const total = n * cw + (n - 1) * 16
  let sx = W / 2 - total / 2
  for (let i = 0; i < n; i++) {
    const active = i === idx
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(sx, H * 0.66, cw, 78, 12)
    ctx.fillStyle = active ? 'rgba(0,106,188,0.08)' : '#f6f8f9'
    ctx.fill()
    ctx.lineWidth = 1
    ctx.strokeStyle = active ? C.blue : C.line
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.fillStyle = C.ink
    ctx.font = '700 22px Manrope, sans-serif'
    ctx.fillText(fmt(FACTS[i], ep), sx + cw / 2, H * 0.66 + 34)
    ctx.fillStyle = C.grey
    ctx.font = '600 11px Manrope, sans-serif'
    wrapText(ctx, FACTS[i].cap, sx + cw / 2, H * 0.66 + 52, cw - 16, 13)
    ctx.restore()
    sx += cw + 16
  }
  caption(ctx, W, 'Supreme by the numbers')
  ctx.save()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#b7bfc5'
  ctx.font = '500 11px Manrope, sans-serif'
  ctx.fillText('figures illustrative', W / 2, H - 18)
  ctx.restore()
}
function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ')
  let line = '',
    yy = y
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy)
      line = w
      yy += lh
    } else line = test
  }
  ctx.fillText(line, x, yy)
}

// ---------- registry ----------
const LOADERS = [
  { id: 1, name: 'Needle-Punch Weave-In', sub: 'Fibres felt into a nonwoven mat as it loads', draw: drawWeave, init: weaveInit },
  { id: 2, name: 'NVH Quieting Waveform', sub: 'Loud cabin noise damps to calm; dB counts down', draw: drawWave, duration: 7 },
  { id: 3, name: 'Material Stack Build', sub: 'The layered cross-section assembles bottom-up', draw: drawStack },
  { id: 4, name: 'Fibre Micro-Zoom', sub: 'Infinite zoom into the fibre structure', draw: drawZoom, duration: 7 },
  { id: 5, name: 'Circular-Economy Loop', sub: 'Bottle → flake → filament → roll → car trim', draw: drawLoop },
  { id: 6, name: 'Thermal-Bond Cure Sweep', sub: 'A heat front cures the bonded material', draw: drawCure },
  { id: 7, name: 'Interactive Swatch', sub: 'Drag to rotate; a stitch seam sews as it loads', draw: drawSwatch, init: swatchInit, duration: 8 },
  { id: 8, name: 'Production Line', sub: 'The part travels through fibre-lay → ship', draw: drawConveyor },
  { id: 9, name: 'Blueprint → Material', sub: 'A CAD wireframe materialises into the render', draw: drawBlueprint },
  { id: 10, name: 'By-The-Numbers', sub: 'Live weight / noise / recycled-content counters', draw: drawFacts, duration: 8 },
]

// ---------- harness ----------
const menu = document.getElementById('menu')
const viewer = document.getElementById('viewer')
const cv = document.getElementById('cv')
const ctx = cv.getContext('2d')
const nameEl = document.getElementById('loaderName')
const pctEl = document.getElementById('pct')
const scrub = document.getElementById('scrub')
const btnAuto = document.getElementById('btnAuto')
const PICK_KEY = 'supreme_loader_pick'

let W = 0,
  H = 0,
  dpr = 1
let cur = null,
  raf = null,
  auto = true,
  p = 0,
  holding = false,
  holdUntil = 0,
  lastNow = null
const ptr = { x: 0, y: 0, down: false, dx: 0, dy: 0, px: 0, py: 0 }

function buildMenu() {
  const pick = localStorage.getItem(PICK_KEY)
  menu.innerHTML = ''
  for (const L of LOADERS) {
    const b = document.createElement('button')
    b.className = 'card' + (String(L.id) === pick ? ' picked' : '')
    b.innerHTML =
      `<span class="num">${String(L.id).padStart(2, '0')}</span>` +
      `<span class="cname">${L.name}</span>` +
      `<span class="csub">${L.sub}</span>` +
      (String(L.id) === pick ? `<span class="badge">★ Your pick</span>` : '')
    b.addEventListener('click', () => openLoader(L))
    menu.appendChild(b)
  }
}

function fit() {
  const r = cv.getBoundingClientRect()
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  cv.width = Math.round(r.width * dpr)
  cv.height = Math.round(r.height * dpr)
  W = r.width
  H = r.height
}

function openLoader(L, startP) {
  cur = L
  cur.state = cur.state || {}
  if (L.init) L.init(cur.state)
  viewer.hidden = false
  nameEl.textContent = String(L.id).padStart(2, '0') + ' · ' + L.name
  fit()
  if (startP != null) {
    auto = false
    p = startP
    scrub.value = Math.round(startP * 1000)
    setAutoLabel()
  } else {
    auto = true
    p = 0
    holding = false
    setAutoLabel()
  }
  lastNow = null
  if (!raf) raf = requestAnimationFrame(frame)
}

function closeLoader() {
  viewer.hidden = true
  cur = null
  if (raf) cancelAnimationFrame(raf)
  raf = null
  buildMenu()
}

function setAutoLabel() {
  btnAuto.textContent = auto ? 'Auto: On' : 'Auto: Off'
}

function frame(now) {
  if (!cur) {
    raf = null
    return
  }
  if (lastNow == null) lastNow = now
  const dt = Math.min(0.05, (now - lastNow) / 1000)
  lastNow = now
  const dur = cur.duration || 6.5
  if (auto) {
    if (holding) {
      if (now >= holdUntil) {
        holding = false
        p = 0
      }
    } else {
      p += dt / dur
      if (p >= 1) {
        p = 1
        holding = true
        holdUntil = now + 800
      }
    }
    scrub.value = Math.round(p * 1000)
  } else {
    p = scrub.value / 1000
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, H)
  const env = { p, ep: ease(p), t: now / 1000, W, H, ptr }
  try {
    cur.draw(ctx, env, cur.state)
  } catch (err) {
    console.error('loader draw error', cur.id, err)
  }
  // unifying progress bar
  ctx.fillStyle = C.blueStrong
  ctx.fillRect(0, 0, W * p, 3)

  pctEl.textContent = Math.round(p * 100) + '%'
  raf = requestAnimationFrame(frame)
}

// controls
btnAuto.addEventListener('click', () => {
  auto = !auto
  if (auto) {
    holding = false
    p = scrub.value / 1000
  }
  setAutoLabel()
})
scrub.addEventListener('input', () => {
  auto = false
  setAutoLabel()
})
document.getElementById('btnRestart').addEventListener('click', () => {
  p = 0
  holding = false
  scrub.value = 0
})
document.getElementById('btnClose').addEventListener('click', closeLoader)
document.getElementById('btnPick').addEventListener('click', () => {
  if (cur) {
    localStorage.setItem(PICK_KEY, String(cur.id))
    const btn = document.getElementById('btnPick')
    btn.textContent = '★ Picked!'
    setTimeout(() => (btn.textContent = '★ Pick this'), 1400)
  }
})

// pointer for the interactive swatch
cv.addEventListener('pointerdown', (e) => {
  ptr.down = true
  ptr.px = e.clientX
  ptr.py = e.clientY
})
window.addEventListener('pointerup', () => (ptr.down = false))
cv.addEventListener('pointermove', (e) => {
  const r = cv.getBoundingClientRect()
  ptr.x = e.clientX - r.left
  ptr.y = e.clientY - r.top
  if (ptr.down) {
    ptr.dx = e.clientX - ptr.px
    ptr.dy = e.clientY - ptr.py
    ptr.px = e.clientX
    ptr.py = e.clientY
  }
})
window.addEventListener('resize', () => {
  if (cur) fit()
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && cur) closeLoader()
})

buildMenu()

// deep-link for quick preview:  loaders.html?l=3&p=0.6
const q = new URLSearchParams(location.search)
if (q.has('l')) {
  const L = LOADERS.find((x) => String(x.id) === q.get('l'))
  if (L) openLoader(L, q.has('p') ? clamp(parseFloat(q.get('p')), 0, 1) : undefined)
}
