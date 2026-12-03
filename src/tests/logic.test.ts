import { describe, expect, it } from 'vitest'
import { HIDDEN_MESSAGE, normalizeAnswer, PUZZLE_ORDER, puzzles, SYMBOL_SUM } from '../data/puzzles'
import { canEnter, experienceReducer, initialState, SCENES } from '../hooks/useExperience'
import { buildCertificate, makeSerial } from '../utils/pdfGenerator'
import * as messages from '../data/messages'

describe('énigmes', () => {
  it('épreuve 1 : la somme des symboles vaut 10', () => {
    expect(SYMBOL_SUM).toBe(10)
    expect(puzzles.code.check('10')).toBe(true)
    expect(puzzles.code.check(' 10 ')).toBe(true)
    expect(puzzles.code.check('010')).toBe(true)
    for (const wrong of ['', '9', '11', '1O', 'dix', '10.5', '-10']) expect(puzzles.code.check(wrong)).toBe(false)
  })

  it('épreuve 2 : les initiales du message forment NOEL', () => {
    expect(HIDDEN_MESSAGE.map((l) => l[0]).join('')).toBe('NOEL')
    for (const ok of ['NOEL', 'noël', 'Noel', ' n o ë l ', 'N.O.E.L']) expect(puzzles.invisible.check(ok)).toBe(true)
    for (const wrong of ['', 'NOE', 'LEON', 'NOELS', 'MPSETCEL']) expect(puzzles.invisible.check(wrong)).toBe(false)
  })

  it('épreuve 3 : 4 saisons + 4 lettres = 0008', () => {
    expect(4 + 'NOËL'.length).toBe(8)
    expect(puzzles.lock.check('0008')).toBe(true)
    for (const wrong of ['8', '0080', '8000', '0007', '']) expect(puzzles.lock.check(wrong)).toBe(false)
  })

  it('le dernier indice de chaque épreuve contient la solution (personne ne reste bloqué)', () => {
    expect(puzzles.code.hints.at(-1)).toContain('10')
    expect(normalizeAnswer(puzzles.invisible.hints.at(-1)!)).toContain('NOEL')
    expect(puzzles.lock.hints.at(-1)!.replace(/\s/g, '')).toContain('0008')
    for (const id of PUZZLE_ORDER) expect(puzzles[id].check(puzzles[id].answer)).toBe(true)
  })

  it('normalise accents, casse et ponctuation', () => {
    expect(normalizeAnswer(' Noël ! ')).toBe('NOEL')
  })
})

describe('navigation entre les scènes', () => {
  const walk = (n: number) => {
    let s = initialState()
    for (let i = 0; i < n; i++) s = experienceReducer(s, { type: 'next' })
    return s
  }

  it("bloque l'accès aux scènes suivantes tant que l'épreuve n'est pas résolue", () => {
    const atCode = walk(3)
    expect(atCode.scene).toBe('code')
    expect(experienceReducer(atCode, { type: 'next' }).scene).toBe('code')
    expect(canEnter('chest', ['code', 'invisible'])).toBe(false)
    expect(experienceReducer(initialState(), { type: 'goto', scene: 'final' }).scene).toBe('intro')
  })

  it('parcourt toute l’expérience quand les trois épreuves sont résolues', () => {
    let s = walk(3)
    const visited = [s.scene]
    for (const p of PUZZLE_ORDER) {
      s = experienceReducer(s, { type: 'solve', puzzle: p })
      s = experienceReducer(s, { type: 'next' })
      visited.push(s.scene)
    }
    while (s.scene !== 'final') {
      s = experienceReducer(s, { type: 'next' })
      visited.push(s.scene)
    }
    expect(visited).toEqual(SCENES.slice(3))
    expect(s.solved).toHaveLength(3)
    // Ne dépasse pas la fin
    expect(experienceReducer(s, { type: 'next' }).scene).toBe('final')
  })

  it('résoudre deux fois ne compte qu’une fois ; rejouer remet tout à zéro', () => {
    let s = walk(3)
    s = experienceReducer(s, { type: 'solve', puzzle: 'code' })
    s = experienceReducer(s, { type: 'solve', puzzle: 'code' })
    expect(s.solved).toEqual(['code'])
    const r = experienceReducer(s, { type: 'restart' })
    expect(r.scene).toBe('intro')
    expect(r.solved).toEqual([])
  })
})

describe('contenus', () => {
  it("n'emploie aucun prénom ni marque de genre imposée dans les textes clés", () => {
    const all = JSON.stringify(messages)
    expect(all).not.toMatch(/\b(Monsieur|Madame|cher|chère)\b/i)
    expect(all).toContain('SÉLECTIONNÉ(E)')
  })
})

describe('certificat PDF', () => {
  it('génère un vrai PDF A4 paysage', async () => {
    const doc = await buildCertificate(makeSerial(123456789))
    const bytes = new Uint8Array(doc.output('arraybuffer'))
    const head = new TextDecoder().decode(bytes.slice(0, 5))
    expect(head).toBe('%PDF-')
    expect(bytes.length).toBeGreaterThan(3000)
    expect(doc.getNumberOfPages()).toBe(1)
    expect(doc.internal.pageSize.getWidth()).toBeCloseTo(297, 0)
  })

  it('numéro de série stable et lisible', () => {
    expect(makeSerial(123456789)).toMatch(/^SG-251225-[0-9A-Z]{5}$/)
  })
})
