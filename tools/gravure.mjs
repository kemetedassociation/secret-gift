// Génère les SVG de gravure laser du rondin de bois (recto + verso) : node tools/gravure.mjs
// Tout est en tracés pleins noirs (aucun texte, aucun contour, aucune transformation) : prêt pour xTool / LightBurn.
import fs from 'node:fs'
import opentype from 'opentype.js'
import QRCode from 'qrcode'

const URL = 'https://kemetedassociation.github.io/secret-gift/'
const D = 100 // diamètre du rondin (mm)
const C = D / 2
const OUT = 'gravure'

const font = (p) => opentype.parse(fs.readFileSync(p).buffer.slice(0))
const CINZEL = font('node_modules/@fontsource/cinzel/files/cinzel-latin-800-normal.woff')
const LORA = font('node_modules/@fontsource/lora/files/lora-latin-700-normal.woff')

// --------------------------------------------------------------------------- géométrie

const f = (n) => +n.toFixed(3)
const area = (pts) => pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1] }, 0) / 2
/** Polygone orienté : extérieur en sens horaire, trou en sens inverse (union par règle nonzero). */
function poly(pts, hole = false) {
  const ccw = area(pts) < 0
  const p = ccw !== hole ? [...pts].reverse() : pts
  return 'M' + p.map(([x, y]) => `${f(x)},${f(y)}`).join('L') + 'Z'
}
const rot = ([x, y], a, [cx, cy] = [0, 0]) => {
  const c = Math.cos(a), s = Math.sin(a)
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]
}
const ellipsePts = (cx, cy, rx, ry, a = 0, n = 48) =>
  Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return rot([cx + rx * Math.cos(t), cy + ry * Math.sin(t)], a, [cx, cy]) })
const disc = (cx, cy, r) => poly(ellipsePts(cx, cy, r, r))
const ring = (cx, cy, r, w) => disc(cx, cy, r) + poly(ellipsePts(cx, cy, r - w, r - w), true)
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])
const frame = (x, y, w, h, t) => rect(x, y, w, h) + poly([[x + t, y + t], [x + w - t, y + t], [x + w - t, y + h - t], [x + t, y + h - t]], true)
/** Trait épais le long d'une polyligne. */
function band(pts, w) {
  const L = [], R = []
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1
    const nx = (-dy / l) * (w / 2), ny = (dx / l) * (w / 2)
    L.push([p[0] + nx, p[1] + ny]); R.push([p[0] - nx, p[1] - ny])
  })
  return poly([...L, ...R.reverse()])
}
const seg = (x1, y1, x2, y2, w) => band([[x1, y1], [x2, y2]], w)
const star4 = (cx, cy, R, r = R * 0.28) =>
  poly(Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4 - Math.PI / 2, d = i % 2 ? r : R; return [cx + d * Math.cos(a), cy + d * Math.sin(a)] }))

// --------------------------------------------------------------------------- texte → tracés

function text(fnt, str, size, x, y, { align = 'center', tracking = 0, transform = (p) => p } = {}) {
  const glyphs = [...str].map((ch) => fnt.charToGlyph(ch)) // sans mise en forme OpenType (non nécessaire ici)
  const s = size / fnt.unitsPerEm
  let width = 0
  glyphs.forEach((g, i) => {
    width += g.advanceWidth * s + (i < glyphs.length - 1 ? tracking + fnt.getKerningValue(g, glyphs[i + 1]) * s : 0)
  })
  let cx = align === 'center' ? x - width / 2 : x
  let d = ''
  glyphs.forEach((g, i) => {
    for (const c of g.getPath(cx, y, size).commands) {
      const P = (px, py) => transform([px, py]).map(f).join(',')
      if (c.type === 'M') d += 'M' + P(c.x, c.y)
      else if (c.type === 'L') d += 'L' + P(c.x, c.y)
      else if (c.type === 'Q') d += 'Q' + P(c.x1, c.y1) + ' ' + P(c.x, c.y)
      else if (c.type === 'C') d += 'C' + P(c.x1, c.y1) + ' ' + P(c.x2, c.y2) + ' ' + P(c.x, c.y)
      else if (c.type === 'Z') d += 'Z'
    }
    cx += g.advanceWidth * s + (i < glyphs.length - 1 ? tracking + fnt.getKerningValue(g, glyphs[i + 1]) * s : 0)
  })
  return { d, width }
}
/** Taille de police pour qu'un texte mesure exactement `width` mm. */
const fit = (fnt, str, width, tracking = 0) => {
  const w1 = text(fnt, str, 1).width
  return (width - tracking * (str.length - 1)) / w1
}
const halfWidth = (y) => Math.sqrt(Math.max(0, C * C - (y - C) ** 2))

