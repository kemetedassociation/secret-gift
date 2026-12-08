/**
 * Les trois épreuves, déclinées en trois niveaux de difficulté.
 * Chaque énigme porte sa propre règle de validation et une série d'indices progressifs :
 * le dernier donne toujours la solution, pour que personne ne reste bloqué.
 */

export type PuzzleId = 'code' | 'invisible' | 'lock'
export type Difficulty = 'lutin' | 'agent' | 'legende'

export interface DifficultyInfo {
  id: Difficulty
  name: string
  audience: string
  description: string
  /** Mention imprimée sur le certificat. */
  certificateLevel: string
  /** Nombre d'essais ratés avant que les indices se débloquent. */
  hintsAfter: number
  stars: 1 | 2 | 3
}

export const DIFFICULTIES: readonly DifficultyInfo[] = [
  {
    id: 'lutin',
    name: 'Apprenti lutin',
    audience: 'Pour les enfants',
    description: 'Des énigmes douces et des lettres qui brillent pour aider.',
    certificateLevel: 'NIVEAU : APPRENTI LUTIN',
    hintsAfter: 0,
    stars: 1,
  },
  {
    id: 'agent',
    name: 'Agent secret',
    audience: 'Pour tout le monde',
    description: 'Il faudra déduire, observer et réfléchir.',
    certificateLevel: 'NIVEAU : AGENT SECRET',
    hintsAfter: 0,
    stars: 2,
  },
  {
    id: 'legende',
    name: 'Légende du pôle Nord',
    audience: 'Extrêmement difficile',
    description: 'Chiffres codés, message crypté, cadenas logique. Indices après 3 échecs.',
    certificateLevel: 'NIVEAU : LÉGENDE DU PÔLE NORD',
    hintsAfter: 3,
    stars: 3,
  },
]

export const DIFFICULTY_IDS: readonly Difficulty[] = DIFFICULTIES.map((d) => d.id)

export function difficultyInfo(id: Difficulty): DifficultyInfo {
  return DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[1]
}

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
  /** Réponse de référence (utilisée par les tests, jamais à l'écran avant le dernier indice). */
  answer: string
  check: (input: string) => boolean
}

export type Glyph = '★' | '●' | '▲' | '◆'

export interface CodePuzzle extends Puzzle {
  id: 'code'
  /** Combinaison affichée en grand. */
  combination: readonly Glyph[]
  /** Valeurs des symboles données directement (niveau enfant) ou à déduire des équations. */
  showValues: boolean
  equations: readonly string[]
  /** Valeurs révélées sous chaque symbole une fois l'épreuve réussie. */
  values: Record<Glyph, number>
  inputLabel: string
}

export interface MessagePuzzle extends Puzzle {
  id: 'invisible'
  mode: 'acrostic' | 'cipher'
  lines: readonly string[]
  /** Initiales mises en évidence (niveau enfant). */
  highlight: boolean
  /** Clé affichée sous un message chiffré. */
  cipherKey?: string
  /** Texte déchiffré, révélé à la réussite. */
  decoded?: readonly string[]
  reveal: string
}

export interface LockClue {
  code: string
  text: string
}

export interface LockPuzzle extends Puzzle {
  id: 'lock'
  /** Essais consignés (niveau Légende). Vide : la question suffit. */
  clues: readonly LockClue[]
}

export interface PuzzleSet {
  code: CodePuzzle
  invisible: MessagePuzzle
  lock: LockPuzzle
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
] as const satisfies readonly { glyph: Glyph; name: string; value: number }[]

export const SYMBOL_SUM = SYMBOLS.reduce((total, s) => total + s.value, 0)

const BASE_VALUES: Record<Glyph, number> = { '★': 4, '●': 2, '▲': 3, '◆': 1 }

/** Valeurs secrètes du niveau Légende (code ★●▲◆ = 7391). */
export const LEGEND_VALUES: Record<Glyph, number> = { '★': 7, '●': 3, '▲': 9, '◆': 1 }

export function glyphName(g: Glyph): string {
  return SYMBOLS.find((s) => s.glyph === g)!.name
}

/** Message de l'épreuve 2 : les initiales de chaque ligne forment N-O-E-L. */
export const HIDDEN_MESSAGE = [
  'Nul ne sait encore ce qui vous attend.',
  'Ouvrez grand les yeux : rien n’est laissé au hasard.',
  'Entre ces lignes se cache la clé.',
  'Lisez autrement, et le mot apparaîtra.',
] as const

/** Message du niveau Légende, chiffré par décalage (code de César). */
export const CIPHER_SHIFT = 3
export const CIPHER_PLAIN = ['LE MOT SECRET', 'BRILLE LA NUIT', 'AU SOMMET DU SAPIN'] as const

