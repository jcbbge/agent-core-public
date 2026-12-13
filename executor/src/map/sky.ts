// A fixed field makes the five interactive points easy to find again after a resize.
export function drawSky(canvas: HTMLCanvasElement) {
  const { width: w, height: h } = canvas.getBoundingClientRect()
  if (!w || !h) return
  const scale = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  let seed = 10889
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const table = Array.from({ length: 65536 }, () => random())
  const smooth = (x: number) => x * x * (3 - 2 * x)
  function noise(x: number, y: number) {
    const ix = Math.floor(x),
      iy = Math.floor(y)
    const fx = smooth(x - ix),
      fy = smooth(y - iy)
    const a = ix + (iy << 8)
    return (
      (table[a & 65535] * (1 - fx) + table[(a + 1) & 65535] * fx) * (1 - fy) +
      (table[(a + 256) & 65535] * (1 - fx) + table[(a + 257) & 65535] * fx) * fy
    )
  }
  const mist = document.createElement('canvas'),
    mw = (mist.width = Math.min(1300, Math.round(w))),
    mh = (mist.height = Math.round(h))
  const sky = mist.getContext('2d')!,
    image = sky.createImageData(mw, mh)
  for (let x = 0; x < mw; x++)
    for (let y = 0; y < mh; y++) {
      const u = x / mw,
        v = y / mh
      const a = u * 5,
        b = v * 1.4
      const n =
        noise(a + 10, b + 8) * 0.46 +
        noise(a * 2, b * 2) * 0.24 +
        noise(a * 5, b * 5) * 0.14 +
        noise(a * 12, b * 12) * 0.09 +
        noise(a * 32, b * 32) * 0.05 +
        noise(a * 85, b * 85) * 0.02
      const band = v - 0.8 + u * 0.9 + (n - 0.48) * 0.74 + Math.sin(u * 9) * 0.12
      const beam = Math.exp(-band * band * 8)
      const strength = beam * (0.28 + Math.pow(n, 2.8) * 4.7)
      const warm = Math.exp(-Math.pow((u - 0.68) * 5, 2))
      const rim = Math.exp(-Math.pow((u - 0.31) * 5, 2))
      const grain = random() * 3
      const o = (y * mw + x) * 4
      image.data[o] = 9 + strength * (23 + warm * 33) + grain
      image.data[o + 1] = 16 + strength * (24 + rim * 23) + grain
      image.data[o + 2] = 30 + strength * (54 + warm * 8) + grain
      image.data[o + 3] = 255
    }
  sky.putImageData(image, 0, 0)
  ctx.drawImage(mist, 0, 0, w, h)
  ctx.save()
  ctx.strokeStyle = 'rgba(187,200,235,.105)'
  ctx.lineWidth = 0.8
  for (const p of [
    [0.47, 1.2, 0.72, 0.94, -0.075],
    [0.72, 0.83, 0.58, 0.68, -0.08],
    [0.15, 0.46, 0.48, 1.26, 0.055],
  ]) {
    ctx.beginPath()
    ctx.ellipse(p[0] * w, p[1] * h, p[2] * w, p[3] * h, p[4], 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
  for (let i = 0; i < (w * h) / 119; i++) {
    const x = w * random(),
      y = h * random(),
      light = Math.pow(random(), 9),
      size = 0.24 + light * 0.72
    ctx.globalAlpha = 0.14 + random() * 0.48 + light * 0.32
    ctx.fillStyle = i % 9 === 0 ? '#ffdfa9' : i % 5 === 0 ? '#b5d8ff' : '#edf3ff'
    if (i % 57 === 0) {
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 7)
      halo.addColorStop(0, '#b9cdff80')
      halo.addColorStop(1, '#6c9dff00')
      ctx.fillStyle = halo
      ctx.fillRect(x - 7, y - 7, 14, 14)
      ctx.fillStyle = '#fff6da'
      ctx.fillRect(x - 2.8, y - 0.38, 5.6, 0.76)
      ctx.fillRect(x - 0.38, y - 3.6, 0.76, 7.2)
    }
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

export function positionPhases() {
  const holder = document.getElementById('stars')!,
    path = document.getElementById('paths')!
  const { width: w, height: h } = holder.getBoundingClientRect()
  const pos = window.matchMedia('(max-width: 580px)').matches
    ? [
        [0.18, 0.6],
        [0.29, 0.29],
        [0.505, 0.52],
        [0.715, 0.26],
        [0.821, 0.655],
      ]
    : [
        [0.104, 0.48],
        [0.302, 0.223],
        [0.502, 0.54],
        [0.697, 0.205],
        [0.895, 0.44],
      ]
  const points = pos.map(([u, v]) => [u * w, v * h])
  const buttons = holder.querySelectorAll<HTMLButtonElement>('button')
  const svg = 'http://www.w3.org/2000/svg'
  path.replaceChildren()
  buttons.forEach((b, i) => {
    const [x, y] = points[i]
    b.style.left = x + 'px'
    b.style.top = y + 'px'
    if (i === 0) return
    const [ax, ay] = points[i - 1],
      on = b.classList.contains('reached') && buttons[i - 1].classList.contains('reached')
    const line = document.createElementNS(svg, 'line')
    for (const [key, value] of Object.entries({ x1: ax, x2: x, y1: ay, y2: y }))
      line.setAttribute(key, String(value))
    line.setAttribute('class', on ? 'reached' : 'future')
    path.appendChild(line)
  })
}
