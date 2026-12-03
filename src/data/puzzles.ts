/**
 * Les trois épreuves. Chaque énigme porte sa propre règle de validation
 * et une série d'indices progressifs : le dernier donne toujours la solution,
 * pour que personne ne reste bloqué.
 */

export type PuzzleId = 'code' | 'invisible' | 'lock'

export interface Puzzle {
  id: PuzzleId
  number: string
  mission: string
  title: string
  intro: string
  question: string
  hints: readonly string[]
  error: string
  success: string
  /** Réponse de référence (affichée dans les tests, jamais à l'écran avant le dernier indice). */
  answer: string
  check: (input: string) => boolean
}

/** Majuscules, sans accents, sans espaces ni ponctuation. */
export function normalizeAnswer(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
}

export const SYMBOLS = [
  { glyph: '★', name: 'Étoile', value: 4 },
  { glyph: '●', name: 'Cercle', value: 2 },
  { glyph: '▲', name: 'Triangle', value: 3 },
  { glyph: '◆', name: 'Losange', value: 1 },
] as const

export const SYMBOL_SUM = SYMBOLS.reduce((total, s) => total + s.value, 0)

/** Message de l'épreuve 2 : les initiales de chaque ligne forment N-O-E-L. */
export const HIDDEN_MESSAGE = [
  'Nul ne sait encore ce qui vous attend.',
  'Ouvrez grand les yeux : rien n’est laissé au hasard.',
  'Entre ces lignes se cache la clé.',
  'Lisez autrement, et le mot apparaîtra.',
] as const

export const LOCK_DIGITS = 4

export const puzzles: Record<PuzzleId, Puzzle> = {
  code: {
    id: 'code',
    number: '01',
    mission: 'OBSERVATION',
    title: 'LE CODE SECRET',
    intro: 'Pour ouvrir la première porte, vous devez retrouver le code qui se cache derrière cette combinaison.',
    question: 'Quelle est la somme de ces quatre symboles ?',
    hints: [
      'Chaque symbole a une valeur. Remplacez-les un par un.',
      'Étoile + Cercle + Triangle + Losange = 4 + 2 + 3 + 1.',
      `Le code est ${SYMBOL_SUM}.`,
    ],
    error: 'Accès refusé. Analysez à nouveau les informations.',
    success: 'Le premier verrou cède. Votre sens de l’analyse est confirmé.',
    answer: String(SYMBOL_SUM),
    check: (input) => {
      const digits = input.trim()
      return /^\d+$/.test(digits) && Number(digits) === SYMBOL_SUM
    },
  },
  invisible: {
    id: 'invisible',
    number: '02',
    mission: 'RÉFLEXION',
    title: 'LE MESSAGE INVISIBLE',
    intro:
      'Les apparences sont parfois trompeuses. Un mot est dissimulé dans ce message intercepté. Saurez-vous le retrouver ?',
    question: 'Quel est le mot secret ?',
    hints: [
      'Ne lisez pas les phrases. Observez-les.',
      'Regardez le début de chaque ligne.',
      'Les initiales forment un mot de quatre lettres : N · O · E · L.',
    ],
    error: 'Accès refusé. Le message n’a pas encore livré son secret.',
    success: 'Votre sens de l’observation vient de vous faire franchir une nouvelle étape.',
    answer: 'NOEL',
    check: (input) => normalizeAnswer(input) === 'NOEL',
  },
  lock: {
    id: 'lock',
    number: '03',
    mission: 'DÉDUCTION',
    title: 'LE DERNIER VERROU',
    intro: 'Vous êtes tout proche. Mais un dernier code vous sépare de votre récompense.',
    question:
      'Je suis le nombre de saisons dans une année. Ajoutez le nombre de lettres du mot NOËL. Quel est mon résultat ?',
    hints: [
      'Une année compte quatre saisons.',
      'NOËL s’écrit avec quatre lettres. Additionnez.',
      'Le résultat est 8. Sur un cadenas à quatre chiffres : 0 0 0 8.',
    ],
    error: 'Combinaison refusée. Le coffre reste scellé.',
    success: 'Le dernier verrou s’ouvre.',
    answer: '0008',
    check: (input) => input.replace(/\s/g, '') === '0008',
  },
}

export const PUZZLE_ORDER: readonly PuzzleId[] = ['code', 'invisible', 'lock']