export function caesar(text: string, shift: number): string {
  return text.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + shift + 26) % 26) + 65))
}

/** Réponse d'un cadenas logique façon Mastermind : chiffres bien placés / mal placés. */
export function lockFeedback(guess: string, code: string): { placed: number; misplaced: number } {
  let placed = 0
  let common = 0
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === code[i]) placed++
    if (code.includes(guess[i])) common++
  }
  return { placed, misplaced: common - placed }
}

export const LOCK_DIGITS = 4

const digitsOnly = (input: string) => input.replace(/\s/g, '')
const numberIs = (expected: number) => (input: string) => {
  const digits = input.trim()
  return /^\d+$/.test(digits) && Number(digits) === expected
}

const codeBase = {
  id: 'code',
  number: '01',
  mission: 'OBSERVATION',
  title: 'LE CODE SECRET',
  error: 'Accès refusé. Analysez à nouveau les informations.',
  success: 'Le premier verrou cède. Votre sens de l’analyse est confirmé.',
} as const

const invisibleBase = {
  id: 'invisible',
  number: '02',
  mission: 'RÉFLEXION',
  title: 'LE MESSAGE INVISIBLE',
  question: 'Quel est le mot secret ?',
  error: 'Accès refusé. Le message n’a pas encore livré son secret.',
  success: 'Votre sens de l’observation vient de vous faire franchir une nouvelle étape.',
} as const

const lockBase = {
  id: 'lock',
  number: '03',
  mission: 'DÉDUCTION',
  title: 'LE DERNIER VERROU',
  error: 'Combinaison refusée. Le coffre reste scellé.',
  success: 'Le dernier verrou s’ouvre.',
} as const

const acrostic = {
  mode: 'acrostic',
  lines: HIDDEN_MESSAGE,
  reveal: 'NOËL',
  answer: 'NOEL',
  check: (input: string) => normalizeAnswer(input) === 'NOEL',
} as const

