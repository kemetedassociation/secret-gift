import { describe, expect, it } from 'vitest'
import {
  caesar,
  CIPHER_PLAIN,
  CIPHER_SHIFT,
  DIFFICULTIES,
  DIFFICULTY_IDS,
  getPuzzles,
  HIDDEN_MESSAGE,
  LEGEND_VALUES,
  lockFeedback,
  normalizeAnswer,
  PUZZLE_ORDER,
  SYMBOL_SUM,
} from '../data/puzzles'
import { canEnter, experienceReducer, initialState, SCENES } from '../hooks/useExperience'
import { buildCertificate, makeSerial } from '../utils/pdfGenerator'
import * as messages from '../data/messages'

const lutin = getPuzzles('lutin')
const agent = getPuzzles('agent')
const legende = getPuzzles('legende')

/** Tous les codes à 4 chiffres distincts. */
const distinctCodes = Array.from({ length: 10000 }, (_, i) => String(i).padStart(4, '0')).filter(
  (c) => new Set(c).size === 4,
)

describe('énigmes · Apprenti lutin', () => {
  it('épreuve 1 : la somme des symboles vaut 10', () => {
    expect(SYMBOL_SUM).toBe(10)
    expect(lutin.code.check('10')).toBe(true)
    expect(lutin.code.check(' 10 ')).toBe(true)
    expect(lutin.code.check('010')).toBe(true)
    for (const wrong of ['', '9', '11', '1O', 'dix', '10.5', '-10']) expect(lutin.code.check(wrong)).toBe(false)
  })

  it('épreuve 2 : les initiales (mises en évidence) forment NOEL', () => {
    expect(lutin.invisible.highlight).toBe(true)
    expect(HIDDEN_MESSAGE.map((l) => l[0]).join('')).toBe('NOEL')
    for (const ok of ['NOEL', 'noël', 'Noel', ' n o ë l ', 'N.O.E.L']) expect(lutin.invisible.check(ok)).toBe(true)
    for (const wrong of ['', 'NOE', 'LEON', 'NOELS']) expect(lutin.invisible.check(wrong)).toBe(false)
  })

  it('épreuve 3 : 4 saisons + 4 lettres = 0008', () => {
    expect(4 + 'NOËL'.length).toBe(8)
    expect(lutin.lock.check('0008')).toBe(true)
    for (const wrong of ['8', '0080', '8000', '0007', '']) expect(lutin.lock.check(wrong)).toBe(false)
  })
})

describe('énigmes · Agent secret', () => {
  it('épreuve 1 : les équations donnent ★=4 ●=2 ▲=3 ◆=1, combinaison = 12', () => {
    const [s, c, t, l] = [4, 2, 3, 1]
    expect([s + s, s + c, c + t, t + l]).toEqual([8, 6, 5, 4])
    expect(s + t + c + t).toBe(12)
    expect(agent.code.check('12')).toBe(true)
    for (const wrong of ['10', '11', '13', '']) expect(agent.code.check(wrong)).toBe(false)
  })

  it('épreuve 2 : acrostiche NOEL sans mise en évidence', () => {
    expect(agent.invisible.highlight).toBe(false)
    expect(agent.invisible.check('Noël')).toBe(true)
  })

  it('épreuve 3 : 25/12 → 2512', () => {
    expect(agent.lock.check('2512')).toBe(true)
    for (const wrong of ['1225', '0008', '2412']) expect(agent.lock.check(wrong)).toBe(false)
  })
})