// --------------------------------------------------------------------------- motifs

function snowflake(cx, cy, r) {
  let d = ''
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 - Math.PI / 2
    const P = (t, off = 0) => rot([cx + t * r, cy], a + off, [cx, cy])
    d += band([[cx, cy], P(1)], r * 0.13)
    for (const t of [0.45, 0.7]) {
      const base = P(t)
      const len = r * (t === 0.45 ? 0.32 : 0.22)
      for (const s of [-1, 1]) {
        const dir = rot([len, 0], a + s * 0.8)
        d += band([base, [base[0] + dir[0], base[1] + dir[1]]], r * 0.1)
      }
    }
  }
  return d + disc(cx, cy, r * 0.17)
}

function fir(cx, base, h) {
  const w = h * 0.62
  let d = rect(cx - h * 0.06, base - h * 0.14, h * 0.12, h * 0.14)
  // Trois étages qui se chevauchent (union nonzero)
  const y0 = base - h * 0.12
  d += poly([[cx, y0 - h * 0.5], [cx + w / 2, y0], [cx - w / 2, y0]])
  d += poly([[cx, y0 - h * 0.72], [cx + w * 0.38, y0 - h * 0.3], [cx - w * 0.38, y0 - h * 0.3]])
  d += poly([[cx, y0 - h * 0.88], [cx + w * 0.26, y0 - h * 0.55], [cx - w * 0.26, y0 - h * 0.55]])
  return d
}

function laurel(cx, y1, y2, side) {
  // Tige courbe de bas (y2) en haut (y1), bombée vers l'extérieur.
  const bulge = 5 * side
  const P = (t) => [cx - bulge * 4 * t * (1 - t) + side * 2.5 * t, y2 + (y1 - y2) * t]
  const stem = Array.from({ length: 30 }, (_, i) => P(i / 29))
  let d = band(stem, 0.55)
  for (let i = 1; i <= 7; i++) {
    const t = i / 8.2
    const p = P(t), q = P(t + 0.01)
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0])
    for (const s of [-1, 1]) {
      const la = ang + s * 0.75
      const len = 2.6 - t * 0.9
      const c = [p[0] + Math.cos(la) * len * 0.55, p[1] + Math.sin(la) * len * 0.55]
      d += poly(ellipsePts(c[0], c[1], len * 0.6, len * 0.24, la, 28))
    }
  }
  const top = P(1)
  d += poly(ellipsePts(top[0], top[1] - 1, 1.3, 0.5, -Math.PI / 2 + side * 0.25, 28))
  return d
}

function targetIcon(cx, cy, s) {
  return (
    ring(cx, cy, s * 0.5, s * 0.1) + ring(cx, cy, s * 0.29, s * 0.09) + disc(cx, cy, s * 0.1) +
    seg(cx, cy, cx + s * 0.52, cy - s * 0.52, s * 0.08) +
    poly([[cx + s * 0.62, cy - s * 0.62], [cx + s * 0.38, cy - s * 0.58], [cx + s * 0.58, cy - s * 0.38]])
  )
}
function magnifierIcon(cx, cy, s) {
  const r = s * 0.33, ox = cx - s * 0.1, oy = cy - s * 0.1
  return ring(ox, oy, r, s * 0.1) + seg(ox + r * 0.75, oy + r * 0.75, cx + s * 0.48, cy + s * 0.48, s * 0.15) +
    poly(ellipsePts(ox - r * 0.3, oy - r * 0.3, r * 0.22, r * 0.1, -0.8, 20))
}
function giftIcon(cx, cy, s) {
  const w = s * 0.9, h = s * 0.55, top = cy - s * 0.05
  return (
    frame(cx - w / 2, top, w, h, s * 0.09) +
    rect(cx - w * 0.58, top - s * 0.2, w * 1.16, s * 0.17) +
    rect(cx - s * 0.06, top - s * 0.2, s * 0.12, h + s * 0.2) +
    poly(ellipsePts(cx - s * 0.17, top - s * 0.32, s * 0.17, s * 0.09, 0.45, 24)) +
    poly(ellipsePts(cx + s * 0.17, top - s * 0.32, s * 0.17, s * 0.09, -0.45, 24))
  )
}