export const PUZZLE_SETS: Record<Difficulty, PuzzleSet> = {
  /* ───────────── Niveau 1 : enfants ───────────── */
  lutin: {
    code: {
      ...codeBase,
      intro: 'Pour ouvrir la première porte, vous devez retrouver le code qui se cache derrière cette combinaison.',
      question: 'Quelle est la somme de ces quatre symboles ?',
      combination: ['★', '●', '▲', '◆'],
      showValues: true,
      equations: [],
      values: BASE_VALUES,
      inputLabel: 'Somme des quatre symboles',
      hints: [
        'Chaque symbole a une valeur. Remplacez-les un par un.',
        'Étoile + Cercle + Triangle + Losange = 4 + 2 + 3 + 1.',
        `Le code est ${SYMBOL_SUM}.`,
      ],
      answer: String(SYMBOL_SUM),
      check: numberIs(SYMBOL_SUM),
    },
    invisible: {
      ...invisibleBase,
      ...acrostic,
      highlight: true,
      intro: 'Un mot est caché dans ce message. Regardez bien les lettres qui brillent…',
      hints: [
        'Les lettres dorées sont importantes.',
        'Lisez les lettres dorées de haut en bas.',
        'Les lettres dorées forment le mot : N · O · E · L.',
      ],
    },
    lock: {
      ...lockBase,
      intro: 'Vous êtes tout proche. Mais un dernier code vous sépare de votre récompense.',
      question:
        'Je suis le nombre de saisons dans une année. Ajoutez le nombre de lettres du mot NOËL. Quel est mon résultat ?',
      clues: [],
      hints: [
        'Une année compte quatre saisons.',
        'NOËL s’écrit avec quatre lettres. Additionnez.',
        'Le résultat est 8. Sur un cadenas à quatre chiffres : 0 0 0 8.',
      ],
      answer: '0008',
      check: (input) => digitsOnly(input) === '0008',
    },
  },

  /* ───────────── Niveau 2 : tout le monde ───────────── */
  agent: {
    code: {
      ...codeBase,
      intro: 'Les valeurs des symboles ont été effacées. Il ne reste que ces équations interceptées.',
      question: 'Combien vaut la combinaison ★ + ▲ + ● + ▲ ?',
      combination: ['★', '▲', '●', '▲'],
      showValues: false,
      equations: ['★ + ★ = 8', '★ + ● = 6', '● + ▲ = 5', '▲ + ◆ = 4'],
      values: BASE_VALUES,
      inputLabel: 'Valeur de la combinaison',
      hints: [
        'Commencez par la première équation : elle ne contient qu’un seul symbole.',
        '★ = 4, donc ● = 2, puis ▲ = 3 et ◆ = 1.',
        'Le code est 4 + 3 + 2 + 3 = 12.',
      ],
      answer: '12',
      check: numberIs(12),
    },
    invisible: {
      ...invisibleBase,
      ...acrostic,
      highlight: false,
      intro:
        'Les apparences sont parfois trompeuses. Un mot est dissimulé dans ce message intercepté. Saurez-vous le retrouver ?',
      hints: [
        'Ne lisez pas les phrases. Observez-les.',
        'Regardez le début de chaque ligne.',
        'Les initiales forment un mot de quatre lettres : N · O · E · L.',
      ],
    },
    lock: {
      ...lockBase,
      intro: 'Le coffre ne s’ouvre qu’à une date bien précise. Laquelle ?',
      question:
        'Mes deux premiers chiffres : le jour où l’on ouvre les cadeaux. Mes deux derniers : le mois où tout scintille.',
      clues: [],
      hints: [
        'Pensez au calendrier.',
        'Les cadeaux s’ouvrent le 25. Décembre est le 12ᵉ mois.',
        'Le code est 2 5 1 2.',
      ],
      answer: '2512',
      check: (input) => digitsOnly(input) === '2512',
    },
  },

  /* ───────────── Niveau 3 : extrêmement difficile ───────────── */
  legende: {
    code: {
      ...codeBase,
      intro:
        'Chaque symbole cache un chiffre, et les quatre chiffres sont tous différents. Le code s’écrit en lisant les symboles dans l’ordre.',
      question: 'Quel est le code à quatre chiffres ★ ● ▲ ◆ ?',
      combination: ['★', '●', '▲', '◆'],
      showValues: false,
      equations: ['● × ● = ★ + ◆ + ◆', '▲ = ● × ● × ◆', '▲ − ● = ★ − ◆', '★ + ▲ = ● + ● + ● + ● + ● + ◆'],
      values: LEGEND_VALUES,
      inputLabel: 'Code à quatre chiffres',
      hints: [
        'Regardez ▲ = ● × ● × ◆ : si ◆ valait 0, ▲ vaudrait 0 aussi. Et au-delà de 1, ▲ serait trop grand ou en double.',
        'Donc ◆ = 1 et ▲ = ● × ●. Essayez ● = 2, puis ● = 3, en vérifiant les autres équations.',
        '★ = 7, ● = 3, ▲ = 9, ◆ = 1. Le code est 7391.',
      ],
      answer: '7391',
      check: (input) => digitsOnly(input) === '7391',
    },
    invisible: {
      ...invisibleBase,
      mode: 'cipher',
      highlight: false,
      intro:
        'Ce message a été chiffré : chaque lettre a été remplacée par une autre. Déchiffrez-le, puis trouvez ce qu’il décrit.',
      lines: CIPHER_PLAIN.map((l) => caesar(l, CIPHER_SHIFT)),
      cipherKey: 'CLÉ : AUTANT DE CRANS QUE DE ROIS MAGES',
      decoded: CIPHER_PLAIN,
      reveal: 'ÉTOILE',
      hints: [
        'Chaque lettre a été avancée du même nombre de places dans l’alphabet.',
        'Les Rois mages sont trois : reculez chaque lettre de 3 places (H devient E, O devient L).',
        'Le message dit « LE MOT SECRET BRILLE LA NUIT AU SOMMET DU SAPIN » : c’est l’ÉTOILE.',
      ],
      answer: 'ETOILE',
      check: (input) => /^L?ETOILES?$/.test(normalizeAnswer(input)),
    },
    lock: {
      ...lockBase,
      intro:
        'D’autres agents ont tenté d’ouvrir ce cadenas avant vous, et leurs essais ont été consignés. Les quatre chiffres du code sont tous différents.',
      question: 'À partir de ces cinq essais, retrouvez la combinaison.',
      clues: [
        { code: '3564', text: 'Un chiffre correct, mais mal placé.' },
        { code: '8245', text: 'Aucun chiffre correct.' },
        { code: '9053', text: 'Deux chiffres corrects, tous deux mal placés.' },
        { code: '9841', text: 'Deux chiffres corrects : un bien placé, un mal placé.' },
        { code: '8094', text: 'Un chiffre correct et bien placé.' },
      ],
      hints: [
        'Commencez par l’essai 8245 : ces quatre chiffres sont à exclure partout.',
        'Le 1 est forcément en 4ᵉ position (essai 9841), le 9 en 3ᵉ (essai 8094). Il reste à placer le 3.',
        'La combinaison est 7 3 9 1.',
      ],
      answer: '7391',
      check: (input) => digitsOnly(input) === '7391',
    },
  },
}

export function getPuzzles(difficulty: Difficulty): PuzzleSet {
  return PUZZLE_SETS[difficulty]
}

export const PUZZLE_ORDER: readonly PuzzleId[] = ['code', 'invisible', 'lock']
