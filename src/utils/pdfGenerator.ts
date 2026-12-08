import type { jsPDF as JsPDF } from 'jspdf'
import { certificate, DOSSIER_NUMBER } from '../data/messages'

/**
 * Certificat noir et or au format A4 paysage, dessiné entièrement en vectoriel.
 * jsPDF est chargé à la demande pour ne pas alourdir le premier chargement.
 */

const C = {
  ink: [8, 9, 13],
  ink2: [18, 20, 27],
  gold: [214, 181, 116],
  goldLight: [241, 221, 170],
  goldDeep: [168, 135, 74],
  paper: [244, 241, 234],
  mist: [139, 141, 150],
  crimson: [122, 24, 35],
} as const satisfies Record<string, readonly [number, number, number]>

type RGB = readonly [number, number, number]

export function makeSerial(seed = Date.now()): string {
  const code = Math.abs(Math.floor(seed)).toString(36).toUpperCase().slice(-5).padStart(5, '0')
  return `SG-${DOSSIER_NUMBER}-${code}`
}

export async function buildCertificate(serial: string, level = 'NIVEAU : AGENT SECRET'): Promise<JsPDF> {
  const { jsPDF, GState } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const cx = W / 2

  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2])
  const stroke = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2])
  const text = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])

  doc.setProperties({
    title: `${certificate.title} · ${certificate.subtitle}`,
    subject: 'Christmas Edition 2026',
    creator: certificate.signature,
  })

  // Fond
  fill(C.ink)
  doc.rect(0, 0, W, H, 'F')
  fill(C.ink2)
  doc.rect(12, 12, W - 24, H - 24, 'F')

  // Lueur centrale (cercles concentriques à faible opacité)
  const gState = (opacity: number) => doc.setGState(new GState({ opacity }))
  for (let i = 0; i < 6; i++) {
    gState(0.025)
    fill(C.gold)
    doc.circle(cx, H * 0.42, 40 + i * 14, 'F')
  }
  gState(1)

  // Double cadre doré
  stroke(C.gold)
  doc.setLineWidth(0.6)
  doc.rect(16, 16, W - 32, H - 32)
  doc.setLineWidth(0.2)
  stroke(C.goldDeep)
  doc.rect(19.5, 19.5, W - 39, H - 39)

  // Ornements d'angle
  stroke(C.goldLight)
  doc.setLineWidth(0.8)
  const corner = (x: number, y: number, dx: number, dy: number) => {
    doc.line(x, y, x + 14 * dx, y)
    doc.line(x, y, x, y + 14 * dy)
    fill(C.gold)
    diamond(doc, x + 4 * dx, y + 4 * dy, 1.3)
  }
  corner(23, 23, 1, 1)
  corner(W - 23, 23, -1, 1)
  corner(23, H - 23, 1, -1)
  corner(W - 23, H - 23, -1, -1)

  // En-tête
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  text(C.gold)
  doc.setCharSpace(1.6)
  centered(doc, `DOSSIER N° ${DOSSIER_NUMBER}   ·   CONFIDENTIEL`, cx, 34)

  doc.setFont('times', 'bold')
  doc.setFontSize(34)
  doc.setCharSpace(2.4)
  text(C.goldLight)
  centered(doc, certificate.title, cx, 52)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setCharSpace(3.2)
  text(C.gold)
  centered(doc, certificate.subtitle, cx, 62)

  // Filet + losange
  ornamentRule(doc, cx, 72, 56)

  // Corps
  doc.setCharSpace(0)
  doc.setFont('times', 'italic')
  doc.setFontSize(15)
  text(C.paper)
  const lines = doc.splitTextToSize(`« ${certificate.body} »`, 190)
  doc.text(lines, cx, 88, { align: 'center', lineHeightFactor: 1.5 })

  // Niveau
  const levelY = 88 + lines.length * 8 + 12
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setCharSpace(2.2)
  const levelW = spacedWidth(doc, level) + 18
  stroke(C.gold)
  doc.setLineWidth(0.4)
  doc.roundedRect(cx - levelW / 2, levelY - 6.5, levelW, 10.5, 1, 1)
  text(C.goldLight)
  centered(doc, level, cx, levelY + 0.6)

  // Pied : date / sceau / signature
  const footY = H - 42
  doc.setCharSpace(1.2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  text(C.mist)
  centered(doc, 'DATE', 70, footY - 9)
  centered(doc, 'SIGNATURE', W - 70, footY - 9)

  doc.setCharSpace(0.6)
  doc.setFont('times', 'italic')
  doc.setFontSize(15)
  text(C.paper)
  centered(doc, certificate.date, 70, footY)
  doc.setFont('times', 'bolditalic')
  doc.setFontSize(13)
  text(C.goldLight)
  centered(doc, certificate.signature, W - 70, footY)

  stroke(C.goldDeep)
  doc.setLineWidth(0.25)
  doc.line(40, footY + 4, 100, footY + 4)
  doc.line(W - 100, footY + 4, W - 40, footY + 4)

  seal(doc, cx, footY - 2)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.5)
  doc.setCharSpace(1.4)
  text(C.mist)
  centered(doc, `N° ${serial}`, cx, H - 25)

  return doc
}

/** Largeur réelle d'un texte espacé (jsPDF ne compte pas le charSpace dans getTextWidth). */
function spacedWidth(doc: JsPDF, str: string): number {
  return doc.getTextWidth(str) + doc.getCharSpace() * Math.max(0, str.length - 1)
}

/** Centre correctement un texte, même avec un espacement de lettres. */
function centered(doc: JsPDF, str: string, x: number, y: number): void {
  doc.text(str, x - spacedWidth(doc, str) / 2, y)
}

function diamond(doc: JsPDF, x: number, y: number, r: number): void {
  doc.triangle(x - r, y, x, y - r, x + r, y, 'F')
  doc.triangle(x - r, y, x, y + r, x + r, y, 'F')
}

function ornamentRule(doc: JsPDF, cx: number, y: number, half: number): void {
  doc.setDrawColor(...C.goldDeep)
  doc.setLineWidth(0.25)
  doc.line(cx - half, y, cx - 5, y)
  doc.line(cx + 5, y, cx + half, y)
  doc.setFillColor(...C.gold)
  diamond(doc, cx, y, 2)
}

function seal(doc: JsPDF, x: number, y: number): void {
  doc.setFillColor(...C.crimson)
  doc.circle(x, y, 13, 'F')
  doc.setDrawColor(...C.gold)
  doc.setLineWidth(0.5)
  doc.circle(x, y, 13)
  doc.setLineWidth(0.2)
  doc.circle(x, y, 11)
  // Petites dents du sceau
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    doc.line(x + Math.cos(a) * 13, y + Math.sin(a) * 13, x + Math.cos(a) * 14.4, y + Math.sin(a) * 14.4)
  }
  doc.setTextColor(...C.goldLight)
  doc.setFont('times', 'bold')
  doc.setFontSize(13)
  doc.setCharSpace(0.8)
  centered(doc, 'SG', x, y + 1.2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5)
  doc.setCharSpace(1)
  centered(doc, '2026', x, y + 6)
}

/** Génère et télécharge le certificat. Retourne false si le navigateur a refusé. */
export async function downloadCertificate(serial: string, level?: string): Promise<boolean> {
  const doc = await buildCertificate(serial, level)
  const blob = doc.output('blob')
  const url = URL.createObjectURL(blob)
  const filename = 'certificat-the-secret-gift-2026.pdf'
  try {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
    return true
  } catch {
    // Dernier recours : ouvrir le PDF dans un nouvel onglet.
    return window.open(url, '_blank') !== null
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }
}