function qr(x, y, size) {
  const { modules } = QRCode.create(URL, { errorCorrectionLevel: 'Q' })
  const n = modules.size, m = size / n
  let d = ''
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; ) {
      if (!modules.get(r, c)) { c++; continue }
      let e = c
      while (e < n && modules.get(r, e)) e++
      // Léger recouvrement vertical/horizontal pour éviter les fentes entre modules.
      d += `M${f(x + c * m)},${f(y + r * m)}h${f((e - c) * m)}v${f(m + (r < n - 1 ? 0.01 : 0))}h${f(-(e - c) * m)}Z`
      c = e
    }
  }
  return { d, modules: n, module: m }
}

// --------------------------------------------------------------------------- faces

const svg = (title, paths) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${title} · rondin Ø ${D} mm · gravure : tracés pleins noirs, sans contour -->
<svg xmlns="http://www.w3.org/2000/svg" width="${D}mm" height="${D}mm" viewBox="0 0 ${D} ${D}">
${paths.map(([d, rule = 'nonzero']) => `<path fill="#000000" fill-rule="${rule}" stroke="none" d="${d}"/>`).join('\n')}
</svg>
`

function recto() {
  const P = []
  // Tampon CONFIDENTIEL incliné
  const sa = (-5 * Math.PI) / 180, sc = [C, 17.5]
  const tw = 37, ts = fit(CINZEL, 'CONFIDENTIEL', tw, 0.35)
  const R = (p) => rot(p, sa, sc)
  const bw = tw + 7, bh = ts * 0.7 + 4.6
  const bx = C - bw / 2, by = sc[1] - bh / 2
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(R)
  P.push([poly(box(bx, by, bw, bh)) + poly(box(bx + 0.75, by + 0.75, bw - 1.5, bh - 1.5), true)])
  P.push([poly(box(bx + 1.35, by + 1.35, bw - 2.7, bh - 2.7)) + poly(box(bx + 1.7, by + 1.7, bw - 3.4, bh - 3.4), true)])
  P.push([text(CINZEL, 'CONFIDENTIEL', ts, C, sc[1] + ts * 0.35, { tracking: 0.35, transform: R }).d])

  // Cadeau mystère
  const gy = 30.5, gw = 13, gh = 8
  const q = text(LORA, '?', 7, C, gy + gh / 2 + 2.6)
  P.push([poly([[C - gw / 2, gy], [C + gw / 2, gy], [C + gw / 2, gy + gh], [C - gw / 2, gy + gh]]) + q.d, 'evenodd'])
  P.push([rect(C - gw / 2 - 1.3, gy - 3.4, gw + 2.6, 2.8)])
  P.push([
    poly(ellipsePts(C - 2.6, gy - 5, 2.7, 1.35, 0.42, 36)) + poly(ellipsePts(C - 2.6, gy - 5, 1.6, 0.55, 0.42, 36), true) +
    poly(ellipsePts(C + 2.6, gy - 5, 2.7, 1.35, -0.42, 36)) + poly(ellipsePts(C + 2.6, gy - 5, 1.6, 0.55, -0.42, 36), true) +
    disc(C, gy - 4.3, 0.95),
  ])
  for (const s of [-1, 1]) {
    for (const [a, r1, r2] of [[-0.35, 10.5, 14], [0.05, 11, 15], [0.45, 10.5, 13.5]]) {
      const ang = s === 1 ? a : Math.PI - a
      const o = [C, gy + 2]
      P.push([seg(o[0] + Math.cos(ang) * r1, o[1] + Math.sin(ang) * r1, o[0] + Math.cos(ang) * r2, o[1] + Math.sin(ang) * r2, 0.45)])
    }
  }
  for (const [x, y, r] of [[30, 25.5, 2.2], [70.5, 24, 2.6], [33.5, 36.5, 1.2], [67, 37, 1.3], [25.5, 31.5, 1], [75, 31, 1]]) P.push([star4(x, y, r)])

  // Titre
  const title = 'THE SECRET GIFT'
  const tsz = fit(CINZEL, title, 76, 0.2)
  P.push([text(CINZEL, title, tsz, C, 49, { tracking: 0.2 }).d])

  // Mention d'édition
  const ed = 'IOIO EDITION 2026'
  const esz = 3.1
  const e = text(CINZEL, ed, esz, C, 54.6, { tracking: 0.55 })
  P.push([e.d])
  const ly = 53.2
  P.push([rect(C - e.width / 2 - 10, ly - 0.22, 8, 0.44)])
  P.push([rect(C + e.width / 2 + 2, ly - 0.22, 8, 0.44)])

  // QR code + coins de visée (hors zone de silence)
  const qs = 28, qx = C - qs / 2, qy = 60.2
  const code = qr(qx, qy, qs)
  P.push([code.d])
  const g = code.module * 4 + 0.3, L = 3.6, t = 0.5
  for (const [cx, cy, dx, dy] of [[qx - g, qy - g, 1, 1], [qx + qs + g, qy - g, -1, 1], [qx - g, qy + qs + g, 1, -1], [qx + qs + g, qy + qs + g, -1, -1]]) {
    P.push([poly([[cx, cy], [cx + dx * L, cy], [cx + dx * L, cy + dy * t], [cx + dx * t, cy + dy * t], [cx + dx * t, cy + dy * L], [cx, cy + dy * L]])])
  }

  // Décor latéral
  for (const s of [-1, 1]) {
    P.push([snowflake(C + s * 29, 63.5, 4.3)])
    P.push([fir(C + s * 30.5, 85, 11)])
    P.push([fir(C + s * 22.5, 84.5, 7)])
  }
  return { paths: P, code, qs }
}

function verso() {
  const P = []
  const line = (str, y, size, fnt = LORA) => {
    const t = text(fnt, str, size, C, y)
    const max = 2 * halfWidth(y - size * 0.7) - 8
    if (t.width > max) throw new Error(`« ${str} » déborde du rondin (${t.width.toFixed(1)} > ${max.toFixed(1)} mm)`)
    P.push([t.d])
    return t
  }

  P.push([snowflake(C, 14.5, 3.8)])
  P.push([rect(23, 14.3, 20, 0.5)])
  P.push([rect(57, 14.3, 20, 0.5)])

  const big = 4.55, body = 4.1
  line('Vous avez été sélectionné(e).', 26.5, big)
  line('Une mission particulière', 33, body)
  line('vous attend.', 38, body)

  // Liste avec pictos
  const items = [['Trois épreuves.', targetIcon], ['Un mystère.', magnifierIcon], ['Une surprise.', giftIcon]]
  const widths = items.map(([s]) => text(LORA, s, body, 0, 0).width)
  const icon = 4.4, gap = 2.2
  const blockW = icon + gap + Math.max(...widths)
  const x0 = C - blockW / 2
  items.forEach(([s, draw], i) => {
    const y = 45.5 + i * 6.3
    P.push([draw(x0 + icon / 2, y - 1.45, icon)])
    P.push([text(LORA, s, body, x0 + icon + gap, y, { align: 'left' }).d])
  })
  P.push([laurel(19.5, 41, 60, -1)])
  P.push([laurel(80.5, 41, 60, 1)])

  line('Votre curiosité sera', 66, body)
  line('votre meilleure alliée.', 71.2, body)

  // Séparateur sapins
  P.push([fir(C, 77.2, 4.6)])
  P.push([fir(C - 3.6, 77.2, 3.2)])
  P.push([fir(C + 3.6, 77.2, 3.2)])
  P.push([rect(25, 76.6, 17.5, 0.5)])
  P.push([rect(57.5, 76.6, 17.5, 0.5)])

  line('Scannez le QR code', 83.6, body)
  line('pour commencer.', 88.8, body)
  return { paths: P }
}

fs.mkdirSync(OUT, { recursive: true })
const r = recto()
const v = verso()
fs.writeFileSync(`${OUT}/rondin-recto.svg`, svg('THE SECRET GIFT · recto (QR code)', r.paths))
fs.writeFileSync(`${OUT}/rondin-verso.svg`, svg('THE SECRET GIFT · verso (instructions)', v.paths))
console.log(`Recto + verso → ${OUT}/ · QR ${r.qs} mm, ${r.code.modules}×${r.code.modules} modules de ${r.code.module.toFixed(2)} mm → ${URL}`)