describe('énigmes · Légende du pôle Nord', () => {
  it('épreuve 1 : le système d’équations a une seule solution, 7391', () => {
    const solutions = distinctCodes.filter((code) => {
      const [s, c, t, l] = code.split('').map(Number)
      return c * c === s + l + l && t === c * c * l && t - c === s - l && s + t === 5 * c + l
    })
    expect(solutions).toEqual(['7391'])
    const v = LEGEND_VALUES
    expect(`${v['★']}${v['●']}${v['▲']}${v['◆']}`).toBe('7391')
    expect(legende.code.check('7391')).toBe(true)
    for (const wrong of ['7319', '1397', '10', '']) expect(legende.code.check(wrong)).toBe(false)
  })

  it('épreuve 2 : le message est un César de 3 qui désigne l’étoile', () => {
    expect(legende.invisible.lines).toEqual(['OH PRW VHFUHW', 'EULOOH OD QXLW', 'DX VRPPHW GX VDSLQ'])
    expect(legende.invisible.lines.map((l) => caesar(l, -CIPHER_SHIFT))).toEqual([...CIPHER_PLAIN])
    for (const ok of ['étoile', 'ETOILE', "l'étoile", 'Étoiles']) expect(legende.invisible.check(ok)).toBe(true)
    for (const wrong of ['NOEL', 'SAPIN', 'HWRLOH', '']) expect(legende.invisible.check(wrong)).toBe(false)
  })

  it('épreuve 3 : les cinq essais consignés mènent à une seule combinaison, 7391', () => {
    const expected = (text: string) => {
      if (text.startsWith('Aucun')) return { placed: 0, misplaced: 0 }
      if (text.includes('un bien placé, un mal placé')) return { placed: 1, misplaced: 1 }
      if (text.startsWith('Deux')) return { placed: 0, misplaced: 2 }
      if (text.includes('bien placé')) return { placed: 1, misplaced: 0 }
      return { placed: 0, misplaced: 1 }
    }
    const clues = legende.lock.clues
    for (const clue of clues) expect(lockFeedback(clue.code, '7391')).toEqual(expected(clue.text))
    const solutions = distinctCodes.filter((code) =>
      clues.every((clue) => {
        const f = lockFeedback(clue.code, code)
        const e = expected(clue.text)
        return f.placed === e.placed && f.misplaced === e.misplaced
      }),
    )
    expect(solutions).toEqual(['7391'])
    expect(legende.lock.check('7391')).toBe(true)
  })

  it('les indices ne se débloquent qu’après 3 échecs', () => {
    expect(DIFFICULTIES.find((d) => d.id === 'legende')!.hintsAfter).toBe(3)
  })
})

describe('tous niveaux', () => {
  it('le dernier indice de chaque épreuve contient la solution (personne ne reste bloqué)', () => {
    for (const d of DIFFICULTY_IDS) {
      const set = getPuzzles(d)
      for (const id of PUZZLE_ORDER) {
        const p = set[id]
        expect(p.check(p.answer), `${d}/${id}`).toBe(true)
        expect(normalizeAnswer(p.hints.at(-1)!), `${d}/${id}`).toContain(p.answer)
        expect(p.hints).toHaveLength(3)
      }
    }
  })

  it('normalise accents, casse et ponctuation', () => {
    expect(normalizeAnswer(' Noël ! ')).toBe('NOEL')
  })
})

describe('navigation entre les scènes', () => {
  const walk = (n: number) => {
    let s = initialState()
    for (let i = 0; i < n; i++) {
      if (s.scene === 'briefing') s = experienceReducer(s, { type: 'difficulty', difficulty: 'legende' })
      s = experienceReducer(s, { type: 'next' })
    }
    return s
  }

  it('impossible de lancer les épreuves sans avoir choisi un niveau', () => {
    let s = initialState()
    s = experienceReducer(s, { type: 'next' })
    s = experienceReducer(s, { type: 'next' })
    expect(s.scene).toBe('briefing')
    expect(experienceReducer(s, { type: 'next' }).scene).toBe('briefing')
    expect(canEnter('code', [], null)).toBe(false)
    s = experienceReducer(s, { type: 'difficulty', difficulty: 'lutin' })
    expect(experienceReducer(s, { type: 'next' }).scene).toBe('code')
  })

  it('le niveau ne change plus une fois la première épreuve résolue', () => {
    let s = walk(3)
    s = experienceReducer(s, { type: 'solve', puzzle: 'code' })
    expect(experienceReducer(s, { type: 'difficulty', difficulty: 'lutin' }).difficulty).toBe('legende')
  })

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
    expect(r.difficulty).toBeNull()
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
    const doc = await buildCertificate(makeSerial(123456789), 'NIVEAU : LÉGENDE DU PÔLE NORD')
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
